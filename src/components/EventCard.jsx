import React from 'react';
import { Clock, MapPin, Mic } from 'lucide-react';
import { linkLabel } from '../lib/posts';
import { eventDayNumber, eventMonth, eventTime } from '../lib/dates';
import { Button } from './ui';

/** The date moves from above the text to beside it when the card itself is wide enough. */
export default function EventCard({ event, past = false }) {
  const details = [[Clock, !event.allDay && eventTime(event.startsAt)], [MapPin, event.venue], [Mic, event.speaker]];
  return (
    <article className="card @container">
      <div className="flex h-full flex-col gap-4 p-5 @md:flex-row @md:gap-5">
        <time dateTime={event.startsAt}
          className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl ${past ? 'bg-tint' : 'bg-orange'}`}>
          <span className="text-3xl leading-none font-extrabold">{eventDayNumber(event.startsAt)}</span>
          <span className="mt-1 text-sm leading-none font-semibold">{eventMonth(event.startsAt)}</span>
        </time>
        <div className="flex min-w-0 grow flex-col">
          <h3 className="text-xl font-bold">{event.title}</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {details.filter(([, text]) => text).map(([Icon, text]) => (
              <li key={text} className="flex gap-2">
                <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-rust" />{text}
              </li>
            ))}
          </ul>
          <p className="mt-3">{event.summary}</p>
          {(event.url || (!past && event.registrationUrl)) && (
            <div className="mt-auto flex flex-wrap items-center gap-x-5 pt-3">
              {!past && event.registrationUrl && <Button href={event.registrationUrl}>Register</Button>}
              {event.url && <Button href={event.url} variant="quiet">{linkLabel(event)}</Button>}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
