import React from 'react';
import { MapPin } from 'lucide-react';
import { ALUMNI_PORTAL } from '../data/content';
import { sessionDay } from '../lib/dates';
import { Avatar, Button } from './ui';

export default function AlumniCard({ person }) {
  return (
    <article className="flex flex-col rounded-3xl bg-mist p-6">
      <div className="flex items-center gap-4">
        <Avatar name={person.name} src={person.photoUrl} className="size-20" />
        <div className="min-w-0">
          <h3 className="text-xl font-bold">{person.name}</h3>
          {person.headline && <p className="text-muted">{person.headline}</p>}
          {person.education && <p className="text-sm text-muted">{person.education}</p>}
        </div>
      </div>
      {person.location && (
        <p className="mt-4 flex items-center gap-2 text-muted"><MapPin size={18} aria-hidden="true" />{person.location}</p>
      )}
      {person.topics.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {person.topics.map((topic) => (
            <li key={topic} className="rounded-full bg-white px-3 py-1 text-sm font-medium">{topic}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6">
        {person.acceptsSessions && <Button to={`/alumni/${person.id}`}>Book a session</Button>}
        {person.source === 'portal' && (
          <Button variant="quiet" href={ALUMNI_PORTAL}>View on the alumni portal</Button>
        )}
        {person.linkedinUrl && <Button variant="quiet" href={person.linkedinUrl}>LinkedIn</Button>}
      </div>
      {person.nextSlotAt && <p className="mt-2 text-sm text-muted">Next free time: {sessionDay(person.nextSlotAt)}</p>}
    </article>
  );
}
