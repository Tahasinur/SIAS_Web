# SIAS-UIU

Website of the Students' International Affairs Society at United International University: scholarships, SIAS events and news, the latest from UIU and CIAC, a member recruitment form, alumni profiles, and one-to-one sessions that members book with verified alumni.

React and Tailwind in `src/`, a Hono API in `server/`, and Postgres for posts, applications, alumni, times and bookings.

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
| `npm run db:seed` | Adds the posts from `server/siasPosts.js` to `DATABASE_URL`, once each |

## Deploy to Cloudflare

The site has two parts. Cloudflare Pages (`pages/`) serves the website from the nearest location at `sias-uiu.pages.dev` and passes `/api/*` to a Cloudflare Worker (`wrangler.jsonc`). The Worker runs in Singapore next to the database and does the daily alumni update, which Pages cannot do. Static hosts such as Surge cannot run the API.

1. **Database.** Create a Neon project in AWS Singapore. Put its connection string in `.env.local` as `DATABASE_URL` and run `npm run db:migrate`, then `npm run db:seed`. Run `db:migrate` again after a change to `server/schema.js`. Local development then uses that database too; remove the line to go back to the built-in one.
2. **Cloudflare.** Run `npx wrangler login`. The first time, also run `npx wrangler pages project create sias-uiu --production-branch main --cwd pages`. Then run `npm run deploy`, which updates both parts.
3. **Google.** In Google Cloud, create an OAuth client of type "Web application". Add these redirect addresses:
   - `https://<site address>/api/auth/google/callback`
   - `http://localhost:5173/api/auth/google/callback`
4. **Secrets.** Run `npx wrangler secret put NAME` for `DATABASE_URL`, `SITE_URL`, `ADMIN_EMAILS`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Add `RESEND_API_KEY` and `EMAIL_FROM` once you have a sender domain.
5. **First content.** Sign in with an admin address, open `/admin` and press "Update now".

`vercel.json` and `api/` still allow a Vercel deployment. It needs the same settings plus `CRON_SECRET`.

## Where content comes from

| Source | How it is read | Used for |
| --- | --- | --- |
| SIAS admins | Written on `/admin` | Events, announcements, videos, guides, recruitment rounds |
| uiu.ac.bd | WordPress REST API | News, notices, events |
| ciac.uiu.ac.bd | Public pages | News, events, CIAC team |
| alumni.uiu.ac.bd | Public home page | Featured mentors and stories |

News and events refresh every 30 minutes. If a site is down, the last good copy is served. A daily job at 3:00 am in Dhaka (`server/worker.js`) updates the alumni.

The alumni portal's full directory is only open to signed-in graduates, so it is not copied. The portal rotates the people on its home page; each profile stays here for 14 days after it was last shown. The CIAC and alumni readers depend on those pages' HTML, so a redesign there means updating `server/feeds/`.

The first SIAS posts were collected by hand from the SIAS Facebook page. Facebook is not read automatically, so new events are added on `/admin`. Running `db:seed` again keeps edits made there, but brings back imported posts that were deleted; hide them instead.

Scholarships, committee members and resources are edited in `src/data/content.js`.

## Recruitment

An admin adds a round on `/admin` with its opening and closing time, fee and contact. The form on `/join` opens and closes at those times. Each student ID and UIU email can apply once per round. Admins can change an application's status, delete it, and download the list for a spreadsheet.

## Accounts and sessions

- Sign-in is with Google or an emailed link, with no passwords. Any `uiu.ac.bd` address is a member.
- Graduates add a profile on `/alumni`. An admin approves it on `/admin`, then the graduate signs in and adds times.
- Members request a time, and the graduate confirms with a meeting link or declines. A time can only be booked once.
- Booking limits (24 hours' notice, 3 upcoming sessions, 10 requests a day) are in `server/bookingPolicy.js`.
