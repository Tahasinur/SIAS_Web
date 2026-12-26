import React, { useState } from 'react';
import { Button, Page, Status } from '../components/ui';
import { api, useApi } from '../lib/api';
import { rememberReturn, useAuth } from '../lib/auth';
import { eventDay } from '../lib/dates';

const ACTIONS = {
  pending: [['verified', 'Verify and publish'], ['rejected', 'Reject']],
  verified: [['hidden', 'Hide']],
  rejected: [['verified', 'Verify and publish']],
  hidden: [['verified', 'Publish again']],
};

const SOURCES = {
  alumni: 'Alumni portal profiles',
  'uiu.news': 'UIU news',
  'uiu.notices': 'UIU notices',
  'uiu.events': 'UIU events',
  'ciac.news': 'CIAC news',
  'ciac.events': 'CIAC events',
  'ciac.team': 'CIAC team',
  cleanup: 'Expired sign-in links removed',
};

function Review() {
  const { data, error, loading, reload } = useApi('/admin/alumni');
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(null);

  const run = async (path, body, onDone) => {
    setBusy(true);
    setProblem(null);
    try {
      onDone(await api(path, { method: 'POST', body }));
    } catch (failure) {
      setProblem(failure.message);
    }
    setBusy(false);
  };

  const updateAll = async () => {
    setBusy(true);
    const entries = await Promise.all(Object.keys(SOURCES).map(async (name) => {
      const result = await api(`/admin/sync/${name}`, { method: 'POST', body: {} })
        .catch((failure) => ({ ok: false, error: failure.message }));
      return [name, result];
    }));
    setResults(Object.fromEntries(entries));
    setBusy(false);
  };

  return (
    <>
      <section className="mb-12 rounded-3xl bg-mist p-6">
        <h2 className="text-xl font-bold">Content from UIU, CIAC and the alumni portal</h2>
        <p className="mt-1 text-muted">Updates every night. Run it now to pick up changes straight away.</p>
        <Button className="mt-4" disabled={busy} onClick={updateAll}>
          {busy ? 'Working…' : 'Update now'}
        </Button>
        {results && (
          <ul className="mt-4" role="status">
            {Object.entries(results).map(([name, result]) => (
              <li key={name} className={result.ok ? '' : 'font-semibold text-danger'}>
                {SOURCES[name]}: {result.ok ? result.synced ?? result.items ?? 'done' : result.error}
              </li>
            ))}
          </ul>
        )}
      </section>

      <h2 className="mb-5 text-2xl font-bold">Alumni profiles</h2>
      {problem && <p role="alert" className="mb-5 font-semibold text-danger">{problem}</p>}
      <Status loading={loading} error={error?.message} onRetry={reload} empty={data?.items.length === 0 && 'No profiles submitted yet.'} />
      <ul className="grid gap-5 lg:grid-cols-2">
        {data?.items.map((person) => (
          <li key={person.id} className="rounded-3xl bg-mist p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="text-xl font-bold">{person.name}</h3>
              <span className="font-semibold capitalize">{person.status}</span>
            </div>
            <p>{person.headline}</p>
            <p className="text-muted">{person.education}, {person.location}</p>
            <p className="text-muted">{person.email}, sent {eventDay(person.createdAt)}</p>
            <div className="mt-4 flex flex-wrap gap-4">
              {ACTIONS[person.status].map(([status, label], index) => (
                <Button key={status} variant={index === 0 ? 'navy' : 'quiet'} disabled={busy}
                  onClick={() => run(`/admin/alumni/${person.id}/status`, { status }, reload)}>{label}</Button>
              ))}
              {person.linkedinUrl && <Button variant="quiet" href={person.linkedinUrl}>LinkedIn</Button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Admin() {
  const { user, ready } = useAuth();
  return (
    <Page title="Review alumni" intro="Check that each person is a UIU graduate before you publish their profile.">
      {!ready && <Status loading />}
      {ready && !user && <Button to="/sign-in" onClick={() => rememberReturn('/admin')}>Sign in</Button>}
      {ready && user && !user.isAdmin && <Status error="This page is only for SIAS administrators." />}
      {user?.isAdmin && <Review />}
    </Page>
  );
}

export default Admin;
