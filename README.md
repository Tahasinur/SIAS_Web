# SIAS-UIU

Website of the Students' International Affairs Society at United International University: scholarships, live news and events from UIU and CIAC, alumni profiles, and one-to-one sessions that members book with verified alumni.

React and Tailwind in `src/`, a Hono API in `server/`, and Postgres for alumni, times and bookings.

## Run it locally

```
npm install
npm run dev
```

Nothing else is needed. The dev server also runs the API, with a local database in `.data/`. Emails, including sign-in links, are printed in the terminal.

To open `/admin`, copy `.env.example` to `.env.local`, put your address in `ADMIN_EMAILS` and restart.

| Command | What it does |
| --- | --- |
| `npm test` | API and feed tests, no network needed |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run db:migrate` | Creates the tables in `DATABASE_URL` |

## Deploy to Vercel

The site needs a host that runs the API, so a static host such as Surge will not work.

1. Create a Postgres database, for example on Neon.
2. Set every name from `.env.example` in the Vercel project.
3. Put the same `DATABASE_URL` in `.env.local` and run `npm run db:migrate` once.
4. Deploy, then open `/admin` and press "Update now" to load the first content.

## Where content comes from

| Source | How it is read | Used for |
| --- | --- | --- |
| uiu.ac.bd | WordPress REST API | News, notices, events |
| ciac.uiu.ac.bd | Public pages | News, events, CIAC team |
| alumni.uiu.ac.bd | Public home page | Featured mentors and stories |

News and events refresh every 30 minutes. If a site is down, the last good copy is served. A daily job (`/api/cron/sync`, scheduled in `vercel.json`) refreshes everything, including alumni.

The alumni portal's full directory is only open to signed-in graduates, so it is not copied. The portal rotates the people on its home page; each profile stays here for 14 days after it was last shown. The CIAC and alumni readers depend on those pages' HTML, so a redesign there means updating `server/feeds/`.

Scholarships, committee members and resources are edited in `src/data/content.js`.

## Accounts and sessions

- Sign-in is by emailed link, with no passwords. Any `uiu.ac.bd` address is a member.
- Graduates add a profile on `/alumni`. An admin approves it on `/admin`, then the graduate signs in and adds times.
- Members request a time, and the graduate confirms with a meeting link or declines. A time can only be booked once.
- Booking limits (24 hours' notice, 3 upcoming sessions) are in `server/bookingPolicy.js`.
