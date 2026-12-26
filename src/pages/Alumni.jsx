import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AlumniCard from '../components/AlumniCard';
import ProfileFields from '../components/ProfileFields';
import { Button, Checkbox, Dialog, Field, Page, Status } from '../components/ui';
import { ApiError, api, useApi } from '../lib/api';
import { eventDay } from '../lib/dates';
import { readProfileForm } from '../lib/profileForm';

function JoinForm({ onSent }) {
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true);
    setError(null);
    try {
      await api('/alumni', {
        method: 'POST',
        body: { ...readProfileForm(form), name: data.get('name'), email: data.get('email'), consent: data.has('consent') },
      });
      onSent();
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(failure);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="Full name" name="name" required maxLength={100} autoComplete="name" error={error?.fields.name} />
      <Field label="Email" name="email" type="email" required autoComplete="email" error={error?.fields.email}
        hint="Never shown publicly. You will use it to sign in." />
      <ProfileFields errors={error?.fields} />
      <Checkbox name="consent" required error={error?.fields.consent}
        label="I am a UIU graduate, and SIAS may publish this profile on its website" />
      {error && <p role="alert" className="font-semibold text-danger">{error.message}</p>}
      <Button type="submit" disabled={saving}>{saving ? 'Sending…' : 'Send for review'}</Button>
    </form>
  );
}

function Alumni() {
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get('q') || '');
  const [bookableOnly, setBookableOnly] = useState(false);
  const [dialog, setDialog] = useState(null); // null, 'form' or 'sent'
  const { data, error, loading, reload } = useApi('/alumni');

  const term = filter.trim().toLowerCase();
  const people = (data?.items || []).filter((person) =>
    (!bookableOnly || person.acceptsSessions)
    && [person.name, person.headline, person.education, person.location, ...person.topics]
      .some((value) => value?.toLowerCase().includes(term)));

  return (
    <Page title="Alumni" intro="UIU graduates around the world. Members can book a one-to-one session with anyone who offers times here.">
      <div className="mb-8 flex flex-wrap items-end gap-x-8 gap-y-5">
        <Field label="Search by name, job, place or topic" type="search" value={filter}
          onChange={(event) => setFilter(event.target.value)} className="w-full max-w-md" />
        <div className="pb-2">
          <Checkbox label="Only alumni I can book here" checked={bookableOnly}
            onChange={(event) => setBookableOnly(event.target.checked)} />
        </div>
      </div>

      <Status loading={loading} error={error?.message} onRetry={reload} />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {people.map((person) => <AlumniCard key={person.id} person={person} />)}
      </div>
      {data && people.length === 0 && (
        <Status empty={bookableOnly
          ? 'No alumni match who offer sessions here yet. Clear the filter to see everyone.'
          : 'No alumni match. Try a different word.'} />
      )}
      {data?.syncedAt && (
        <p className="mt-6 text-sm text-muted">
          Includes profiles shown publicly on the UIU alumni portal, last updated {eventDay(data.syncedAt)}.
        </p>
      )}

      <section className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-slate p-8 text-white">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold">Are you a UIU graduate?</h2>
          <p className="mt-2">Add your profile and offer a few times. SIAS checks each profile before it goes live.</p>
        </div>
        <Button variant="white" onClick={() => setDialog('form')}>Add your profile</Button>
      </section>

      <Dialog open={dialog !== null} onClose={() => setDialog(null)} title={dialog === 'sent' ? 'Sent for review' : 'Add your profile'}>
        {dialog === 'sent'
          ? (
            <p>
              SIAS will check your details and email you when your profile is live. Then you can sign in and add times.
              If you already had a profile with this email, nothing has changed: sign in to update it.
            </p>
          )
          : <JoinForm onSent={() => setDialog('sent')} />}
      </Dialog>
    </Page>
  );
}

export default Alumni;
