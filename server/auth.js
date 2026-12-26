// Passwordless sign-in: a single-use link is emailed, and opening it starts a session.
// Only hashes of tokens are stored, so a leaked database cannot be used to sign in.
import { createHash, randomBytes } from 'node:crypto';
import { query } from './db.js';

export const SESSION_DAYS = 30;
const LINK_MINUTES = 15;

const hash = (value) => createHash('sha256').update(value).digest('hex');
const newToken = () => randomBytes(32).toString('base64url');

export const isUiuEmail = (email) => /@([a-z0-9-]+\.)*uiu\.ac\.bd$/.test(email);

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((entry) => entry.trim()).filter(Boolean);

export const isAdmin = (email) => adminEmails().includes(email);

/** Members are UIU address holders; alumni sign in with the address on their profile. */
export async function maySignIn(email) {
  if (isUiuEmail(email) || isAdmin(email)) return true;
  const rows = await query(`select 1 from alumni where email = $1 and status in ('pending', 'verified')`, [email]);
  return rows.length > 0;
}

export async function createLoginToken(email) {
  const token = newToken();
  await query(
    `insert into login_tokens (token_hash, email, expires_at)
     values ($1, $2, now() + make_interval(mins => $3))`,
    [hash(token), email, LINK_MINUTES],
  );
  return token;
}

export async function createSession(email) {
  const session = newToken();
  await query(
    `insert into sessions (token_hash, email, expires_at)
     values ($1, $2, now() + make_interval(days => $3))`,
    [hash(session), email, SESSION_DAYS],
  );
  return session;
}

/** Exchanges a sign-in link for a session. Returns null if the link is unknown, used or expired. */
export async function redeemLoginToken(token) {
  const [row] = await query(
    `update login_tokens set used_at = now()
     where token_hash = $1 and used_at is null and expires_at > now()
     returning email`,
    [hash(token)],
  );
  return row ? createSession(row.email) : null;
}

export async function findUser(session) {
  if (!session) return null;
  const [row] = await query(
    `select s.email, a.id as alumni_id, a.name, a.status as alumni_status
     from sessions s left join alumni a on a.email = s.email
     where s.token_hash = $1 and s.expires_at > now()`,
    [hash(session)],
  );
  if (!row) return null;
  return {
    email: row.email,
    name: row.name,
    alumniId: row.alumni_id,
    alumniStatus: row.alumni_status,
    isMember: isUiuEmail(row.email),
    isAdmin: isAdmin(row.email),
  };
}

export async function endSession(session) {
  if (session) await query('delete from sessions where token_hash = $1', [hash(session)]);
}

/** Records a hit and reports whether the caller has gone over `max` within `minutes`. */
export async function overLimit(key, max, minutes) {
  const hashed = hash(key);
  await query('insert into rate_hits (key) values ($1)', [hashed]);
  const [row] = await query(
    `select count(*)::int as hits from rate_hits
     where key = $1 and hit_at > now() - make_interval(mins => $2)`,
    [hashed, minutes],
  );
  return row.hits > max;
}

export async function deleteExpired() {
  await query('delete from login_tokens where expires_at < now()');
  await query('delete from sessions where expires_at < now()');
  await query(`delete from rate_hits where hit_at < now() - interval '1 day'`);
}
