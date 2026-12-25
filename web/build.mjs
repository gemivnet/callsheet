import { build, context } from 'esbuild';
import { cpSync, mkdirSync } from 'node:fs';

const isWatch = process.argv.includes('--watch');

const options = {
  entryPoints: ['web/src/index.tsx'],
  bundle: true,
  outfile: 'web/dist/app.js',
  format: 'esm',
  target: 'es2020',
  jsx: 'automatic',
  minify: !isWatch,
  sourcemap: isWatch,
  loader: { '.tsx': 'tsx', '.ts': 'ts', '.css': 'css' },
};

// Copy static files
mkdirSync('web/dist', { recursive: true });
cpSync('web/public/index.html', 'web/dist/index.html');

// The stylesheet is bundled so the shared design system is inlined into it.
const styles = {
  entryPoints: ['web/src/styles.css'],
  bundle: true,
  outfile: 'web/dist/styles.css',
  minify: !isWatch,
};

if (isWatch) {
  const ctx = await context(options);
  await ctx.watch();
  await (await context(styles)).watch();
  console.log('[esbuild] Watching for changes...');
} else {
  await build(options);
  await build(styles);
  console.log('[esbuild] Build complete.');
}
