import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Avatar, Button, Field, Page, Status } from '../components/ui';
import { ApiError, api, useApi } from '../lib/api';
import { rememberReturn, useAuth } from '../lib/auth';
import { sessionDateTime, sessionDay, sessionTime, viewerTimeZone } from '../lib/dates';

function groupByDay(slots) {
  const days = new Map();
  for (const slot of slots) {
    const day = sessionDay(slot.startsAt);
    days.set(day, [...(days.get(day) || []), slot]);
  }
  return [...days];
}

function BookingForm({ slots, onBooked, onUnavailable }) {
  const { user } = useAuth();
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError(null);
    try {
      const { notified } = await api('/bookings', { method: 'POST', body });
      onBooked({ notified, slot: slots.find((slot) => slot.id === body.slotId) });
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(failure);
      setSaving(false);
      if (failure.status === 409) onUnavailable();
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset>
        <legend className="font-semibold">Choose a time ({viewerTimeZone} time)</legend>
        {groupByDay(slots).map(([day, times]) => (
          <div key={day} className="mt-4">
            <p className="text-muted">{day}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {times.map((slot) => (
                <label key={slot.id} className="cursor-pointer rounded-full border border-line bg-white px-5 py-2.5 font-semibold has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-[#f27920]">
                  <input type="radio" name="slotId" value={slot.id} required className="sr-only" />
                  {sessionTime(slot.startsAt)}, {slot.durationMinutes} min
                </label>
              ))}
            </div>
          </div>
        ))}
      </fieldset>
      <Field label="Your name" name="name" required maxLength={100} autoComplete="name"
        defaultValue={user.name || ''} error={error?.fields.name} />
      <Field label="What do you need help with?" name="topic" required maxLength={120}
        hint="For example: choosing a Master's in Germany" error={error?.fields.topic} />
      <Field label="Anything they should know first (optional)" name="message" as="textarea" rows={4} maxLength={1000}
        error={error?.fields.message} />
      {error && <p role="alert" className="font-semibold text-danger">{error.message}</p>}
      <Button type="submit" disabled={saving}>{saving ? 'Sending…' : 'Request session'}</Button>
    </form>
  );
}

function Booking({ alumnus, slots, reload }) {
  const { user, ready } = useAuth();
  const [booked, setBooked] = useState(null);

  if (booked) {
    return (
      <div role="status">
        <h2 className="text-2xl font-bold">Session requested</h2>
        <p className="mt-3">
          {alumnus.name} needs to confirm {sessionDateTime(booked.slot.startsAt)}.{' '}
          {booked.notified
            ? 'We will email you when they answer.'
            : 'We could not email them, but the request is saved and they will see it when they sign in.'}
        </p>
        <Button to="/sessions" className="mt-6">See my sessions</Button>
      </div>
    );
  }
  if (!alumnus.acceptsSessions) return <p>{alumnus.name} is not taking sessions at the moment.</p>;
  if (!ready) return <Status loading />;
  return (
    <>
      <h2 className="mb-5 text-2xl font-bold">Book a session</h2>
      {slots.length === 0 && <p>No open times right now. Check back soon, or choose another alumnus.</p>}
      {slots.length > 0 && user?.isMember && <BookingForm slots={slots} onBooked={setBooked} onUnavailable={reload} />}
      {slots.length > 0 && !user?.isMember && (
        <>
          <p>
            {slots.length} open {slots.length === 1 ? 'time' : 'times'}, starting {sessionDateTime(slots[0].startsAt)}.
            Sign in with your UIU email address to book.
          </p>
          <Button to="/sign-in" className="mt-5" onClick={() => rememberReturn(`/alumni/${alumnus.id}`)}>Sign in to book</Button>
        </>
      )}
    </>
  );
}

function AlumniProfile() {
  const { id } = useParams();
  const { data, error, loading, reload } = useApi(`/alumni/${encodeURIComponent(id)}`);
  if (!data) {
    return (
      <Page title={loading ? 'Alumni' : 'Profile not available'}>
        <Status loading={loading} error={error?.message} />
        {error && <Button to="/alumni" className="mt-6">See all alumni</Button>}
      </Page>
    );
  }
  const { alumnus, slots } = data;
  return (
    <Page title={alumnus.name} intro={alumnus.headline}>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Avatar name={alumnus.name} src={alumnus.photoUrl} className="size-40 bg-mist!" />
          <dl className="mt-6 space-y-4 [&_dt]:font-semibold [&_dd]:text-muted">
            {[['Education', alumnus.education], ['Lives in', alumnus.location], ['Can help with', alumnus.topics.join(', ')]]
              .filter(([, value]) => value)
              .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          {alumnus.story && <blockquote className="mt-6">{alumnus.story}</blockquote>}
          {alumnus.linkedinUrl && <Button variant="quiet" href={alumnus.linkedinUrl} className="mt-4">LinkedIn</Button>}
        </div>
        <div className="rounded-3xl bg-mist p-6 md:p-8">
          <Booking alumnus={alumnus} slots={slots} reload={reload} />
        </div>
      </div>
    </Page>
  );
}

export default AlumniProfile;
