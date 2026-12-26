import { timingSafeEqual } from 'node:crypto';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { z } from 'zod';
import * as alumni from './alumni.js';
import * as auth from './auth.js';
import { MAX_REQUESTS_PER_DAY } from './bookingPolicy.js';
import * as bookings from './bookings.js';
import { DatabaseNotConfiguredError, isDatabaseConfigured } from './db.js';
import { EmailNotConfiguredError, notify, sendEmail } from './email.js';
import { cachedFeed } from './feeds/cache.js';
import { finishGoogleSignIn, isGoogleConfigured, startGoogleSignIn } from './google.js';
import * as posts from './posts.js';
import * as recruitment from './recruitment.js';
import { FEEDS, isSyncJob, runSync } from './sync.js';

const COOKIE = 'sias_session';
const GOOGLE_COOKIE = 'sias_google';
const GOOGLE_PATH = '/api/auth/google';

class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

// ---------- Input rules ----------

const line = (max) => z.string().trim().min(1, 'Required').max(max, `Keep this under ${max} characters`);
const optionalLine = (max) => z.string().trim().max(max).nullish().transform((value) => value || null);
const httpsUrl = z.string().trim().max(500)
  .refine((value) => /^https:\/\/[^\s/]+\.[^\s/]+/.test(value), 'Enter a link that starts with https://');
const facebookProfile = z.string().trim().max(500).refine((value) => {
  const url = URL.canParse(value) ? new URL(value) : null;
  return url?.protocol === 'https:' && /^([a-z-]+\.)?(facebook|fb)\.com$/.test(url.hostname);
}, 'Enter your Facebook profile link, for example https://www.facebook.com/your.name');
// The page labels this link "LinkedIn", so it must not lead anywhere else.
const linkedinProfile = z.string().trim().max(500).refine((value) => {
  const url = URL.canParse(value) ? new URL(value) : null;
  return url?.protocol === 'https:' && /^([a-z]+\.)?linkedin\.com$/.test(url.hostname) && url.pathname.startsWith('/in/');
}, 'Enter your LinkedIn profile link, for example https://www.linkedin.com/in/your-name');
const optional = (schema) => z.union([z.literal('').transform(() => null), z.null(), schema]).optional()
  .transform((value) => value ?? null);
const moment = z.iso.datetime({ offset: true, message: 'Choose a date and time' }).transform((value) => new Date(value));
const email = z.string().trim().toLowerCase().max(200).pipe(z.email('Enter a valid email address'));

const profileFields = {
  headline: line(120),
  education: line(120),
  location: line(100),
  topics: z.array(line(40)).max(6, 'Choose up to 6 topics').default([]),
  linkedinUrl: optional(linkedinProfile),
  acceptsSessions: z.boolean().default(false),
};

const YEAR = 365.25 * 24 * 60 * 60 * 1000;
const birthDate = z.iso.date('Enter your date of birth').refine((value) => {
  const age = (Date.now() - new Date(value)) / YEAR;
  return age >= 14 && age <= 90;
}, 'Check the year');

const schemas = {
  signIn: z.object({ email }),
  verify: z.object({ token: z.string().min(20).max(200) }),
  join: z.object({
    ...profileFields,
    name: line(100),
    email,
    consent: z.literal(true, 'Tick the box to let us publish your profile'),
  }),
  profile: z.object(profileFields),
  slot: z.object({
    startsAt: moment,
    durationMinutes: z.number().int().min(15).max(120),
  }),
  booking: z.object({ slotId: z.uuid(), name: line(100), topic: line(120), message: optionalLine(1000) }),
  respond: z.discriminatedUnion('action', [
    z.object({ action: z.literal('confirm'), meetingUrl: httpsUrl }),
    z.object({ action: z.literal('decline') }),
  ]),
  status: z.object({ status: z.enum(['verified', 'rejected', 'hidden']) }),
  post: z.object({
    category: z.enum(posts.POST_CATEGORIES, 'Choose a category'),
    title: line(160),
    summary: line(600),
    url: optional(httpsUrl),
    registrationUrl: optional(httpsUrl),
    startsAt: optional(moment),
    endsAt: optional(moment),
    allDay: z.boolean().default(false),
    venue: optionalLine(160),
    speaker: optionalLine(200),
    publishedAt: optional(moment),
    published: z.boolean().default(false),
  })
    .refine((post) => post.category !== 'event' || post.startsAt, { path: ['startsAt'], message: 'An event needs a date' })
    .refine((post) => !post.endsAt || (post.startsAt && post.endsAt >= post.startsAt), {
      path: ['endsAt'], message: 'The end must be after the start',
    }),
  round: z.object({
    name: line(60),
    opensAt: moment,
    closesAt: moment,
    fee: z.number('Enter an amount').int().min(0).max(100000),
    contact: optionalLine(200),
  }).refine((round) => round.closesAt > round.opensAt, { path: ['closesAt'], message: 'The closing time must be after the opening time' }),
  application: z.object({
    roundId: z.uuid(),
    name: line(100),
    email,
    studentId: z.string().trim().regex(/^\d{6,15}$/, 'Enter your student ID, numbers only'),
    academicEmail: email.refine(auth.isUiuEmail, 'Use your UIU address, ending in uiu.ac.bd'),
    phone: z.string().trim().regex(/^\+?\d[\d\s-]{8,17}$/, 'Enter a phone number, for example 01712 345678'),
    dateOfBirth: birthDate,
    department: line(80),
    skills: z.array(line(60)).min(1, 'Choose at least one').max(15),
    trimester: line(40),
    facebookUrl: optional(facebookProfile),
    reference: optionalLine(200),
    consent: z.literal(true, 'Tick the box so SIAS can use these details'),
  }),
  applicationStatus: z.object({ status: z.enum(['applied', 'invited', 'member', 'declined']) }),
};

async function readBody(c, schema) {
  // Requiring JSON means another website's form cannot submit on a signed-in visitor's behalf.
  if (!c.req.header('content-type')?.startsWith('application/json')) throw new HttpError(415, 'Send JSON');
  const body = await c.req.json().catch(() => { throw new HttpError(400, 'The request was not valid JSON'); });
  const result = schema.safeParse(body);
  if (result.success) return result.data;
  const fields = {};
  for (const issue of result.error.issues) fields[issue.path[0] ?? 'form'] ??= issue.message;
  throw new HttpError(400, 'Check the highlighted fields', fields);
}

function idParam(c) {
  const id = c.req.param('id');
  if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Not found');
  return id;
}

// ---------- Helpers ----------

const currentUser = (c) => auth.findUser(getCookie(c, COOKIE));

async function requireUser(c, check = () => true, message = 'You do not have access to this') {
  const user = await currentUser(c);
  if (!user) throw new HttpError(401, 'Sign in to continue');
  if (!check(user)) throw new HttpError(403, message);
  return user;
}

const requireAlumnus = (c) => requireUser(c, (user) => user.alumniId, 'Only alumni with a profile can do this');
const requireVerifiedAlumnus = (c) =>
  requireUser(c, (user) => user.alumniStatus === 'verified', 'Your profile is still being reviewed');
const requireAdmin = (c) => requireUser(c, (user) => user.isAdmin);

// Each host overwrites its own header, so a visitor can fake the other one but not this one.
const clientIp = (c) => c.req.header(process.env.VERCEL ? 'x-real-ip' : 'cf-connecting-ip') || 'local';

// Links in emails use the configured address, because a request's Host header can be forged.
function siteUrl(c) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  if (process.env.NODE_ENV === 'production') throw new Error('SITE_URL is not set');
  return new URL(c.req.url).origin;
}

const when = (value) => new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Dhaka',
}).format(new Date(value)) + ' (Dhaka time)';

function sameSecret(given, expected) {
  const a = Buffer.from(given || '');
  const b = Buffer.from(expected || '');
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

const cookieOptions = (options) => ({
  httpOnly: true, sameSite: 'Lax', secure: process.env.NODE_ENV === 'production', path: '/', ...options,
});

const startSession = (c, session) =>
  setCookie(c, COOKIE, session, cookieOptions({ maxAge: auth.SESSION_DAYS * 24 * 60 * 60 }));

// ---------- Routes ----------

// The pages get theirs from public/_headers.
const SECURITY_HEADERS = {
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
};

const app = new Hono().basePath('/api');

app.use(async (c, next) => {
  await next();
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) c.header(name, value);
});
app.use(bodyLimit({ maxSize: 32 * 1024, onError: (c) => c.json({ error: 'That request is too large' }, 413) }));
app.use(async (c, next) => {
  await next();
  if (!c.res.headers.has('cache-control')) c.header('cache-control', 'no-store');
});

app.onError((error, c) => {
  if (error instanceof HttpError) return c.json({ error: error.message, fields: error.fields }, error.status);
  console.error(`${c.req.method} ${c.req.path}:`, error);
  if (error instanceof DatabaseNotConfiguredError || error instanceof EmailNotConfiguredError) {
    return c.json({ error: 'This feature is not set up yet' }, 503);
  }
  return c.json({ error: 'Something went wrong on our side. Try again in a moment.' }, 500);
});
app.notFound((c) => c.json({ error: 'Not found' }, 404));

app.get('/health', (c) => c.json({ ok: true, database: isDatabaseConfigured() }));

// UIU and CIAC content
app.get('/feeds/:site/:name', async (c) => {
  const { site, name } = c.req.param();
  if (!Object.hasOwn(FEEDS, site) || !Object.hasOwn(FEEDS[site], name)) throw new HttpError(404, 'Not found');
  const feed = await cachedFeed(`${site}.${name}`, FEEDS[site][name]).catch(() => {
    throw new HttpError(502, `The ${site.toUpperCase()} website is not responding`);
  });
  c.header('cache-control', 'public, s-maxage=600, stale-while-revalidate=86400');
  return c.json(feed);
});

// Sign-in
app.post('/auth/request', async (c) => {
  const body = await readBody(c, schemas.signIn);
  const limited = await Promise.all([
    auth.overLimit(`login-email:${body.email}`, 3, 15),
    auth.overLimit(`login-ip:${clientIp(c)}`, 20, 15),
  ]);
  if (limited.includes(true)) throw new HttpError(429, 'Too many sign-in links requested. Wait 15 minutes and try again.');
  if (await auth.maySignIn(body.email)) {
    const token = await auth.createLoginToken(body.email);
    await sendEmail({
      to: body.email,
      subject: 'Sign in to SIAS-UIU',
      // The token sits after "#" so it never reaches server logs or other sites.
      text: `Open this link to sign in. It works once and expires in 15 minutes.\n\n${siteUrl(c)}/sign-in#token=${token}\n\nIf you did not ask for this, ignore this email.`,
    });
  }
  // The same answer either way, so this cannot be used to find out who has an account.
  return c.json({ ok: true }, 202);
});

app.post('/auth/verify', async (c) => {
  const { token } = await readBody(c, schemas.verify);
  const session = await auth.redeemLoginToken(token);
  if (!session) throw new HttpError(400, 'This sign-in link has expired or was already used. Request a new one.');
  startSession(c, session);
  return c.json({ user: await auth.findUser(session) });
});

app.get('/auth/options', (c) => c.json({ google: isGoogleConfigured() }));

app.get('/auth/google', (c) => {
  if (!isGoogleConfigured()) return c.redirect('/sign-in?error=google');
  const { url, pending } = startGoogleSignIn(`${siteUrl(c)}${GOOGLE_PATH}/callback`);
  setCookie(c, GOOGLE_COOKIE, JSON.stringify(pending), cookieOptions({ path: GOOGLE_PATH, maxAge: 10 * 60 }));
  return c.redirect(url);
});

app.get('/auth/google/callback', async (c) => {
  const pending = JSON.parse(getCookie(c, GOOGLE_COOKIE) || 'null');
  deleteCookie(c, GOOGLE_COOKIE, { path: GOOGLE_PATH });
  const { code, state } = c.req.query();
  // A state that does not match means this browser did not start the sign-in.
  if (!code || !pending || !sameSecret(state, pending.state)) return c.redirect('/sign-in?error=google');
  let address;
  try {
    address = await finishGoogleSignIn({ code, pending, redirectUri: `${siteUrl(c)}${GOOGLE_PATH}/callback` });
  } catch (error) {
    console.error('Google sign-in failed:', error.message);
    return c.redirect('/sign-in?error=google');
  }
  if (!address || !(await auth.maySignIn(address))) return c.redirect('/sign-in?error=not-allowed');
  startSession(c, await auth.createSession(address));
  return c.redirect('/sign-in');
});

app.get('/auth/me', async (c) => c.json({ user: isDatabaseConfigured() ? await currentUser(c) : null }));

app.post('/auth/logout', async (c) => {
  await auth.endSession(getCookie(c, COOKIE));
  deleteCookie(c, COOKIE, { path: '/' });
  return c.json({ ok: true });
});

// Alumni
app.get('/alumni', async (c) => {
  const [items, syncedAt] = await Promise.all([alumni.listAlumni(), alumni.lastPortalSync()]);
  return c.json({ items, syncedAt });
});

app.post('/alumni', async (c) => {
  if (await auth.overLimit(`join:${clientIp(c)}`, 5, 60)) throw new HttpError(429, 'Too many submissions. Try again in an hour.');
  const profile = await readBody(c, schemas.join);
  if (!(await alumni.submitProfile(profile))) {
    // Only the owner of the address learns this. The visitor gets the same answer as for a new profile.
    await notify({
      to: profile.email,
      subject: 'You already have a SIAS-UIU alumni profile',
      text: `Someone sent the alumni form with this email address, but you already have a profile, so nothing was changed.\n\nSign in to see or update it: ${siteUrl(c)}/sign-in\n\nIf this was not you, ignore this email.`,
    });
    return c.json({ ok: true }, 201);
  }
  await Promise.all(auth.adminEmails().map((to) => notify({
    to,
    subject: 'A new alumni profile needs review',
    text: `${profile.name} (${profile.email}) asked to join the alumni page.\n\nReview the profile: ${siteUrl(c)}/admin?show=alumni`,
  })));
  return c.json({ ok: true }, 201);
});

app.get('/alumni/me', async (c) => {
  const user = await requireAlumnus(c);
  const [profile, slots, requests] = await Promise.all([
    alumni.getOwnProfile(user.alumniId),
    bookings.listOwnSlots(user.alumniId),
    bookings.listAlumnusBookings(user.alumniId),
  ]);
  return c.json({ profile, slots, bookings: requests });
});

app.put('/alumni/me', async (c) => {
  const user = await requireAlumnus(c);
  return c.json({ profile: await alumni.updateOwnProfile(user.alumniId, await readBody(c, schemas.profile)) });
});

app.post('/alumni/me/slots', async (c) => {
  const user = await requireVerifiedAlumnus(c);
  const { startsAt, durationMinutes } = await readBody(c, schemas.slot);
  if (startsAt.getTime() <= Date.now()) throw new HttpError(400, 'Choose a time in the future', { startsAt: 'Choose a time in the future' });
  const slot = await bookings.addSlot(user.alumniId, startsAt, durationMinutes);
  if (!slot) throw new HttpError(409, 'This overlaps a time you already offer');
  return c.json({ slot }, 201);
});

app.delete('/alumni/me/slots/:id', async (c) => {
  const user = await requireVerifiedAlumnus(c);
  if (!(await bookings.removeSlot(user.alumniId, idParam(c)))) {
    throw new HttpError(409, 'This time has a booking, so it cannot be removed');
  }
  return c.json({ ok: true });
});

app.get('/alumni/:id', async (c) => {
  const id = idParam(c);
  const [alumnus, slots] = await Promise.all([alumni.getAlumnus(id), bookings.listOpenSlots(id)]);
  if (!alumnus) throw new HttpError(404, 'This alumni profile is not available');
  return c.json({ alumnus, slots });
});

// Counselling sessions
app.get('/bookings', async (c) => c.json({ items: await bookings.listMemberBookings((await requireUser(c)).email) }));

app.post('/bookings', async (c) => {
  const user = await requireUser(c, (u) => u.isMember, 'Sign in with your UIU email address to book a session');
  const body = await readBody(c, schemas.booking);
  if (await auth.overLimit(`book:${user.email}`, MAX_REQUESTS_PER_DAY, 24 * 60)) {
    throw new HttpError(429, 'You have sent too many booking requests today. Try again tomorrow.');
  }
  const { problem, booking, alumnus } = await bookings.requestBooking(user, body);
  if (problem) throw new HttpError(409, problem);
  const notified = await notify({
    to: alumnus.email,
    subject: `Session request from ${body.name}`,
    text: `${body.name} would like a counselling session on ${when(alumnus.startsAt)}.\n\nTopic: ${body.topic}\n${body.message ? `\n${body.message}\n` : ''}\nConfirm or decline: ${siteUrl(c)}/sessions`,
  });
  return c.json({ booking, notified }, 201);
});

app.post('/bookings/:id/respond', async (c) => {
  const user = await requireVerifiedAlumnus(c);
  const body = await readBody(c, schemas.respond);
  const confirmed = body.action === 'confirm';
  const booking = await bookings.respondToBooking(user.alumniId, idParam(c), {
    status: confirmed ? 'confirmed' : 'declined',
    meetingUrl: confirmed ? body.meetingUrl : null,
  });
  if (!booking) throw new HttpError(409, 'This request has already been answered or cancelled');
  const notified = await notify({
    to: booking.memberEmail,
    subject: `Your session with ${booking.alumniName} was ${booking.status}`,
    text: confirmed
      ? `${booking.alumniName} confirmed your session on ${when(booking.startsAt)}.\n\nJoin here: ${booking.meetingUrl}`
      : `${booking.alumniName} cannot make ${when(booking.startsAt)}. You can choose another time: ${siteUrl(c)}/alumni`,
  });
  return c.json({ booking: { id: booking.id, status: booking.status }, notified });
});

app.post('/bookings/:id/cancel', async (c) => {
  const user = await requireUser(c);
  const booking = await bookings.cancelBooking(user, idParam(c));
  if (!booking) throw new HttpError(409, 'This session cannot be cancelled');
  const byMember = booking.memberEmail === user.email;
  const notified = await notify({
    to: byMember ? booking.alumniEmail : booking.memberEmail,
    subject: 'Counselling session cancelled',
    text: `${byMember ? booking.memberName : booking.alumniName} cancelled the session on ${when(booking.startsAt)}.`,
  });
  return c.json({ booking: { id: booking.id, status: booking.status }, notified });
});

// SIAS events and announcements
app.get('/posts', async (c) => c.json({ items: await posts.listPosts() }));

// Member recruitment
app.get('/recruitment', async (c) => c.json({ round: await recruitment.currentRound() }));

app.post('/recruitment/applications', async (c) => {
  // High, because everyone at the recruitment booth shares the campus address.
  if (await auth.overLimit(`apply:${clientIp(c)}`, 200, 60)) {
    throw new HttpError(429, 'Too many applications from this network. Try again in an hour.');
  }
  const { roundId, ...form } = await readBody(c, schemas.application);
  const result = await recruitment.apply(roundId, form);
  if (result === 'closed') throw new HttpError(409, 'Recruitment has closed, so this application was not sent');
  if (result === 'duplicate') {
    throw new HttpError(409, 'There is already an application with this student ID or UIU email in this round');
  }
  return c.json({ ok: true }, 201);
});

// Admin
app.get('/admin/alumni', async (c) => {
  await requireAdmin(c);
  return c.json({ items: await alumni.listForReview() });
});

app.post('/admin/alumni/:id/status', async (c) => {
  await requireAdmin(c);
  const { status } = await readBody(c, schemas.status);
  const row = await alumni.setStatus(idParam(c), status);
  if (!row) throw new HttpError(404, 'Not found');
  const notified = status === 'verified' && await notify({
    to: row.email,
    subject: 'Your SIAS-UIU alumni profile is live',
    text: `Hi ${row.name},\n\nYour profile is now public. Sign in to add times when students can book a session with you: ${siteUrl(c)}/sessions`,
  });
  return c.json({ status: row.status, notified });
});

app.get('/admin/posts', async (c) => {
  await requireAdmin(c);
  return c.json({ items: await posts.listAllPosts() });
});

app.post('/admin/posts', async (c) => {
  await requireAdmin(c);
  return c.json({ post: await posts.addPost(await readBody(c, schemas.post)) }, 201);
});

app.put('/admin/posts/:id', async (c) => {
  await requireAdmin(c);
  const post = await posts.updatePost(idParam(c), await readBody(c, schemas.post));
  if (!post) throw new HttpError(404, 'Not found');
  return c.json({ post });
});

app.delete('/admin/posts/:id', async (c) => {
  await requireAdmin(c);
  if (!(await posts.removePost(idParam(c)))) throw new HttpError(404, 'Not found');
  return c.json({ ok: true });
});

const roundNameTaken = () =>
  new HttpError(409, 'Another round already has this name', { name: 'Another round already has this name' });

app.get('/admin/recruitment/rounds', async (c) => {
  await requireAdmin(c);
  return c.json({ items: await recruitment.listRounds() });
});

app.post('/admin/recruitment/rounds', async (c) => {
  await requireAdmin(c);
  const round = await recruitment.addRound(await readBody(c, schemas.round));
  if (!round) throw roundNameTaken();
  return c.json({ round }, 201);
});

app.put('/admin/recruitment/rounds/:id', async (c) => {
  await requireAdmin(c);
  const round = await recruitment.updateRound(idParam(c), await readBody(c, schemas.round));
  if (!round) throw roundNameTaken();
  return c.json({ round });
});

app.get('/admin/recruitment/rounds/:id/applications', async (c) => {
  await requireAdmin(c);
  return c.json({ items: await recruitment.listApplications(idParam(c)) });
});

app.post('/admin/applications/:id/status', async (c) => {
  await requireAdmin(c);
  const { status } = await readBody(c, schemas.applicationStatus);
  const application = await recruitment.setApplicationStatus(idParam(c), status);
  if (!application) throw new HttpError(404, 'Not found');
  return c.json(application);
});

app.delete('/admin/applications/:id', async (c) => {
  await requireAdmin(c);
  if (!(await recruitment.removeApplication(idParam(c)))) throw new HttpError(404, 'Not found');
  return c.json({ ok: true });
});

// One source per request, so that each stays within the host's processing limit.
app.post('/admin/sync/:job', async (c) => {
  await requireAdmin(c);
  const job = c.req.param('job');
  if (!isSyncJob(job)) throw new HttpError(404, 'Not found');
  return c.json((await runSync([job]))[job]);
});

// Called daily by Vercel Cron, which sends CRON_SECRET as a bearer token. Cloudflare uses worker.js.
app.get('/cron/sync', async (c) => {
  if (!sameSecret(c.req.header('authorization'), process.env.CRON_SECRET && `Bearer ${process.env.CRON_SECRET}`)) {
    throw new HttpError(401, 'Unauthorised');
  }
  const results = await runSync();
  const failed = Object.values(results).some((result) => !result.ok);
  return c.json({ results }, failed ? 500 : 200);
});

export default app;
