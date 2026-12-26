// Cloudflare entry point. wrangler.jsonc sends /api/* here and serves everything else from dist/.
import app from './app.js';
import { runSync } from './sync.js';

export default {
  fetch: (request) => app.fetch(request),

  // Daily. News and events refresh themselves when visited, so only alumni need the schedule,
  // which also keeps the job within the free plan's processing limit.
  async scheduled() {
    const results = await runSync(['alumni', 'cleanup']);
    const failed = Object.entries(results).filter(([, result]) => !result.ok);
    if (failed.length > 0) throw new Error(`Daily sync failed: ${JSON.stringify(failed)}`);
  },
};
