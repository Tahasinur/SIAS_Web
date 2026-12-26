import { query } from './db.js';
import { fetchPortalAlumni, nameKey } from './feeds/alumniPortal.js';

// Never select `email` here: these rows are sent to anonymous visitors.
const PUBLIC_COLUMNS = `a.id, a.source, a.name, a.photo_url as "photoUrl", a.headline, a.education,
  a.location, a.topics, a.story, a.linkedin_url as "linkedinUrl", a.updated_at as "updatedAt",
  (a.source = 'self' and a.accepts_sessions) as "acceptsSessions"`;

export function listAlumni() {
  // A verified profile on this site replaces the same person's entry from the portal.
  return query(
    `select ${PUBLIC_COLUMNS},
       (select min(s.starts_at) from slots s
        where s.alumni_id = a.id and a.accepts_sessions and s.starts_at > now()
          and not exists (select 1 from bookings b
            where b.slot_id = s.id and b.status in ('requested', 'confirmed'))) as "nextSlotAt"
     from alumni a
     where a.status = 'verified'
       and not (a.source = 'portal' and exists (
         select 1 from alumni own
         where own.source = 'self' and own.status = 'verified' and lower(own.name) = lower(a.name)))
     order by "nextSlotAt" nulls last, a.name`,
  );
}

export async function getAlumnus(id) {
  const [row] = await query(`select ${PUBLIC_COLUMNS} from alumni a where a.id = $1 and a.status = 'verified'`, [id]);
  return row || null;
}

/** Returns null when a profile with this email already exists. */
export async function submitProfile(profile) {
  const [row] = await query(
    `insert into alumni (source, source_key, name, email, headline, education, location, topics,
       linkedin_url, accepts_sessions, consent_at)
     values ('self', $1, $2, $1, $3, $4, $5, $6::text[], $7, $8, now())
     on conflict do nothing
     returning id`,
    [profile.email, profile.name, profile.headline, profile.education, profile.location,
      profile.topics, profile.linkedinUrl, profile.acceptsSessions],
  );
  return row || null;
}

export async function getOwnProfile(alumniId) {
  const [row] = await query(
    `select a.id, a.name, a.email, a.headline, a.education, a.location, a.topics, a.status,
       a.linkedin_url as "linkedinUrl", a.accepts_sessions as "acceptsSessions", a.updated_at as "updatedAt"
     from alumni a where a.id = $1`,
    [alumniId],
  );
  return row || null;
}

export async function updateOwnProfile(alumniId, profile) {
  await query(
    `update alumni set headline = $2, education = $3, location = $4, topics = $5::text[],
       linkedin_url = $6, accepts_sessions = $7, updated_at = now()
     where id = $1`,
    [alumniId, profile.headline, profile.education, profile.location, profile.topics,
      profile.linkedinUrl, profile.acceptsSessions],
  );
  return getOwnProfile(alumniId);
}

export function listForReview() {
  return query(
    `select id, name, email, headline, education, location, topics, linkedin_url as "linkedinUrl",
       accepts_sessions as "acceptsSessions", status, created_at as "createdAt"
     from alumni where source = 'self'
     order by (status = 'pending') desc, created_at desc limit 200`,
  );
}

export async function setStatus(id, status) {
  const [row] = await query(
    `update alumni set status = $2, updated_at = now()
     where id = $1 and source = 'self' returning name, email, status`,
    [id, status],
  );
  return row || null;
}

// The portal's home page rotates a few mentors at a time, so being absent for a day means nothing.
const HIDE_AFTER_DAYS = 14;

/**
 * Mirrors the portal's public home page: adds new people, updates changed ones, and hides anyone
 * not shown there for two weeks, so leaving the portal also takes effect here.
 */
export async function syncPortalAlumni(load = fetchPortalAlumni) {
  const people = await load();
  // An empty page means a layout change or an outage, never that everyone withdrew.
  if (people.length === 0) throw new Error('The alumni portal returned no public profiles');

  for (const person of people) {
    await query(
      `insert into alumni (source, source_key, name, photo_url, headline, education, topics, story, status, synced_at)
       values ('portal', $1, $2, $3, $4, $5, $6::text[], $7, 'verified', now())
       on conflict (source, source_key) do update set
         name = excluded.name, photo_url = excluded.photo_url, headline = excluded.headline,
         education = excluded.education, topics = excluded.topics, story = excluded.story,
         status = 'verified', synced_at = now(),
         updated_at = case
           when (alumni.name, alumni.photo_url, alumni.headline, alumni.education, alumni.topics, alumni.story)
             is distinct from (excluded.name, excluded.photo_url, excluded.headline, excluded.education,
               excluded.topics, excluded.story)
           then now() else alumni.updated_at end`,
      [person.key || nameKey(person.name), person.name, person.photoUrl ?? null, person.headline ?? null,
        person.education ?? null, person.topics ?? [], person.story ?? null],
    );
  }
  const hidden = await query(
    `update alumni set status = 'hidden', updated_at = now()
     where source = 'portal' and status = 'verified' and synced_at < now() - make_interval(days => $1)
     returning id`,
    [HIDE_AFTER_DAYS],
  );
  return { synced: people.length, hidden: hidden.length };
}

export async function lastPortalSync() {
  const [row] = await query(`select max(synced_at) as at from alumni where source = 'portal'`);
  return row?.at ? new Date(row.at) : null;
}
