import React, { useEffect, useRef, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Field, Page, Status } from '../components/ui';
import { api, useApi } from '../lib/api';
import { takeReturn, useAuth } from '../lib/auth';

const GOOGLE_ERRORS = {
  google: 'Google sign-in did not finish. Try again, or get a link by email.',
  'not-allowed': 'That Google account is not a UIU address or on an alumni profile. Choose another account.',
};

function SignIn() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { user, verify } = useAuth();
  const [params] = useSearchParams();
  const { data: options } = useApi('/auth/options');
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const usedToken = useRef(null);
  const [sentTo, setSentTo] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // Links work once, so never send the same one twice (React runs effects twice in development).
    if (!token || usedToken.current === token) return;
    usedToken.current = token;
    verify(token)
      .catch((failure) => setError(failure.message))
      .finally(() => navigate('/sign-in', { replace: true }));
  }, [token, verify, navigate]);

  // Both ways of signing in end here: with a user, and no link left to use.
  useEffect(() => {
    if (user && !token) navigate(takeReturn(), { replace: true });
  }, [user, token, navigate]);

  const submit = async (event) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email').trim();
    setBusy(true);
    setError(null);
    try {
      await api('/auth/request', { method: 'POST', body: { email } });
      setSentTo(email);
    } catch (failure) {
      setError(failure.fields?.email || failure.message);
    }
    setBusy(false);
  };

  if (token) return <Page title="Signing in"><Status loading /></Page>;
  if (sentTo) {
    return (
      <Page title="Check your email">
        <p className="max-w-xl">
          If {sentTo} is a UIU address or belongs to an alumni profile, a sign-in link is on its way.
          It works once and expires in 15 minutes.
        </p>
        <Button variant="quiet" className="mt-4" onClick={() => setSentTo(null)}>Use a different address</Button>
      </Page>
    );
  }
  return (
    <Page title="Sign in" intro="Members use their UIU account. Alumni use the address on their profile. No password needed.">
      {GOOGLE_ERRORS[params.get('error')] && (
        <p role="alert" className="mb-6 max-w-md font-semibold text-danger">{GOOGLE_ERRORS[params.get('error')]}</p>
      )}
      {options?.google && (
        <div className="mb-10">
          <a href="/api/auth/google"
            className="inline-flex min-h-12 items-center gap-3 rounded-full border border-line px-6 font-semibold hover:bg-mist">
            <FcGoogle size={22} aria-hidden="true" />Sign in with Google
          </a>
          <h2 className="mt-10 text-xl font-bold">Or get a link by email</h2>
        </div>
      )}
      <form onSubmit={submit} className="max-w-md space-y-5">
        <Field label="Email" name="email" type="email" required autoComplete="email" error={error} />
        <Button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Email me a link'}</Button>
      </form>
      <p className="mt-8 max-w-md text-muted">
        We use your email address only to sign you in and run your sessions. Read the{' '}
        <Link to="/privacy" className="font-semibold text-navy underline underline-offset-4">privacy policy</Link>.
      </p>
    </Page>
  );
}

export default SignIn;
