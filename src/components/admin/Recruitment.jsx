import React, { useState } from 'react';
import { api, ApiError, useApi } from '../../lib/api';
import { downloadCsv } from '../../lib/csv';
import { eventDay, eventTime, fromDhakaInputs, toDhakaInputs } from '../../lib/dates';
import { Button, Dialog, Field, Status } from '../ui';

const STATUSES = { applied: 'Applied', invited: 'Invited to session', member: 'Member', declined: 'Declined' };

const COLUMNS = [
  ['Name', (a) => a.name],
  ['Student ID', (a) => a.studentId],
  ['Personal email', (a) => a.email],
  ['Academic email', (a) => a.academicEmail],
  ['Contact number', (a) => a.phone],
  ['Date of birth', (a) => a.dateOfBirth],
  ['Department', (a) => a.department],
  ['Interested skills', (a) => a.skills.join(', ')],
  ['Current trimester', (a) => a.trimester],
  ['Facebook', (a) => a.facebookUrl],
  ['Reference', (a) => a.reference],
  ['Sent', (a) => `${eventDay(a.createdAt)}, ${eventTime(a.createdAt)}`],
];

function RoundForm({ round, onSaved }) {
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const errors = error?.fields || {};
  const opens = toDhakaInputs(round.opensAt);
  const closes = toDhakaInputs(round.closesAt);

  const submit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaving(true);
    setError(null);
    try {
      await api(round.id ? `/admin/recruitment/rounds/${round.id}` : '/admin/recruitment/rounds', {
        method: round.id ? 'PUT' : 'POST',
        body: {
          name: data.get('name'),
          opensAt: fromDhakaInputs(data.get('opensDay'), data.get('opensTime')),
          closesAt: fromDhakaInputs(data.get('closesDay'), data.get('closesTime')),
          fee: Number(data.get('fee')),
          contact: data.get('contact'),
        },
      });
      onSaved();
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(failure);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="Round" name="name" required maxLength={60} defaultValue={round.name} error={errors.name} hint="For example: Spring 2027" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Opens on" name="opensDay" type="date" required defaultValue={opens.date} error={errors.opensAt} />
        <Field label="At" name="opensTime" type="time" required defaultValue={opens.time || '09:00'} hint="Dhaka time" />
        <Field label="Closes on" name="closesDay" type="date" required defaultValue={closes.date} error={errors.closesAt} />
        <Field label="At" name="closesTime" type="time" required defaultValue={closes.time || '23:59'} hint="Dhaka time" />
      </div>
      <Field label="Membership fee, in taka" name="fee" type="number" min={0} max={100000} required defaultValue={round.fee ?? 1000} error={errors.fee} />
      <Field label="Contact for questions" name="contact" maxLength={200} defaultValue={round.contact ?? 'sias@uiu.ac.bd'} error={errors.contact}
        hint="Shown publicly on the Join page" />
      {error && <p role="alert" className="font-semibold text-danger">{error.message}</p>}
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save round'}</Button>
    </form>
  );
}

function Applications({ round, onChanged }) {
  const { data, error, loading, reload } = useApi(`/admin/recruitment/rounds/${round.id}/applications`);
  const [status, setStatus] = useState('');
  const [term, setTerm] = useState('');
  const [problem, setProblem] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const wanted = term.trim().toLowerCase();
  const people = (data?.items || []).filter((person) => (!status || person.status === status)
    && [person.name, person.studentId, person.department].some((value) => value.toLowerCase().includes(wanted)));

  const run = async (path, options) => {
    setProblem(null);
    try {
      await api(path, options);
      reload();
    } catch (failure) {
      setProblem(failure.message);
    }
  };
  const remove = async () => {
    await run(`/admin/applications/${deleting.id}`, { method: 'DELETE' });
    setDeleting(null);
    onChanged();
  };
  const download = () => downloadCsv(`SIAS ${round.name} applications.csv`, [
    [...COLUMNS.map(([label]) => label), 'Status'],
    ...people.map((person) => [...COLUMNS.map(([, read]) => read(person)), STATUSES[person.status]]),
  ]);

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Applications, {round.name}</h2>
      <div className="mt-5 mb-6 flex flex-wrap items-end gap-5">
        <Field as="select" label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All</option>
          {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Field>
        <Field label="Name, ID or department" type="search" value={term} onChange={(event) => setTerm(event.target.value)} />
        <Button className="md:ml-auto" disabled={people.length === 0} onClick={download}>Download {people.length} as a spreadsheet</Button>
      </div>
      {problem && <p role="alert" className="mb-5 font-semibold text-danger">{problem}</p>}
      <Status loading={loading} error={error?.message} onRetry={reload}
        empty={data && people.length === 0 && (data.items.length === 0 ? 'No applications yet.' : 'No applications match.')} />
      <ul className="divide-y divide-line/50">
        {people.map((person) => (
          <li key={person.id} className="flex flex-wrap items-start gap-x-6 gap-y-3 py-4">
            <details className="min-w-0 grow basis-80">
              <summary className="cursor-pointer">
                <span className="text-lg font-bold">{person.name}</span>
                <span className="text-muted"> {person.studentId}, {person.department}, trimester {person.trimester}</span>
              </summary>
              <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-[10rem_1fr]">
                {COLUMNS.slice(2).filter(([, read]) => read(person)).map(([label, read]) => (
                  <React.Fragment key={label}>
                    <dt className="font-semibold">{label}</dt>
                    <dd className="mb-2 min-w-0 break-words sm:mb-0">
                      {label === 'Facebook'
                        ? <a href={person.facebookUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{person.facebookUrl}</a>
                        : read(person)}
                    </dd>
                  </React.Fragment>
                ))}
              </dl>
              <Button variant="quiet" aria-label={`Delete the application of ${person.name}`} onClick={() => setDeleting(person)}>Delete</Button>
            </details>
            <select aria-label={`Status of ${person.name}`} value={person.status} className="min-h-11 rounded-xl border border-line bg-white px-3"
              onChange={(event) => run(`/admin/applications/${person.id}/status`, { method: 'POST', body: { status: event.target.value } })}>
              {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </li>
        ))}
      </ul>
      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this application?">
        <p>The application of {deleting?.name} and all its details will be deleted for good.</p>
        <Button className="mt-6" onClick={remove}>Delete application</Button>
      </Dialog>
    </section>
  );
}

function phase(round) {
  const now = Date.now();
  if (now < new Date(round.opensAt)) return 'Opens';
  return now < new Date(round.closesAt) ? 'Open until' : 'Closed';
}

export default function Recruitment() {
  const { data, error, loading, reload } = useApi('/admin/recruitment/rounds');
  const [editing, setEditing] = useState(null);
  const [chosen, setChosen] = useState(null);
  const rounds = data?.items || [];
  const round = rounds.find((item) => item.id === chosen) || rounds[0];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
        <p className="max-w-xl text-muted">The form on the Join page opens and closes by itself at the times you set for a round.</p>
        <Button onClick={() => setEditing({})}>Add a round</Button>
      </div>
      <Status loading={loading} error={error?.message} onRetry={reload} empty={data && rounds.length === 0 && 'No rounds yet. Add one to start taking applications.'} />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {rounds.map((item) => {
          const label = phase(item);
          const date = label === 'Opens' ? item.opensAt : item.closesAt;
          return (
            <li key={item.id} className={`rounded-3xl bg-mist p-6 ${item === round ? 'outline-2 outline-navy' : ''}`}>
              <h2 className="text-xl font-bold">{item.name}</h2>
              <p className="mt-1">{label} {eventDay(date)}, {eventTime(date)}</p>
              <p className="text-muted">{item.applications} {item.applications === 1 ? 'application' : 'applications'}</p>
              <div className="mt-2 flex gap-5">
                {item !== round && <Button variant="quiet" aria-label={`Show applications for ${item.name}`} onClick={() => setChosen(item.id)}>Show</Button>}
                <Button variant="quiet" aria-label={`Edit ${item.name}`} onClick={() => setEditing(item)}>Edit</Button>
              </div>
            </li>
          );
        })}
      </ul>
      {round && <Applications key={round.id} round={round} onChanged={reload} />}
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit round' : 'Add a round'}>
        <RoundForm round={editing} onSaved={() => { setEditing(null); reload(); }} />
      </Dialog>
    </>
  );
}
