import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import EventCard from '../components/EventCard';
import { Avatar, Button, Page } from '../components/ui';
import { advisors, committee, founders, notableAlumni } from '../data/content';
import { useApi } from '../lib/api';
import { splitEvents } from '../lib/dates';
import { usePosts } from '../lib/posts';

/** Portraits. Departments have five people, which fill one row on a laptop. */
function People({ people }) {
  return (
    <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(clamp(8.5rem,16vw,12rem),1fr))] gap-x-4 gap-y-7 sm:gap-x-5">
      {people.map(({ name, role, image }) => (
        <li key={name}>
          <Avatar name={name} src={image} className="aspect-square w-full" />
          <p className="mt-3 text-lg leading-tight font-bold">{name}</p>
          {[role].flat().filter(Boolean).map((line) => <p key={line} className="mt-0.5 text-muted">{line}</p>)}
        </li>
      ))}
    </ul>
  );
}

function Section({ id, title, people }) {
  if (people.length === 0) return null;
  return (
    <section id={id} className="mb-16">
      <h2 className="title-2">{title}</h2>
      <People people={people} />
    </section>
  );
}

const isDirector = (person) => person.role.some((role) => role.startsWith('Director'));

function About() {
  const { hash } = useLocation();
  const team = useApi('/feeds/ciac/team').data?.items || [];
  const { past } = splitEvents(usePosts().events);

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <Page
      title="Students' International Affairs Society"
      intro="SIAS is a student platform under the Center for International Affairs and Cooperation (CIAC, UIU). It gives students of United International University international platforms, so they become globally competent."
      actions={(
        <>
          <Button to="#committee">Committee</Button>
          <Button to="#advisors" variant="outline">Advisors</Button>
          <Button to="#founders" variant="outline">Founders and alumni</Button>
        </>
      )}
    >
      <Section title="Moderator" people={team.filter(isDirector)} />
      <section id="committee" className="mb-16">
        <h2 className="title-2">SIAS committee, {committee.term}</h2>
        {committee.panels.map(({ title, people }) => (
          <div key={title} className="mt-9">
            <h3 className="text-xl font-bold text-rust">{title}</h3>
            <People people={people} />
          </div>
        ))}
      </section>
      <Section id="advisors" title="Advisors" people={advisors} />
      <Section id="founders" title="Founding members" people={founders} />
      <Section title="Notable alumni" people={notableAlumni} />
      <Section title="CIAC team" people={team.filter((person) => !isDirector(person))} />
      {past.length > 0 && (
        <section>
          <h2 className="title-2">Recent events</h2>
          <div className="mt-5 grid gap-5 min-[52rem]:grid-cols-3">
            {past.slice(0, 3).map((event) => <EventCard key={event.id} event={event} past />)}
          </div>
          <Button to="/events" className="mt-8">All events</Button>
        </section>
      )}
    </Page>
  );
}

export default About;
