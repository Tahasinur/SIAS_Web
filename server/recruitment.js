import { query } from './db.js';

const ROUND_COLUMNS = `r.id, r.name, r.opens_at as "opensAt", r.closes_at as "closesAt", r.fee, r.contact`;

/** The round taking applications now, or else the next one to open. */
export async function currentRound() {
  const [row] = await query(
    `select ${ROUND_COLUMNS}, r.opens_at <= now() as open from recruitment_rounds r
     where r.closes_at > now() order by r.opens_at limit 1`,
  );
  return row || null;
}

export function listRounds() {
  return query(
    `select ${ROUND_COLUMNS},
       (select count(*)::int from applications a where a.round_id = r.id) as applications
     from recruitment_rounds r order by r.opens_at desc`,
  );
}

const roundValues = (round) => [round.name, round.opensAt, round.closesAt, round.fee, round.contact];

/** Returns null when another round already has this name. */
export async function addRound(round) {
  const [row] = await query(
    `insert into recruitment_rounds (name, opens_at, closes_at, fee, contact) values ($1, $2, $3, $4, $5)
     on conflict (name) do nothing returning id`,
    roundValues(round),
  );
  return row || null;
}

/** Returns null when the round does not exist or another one already has this name. */
export async function updateRound(id, round) {
  const [row] = await query(
    `update recruitment_rounds set name = $1, opens_at = $2, closes_at = $3, fee = $4, contact = $5
     where id = $6 and not exists (select 1 from recruitment_rounds other where other.name = $1 and other.id <> $6)
     returning id`,
    [...roundValues(round), id],
  );
  return row || null;
}

/** Returns "sent", "closed" or "duplicate". */
export async function apply(roundId, form) {
  const [row] = await query(
    `with target as (
       select id from recruitment_rounds where id = $1 and opens_at <= now() and closes_at > now()
     ), added as (
       insert into applications (round_id, name, email, student_id, academic_email, phone, date_of_birth,
         department, skills, trimester, facebook_url, reference)
       select id, $2, $3, $4, $5, $6, $7::date, $8, $9::text[], $10, $11, $12 from target
       on conflict do nothing returning id
     )
     select exists (select 1 from target) as open, exists (select 1 from added) as added`,
    [roundId, form.name, form.email, form.studentId, form.academicEmail, form.phone, form.dateOfBirth,
      form.department, form.skills, form.trimester, form.facebookUrl, form.reference],
  );
  if (!row.open) return 'closed';
  return row.added ? 'sent' : 'duplicate';
}

export function listApplications(roundId) {
  return query(
    `select id, name, email, student_id as "studentId", academic_email as "academicEmail", phone,
       to_char(date_of_birth, 'YYYY-MM-DD') as "dateOfBirth", department, skills, trimester,
       facebook_url as "facebookUrl", reference, status, created_at as "createdAt"
     from applications where round_id = $1 order by created_at desc`,
    [roundId],
  );
}

export async function setApplicationStatus(id, status) {
  const [row] = await query(
    'update applications set status = $2, updated_at = now() where id = $1 returning id, status', [id, status],
  );
  return row || null;
}

export async function removeApplication(id) {
  const [row] = await query('delete from applications where id = $1 returning id', [id]);
  return Boolean(row);
}
