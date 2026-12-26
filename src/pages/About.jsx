import React from 'react';
import EventCard from '../components/EventCard';
import { Avatar, Button, Page } from '../components/ui';
import { advisors, committee, founders, notableAlumni } from '../data/content';
import { useApi } from '../lib/api';
import { splitEvents } from '../lib/dates';
import { usePosts } from '../lib/posts';

function People({ people }) {
  return (
    <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {people.map(({ name, role, image }) => (
        <li key={name} className="flex items-center gap-4 rounded-3xl bg-mist p-5">
          <Avatar name={name} src={image} className="size-24" />
          <div>
            <p className="text-lg font-bold">{name}</p>
            {[role].flat().filter(Boolean).map((line) => <p key={line} className="text-muted">{line}</p>)}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, people }) {
  if (people.length === 0) return null;
  return (
    <section className="mb-14">
      <h2 className="text-2xl font-bold">{title}</h2>
      <People people={people} />
    </section>
  );
}

const isDirector = (person) => person.role.some((role) => role.startsWith('Director'));

function About() {
  const team = useApi('/feeds/ciac/team').data?.items || [];
  const { past } = splitEvents(usePosts().events);
  return (
    <Page
      title="Students' International Affairs Society"
      intro="SIAS is a student platform under the Center for International Affairs and Cooperation (CIAC, UIU). It gives students of United International University international platforms, so they become globally competent."
    >
      <Section title="Moderator" people={team.filter(isDirector)} />
      <Section title="Advisors" people={advisors} />
      <section className="mb-14">
        <h2 className="text-2xl font-bold">SIAS committee, {committee.term}</h2>
        {committee.panels.map(({ title, people }) => (
          <div key={title} className="mt-8">
            <h3 className="text-xl font-bold">{title}</h3>
            <People people={people} />
          </div>
        ))}
      </section>
      <Section title="Founding members" people={founders} />
      <Section title="Notable alumni" people={notableAlumni} />
      <Section title="CIAC team" people={team.filter((person) => !isDirector(person))} />
      {past.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold">Recent events</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {past.slice(0, 3).map((event) => <EventCard key={event.id} event={event} past />)}
          </div>
          <Button to="/events" className="mt-8">All events</Button>
        </section>
      )}
    </Page>
  );
}

export default About;
