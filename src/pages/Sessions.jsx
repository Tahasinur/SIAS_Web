import React, { useState } from 'react';
import ProfileFields from '../components/ProfileFields';
import { Button, Field, Page, Status } from '../components/ui';
import { ApiError, api, useApi } from '../lib/api';
import { rememberReturn, useAuth } from '../lib/auth';
import { sessionDateTime, viewerTimeZone } from '../lib/dates';
import { readProfileForm } from '../lib/profileForm';

const STATUS = {
  requested: 'Waiting for an answer',
  confirmed: 'Confirmed',
  declined: 'Declined',
  cancelled: 'Cancelled',
};

/** Runs an API call for a button or form, tracking progress and showing what went wrong. */
function useAction(onDone) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (path, options) => {
    setBusy(true);
    setError(null);
    try {
      await api(path, { method: 'POST', body: {}, ...options });
      onDone();
      return true;
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(failure);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { run, busy, error };
}

const ErrorLine = ({ error }) => error && <p role="alert" className="mt-3 font-semibold text-danger">{error.message}</p>;

function SessionCard({ booking, person, children, onChange, canCancel = true }) {
  const { run, busy, error } = useAction(onChange);
  const active = ['requested', 'confirmed'].includes(booking.status) && new Date(booking.startsAt) > new Date();
  return (
    <li className="rounded-3xl bg-mist p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-xl font-bold">{person}</h3>
        <p className="font-semibold">{STATUS[booking.status]}</p>
      </div>
      <p className="mt-1">{sessionDateTime(booking.startsAt)}, {booking.durationMinutes} min</p>
      <p className="mt-3">{booking.topic}</p>
      {booking.message && <p className="mt-1 whitespace-pre-line text-muted">{booking.message}</p>}
      {children}
      {active && canCancel && (
        <div className="mt-4 flex flex-wrap items-center gap-5">
          {booking.status === 'confirmed' && booking.meetingUrl && <Button href={booking.meetingUrl}>Join meeting</Button>}
          <Button variant="quiet" disabled={busy} onClick={() => run(`/bookings/${booking.id}/cancel`)}>Cancel session</Button>
        </div>
      )}
      <ErrorLine error={error} />
    </li>
  );
}

function Answer({ booking, onChange }) {
  const { run, busy, error } = useAction(onChange);
  const path = `/bookings/${booking.id}/respond`;
  const confirm = (event) => {
    event.preventDefault();
    run(path, { body: { action: 'confirm', meetingUrl: new FormData(event.currentTarget).get('meetingUrl') } });
  };
  return (
    <form onSubmit={confirm} className="mt-5 rounded-2xl bg-white p-5">
      <Field label="Meeting link" name="meetingUrl" type="url" required placeholder="https://"
        hint="Google Meet, Zoom or similar" error={error?.fields.meetingUrl} />
      <div className="mt-4 flex flex-wrap items-center gap-5">
        <Button type="submit" disabled={busy}>Confirm session</Button>
        <Button variant="quiet" disabled={busy} onClick={() => run(path, { body: { action: 'decline' } })}>Decline</Button>
      </div>
      {!error?.fields.meetingUrl && <ErrorLine error={error} />}
    </form>
  );
}

function Times({ slots, onChange }) {
  const { run, busy, error } = useAction(onChange);
  const add = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const added = await run('/alumni/me/slots', {
      body: { startsAt: new Date(data.get('startsAt')).toISOString(), durationMinutes: Number(data.get('durationMinutes')) },
    });
    if (added) form.reset();
  };
  return (
    <section className="mt-14">
      <h2 className="text-2xl font-bold">Times you offer</h2>
      <form onSubmit={add} className="mt-4 flex flex-wrap items-end gap-4">
        <Field label={`Starts at (${viewerTimeZone} time)`} name="startsAt" type="datetime-local" required error={error?.fields.startsAt} />
        <Field label="Length" name="durationMinutes" as="select" defaultValue="30">
          {[15, 30, 45, 60].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
        </Field>
        <Button type="submit" disabled={busy}>Add time</Button>
      </form>
      {!error?.fields.startsAt && <ErrorLine error={error} />}
      {slots.length === 0 && <p className="mt-5 text-muted">No upcoming times. Members can only book times you add here.</p>}
      <ul className="mt-5 divide-y divide-line/50">
        {slots.map((slot) => (
          <li key={slot.id} className="flex min-h-14 flex-wrap items-center justify-between gap-4 py-1">
            <span>{sessionDateTime(slot.startsAt)}, {slot.durationMinutes} min</span>
            {slot.hasBooking
              ? <span className="text-muted">Has a booking</span>
              : <Button variant="quiet" disabled={busy} onClick={() => run(`/alumni/me/slots/${slot.id}`, { method: 'DELETE' })}>Remove</Button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProfileEditor({ profile, onChange }) {
  const [saved, setSaved] = useState(false);
  const { run, busy, error } = useAction(onChange);
  const save = async (event) => {
    event.preventDefault();
    setSaved(false);
    setSaved(await run('/alumni/me', { method: 'PUT', body: readProfileForm(event.currentTarget) }));
  };
  return (
    <section className="mt-14">
      <h2 className="text-2xl font-bold">Your profile</h2>
      <form onSubmit={save} className="mt-5 max-w-xl space-y-5">
        <ProfileFields values={profile} errors={error?.fields} />
        <ErrorLine error={error} />
        <div className="flex items-center gap-4">
          <Button type="submit" disabled={busy}>Save profile</Button>
          <span role="status">{saved && 'Saved'}</span>
        </div>
      </form>
    </section>
  );
}

function AlumnusDashboard() {
  const { data, error, loading, reload } = useApi('/alumni/me');
  if (!data) return <Status loading={loading} error={error?.message} onRetry={reload} />;
  const { profile, slots, bookings } = data;
  return (
    <>
      {profile.status === 'pending' && (
        <p className="rounded-3xl bg-mist p-6">SIAS is reviewing your profile. You can add times once it is live.</p>
      )}
      {profile.status === 'verified' && (
        <>
          <h2 className="mb-5 text-2xl font-bold">Requests from members</h2>
          {bookings.length === 0 && <Status empty="No requests yet." />}
          <ul className="grid gap-5 lg:grid-cols-2">
            {bookings.map((booking) => (
              <SessionCard key={booking.id} booking={booking} person={booking.memberName} onChange={reload}
                canCancel={booking.status === 'confirmed'}>
                <p className="mt-1 text-sm text-muted">{booking.memberEmail}</p>
                {booking.status === 'requested' && new Date(booking.startsAt) > new Date() && <Answer booking={booking} onChange={reload} />}
              </SessionCard>
            ))}
          </ul>
          <Times slots={slots} onChange={reload} />
        </>
      )}
      <ProfileEditor profile={profile} onChange={reload} />
    </>
  );
}

function MemberSessions() {
  const { data, error, loading, reload } = useApi('/bookings');
  if (!data) return <Status loading={loading} error={error?.message} onRetry={reload} />;
  if (data.items.length === 0) {
    return (
      <>
        <Status empty="You have not booked a session yet." />
        <Button to="/alumni" className="mt-6">Find an alumnus</Button>
      </>
    );
  }
  return (
    <ul className="grid gap-5 lg:grid-cols-2">
      {data.items.map((booking) => <SessionCard key={booking.id} booking={booking} person={booking.alumniName} onChange={reload} />)}
    </ul>
  );
}

function Sessions() {
  const { user, ready, signOut } = useAuth();
  if (!ready) return <Page title="My sessions"><Status loading /></Page>;
  if (!user) {
    return (
      <Page title="My sessions" intro="Sign in to see your counselling sessions.">
        <Button to="/sign-in" onClick={() => rememberReturn('/sessions')}>Sign in</Button>
      </Page>
    );
  }
  return (
    <Page title="My sessions" intro={`Signed in as ${user.email}`}>
      <div className="-mt-6 mb-8 flex flex-wrap gap-5">
        {user.isAdmin && <Button variant="quiet" to="/admin">Review alumni profiles</Button>}
        <Button variant="quiet" onClick={signOut}>Sign out</Button>
      </div>
      {user.alumniId ? <AlumnusDashboard /> : <MemberSessions />}
      {user.alumniId && user.isMember && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-bold">Sessions you booked</h2>
          <MemberSessions />
        </section>
      )}
    </Page>
  );
}

export default Sessions;
