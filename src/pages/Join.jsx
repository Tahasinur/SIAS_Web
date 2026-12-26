import React, { useState } from 'react';
import { Button, Checkbox, CheckboxGroup, Field, Page, Status } from '../components/ui';
import { FACEBOOK } from '../data/content';
import { api, ApiError, useApi } from '../lib/api';
import { eventDay, eventTime } from '../lib/dates';

const DEPARTMENTS = [
  'CSE', 'EEE', 'BBA', 'BBA in AIS', 'Economics', 'Data Science', 'Pharmacy', 'Civil', 'EDS', 'MSJ',
  'Biotechnology & Genetic Engineering', 'English',
];
const SKILLS = [
  'Anchoring', 'Singing', 'Dancing', 'Microsoft Office', 'Graphic Designing', 'Video editing', 'Photography',
  'Arts and craft', 'Public speaking', 'Content writing',
];
const REASONS = [
  'Build a global network',
  'Explore international opportunities',
  'Develop leadership, communication and teamwork skills',
  'Experience diverse cultures and perspectives',
  'Grow into a globally competent future leader',
];

function ApplicationForm({ round, onSent }) {
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [department, setDepartment] = useState('');
  const errors = error?.fields || {};

  const submit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name) => data.get(name).trim();
    setSaving(true);
    setError(null);
    try {
      await api('/recruitment/applications', {
        method: 'POST',
        body: {
          roundId: round.id,
          name: text('name'),
          email: text('email'),
          studentId: text('studentId'),
          academicEmail: text('academicEmail'),
          phone: text('phone'),
          dateOfBirth: text('dateOfBirth'),
          department: department === 'Other' ? text('otherDepartment') : department,
          skills: [...data.getAll('skills'), text('otherSkill')].filter(Boolean),
          trimester: text('trimester'),
          facebookUrl: text('facebookUrl'),
          reference: text('reference'),
          consent: data.has('consent'),
        },
      });
      onSent();
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(failure);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <Field label="Name" name="name" required maxLength={100} autoComplete="name" error={errors.name} />
      <Field label="Student ID" name="studentId" required inputMode="numeric" maxLength={15} error={errors.studentId} />
      <Field label="Personal email" name="email" type="email" required autoComplete="email" error={errors.email} />
      <Field label="Academic email" name="academicEmail" type="email" required error={errors.academicEmail}
        hint="Your UIU address, ending in uiu.ac.bd" />
      <Field label="Contact number" name="phone" type="tel" required maxLength={18} autoComplete="tel" error={errors.phone} />
      <Field label="Date of birth" name="dateOfBirth" type="date" required autoComplete="bday" error={errors.dateOfBirth} />
      <Field as="select" label="Department" required value={department} error={errors.department}
        onChange={(event) => setDepartment(event.target.value)}>
        <option value="" disabled>Choose one</option>
        {[...DEPARTMENTS, 'Other'].map((name) => <option key={name}>{name}</option>)}
      </Field>
      {department === 'Other' && <Field label="Name of your department" name="otherDepartment" required maxLength={80} />}
      <Field label="Current trimester" name="trimester" required maxLength={40} hint="For example: 5th" error={errors.trimester} />
      <div className="sm:col-span-2">
        <CheckboxGroup legend="Interested skills" name="skills" options={SKILLS} hint="Choose at least one." error={errors.skills} />
        <Field label="Another skill (optional)" name="otherSkill" maxLength={60} className="mt-4 max-w-md" />
      </div>
      <Field label="Facebook profile link (optional)" name="facebookUrl" type="url" error={errors.facebookUrl}
        placeholder="https://www.facebook.com/your.name" />
      <Field label="Reference (optional)" name="reference" maxLength={200} error={errors.reference}
        hint="A SIAS member who told you about us" />
      <div className="space-y-5 sm:col-span-2">
        <Checkbox name="consent" required error={errors.consent}
          label="SIAS may use these details to choose members and to contact me" />
        {error && <p role="alert" className="font-semibold text-danger">{error.message}</p>}
        <Button type="submit" disabled={saving}>{saving ? 'Sending…' : 'Send application'}</Button>
      </div>
    </form>
  );
}

function Sent() {
  return (
    <div role="status" className="max-w-2xl rounded-[1.25rem] bg-tint p-5 sm:p-8 lg:p-10">
      <h2 className="text-2xl font-bold">Your application was sent</h2>
      <p className="mt-3">
        Thank you for your interest in joining SIAS. Shortlisted applicants will be contacted by email and phone with details of the
        next stage.
      </p>
      <p className="mt-3">Keep an eye on our Facebook page for news.</p>
      <Button href={FACEBOOK} className="mt-5">SIAS on Facebook</Button>
    </div>
  );
}

const deadline = (value) => `${eventDay(value)}, ${eventTime(value)} (Dhaka time)`;

function Join() {
  const { data, error, loading, reload } = useApi('/recruitment');
  const [sent, setSent] = useState(false);
  const round = data?.round;
  const steps = [
    'Send the application form.',
    'If you are eligible, we invite you to an interactive assessment session.',
    `If you are chosen, you become a member by paying a one-time fee${round ? ` of ৳${round.fee.toLocaleString('en')}` : ''}. It supports member development, events and club operations.`,
  ];

  return (
    <Page title="Join SIAS"
      intro="SIAS is the student platform of the Center for International Affairs and Cooperation at UIU. We help students become globally competent through leadership, international exposure and cultural exchange.">
      {sent ? <Sent /> : (
        <>
          <div className="mb-12 grid gap-10 md:grid-cols-2">
            <section>
              <h2 className="text-2xl font-bold">Why join</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5">{REASONS.map((reason) => <li key={reason}>{reason}</li>)}</ul>
            </section>
            <section>
              <h2 className="text-2xl font-bold">How it works</h2>
              <ol className="mt-4 list-decimal space-y-2 pl-5">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
            </section>
          </div>
          <Status loading={loading} error={error?.message} onRetry={reload} />
          {data && !round?.open && (
            <section className="rounded-[1.25rem] bg-tint p-5 sm:p-8 lg:p-10">
              <h2 className="text-2xl font-bold">{round ? `${round.name} recruitment opens soon` : 'Recruitment is closed right now'}</h2>
              <p className="mt-2">
                {round ? `You can apply here from ${deadline(round.opensAt)}.` : 'We announce the next round on our Facebook page.'}
              </p>
              <Button href={FACEBOOK} className="mt-5">SIAS on Facebook</Button>
            </section>
          )}
          {round?.open && (
            <section className="rounded-[1.25rem] bg-tint p-5 sm:p-8 lg:p-10">
              <h2 className="text-2xl font-bold">Apply for {round.name}</h2>
              <p className="mt-2 mb-8 text-muted">
                Open until {deadline(round.closesAt)}.{round.contact && ` Questions? Contact ${round.contact}.`}
              </p>
              <ApplicationForm round={round} onSent={() => { setSent(true); window.scrollTo(0, 0); }} />
            </section>
          )}
        </>
      )}
    </Page>
  );
}

export default Join;
