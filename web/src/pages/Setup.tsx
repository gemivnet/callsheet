import React, { useState } from 'react';
import { Button, Field, KeyValue, PageHeader, Panel, Steps, Tag } from 'stylesheet/react';

interface Props {
  onComplete: () => void;
}

type Step = 'welcome' | 'api-key' | 'model' | 'connectors' | 'context' | 'review';

const STEPS: Step[] = ['welcome', 'api-key', 'model', 'connectors', 'context', 'review'];

/** Names shown above each step after the welcome page. */
const STEP_LABELS = ['API key', 'Model', 'Connectors', 'Context', 'Review'];

const CONNECTOR_INFO: {
  key: string;
  label: string;
  description: string;
  auth: string;
  fields?: { key: string; label: string; placeholder: string; type?: string }[];
}[] = [
  {
    key: 'weather',
    label: 'Weather',
    description: 'Daily forecast via National Weather Service (US only)',
    auth: 'None',
    fields: [
      { key: 'location', label: 'Location name', placeholder: 'Denver, CO' },
      { key: 'lat', label: 'Latitude', placeholder: '39.7392', type: 'number' },
      { key: 'lon', label: 'Longitude', placeholder: '-104.9903', type: 'number' },
    ],
  },
  {
    key: 'todoist',
    label: 'Todoist',
    description: 'Tasks, inbox, and upcoming items',
    auth: 'API token',
    fields: [
      { key: 'account_name', label: 'Account name', placeholder: 'Your Name' },
      { key: 'token', label: 'API token', placeholder: 'Paste from Todoist settings' },
    ],
  },
  {
    key: 'google_calendar',
    label: 'Google Calendar',
    description: "Today's events + 7-day lookahead",
    auth: 'Google OAuth (set up after wizard)',
    fields: [{ key: 'account_name', label: 'Account name', placeholder: 'Your Name' }],
  },
  {
    key: 'gmail',
    label: 'Gmail',
    description: 'Scans recent emails for actionable signals',
    auth: 'Google OAuth (set up after wizard)',
    fields: [{ key: 'account_name', label: 'Account name', placeholder: 'Your Name' }],
  },
  {
    key: 'market',
    label: 'Market',
    description: 'Stock/fund daily snapshot + news',
    auth: 'None',
    fields: [
      { key: 'symbols', label: 'Ticker symbols (comma-separated)', placeholder: 'VTSAX, VTI' },
    ],
  },
  {
    key: 'aviation_weather',
    label: 'Aviation Weather',
    description: 'METAR/TAF for nearby airports (for pilots)',
    auth: 'None',
    fields: [
      {
        key: 'stations',
        label: 'ICAO station codes (comma-separated)',
        placeholder: 'KDEN, KBJC',
      },
    ],
  },
  {
    key: 'home_assistant',
    label: 'Home Assistant',
    description: 'Smart home sensor states + anomalies',
    auth: 'Long-lived access token',
    fields: [
      { key: 'url', label: 'HA URL', placeholder: 'http://homeassistant.local:8123' },
      { key: 'token', label: 'Long-lived access token', placeholder: 'Paste from HA profile' },
    ],
  },
  {
    key: 'actual_budget',
    label: 'Actual Budget',
    description: 'Recent transactions, spending, budget alerts',
    auth: 'Server password',
    fields: [
      { key: 'server_url', label: 'Server URL', placeholder: 'https://budget.example.com/budget' },
      { key: 'password', label: 'Server password', placeholder: '' },
      { key: 'sync_id', label: 'Sync ID', placeholder: 'From Actual Budget settings' },
    ],
  },
];

const MODELS = [
  {
    id: 'claude-sonnet-5-5',
    name: 'Sonnet 5.5',
    description:
      'Fast and capable. Roughly $0.10-0.30/day depending on how busy the household is. Right for most households.',
  },
  {
    id: 'claude-opus-5-5',
    name: 'Opus 5.5',
    description:
      'Deeper reasoning, better cross-referencing. Roughly twice the cost of Sonnet 5.5.',
  },
];

export function Setup({ onComplete }: Props) {
  const [step, setStep] = useState<Step>('welcome');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('claude-sonnet-5-5');
  const [enabledConnectors, setEnabledConnectors] = useState<Set<string>>(new Set());
  const [connectorFields, setConnectorFields] = useState<Record<string, Record<string, string>>>(
    {},
  );
  const [context, setContext] = useState<Record<string, string>>({ people: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stepIndex = STEPS.indexOf(step);

  const toggleConnector = (key: string) => {
    setEnabledConnectors((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const setField = (connector: string, field: string, value: string) => {
    setConnectorFields((prev) => ({
      ...prev,
      [connector]: { ...prev[connector], [field]: value },
    }));
  };

  const setContextField = (key: string, value: string) => {
    setContext((prev) => ({ ...prev, [key]: value }));
  };

  const addContextField = () => {
    const key = `custom_${Object.keys(context).length}`;
    setContext((prev) => ({ ...prev, [key]: '' }));
  };

  const removeContextField = (key: string) => {
    setContext((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const buildConfig = () => {
    const connectors: Record<string, Record<string, unknown>> = {};

    for (const key of enabledConnectors) {
      const fields = connectorFields[key] ?? {};
      const conn: Record<string, unknown> = { enabled: true };

      switch (key) {
        case 'weather':
          conn.location = fields.location ?? '';
          conn.lat = parseFloat(fields.lat ?? '0') || 0;
          conn.lon = parseFloat(fields.lon ?? '0') || 0;
          break;
        case 'todoist':
          conn.accounts = [
            { name: fields.account_name ?? 'Default', token_env: 'TODOIST_TOKEN_1' },
          ];
          break;
        case 'google_calendar':
          conn.credentials_dir = 'secrets';
          conn.credentials_file = 'credentials.json';
          conn.lookahead_days = 7;
          conn.accounts = [{ name: fields.account_name ?? 'Default', calendar_ids: ['primary'] }];
          break;
        case 'gmail':
          conn.credentials_dir = 'secrets';
          conn.credentials_file = 'credentials.json';
          conn.query = 'newer_than:2d -category:promotions -category:social';
          conn.max_messages = 25;
          if (fields.account_name) {
            conn.accounts = [{ name: fields.account_name }];
          }
          break;
        case 'market':
          conn.symbols = (fields.symbols ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          break;
        case 'aviation_weather':
          conn.stations = (fields.stations ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          break;
        case 'home_assistant':
          conn.url = fields.url ?? '';
          conn.token_env = 'HA_TOKEN';
          conn.entities = [];
          break;
        case 'actual_budget':
          conn.server_url = fields.server_url ?? '';
          conn.password_env = 'ACTUAL_BUDGET_PASSWORD';
          conn.sync_id = fields.sync_id ?? '';
          conn.lookback_days = 7;
          break;
      }

      connectors[key] = conn;
    }

    // Filter out empty context entries
    const cleanContext: Record<string, string> = {};
    for (const [k, v] of Object.entries(context)) {
      if (v.trim()) cleanContext[k] = v.trim();
    }

    return { model, connectors, context: cleanContext, anthropic_api_key: apiKey || undefined };
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildConfig()),
      });
      const data = await res.json();
      if (data.success) {
        onComplete();
      } else {
        setError(data.error ?? 'Failed to save configuration');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setSaving(false);
    }
  };

  const filled = Object.entries(context).filter(([, v]) => v.trim());

  return (
    <div className="cs-setup">
      {/* Progress */}
      {step !== 'welcome' && (
        <div className="cs-steps">
          <Steps label="Setup progress" steps={STEP_LABELS} current={stepIndex - 1} />
        </div>
      )}

      {/* Welcome */}
      {step === 'welcome' && (
        <div className="ss-stack">
          <PageHeader title="Welcome to Callsheet" />
          <p>
            This wizard will walk you through creating your configuration. You'll set up your API
            key, choose a model, enable connectors, and add household context.
          </p>
          <p>You can always change these settings later from the Config page.</p>
          <Button variant="primary" className="cs-start" onClick={() => setStep('api-key')}>
            Get Started
          </Button>
        </div>
      )}

      {/* API Key */}
      {step === 'api-key' && (
        <div className="ss-stack">
          <PageHeader title="Anthropic API Key">
            Sign up at{' '}
            <a
              className="ss-link"
              href="https://console.anthropic.com"
              target="_blank"
              rel="noreferrer"
            >
              console.anthropic.com
            </a>{' '}
            and add credits ($5 covers months of daily briefs).
          </PageHeader>
          <input
            type="password"
            className="ss-input"
            aria-label="Anthropic API Key"
            placeholder="sk-ant-api03-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <p className="ss-hint">
            Stored in .env, never committed to git. You can also set this manually later.
          </p>
        </div>
      )}

      {/* Model */}
      {step === 'model' && (
        <div className="ss-stack">
          <PageHeader title="Choose a Model" />
          {MODELS.map((m) => (
            <label
              key={m.id}
              className={`ss-btn ss-choice cs-choice ${model === m.id ? 'ss-picked' : ''}`}
            >
              <input
                type="radio"
                name="model"
                className="ss-sr"
                value={m.id}
                checked={model === m.id}
                onChange={(e) => setModel(e.target.value)}
              />
              <strong>{m.name}</strong>
              <span className="ss-muted">{m.description}</span>
            </label>
          ))}
        </div>
      )}

      {/* Connectors */}
      {step === 'connectors' && (
        <div className="ss-stack">
          <PageHeader title="Enable Connectors">
            Pick the data sources you want. Start with 1-2 and add more later.
          </PageHeader>
          <Panel>
            <ul className="ss-rows cs-connectors">
              {CONNECTOR_INFO.map((conn) => (
                <li key={conn.key}>
                  <label className="ss-check cs-check-label">
                    <input
                      type="checkbox"
                      checked={enabledConnectors.has(conn.key)}
                      onChange={() => toggleConnector(conn.key)}
                    />
                    <span>
                      <strong>{conn.label}</strong>
                      <span className="ss-muted">{conn.description}</span>
                      <span className="ss-hint">Auth: {conn.auth}</span>
                    </span>
                  </label>
                  {enabledConnectors.has(conn.key) && conn.fields && (
                    <div className="ss-stack cs-fields">
                      {conn.fields.map((field) => (
                        <Field
                          key={field.key}
                          label={field.label}
                          type={field.type ?? 'text'}
                          placeholder={field.placeholder}
                          value={connectorFields[conn.key]?.[field.key] ?? ''}
                          onChange={(e) => setField(conn.key, field.key, e.target.value)}
                        />
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}

      {/* Context */}
      {step === 'context' && (
        <div className="ss-stack">
          <PageHeader title="Household Context">
            Tell Claude about your household so it can make smarter connections. Include names,
            schedules, deadlines, health needs — anything that helps personalize the brief.
          </PageHeader>
          {Object.entries(context).map(([key, val]) => (
            <div key={key} className="ss-field">
              <div className="cs-between">
                {key === 'people' ? (
                  <label className="ss-label" htmlFor="context-people">
                    People
                  </label>
                ) : (
                  <input
                    type="text"
                    className="ss-input"
                    aria-label="Label"
                    value={key.startsWith('custom_') ? '' : key}
                    placeholder="Label (e.g. work, health, travel)"
                    onChange={(e) => {
                      const newKey = e.target.value || key;
                      if (newKey !== key) {
                        setContext((prev) => {
                          const next: Record<string, string> = {};
                          for (const [k, v] of Object.entries(prev)) {
                            next[k === key ? newKey : k] = v;
                          }
                          return next;
                        });
                      }
                    }}
                  />
                )}
                {key !== 'people' && (
                  <Button variant="danger" size="sm" onClick={() => removeContextField(key)}>
                    Remove
                  </Button>
                )}
              </div>
              <textarea
                id={key === 'people' ? 'context-people' : undefined}
                className="ss-input"
                placeholder={
                  key === 'people'
                    ? 'Alex (32) and Jordan (30)'
                    : 'Describe this aspect of your household...'
                }
                value={val}
                onChange={(e) => setContextField(key, e.target.value)}
              />
            </div>
          ))}
          <Button icon="plus" className="cs-start" onClick={addContextField}>
            Add field
          </Button>
        </div>
      )}

      {/* Review */}
      {step === 'review' && (
        <div className="ss-stack">
          <PageHeader title="Review" />
          <Panel>
            <KeyValue
              rows={[
                ['Model', model.includes('sonnet') ? 'Sonnet' : 'Opus'],
                [
                  'API Key',
                  apiKey ? `${apiKey.slice(0, 12)}...` : 'Not set (set manually in .env)',
                ],
                [
                  'Connectors',
                  enabledConnectors.size === 0 ? (
                    <span className="ss-muted">None enabled</span>
                  ) : (
                    <span className="ss-row">
                      {[...enabledConnectors].map((c) => (
                        <Tag key={c}>{CONNECTOR_INFO.find((ci) => ci.key === c)?.label ?? c}</Tag>
                      ))}
                    </span>
                  ),
                ],
                [
                  'Household Context',
                  filled.length === 0 ? (
                    <span className="ss-muted">None added</span>
                  ) : (
                    <span className="ss-row">
                      {filled.map(([k]) => (
                        <Tag key={k}>{k}</Tag>
                      ))}
                    </span>
                  ),
                ],
              ]}
            />
          </Panel>

          {error && (
            <p className="ss-error" role="alert">
              {error}
            </p>
          )}

          <p className="ss-muted">
            This will create <code className="ss-mono">config.yaml</code>
            {apiKey ? ' and update ' : ''}
            {apiKey ? <code className="ss-mono">.env</code> : ''} in the project root.
            {enabledConnectors.has('google_calendar') || enabledConnectors.has('gmail')
              ? ' You can authorize Google connectors from the Connectors page after setup.'
              : ''}
          </p>
        </div>
      )}

      {/* Navigation */}
      {step !== 'welcome' && (
        <div className="cs-between cs-footer">
          <Button onClick={() => setStep(STEPS[stepIndex - 1])}>Back</Button>
          {step === 'review' ? (
            <Button variant="primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save & Finish'}
            </Button>
          ) : (
            <Button variant="primary" onClick={() => setStep(STEPS[stepIndex + 1])}>
              Continue
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
