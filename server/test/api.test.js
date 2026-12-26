import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { before, beforeEach, test } from 'node:test';
import { listAlumni, syncPortalAlumni } from '../alumni.js';
import app from '../app.js';
import { createLoginToken } from '../auth.js';
import { MAX_ACTIVE_BOOKINGS } from '../bookingPolicy.js';
import { query } from '../db.js';
import { useLocalDatabase } from '../devDatabase.js';
import { seedPosts } from '../posts.js';
import { siasPosts } from '../siasPosts.js';

const HOUR = 60 * 60 * 1000;
const inHours = (hours) => new Date(Date.now() + hours * HOUR).toISOString();
const profile = {
  name: 'Asha Roy', email: 'asha@example.com', headline: 'Engineer', education: 'BSCSE', location: 'Berlin',
  topics: ['Scholarships'], linkedinUrl: '', acceptsSessions: true, consent: true,
};

const sentEmails = [];

async function call(method, path, { body, cookie, headers } = {}) {
  const response = await app.request(`/api${path}`, {
    method,
    headers: { ...(body && { 'content-type': 'application/json' }), ...(cookie && { cookie }), ...headers },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, headers: response.headers, data: await response.json() };
}

async function signIn(email) {
  const { status, headers } = await call('POST', '/auth/verify', { body: { token: await createLoginToken(email) } });
  assert.equal(status, 200);
  return headers.get('set-cookie').split(';')[0];
}

/** A verified alumna with one open slot. */
async function setUpAlumna(hoursAhead = 48) {
  await call('POST', '/alumni', { body: profile });
  const admin = await signIn('admin@uiu.ac.bd');
  const { data } = await call('GET', '/admin/alumni', { cookie: admin });
  const { id } = data.items[0];
  await call('POST', `/admin/alumni/${id}/status`, { cookie: admin, body: { status: 'verified' } });
  const alumna = await signIn(profile.email);
  const added = await call('POST', '/alumni/me/slots', {
    cookie: alumna, body: { startsAt: inHours(hoursAhead), durationMinutes: 30 },
  });
  assert.equal(added.status, 201);
  return { id, admin, alumna, slotId: added.data.slot.id };
}

const booking = (slotId) => ({ slotId, name: 'Member', topic: 'DAAD application' });

before(async () => {
  process.env.ADMIN_EMAILS = 'admin@uiu.ac.bd';
  process.env.CRON_SECRET = 'test-secret';
  console.log = (line) => sentEmails.push(line); // development emails are printed, not sent
  await useLocalDatabase();
});

beforeEach(async () => {
  await query('truncate bookings, slots, alumni, login_tokens, sessions, rate_hits, posts, applications, recruitment_rounds');
});

test('admins are told when a profile needs review', async () => {
  sentEmails.length = 0;
  await call('POST', '/alumni', { body: profile });
  assert.equal(sentEmails.length, 1);
  assert.match(sentEmails[0], /to: admin@uiu\.ac\.bd[\s\S]*Asha Roy[\s\S]*\/admin/);
});

test('a session goes from profile to confirmed booking', async () => {
  const { id, alumna, slotId } = await setUpAlumna();
  const member = await signIn('student@bscse.uiu.ac.bd');

  const open = await call('GET', `/alumni/${id}`);
  assert.equal(open.data.slots.length, 1);

  const created = await call('POST', '/bookings', { cookie: member, body: booking(slotId) });
  assert.equal(created.status, 201);
  assert.equal(created.data.notified, true);
  assert.equal((await call('GET', `/alumni/${id}`)).data.slots.length, 0, 'a requested slot is no longer offered');

  const path = `/bookings/${created.data.booking.id}`;
  const stranger = await signIn('other@uiu.ac.bd');
  assert.equal((await call('POST', `${path}/cancel`, { cookie: stranger })).status, 409);
  assert.equal((await call('POST', `${path}/respond`, { cookie: member, body: { action: 'decline' } })).status, 403);
  assert.equal((await call('POST', `${path}/respond`, { cookie: alumna, body: { action: 'confirm', meetingUrl: 'http://x.y' } })).status, 400);
  const confirmed = await call('POST', `${path}/respond`, {
    cookie: alumna, body: { action: 'confirm', meetingUrl: 'https://meet.google.com/abc' },
  });
  assert.equal(confirmed.data.booking.status, 'confirmed');

  const mine = await call('GET', '/bookings', { cookie: member });
  assert.equal(mine.data.items[0].meetingUrl, 'https://meet.google.com/abc');

  assert.equal((await call('POST', `${path}/cancel`, { cookie: member })).status, 200);
  assert.equal((await call('GET', `/alumni/${id}`)).data.slots.length, 1, 'cancelling reopens the slot');
});

test('two members racing for one slot cannot both get it', async () => {
  const { slotId } = await setUpAlumna();
  const members = await Promise.all(['a@uiu.ac.bd', 'b@uiu.ac.bd', 'c@uiu.ac.bd'].map(signIn));
  const results = await Promise.all(members.map((cookie) => call('POST', '/bookings', { cookie, body: booking(slotId) })));
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409, 409]);
});

test('the booking limit holds when requests arrive together', async () => {
  const { alumna, slotId } = await setUpAlumna();
  const slots = [slotId];
  for (const hours of [50, 52, 54, 56]) {
    const { data } = await call('POST', '/alumni/me/slots', { cookie: alumna, body: { startsAt: inHours(hours), durationMinutes: 30 } });
    slots.push(data.slot.id);
  }
  const member = await signIn('eager@uiu.ac.bd');
  const results = await Promise.all(slots.map((id) => call('POST', '/bookings', { cookie: member, body: booking(id) })));
  // The policy may allow fewer with one alumnus, but never more than the limit.
  const accepted = results.filter((result) => result.status === 201).length;
  assert.ok(accepted >= 1 && accepted <= MAX_ACTIVE_BOOKINGS, `${accepted} accepted`);
  const [{ saved }] = await query(`select count(*)::int as saved from bookings where status = 'requested'`);
  assert.equal(saved, accepted);
});

test('booking and cancelling over and over is stopped', async () => {
  const { slotId } = await setUpAlumna();
  const member = await signIn('spammer@uiu.ac.bd');
  let last;
  let accepted = 0;
  for (let i = 0; i < 12; i += 1) {
    last = await call('POST', '/bookings', { cookie: member, body: booking(slotId) });
    if (last.status !== 201) break;
    accepted += 1;
    await call('POST', `/bookings/${last.data.booking.id}/cancel`, { cookie: member });
  }
  assert.equal(accepted, 10);
  assert.equal(last.status, 429);
  const other = await call('POST', '/bookings', { cookie: await signIn('patient@uiu.ac.bd'), body: booking(slotId) });
  assert.equal(other.status, 201, 'other members are not affected');
});

test('booking needs a UIU member and enough notice', async () => {
  const { alumna, slotId } = await setUpAlumna(2);
  assert.equal((await call('POST', '/bookings', { body: booking(slotId) })).status, 401);
  assert.equal((await call('POST', '/bookings', { cookie: alumna, body: booking(slotId) })).status, 403);
  const late = await call('POST', '/bookings', { cookie: await signIn('s@uiu.ac.bd'), body: booking(slotId) });
  assert.equal(late.status, 409);
  assert.match(late.data.error, /24 hours/);
});

test('slots cannot overlap, and booked slots cannot be removed', async () => {
  const { alumna, slotId } = await setUpAlumna(48);
  const clash = await call('POST', '/alumni/me/slots', { cookie: alumna, body: { startsAt: inHours(48.25), durationMinutes: 30 } });
  assert.equal(clash.status, 409);
  await call('POST', '/bookings', { cookie: await signIn('s@uiu.ac.bd'), body: booking(slotId) });
  assert.equal((await call('DELETE', `/alumni/me/slots/${slotId}`, { cookie: alumna })).status, 409);
});

test('new profiles stay private until an admin verifies them, and emails are never public', async () => {
  assert.equal((await call('POST', '/alumni', { body: profile })).status, 201);
  assert.equal((await call('GET', '/alumni')).data.items.length, 0);
  const pending = await signIn(profile.email);
  assert.equal((await call('POST', '/alumni/me/slots', { cookie: pending, body: { startsAt: inHours(48), durationMinutes: 30 } })).status, 403);
  assert.equal((await call('GET', '/admin/alumni', { cookie: pending })).status, 403);

  await query('truncate alumni cascade');
  const { id } = await setUpAlumna();
  const list = JSON.stringify((await call('GET', '/alumni')).data) + JSON.stringify((await call('GET', `/alumni/${id}`)).data);
  assert.ok(list.includes('Asha Roy'));
  assert.ok(!list.includes(profile.email));
});

test('the join form does not reveal who has a profile', async () => {
  const first = await call('POST', '/alumni', { body: profile });
  sentEmails.length = 0;
  const again = await call('POST', '/alumni', { body: { ...profile, name: 'Someone Else' } });
  assert.deepEqual([again.status, again.data], [first.status, first.data]);
  const saved = await query('select name from alumni');
  assert.deepEqual(saved.map((row) => row.name), [profile.name], 'the first profile is untouched');
  assert.equal(sentEmails.length, 1);
  assert.match(sentEmails[0], /to: asha@example\.com[\s\S]*already have a profile/, 'only the owner is told');
});

test('the LinkedIn link must be a LinkedIn profile', async () => {
  const { alumna } = await setUpAlumna();
  const save = (linkedinUrl) => call('PUT', '/alumni/me', { cookie: alumna, body: { ...profile, linkedinUrl } });
  for (const link of [
    'https://example.com/in/asha', 'https://linkedin.com.example.com/in/asha', 'https://notlinkedin.com/in/asha',
    'https://linkedin.com@example.com/in/asha', 'http://www.linkedin.com/in/asha', 'javascript:alert(1)//linkedin.com/in/asha',
    'https://www.linkedin.com/redir/redirect?url=example.com', 'not a link',
  ]) {
    const { status, data } = await save(link);
    assert.equal(status, 400, link);
    assert.ok(data.fields.linkedinUrl, link);
  }
  for (const link of ['https://www.linkedin.com/in/asha', 'https://linkedin.com/in/asha/', 'https://bd.linkedin.com/in/asha?x=1']) {
    assert.equal((await save(link)).data.profile.linkedinUrl, link);
  }
  assert.equal((await save('')).data.profile.linkedinUrl, null);
});

test('profiles need consent, and errors name the field', async () => {
  const { status, data } = await call('POST', '/alumni', { body: { ...profile, consent: false, headline: '' } });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data.fields).sort(), ['consent', 'headline']);
});

test('sign-in links work once, expire, and do not reveal who has an account', async () => {
  const token = await createLoginToken('s@uiu.ac.bd');
  assert.equal((await call('POST', '/auth/verify', { body: { token } })).status, 200);
  assert.equal((await call('POST', '/auth/verify', { body: { token } })).status, 400);

  const old = await createLoginToken('s@uiu.ac.bd');
  await query(`update login_tokens set expires_at = now() - interval '1 minute' where used_at is null`);
  assert.equal((await call('POST', '/auth/verify', { body: { token: old } })).status, 400);

  await query('truncate login_tokens');
  const unknown = await call('POST', '/auth/request', { body: { email: 'nobody@example.com' } });
  const lookalike = await call('POST', '/auth/request', { body: { email: 'x@fakeuiu.ac.bd' } });
  assert.deepEqual([unknown.status, lookalike.status], [202, 202]);
  assert.equal((await query('select 1 from login_tokens')).length, 0);
});

test('sign-in requests are rate limited and must be JSON', async () => {
  const body = { email: 's@uiu.ac.bd' };
  for (let i = 0; i < 3; i += 1) assert.equal((await call('POST', '/auth/request', { body })).status, 202);
  assert.equal((await call('POST', '/auth/request', { body })).status, 429);
  assert.equal((await call('POST', '/auth/request', { headers: { 'content-type': 'text/plain' } })).status, 415);
});

test('Google sign-in accepts only addresses Google vouches for and SIAS allows', async (t) => {
  assert.equal((await app.request('/api/auth/google')).headers.get('location'), '/sign-in?error=google', 'off until configured');
  Object.assign(process.env, { GOOGLE_CLIENT_ID: 'client', GOOGLE_CLIENT_SECRET: 'secret' });
  t.after(() => { delete process.env.GOOGLE_CLIENT_ID; delete process.env.GOOGLE_CLIENT_SECRET; });

  // Plays Google's part: `claims` changes what the ID token says, `state` what comes back in the URL.
  async function returnFromGoogle(claims = {}, state) {
    const start = await app.request('/api/auth/google');
    const google = new URL(start.headers.get('location'));
    assert.equal(google.host, 'accounts.google.com');
    const token = {
      iss: 'https://accounts.google.com', aud: 'client', exp: Date.now() / 1000 + 60,
      nonce: google.searchParams.get('nonce'),
      email: 'Student@bscse.uiu.ac.bd', email_verified: true, hd: 'bscse.uiu.ac.bd', ...claims,
    };
    const mock = t.mock.method(globalThis, 'fetch', async (url, { body }) => {
      assert.equal(url, 'https://oauth2.googleapis.com/token');
      assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'), google.searchParams.get('code_challenge'));
      return Response.json({ id_token: `x.${Buffer.from(JSON.stringify(token)).toString('base64url')}.x` });
    });
    const back = await app.request(
      `/api/auth/google/callback?code=abc&state=${state ?? google.searchParams.get('state')}`,
      { headers: { cookie: start.headers.get('set-cookie').split(';')[0] } },
    );
    mock.mock.restore();
    const session = back.headers.getSetCookie().find((cookie) => cookie.startsWith('sias_session='));
    return { location: back.headers.get('location'), cookie: session?.split(';')[0] };
  }

  const good = await returnFromGoogle();
  assert.equal(good.location, '/sign-in');
  const { user } = (await call('GET', '/auth/me', { cookie: good.cookie })).data;
  assert.equal(user.email, 'student@bscse.uiu.ac.bd');
  assert.equal(user.isMember, true);

  const refused = [
    [{ email_verified: false }, 'not-allowed'],
    [{ hd: undefined }, 'not-allowed'], // a UIU address on a personal Google account proves nothing
    [{ email: 'someone@gmail.com', hd: undefined }, 'not-allowed'],
    [{ aud: 'another-site' }, 'google'],
    [{ nonce: 'replayed' }, 'google'],
    [{ exp: 1 }, 'google'],
  ];
  for (const [claims, reason] of refused) {
    const result = await returnFromGoogle(claims);
    assert.equal(result.location, `/sign-in?error=${reason}`, JSON.stringify(claims));
    assert.equal(result.cookie, undefined);
  }
  assert.equal((await returnFromGoogle({}, 'forged')).location, '/sign-in?error=google');
});

test('admins can refresh one source at a time', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  const admin = await signIn('admin@uiu.ac.bd');
  const member = await signIn('student@uiu.ac.bd');
  assert.equal((await call('POST', '/admin/sync/cleanup', { cookie: member })).status, 403);
  assert.equal((await call('POST', '/admin/sync/toString', { cookie: admin })).status, 404);
  assert.equal((await call('POST', '/admin/sync/cleanup', { cookie: admin })).data.ok, true);
  assert.equal((await call('POST', '/admin/sync/uiu.news', { cookie: admin })).data.ok, false);
});

test('every kind of answer carries the security headers', async () => {
  const answers = {
    data: await app.request('/api/health'),
    redirect: await app.request('/api/auth/google'),
    missing: await app.request('/api/nope'),
    refused: await app.request('/api/admin/alumni'),
    tooLarge: await app.request('/api/alumni', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: 'x'.repeat(40 * 1024),
    }),
  };
  assert.equal(answers.tooLarge.status, 413);
  for (const [name, { headers }] of Object.entries(answers)) {
    assert.match(headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/, name);
    assert.equal(headers.get('x-frame-options'), 'DENY', name);
    assert.equal(headers.get('x-content-type-options'), 'nosniff', name);
    assert.match(headers.get('strict-transport-security') ?? '', /max-age=31536000/, name);
  }
});

test('signing out ends the session', async () => {
  const cookie = await signIn('s@uiu.ac.bd');
  assert.equal((await call('GET', '/auth/me', { cookie })).data.user.isMember, true);
  await call('POST', '/auth/logout', { cookie });
  assert.equal((await call('GET', '/auth/me', { cookie })).data.user, null);
});

test('the portal sync adds, updates and hides people, and ignores an empty page', async () => {
  const person = { key: 'asha-roy', name: 'Asha Roy', headline: 'Engineer', topics: [] };
  await syncPortalAlumni(async () => [person, { key: 'b', name: 'B', topics: [] }]);
  assert.deepEqual(await syncPortalAlumni(async () => [person]), { synced: 1, hidden: 0 }, 'rotation hides nobody');
  await query(`update alumni set synced_at = now() - interval '15 days'`);
  assert.deepEqual(await syncPortalAlumni(async () => [{ ...person, headline: 'Lead' }]), { synced: 1, hidden: 1 });
  const [asha, ...others] = await listAlumni();
  assert.equal(asha.headline, 'Lead');
  assert.equal(asha.acceptsSessions, false, 'portal entries are never bookable here');
  assert.equal(others.length, 0);
  await assert.rejects(syncPortalAlumni(async () => []));
  assert.equal((await listAlumni()).length, 1);

  await setUpAlumna();
  const merged = await listAlumni();
  assert.equal(merged.length, 1, 'their own profile replaces the portal entry');
  assert.equal(merged[0].source, 'self');
});

test('the scheduled sync needs the secret, and unknown paths are 404', async () => {
  assert.equal((await call('GET', '/cron/sync')).status, 401);
  assert.equal((await call('GET', '/cron/sync', { headers: { authorization: 'Bearer wrong' } })).status, 401);
  assert.equal((await call('GET', '/feeds/uiu/constructor')).status, 404);
  assert.equal((await call('GET', '/alumni/not-an-id')).status, 404);
});

const eventPost = {
  category: 'event', title: 'Dream Norway', summary: 'Studying in Norway.', startsAt: '2030-01-05T14:00:00+06:00',
  endsAt: '2030-01-05T16:00:00+06:00', venue: 'Room 126', published: false,
};

test('an admin drafts, publishes, edits and deletes an event', async () => {
  const cookie = await signIn('admin@uiu.ac.bd');
  const { status, data } = await call('POST', '/admin/posts', { cookie, body: eventPost });
  assert.equal(status, 201);
  assert.deepEqual((await call('GET', '/posts')).data.items, [], 'a draft is not public');

  const path = `/admin/posts/${data.post.id}`;
  await call('PUT', path, { cookie, body: { ...eventPost, title: 'Dream Norway 2', published: true } });
  const [shown] = (await call('GET', '/posts')).data.items;
  assert.equal(shown.title, 'Dream Norway 2');
  assert.equal(new Date(shown.startsAt).toISOString(), '2030-01-05T08:00:00.000Z');
  assert.ok(!('published' in shown));

  assert.equal((await call('DELETE', path, { cookie })).status, 200);
  assert.equal((await call('DELETE', path, { cookie })).status, 404);
});

test('posts are checked, and only admins can change them', async () => {
  const member = await signIn('member@uiu.ac.bd');
  assert.equal((await call('POST', '/admin/posts', { body: eventPost })).status, 401);
  assert.equal((await call('POST', '/admin/posts', { cookie: member, body: eventPost })).status, 403);
  assert.equal((await call('GET', '/admin/posts', { cookie: member })).status, 403);

  const cookie = await signIn('admin@uiu.ac.bd');
  const problem = async (change) =>
    (await call('POST', '/admin/posts', { cookie, body: { ...eventPost, ...change } })).data.fields;
  assert.ok((await problem({ startsAt: '', endsAt: '' })).startsAt);
  assert.ok((await problem({ endsAt: '2030-01-05T13:00:00+06:00' })).endsAt);
  assert.ok((await problem({ url: 'javascript:alert(1)' })).url);
  assert.ok((await problem({ category: 'other' })).category);
});

test('imported posts are added once and keep the edits of an admin', async () => {
  assert.equal(new Set(siasPosts.map((post) => post.key)).size, siasPosts.length);
  assert.equal(await seedPosts(), siasPosts.length);
  const cookie = await signIn('admin@uiu.ac.bd');
  const find = async (match) => (await call('GET', '/admin/posts', { cookie })).data.items.find(match);
  const summit = await find((post) => post.title === 'International Education Summit 2025');
  assert.equal(new Date(summit.startsAt).toISOString(), '2025-01-14T08:15:00.000Z');

  const edited = { ...summit, title: 'Summit', published: false };
  assert.equal((await call('PUT', `/admin/posts/${summit.id}`, { cookie, body: edited })).status, 200);
  assert.equal(await seedPosts(), 0);
  const after = await find((post) => post.id === summit.id);
  assert.deepEqual([after.title, after.published], ['Summit', false]);
});

const application = {
  name: 'Rafi Khan', email: 'rafi@example.com', studentId: '0112230001', academicEmail: 'rkhan2230001@bscse.uiu.ac.bd',
  phone: '+880 1712-345678', dateOfBirth: '2004-02-29', department: 'CSE', skills: ['Photography'], trimester: '5th',
  facebookUrl: '', reference: '', consent: true,
};
const round = { name: 'Fall 2030', opensAt: inHours(-1), closesAt: inHours(24), fee: 1000, contact: 'sias@uiu.ac.bd' };

test('a student applies once per round and an admin moves the application on', async () => {
  const cookie = await signIn('admin@uiu.ac.bd');
  assert.equal((await call('GET', '/recruitment')).data.round, null);
  assert.equal((await call('POST', '/admin/recruitment/rounds', { cookie, body: round })).status, 201);
  assert.equal((await call('POST', '/admin/recruitment/rounds', { cookie, body: round })).status, 409);
  const current = (await call('GET', '/recruitment')).data.round;
  assert.equal(current.open, true);

  const send = (change) =>
    call('POST', '/recruitment/applications', { body: { ...application, roundId: current.id, ...change } });
  const results = await Promise.all([send(), send()]);
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
  assert.equal((await send({ studentId: '0112230002' })).status, 409, 'the same UIU email');

  const list = async () =>
    (await call('GET', `/admin/recruitment/rounds/${current.id}/applications`, { cookie })).data.items;
  const [saved] = await list();
  assert.deepEqual([saved.dateOfBirth, saved.status], ['2004-02-29', 'applied']);
  await call('POST', `/admin/applications/${saved.id}/status`, { cookie, body: { status: 'invited' } });
  assert.equal((await list())[0].status, 'invited');
  assert.equal((await call('DELETE', `/admin/applications/${saved.id}`, { cookie })).status, 200);
  assert.deepEqual(await list(), []);
});

test('applications are checked, private, and refused before the round opens', async () => {
  const cookie = await signIn('admin@uiu.ac.bd');
  await call('POST', '/admin/recruitment/rounds', { cookie, body: { ...round, opensAt: inHours(1) } });
  const next = (await call('GET', '/recruitment')).data.round;
  assert.equal(next.open, false);
  const send = (change) =>
    call('POST', '/recruitment/applications', { body: { ...application, roundId: next.id, ...change } });
  assert.equal((await send()).status, 409);

  const { data } = await send({
    studentId: 'abc', academicEmail: 'rafi@gmail.com', phone: '12', dateOfBirth: '2029-01-01', skills: [],
    facebookUrl: 'https://facebook.com.evil.example/x', consent: false,
  });
  assert.deepEqual(Object.keys(data.fields).sort(),
    ['academicEmail', 'consent', 'dateOfBirth', 'facebookUrl', 'phone', 'skills', 'studentId']);

  const member = await signIn('member@uiu.ac.bd');
  const path = `/admin/recruitment/rounds/${next.id}/applications`;
  assert.equal((await call('GET', path)).status, 401);
  assert.equal((await call('GET', path, { cookie: member })).status, 403);
});
