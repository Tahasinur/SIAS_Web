import React from 'react';
import { Avatar, Page } from '../components/ui';
import { featuredEvents, panels } from '../data/content';
import { useApi } from '../lib/api';

function Person({ name, role, image }) {
  return (
    <li className="flex items-center gap-4 rounded-3xl bg-mist p-5">
      <Avatar name={name} src={image} className="size-20" />
      <div>
        <h3 className="text-lg font-bold">{name}</h3>
        {[role].flat().map((line) => <p key={line} className="text-muted">{line}</p>)}
      </div>
    </li>
  );
}

function About() {
  const team = useApi('/feeds/ciac/team');
  return (
    <Page
      title="Students' International Affairs Society"
      intro="SIAS is a student platform under the Center for International Affairs and Cooperation (CIAC, UIU). It gives students of United International University international platforms, so they become globally competent."
    >
      {team.data && (
        <section>
          <h2 className="text-2xl font-bold">CIAC team</h2>
          <ul className="mt-5 grid gap-5 md:grid-cols-2">
            {team.data.items.map((person) => <Person key={person.name} {...person} />)}
          </ul>
        </section>
      )}
      {panels.map(({ title, people }) => (
        <section key={title} className="mt-14">
          <h2 className="text-2xl font-bold">{title}</h2>
          <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {people.map((person) => <Person key={person.name} {...person} />)}
          </ul>
        </section>
      ))}
      <section className="mt-14">
        <h2 className="text-2xl font-bold">Featured events</h2>
        <ul className="mt-5 grid gap-8 md:grid-cols-3">
          {featuredEvents.map(({ title, description }) => (
            <li key={title}>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-1 text-muted">{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

export default About;
