import { neon } from '@neondatabase/serverless';
import { SCHEMA } from './schema.js';

// Every module talks to Postgres through `query(text, params) -> rows`, or `transaction` for
// statements that must run together.
// Production uses Neon over HTTP; development and tests inject PGlite (see devDatabase.js).
let runQuery = null;
let runTransaction = null;

export function setDatabase({ query: queryFn, transaction: transactionFn }) {
  runQuery = queryFn;
  runTransaction = transactionFn;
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

function connect() {
  if (runQuery) return;
  if (!process.env.DATABASE_URL) throw new DatabaseNotConfiguredError();
  const sql = neon(process.env.DATABASE_URL);
  setDatabase({
    query: (text, params) => sql.query(text, params),
    transaction: (statements) => sql.transaction(statements.map(([text, params]) => sql.query(text, params))),
  });
}

export async function query(text, params = []) {
  connect();
  return runQuery(text, params);
}

/** Runs [text, params] pairs in order, all or nothing. Returns the rows of each. */
export async function transaction(statements) {
  connect();
  return runTransaction(statements);
}

export async function migrate() {
  for (const statement of SCHEMA) await query(statement);
}
