const format = (options) => {
  const formatter = new Intl.DateTimeFormat('en-GB', options);
  return (value) => formatter.format(new Date(value));
};

// Campus events happen in Dhaka, so they always show Dhaka time.
const DHAKA = { timeZone: 'Asia/Dhaka' };
export const eventDay = format({ ...DHAKA, day: 'numeric', month: 'long', year: 'numeric' });
export const eventTime = format({ ...DHAKA, hour: 'numeric', minute: '2-digit', hour12: true });

// Sessions are online and alumni live abroad, so they show the viewer's own time zone.
export const sessionDay = format({ weekday: 'long', day: 'numeric', month: 'long' });
export const sessionTime = format({ hour: 'numeric', minute: '2-digit', hour12: true });
export const sessionDateTime = format({
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short',
});
export const viewerTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_', ' ');

const endOf = (event) => new Date(event.endsAt || event.startsAt).getTime();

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
