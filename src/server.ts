import express from 'express';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import type { Server } from 'node:http';
import * as yaml from 'js-yaml';
import crypto from 'node:crypto';
import { loadConfig, runPipeline, DEFAULT_MODEL, type DailyMemory } from './core.js';
import { getRegistry } from './connectors/index.js';
import {
  buildAuthUrl,
  exchangeCodeAndSave,
  resolveCredsFile,
  type GoogleAccount,
} from './connectors/google-auth.js';
import { getMonthlyUsageData, getUsageSummary } from './usage.js';
import { isGenerating, expectedRunDate, runExclusive } from './scheduler.js';
import { readStatus, evaluateHealth } from './status.js';
import { todayYmd } from './dates.js';
import type { CallsheetConfig } from './types.js';

const startedAt = new Date().toISOString();

/** Pending OAuth flows awaiting callback. Entries expire after 5 minutes. */
const pendingOAuth = new Map<
  string,
  {
    oauth2: ReturnType<typeof buildAuthUrl>['oauth2'];
    tokenPath: string;
    connectorName: string;
    createdAt: number;
  }
>();

function getOutputDir(config?: CallsheetConfig): string {
  return config?.output_dir ?? process.env.OUTPUT_DIR ?? 'output';
}

function getConfigPath(): string {
  return process.env.CONFIG_PATH ?? 'config.yaml';
}

/**
 * Every :date route interpolates the param straight into a filename, so an unguarded
 * value escapes the output directory: `../../../secrets/token_calendar` resolves to the
 * Google OAuth refresh tokens, and the DELETE route removes any .json it can reach. These
 * routes are all date-keyed, so a strict YYYY-MM-DD check is both sufficient and free.
 * Returns true when it has already sent a 400.
 */
function rejectBadDate(req: express.Request, res: express.Response): boolean {
  const date = req.params.date;
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  res.status(400).json({ error: 'Invalid date, expected YYYY-MM-DD' });
  return true;
}

function rejectBadMonth(req: express.Request, res: express.Response): boolean {
  const month = req.query.month;
  if (month === undefined || (typeof month === 'string' && /^\d{4}-\d{2}$/.test(month))) {
    return false;
  }
  res.status(400).json({ error: 'Invalid month, expected YYYY-MM' });
  return true;
}

export function createApp(): express.Express {
  const app = express();
  app.use(express.json());

  // Serve static frontend
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const staticDir = join(__dirname, '..', 'web', 'dist');
  if (existsSync(staticDir)) {
    app.use(express.static(staticDir));
  }

  // ─── Setup ───────────────────────────────────────────────────────────────

  app.get('/api/setup/status', (_req, res) => {
    const configExists = existsSync(getConfigPath());
    const envExists = existsSync('.env');
    const hasApiKey = !!process.env.ANTHROPIC_API_KEY;
    res.json({ config_exists: configExists, env_exists: envExists, has_api_key: hasApiKey });
  });

  app.post('/api/setup', (req, res) => {
    try {
      const body = req.body as {
        model?: string;
        printer?: string;
        connectors?: Record<string, Record<string, unknown>>;
        context?: Record<string, string>;
        anthropic_api_key?: string;
      };

      // Build config object
      const config: Record<string, unknown> = {
        model: body.model ?? DEFAULT_MODEL,
        printer: body.printer ?? '',
        output_dir: 'output',
        credentials_dir: 'secrets',
        connectors: body.connectors ?? {},
        context: body.context ?? {},
      };

      const yamlStr = yaml.dump(config, { lineWidth: 120, noRefs: true });
      writeFileSync(getConfigPath(), yamlStr);

      // Append API key to .env if provided
      if (body.anthropic_api_key) {
        const envPath = '.env';
        const existing = existsSync(envPath) ? readFileSync(envPath, 'utf-8') : '';
        if (!existing.includes('ANTHROPIC_API_KEY=')) {
          const line = `ANTHROPIC_API_KEY=${body.anthropic_api_key}\n`;
          writeFileSync(envPath, existing + line);
          // Set it in the current process too
          process.env.ANTHROPIC_API_KEY = body.anthropic_api_key;
        }
      }

      res.json({ success: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  // ─── Health ────────────────────────────────────────────────────────────────

  // Liveness only: is the process up and serving. The container healthcheck
  // points here, and image updaters commonly roll back a container whose
  // healthcheck fails after an update — a printer out of paper must never roll
  // back a good image. Whether the brief was delivered is /api/status.
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      mode: process.env.MODE ?? 'headed_docker',
      // The household's date. The browser's own, in UTC, is tomorrow by evening.
      today: todayYmd(),
      started_at: startedAt,
      uptime_seconds: Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000),
      generating: isGenerating(),
      last_run: readStatus(getOutputDir()).last ?? null,
    });
  });

  // Delivery: did the household get its brief? 503 when the last scheduled run
  // failed to generate or print, or when a due run never happened — the cases
  // that went unnoticed for weeks while /api/health said "ok". Point an uptime
  // monitor here.
  app.get('/api/status', (_req, res) => {
    let config: CallsheetConfig = {};
    try {
      config = loadConfig(getConfigPath());
    } catch {
      /* no config: report on the status file alone */
    }
    const report = evaluateHealth(readStatus(getOutputDir(config)), expectedRunDate(config));
    const down = report.state === 'failed' || report.state === 'overdue';
    res.status(down ? 503 : 200).json({ ...report, generating: isGenerating() });
  });

  // ─── Briefs ────────────────────────────────────────────────────────────────

  app.get('/api/briefs', (_req, res) => {
    const outputDir = getOutputDir();
    try {
      const files = readdirSync(outputDir)
        .filter((f) => /^callsheet_\d{4}-\d{2}-\d{2}\.json$/.test(f))
        .sort()
        .reverse();

      const briefs = files.map((f) => {
        const date = f.replace('callsheet_', '').replace('.json', '');
        try {
          const data = JSON.parse(readFileSync(join(outputDir, f), 'utf-8')) as {
            title?: string;
            subtitle?: string;
            sections?: unknown[];
          };
          return {
            date,
            title: data.title ?? 'Untitled',
            subtitle: data.subtitle ?? null,
            sections: data.sections?.length ?? 0,
          };
        } catch {
          return { date, title: 'Untitled', subtitle: null, sections: 0 };
        }
      });

      res.json({ briefs });
    } catch {
      res.json({ briefs: [] });
    }
  });

  app.get('/api/briefs/:date', (req, res) => {
    if (rejectBadDate(req, res)) return;
    const outputDir = getOutputDir();
    const briefPath = join(outputDir, `callsheet_${req.params.date}.json`);

    if (!existsSync(briefPath)) {
      res.status(404).json({ error: `No brief found for ${req.params.date}` });
      return;
    }

    try {
      const data: unknown = JSON.parse(readFileSync(briefPath, 'utf-8'));
      res.json(data);
    } catch {
      res.status(500).json({ error: 'Failed to read brief' });
    }
  });

  app.get('/api/briefs/:date/pdf', (req, res) => {
    if (rejectBadDate(req, res)) return;
    const outputDir = getOutputDir();
    const pdfPath = join(outputDir, `callsheet_${req.params.date}.pdf`);

    if (!existsSync(pdfPath)) {
      res.status(404).json({ error: `No PDF found for ${req.params.date}` });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="callsheet_${req.params.date}.pdf"`);
    res.send(readFileSync(pdfPath));
  });

  app.post('/api/briefs/generate', async (_req, res) => {
    try {
      const config = loadConfig(getConfigPath());
      const result = await runExclusive(() =>
        runPipeline(config, { preview: true, trigger: 'dashboard' }),
      );
      if (result === null) {
        res.status(409).json({ error: 'Generation already in progress' });
        return;
      }

      res.json({
        success: true,
        date: todayYmd(config.timezone),
        title: result.brief.title,
        pdfPath: result.pdfPath,
        jsonPath: result.jsonPath,
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ success: false, error: message });
    }
  });

  // ─── Connectors ────────────────────────────────────────────────────────────

  app.get('/api/connectors', (_req, res) => {
    try {
      const config = loadConfig(getConfigPath());
      const registry = getRegistry();
      const connectorConfigs = config.connectors ?? {};

      const connectors = [...registry].map(([name, entry]) => {
        const connConfig = connectorConfigs[name];
        return {
          name,
          enabled: connConfig?.enabled !== false && connConfig !== undefined,
          has_auth: !!entry.auth,
          has_validate: !!entry.validate,
        };
      });

      res.json({ connectors });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/connectors/:name/test', (req, res) => {
    try {
      const config = loadConfig(getConfigPath());
      const registry = getRegistry();
      const entry = registry.get(req.params.name);

      if (!entry) {
        res.status(404).json({ error: `Unknown connector: ${req.params.name}` });
        return;
      }

      const connConfig = config.connectors?.[req.params.name] ?? {};
      const checks = entry.validate ? entry.validate(connConfig) : [];

      res.json({
        connector: req.params.name,
        checks: checks.map(([icon, msg, detail]) => ({ icon, message: msg, detail })),
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/connectors/:name', (req, res) => {
    try {
      const config = loadConfig(getConfigPath());
      const registry = getRegistry();
      const entry = registry.get(req.params.name);

      if (!entry) {
        res.status(404).json({ error: `Unknown connector: ${req.params.name}` });
        return;
      }

      const connConfig = config.connectors?.[req.params.name] ?? {};
      const checks = entry.validate ? entry.validate(connConfig) : [];

      // Redact sensitive config values
      const safeConfig: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(connConfig)) {
        if (/secret|token|password|key/i.test(key) && typeof val === 'string') {
          safeConfig[key] = '•••••';
        } else {
          safeConfig[key] = val;
        }
      }

      // Extract account names if present
      const accounts = Array.isArray(connConfig.accounts)
        ? (connConfig.accounts as GoogleAccount[]).map((a) => a.name)
        : null;

      res.json({
        name: req.params.name,
        enabled: connConfig?.enabled !== false && connConfig !== undefined,
        has_auth: !!entry.auth,
        has_validate: !!entry.validate,
        config: safeConfig,
        checks: checks.map(([icon, msg, detail]) => ({ icon, message: msg, detail })),
        accounts,
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/connectors/:name/auth', (req, res) => {
    try {
      const config = loadConfig(getConfigPath());
      const registry = getRegistry();
      const entry = registry.get(req.params.name);

      if (!entry?.authScopes || !entry.authTokenPrefix) {
        res.status(400).json({ error: `Connector ${req.params.name} does not support web auth` });
        return;
      }

      const connConfig = config.connectors?.[req.params.name] ?? {};
      const credsDir = (connConfig.credentials_dir as string) ?? 'secrets';
      const accountName = (req.body as { account?: string }).account;

      // Resolve credentials file for this account
      const accounts = (connConfig.accounts as GoogleAccount[] | undefined) ?? [];
      const matchedAcct = accountName
        ? accounts.find((a) => a.name.toLowerCase() === accountName.toLowerCase())
        : undefined;
      const credsFile = resolveCredsFile(matchedAcct, connConfig);

      const tokenFile = accountName
        ? `${entry.authTokenPrefix}_${accountName.toLowerCase()}.json`
        : `${entry.authTokenPrefix}.json`;

      // Clean up expired pending auths (> 5 min)
      const now = Date.now();
      for (const [key, val] of pendingOAuth) {
        if (now - val.createdAt > 300_000) pendingOAuth.delete(key);
      }

      const state = crypto.randomUUID();
      const { authUrl, oauth2, tokenPath } = buildAuthUrl(
        credsDir,
        entry.authScopes,
        tokenFile,
        'http://localhost:3000/oauth2callback',
        credsFile,
      );

      pendingOAuth.set(state, {
        oauth2,
        tokenPath,
        connectorName: req.params.name,
        createdAt: now,
      });

      // Append state to the auth URL
      const url = new URL(authUrl);
      url.searchParams.set('state', state);

      res.json({ auth_url: url.toString() });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  app.get('/oauth2callback', async (req, res) => {
    const code = req.query.code as string | undefined;
    const state = req.query.state as string | undefined;

    if (!code || !state) {
      res.status(400).send('Missing code or state parameter.');
      return;
    }

    const pending = pendingOAuth.get(state);
    if (!pending) {
      res.status(400).send('Unknown or expired auth session.');
      return;
    }

    try {
      await exchangeCodeAndSave(pending.oauth2, code, pending.tokenPath);
      pendingOAuth.delete(state);
      res.send(
        '<!DOCTYPE html><html lang="en" data-accent="cobalt">' +
          '<head><meta name="viewport" content="width=device-width, initial-scale=1.0">' +
          '<title>Callsheet</title><link rel="stylesheet" href="/styles.css"></head>' +
          '<body><main class="ss-empty"><h2>Authorization complete.</h2>' +
          '<p>You can close this window and return to the dashboard.</p></main>' +
          '<script>window.close()</script>' +
          '</body></html>',
      );
    } catch (e) {
      pendingOAuth.delete(state);
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).type('text/plain').send(`Auth failed: ${message}`);
    }
  });

  // ─── Config ────────────────────────────────────────────────────────────────

  app.get('/api/config', (_req, res) => {
    try {
      const raw = readFileSync(getConfigPath(), 'utf-8');
      const config = yaml.load(raw);
      res.json(config);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/config', (req, res) => {
    try {
      const yamlStr = yaml.dump(req.body, { lineWidth: 120, noRefs: true });
      writeFileSync(getConfigPath(), yamlStr);
      res.json({ success: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  // ─── Memory ────────────────────────────────────────────────────────────────

  app.get('/api/memory', (_req, res) => {
    const memDir = join(getOutputDir(), 'memory');

    if (!existsSync(memDir)) {
      res.json({ memories: [] });
      return;
    }

    try {
      const files = readdirSync(memDir)
        .filter((f) => f.startsWith('memory_') && f.endsWith('.json'))
        .sort()
        .reverse();

      const memories = files.map((f) => {
        try {
          const mem = JSON.parse(readFileSync(join(memDir, f), 'utf-8')) as DailyMemory;
          // Insights carry an expiry date since they became objects; the page
          // shows text, and an object in its place took the whole page down.
          return {
            date: mem.date,
            insights: (mem.insights ?? []).map((i) =>
              typeof i === 'string' ? i : `${i.fact} (until ${i.until})`,
            ),
          };
        } catch {
          return { date: f.replace('memory_', '').replace('.json', ''), insights: [] };
        }
      });

      res.json({ memories });
    } catch {
      res.json({ memories: [] });
    }
  });

  app.delete('/api/memory/:date', (req, res) => {
    if (rejectBadDate(req, res)) return;
    const memPath = join(getOutputDir(), 'memory', `memory_${req.params.date}.json`);

    if (!existsSync(memPath)) {
      res.status(404).json({ error: `No memory found for ${req.params.date}` });
      return;
    }

    try {
      unlinkSync(memPath);
      res.json({ success: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  // ─── Schedule ──────────────────────────────────────────────────────────────

  app.get('/api/schedule', (_req, res) => {
    res.json({
      cron: process.env.CRON_SCHEDULE ?? '30 6 * * *',
      timezone: process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  });

  // ─── Usage ─────────────────────────────────────────────────────────────────

  app.get('/api/usage', (req, res) => {
    if (rejectBadMonth(req, res)) return;
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const outputDir = getOutputDir();

    try {
      const summary = getUsageSummary(outputDir, month);
      res.json(summary);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/usage/history', (req, res) => {
    if (rejectBadMonth(req, res)) return;
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const outputDir = getOutputDir();

    try {
      const data = getMonthlyUsageData(outputDir, month);
      res.json(data);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  // ─── Logs ──────────────────────────────────────────────────────────────────

  app.get('/api/logs', (req, res) => {
    const outputDir = getOutputDir();
    const logPath = join(outputDir, 'cron.log');
    const lines = typeof req.query.lines === 'string' ? parseInt(req.query.lines, 10) : 100;

    if (!existsSync(logPath)) {
      res.json({ lines: [], total: 0 });
      return;
    }

    try {
      const content = readFileSync(logPath, 'utf-8');
      const allLines = content.split('\n').filter(Boolean);
      res.json({
        lines: allLines.slice(-lines),
        total: allLines.length,
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      res.status(500).json({ error: message });
    }
  });

  // ─── SPA fallback ──────────────────────────────────────────────────────────

  app.get('/{*path}', (_req, res) => {
    const indexPath = join(staticDir, 'index.html');
    if (existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(200).send('Callsheet API is running. Frontend not built yet.');
    }
  });

  return app;
}

export function startServer(port: number = parseInt(process.env.PORT ?? '3000', 10)): Server {
  const app = createApp();
  return app.listen(port, () => {
    console.log(`[server] Dashboard running at http://localhost:${port}`);
  });
}
