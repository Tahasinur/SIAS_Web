import { neon } from '@neondatabase/serverless';
import { SCHEMA } from './schema.js';

// Every module talks to Postgres through `query(text, params) -> rows`.
// Production uses Neon over HTTP; development and tests inject PGlite (see devDatabase.js).
let runQuery = null;

export function setDatabase(fn) {
  runQuery = fn;
}

export function isDatabaseConfigured() {
  return Boolean(runQuery || process.env.DATABASE_URL);
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('DATABASE_URL is not set');
    this.name = 'DatabaseNotConfiguredError';
  }
}

export async function query(text, params = []) {
  if (!runQuery) {
    if (!process.env.DATABASE_URL) throw new DatabaseNotConfiguredError();
    const sql = neon(process.env.DATABASE_URL);
    runQuery = (t, p) => sql.query(t, p);
  }
  return runQuery(text, params);
}

export async function migrate() {
  for (const statement of SCHEMA) await query(statement);
}
