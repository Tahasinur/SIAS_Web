// Development and test only: an in-process Postgres, so no cloud database is needed locally.
// Never import this from app.js, or it would be bundled into the production function.
import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { migrate, setDatabase } from './db.js';

export async function useLocalDatabase(dataDir) {
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const db = new PGlite(dataDir);
  setDatabase(async (text, params) => (await db.query(text, params)).rows);
  await migrate();
  return db;
}
