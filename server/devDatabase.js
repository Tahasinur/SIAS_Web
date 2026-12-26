// Development and test only: an in-process Postgres, so no cloud database is needed locally.
// Never import this from app.js, or it would be bundled into the production function.
import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { migrate, setDatabase } from './db.js';

export async function useLocalDatabase(dataDir) {
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const db = new PGlite(dataDir);
  setDatabase({
    query: async (text, params) => (await db.query(text, params)).rows,
    transaction: (statements) => db.transaction(async (tx) => {
      const results = [];
      for (const [text, params] of statements) results.push((await tx.query(text, params)).rows);
      return results;
    }),
  });
  await migrate();
  return db;
}
