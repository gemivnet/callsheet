/**
 * Process-level error guards.
 *
 * @actual-app/api runs background work whose failures surface as unhandled
 * rejections, outside any promise this project awaits. Node ends the process on
 * one. The command line had these guards from the start; the Docker entrypoint
 * did not, so the same error there would kill the container in the middle of a
 * run, and the start-up catch-up would begin the run again.
 */
import { formatUnknownError, runtimeErrors } from './core.js';

/** Log stray async errors and hand them to the brief instead of dying on them. */
export function installProcessGuards(): void {
  process.on('unhandledRejection', (reason) => {
    const msg = formatUnknownError(reason);
    console.error(`[unhandled rejection] ${msg}`);
    runtimeErrors.add('unhandled_rejection', msg);
  });
  process.on('uncaughtException', (err) => {
    const msg = err?.message ?? '';
    if (
      msg.includes('Cannot read properties of null') ||
      err?.stack?.includes('bundle.api.js') ||
      err?.stack?.includes('@actual-app')
    ) {
      console.error(`[suppressed async error] ${msg}`);
      runtimeErrors.add('actual_budget (background)', msg);
    } else {
      // Log and exit cleanly — re-throwing inside uncaughtException causes
      // Node to abort immediately without running finally blocks.
      console.error(`[fatal uncaught exception] ${err?.stack ?? msg}`);
      process.exit(1);
    }
  });
}
