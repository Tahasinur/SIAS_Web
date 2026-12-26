import React from 'react';
import { CalendarDays, MapPin } from 'lucide-react';
import { eventDay, eventTime } from '../lib/dates';
import { Button } from './ui';

export default function EventCard({ event, past = false }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-mist">
      {event.image && <img src={event.image} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />}
      <div className="flex grow flex-col p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-navy">
          <CalendarDays size={18} aria-hidden="true" />
          {eventDay(event.startsAt)}{!event.allDay && `, ${eventTime(event.startsAt)}`}
        </p>
        <h3 className="mt-3 text-xl font-bold">{event.title}</h3>
        {event.venue && (
          <p className="mt-2 flex items-center gap-2 text-sm text-muted">
            <MapPin size={18} aria-hidden="true" className="shrink-0" />{event.venue}
          </p>
        )}
        <p className="mt-3 text-muted">{event.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-5 pt-5">
          {!past && event.registrationUrl && <Button href={event.registrationUrl}>Register</Button>}
          <Button href={event.url} variant="quiet">Read on {event.source}</Button>
        </div>
      </div>
    </article>
  );
}
