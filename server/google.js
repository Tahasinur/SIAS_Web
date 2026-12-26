// Sign in with Google: OAuth 2.0 authorization code flow with PKCE.
// https://developers.google.com/identity/openid-connect/openid-connect
import { createHash, randomBytes } from 'node:crypto';

const random = () => randomBytes(32).toString('base64url');

export const isGoogleConfigured = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/** Returns the Google page to open, and the values to keep in a cookie until the visitor returns. */
export function startGoogleSignIn(redirectUri) {
  const pending = { state: random(), nonce: random(), verifier: random() };
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email',
    state: pending.state,
    nonce: pending.nonce,
    code_challenge: createHash('sha256').update(pending.verifier).digest('base64url'),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  return { url: url.href, pending };
}

/** Swaps the code for the visitor's email address. Throws if anything about the answer is wrong. */
export async function finishGoogleSignIn({ code, redirectUri, pending }) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      code_verifier: pending.verifier,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Google token exchange responded ${response.status}`);

  // The token comes straight from Google over HTTPS, so its claims are checked but not its signature.
  const { id_token: idToken } = await response.json();
  const claims = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString());
  const valid = ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss)
    && claims.aud === process.env.GOOGLE_CLIENT_ID
    && claims.nonce === pending.nonce
    && claims.exp * 1000 > Date.now();
  if (!valid) throw new Error('Google returned an ID token that was not meant for this sign-in');

  // Google vouches for an address only if it runs the mailbox: Gmail, or a Workspace domain ("hd").
  // Any other address may have changed hands since the Google account was made.
  const email = String(claims.email).toLowerCase();
  const runByGoogle = email.endsWith('@gmail.com') || Boolean(claims.hd);
  return claims.email_verified === true && runByGoogle ? email : null;
}
