import { isDatabaseConfigured, query } from '../db.js';

const FRESH_MS = 30 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 60 * 1000;

const memory = new Map(); // key -> { payload, fetchedAt }
const inFlight = new Map();
const failedAt = new Map();

async function readStored(key) {
  if (memory.has(key)) return memory.get(key);
  if (!isDatabaseConfigured()) return null;
  const [row] = await query('select payload, fetched_at from feed_cache where key = $1', [key]);
  return row ? { payload: row.payload, fetchedAt: new Date(row.fetched_at) } : null;
}

async function refresh(key, load) {
  const entry = { payload: await load(), fetchedAt: new Date() };
  memory.set(key, entry);
  failedAt.delete(key);
  if (isDatabaseConfigured()) {
    await query(
      `insert into feed_cache (key, payload, fetched_at) values ($1, $2::jsonb, $3)
       on conflict (key) do update set payload = excluded.payload, fetched_at = excluded.fetched_at`,
      [key, JSON.stringify(entry.payload), entry.fetchedAt.toISOString()],
    ).catch((error) => console.error(`Could not store feed ${key}:`, error.message));
  }
  return entry;
}

/**
 * Returns { items, fetchedAt, stale }. Refreshes copies older than 30 minutes; if the source site
 * is down or its layout changed, the last good copy is served and marked stale.
 */
export async function cachedFeed(key, load, { force = false } = {}) {
  const stored = await readStored(key).catch((error) => {
    console.error(`Could not read stored feed ${key}:`, error.message);
    return null;
  });
  const isFresh = stored && Date.now() - stored.fetchedAt.getTime() < FRESH_MS;
  const failedRecently = Date.now() - (failedAt.get(key) || 0) < RETRY_AFTER_FAILURE_MS;

  if (stored && !force && (isFresh || failedRecently)) {
    memory.set(key, stored);
    return { items: stored.payload, fetchedAt: stored.fetchedAt, stale: !isFresh };
  }

  // Concurrent requests share one upstream call.
  if (!inFlight.has(key)) inFlight.set(key, refresh(key, load).finally(() => inFlight.delete(key)));
  try {
    const entry = await inFlight.get(key);
    return { items: entry.payload, fetchedAt: entry.fetchedAt, stale: false };
  } catch (error) {
    failedAt.set(key, Date.now());
    console.error(`Feed ${key} failed:`, error.message);
    if (!stored) throw error;
    return { items: stored.payload, fetchedAt: stored.fetchedAt, stale: true };
  }
}

export function clearFeedMemory() {
  memory.clear();
  failedAt.clear();
}
