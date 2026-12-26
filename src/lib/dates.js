const format = (options) => {
  const formatter = new Intl.DateTimeFormat('en-GB', options);
  return (value) => formatter.format(new Date(value));
};

// Campus events happen in Dhaka, so they always show Dhaka time.
const DHAKA = { timeZone: 'Asia/Dhaka' };
export const eventDay = format({ ...DHAKA, day: 'numeric', month: 'long', year: 'numeric' });
export const eventDayNumber = format({ ...DHAKA, day: 'numeric' });
export const eventMonth = format({ ...DHAKA, month: 'short', year: 'numeric' });
export const eventTime = format({ ...DHAKA, hour: 'numeric', minute: '2-digit', hour12: true });

// Sessions are online and alumni live abroad, so they show the viewer's own time zone.
export const sessionDay = format({ weekday: 'long', day: 'numeric', month: 'long' });
export const sessionTime = format({ hour: 'numeric', minute: '2-digit', hour12: true });
export const sessionDateTime = format({
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short',
});
export const viewerTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_', ' ');

// Dhaka has no daylight saving time, so its offset never changes.
const dhakaInput = new Intl.DateTimeFormat('sv-SE', { ...DHAKA, dateStyle: 'short', timeStyle: 'short' });
/** An ISO time as the values of a date input and a time input, in Dhaka time. */
export function toDhakaInputs(value) {
  const [date, time] = value ? dhakaInput.format(new Date(value)).split(' ') : ['', ''];
  return { date, time };
}
export const fromDhakaInputs = (date, time) => (date ? `${date}T${time || '00:00'}:00+06:00` : null);

const HOUR = 60 * 60 * 1000;
/** Without an end time, an event counts as over after two hours, or at the end of an all-day one. */
const endOf = (event) => (event.endsAt
  ? new Date(event.endsAt).getTime()
  : new Date(event.startsAt).getTime() + (event.allDay ? 24 : 2) * HOUR);

/** Splits events into upcoming (soonest first) and past (latest first). Undated ones are dropped. */
export function splitEvents(events, now = Date.now()) {
  const dated = events.filter((event) => event.startsAt);
  const byStart = (a, b) => new Date(a.startsAt) - new Date(b.startsAt);
  return {
    upcoming: dated.filter((event) => endOf(event) >= now).sort(byStart),
    past: dated.filter((event) => endOf(event) < now).sort((a, b) => byStart(b, a)),
  };
}

export const newestFirst = (items) =>
  [...items].sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
