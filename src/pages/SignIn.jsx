import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Field, Page, Status } from '../components/ui';
import { api } from '../lib/api';
import { takeReturn, useAuth } from '../lib/auth';

function SignIn() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { verify } = useAuth();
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
      .then(() => navigate(takeReturn(), { replace: true }))
      .catch((failure) => {
        setError(failure.message);
        navigate('/sign-in', { replace: true });
      });
  }, [token, verify, navigate]);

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
    <Page title="Sign in" intro="No password needed. We will email you a link.">
      <form onSubmit={submit} className="max-w-md space-y-5">
        <Field label="Email" name="email" type="email" required autoComplete="email" error={error}
          hint="Members use their UIU address. Alumni use the address on their profile." />
        <Button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Email me a link'}</Button>
      </form>
    </Page>
  );
}

export default SignIn;
