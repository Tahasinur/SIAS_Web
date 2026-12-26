// Everything that copies outside content into the site, by name, so each part can run on its own.
import { syncPortalAlumni } from './alumni.js';
import { deleteExpired } from './auth.js';
import { cachedFeed } from './feeds/cache.js';
import { ciacFeeds } from './feeds/ciac.js';
import { uiuFeeds } from './feeds/uiu.js';

export const FEEDS = { uiu: uiuFeeds, ciac: ciacFeeds };

const JOBS = { alumni: () => syncPortalAlumni(), cleanup: () => deleteExpired() };
for (const [site, feeds] of Object.entries(FEEDS)) {
  for (const [name, load] of Object.entries(feeds)) {
    JOBS[`${site}.${name}`] = async () => {
      const feed = await cachedFeed(`${site}.${name}`, load, { force: true });
      if (feed.stale) throw new Error('Source unavailable; still serving the last good copy');
      return { items: feed.items.length };
    };
  }
}

export const isSyncJob = (name) => Object.hasOwn(JOBS, name);

export async function runSync(names = Object.keys(JOBS)) {
  const results = await Promise.allSettled(names.map((name) => JOBS[name]()));
  return Object.fromEntries(results.map((result, i) => [
    names[i],
    result.status === 'fulfilled' ? { ok: true, ...result.value } : { ok: false, error: result.reason.message },
  ]));
}
