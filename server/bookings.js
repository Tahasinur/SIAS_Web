import { bookingProblem } from './bookingPolicy.js';
import { query } from './db.js';

const ACTIVE = `('requested', 'confirmed')`;

export function listOpenSlots(alumniId) {
  return query(
    `select s.id, s.starts_at as "startsAt", s.duration_minutes as "durationMinutes"
     from slots s join alumni a on a.id = s.alumni_id
     where s.alumni_id = $1 and a.status = 'verified' and a.accepts_sessions and s.starts_at > now()
       and not exists (select 1 from bookings b where b.slot_id = s.id and b.status in ${ACTIVE})
     order by s.starts_at limit 100`,
    [alumniId],
  );
}

/** Adds a slot unless it overlaps one the alumnus already offers. Returns null on overlap. */
export async function addSlot(alumniId, startsAt, durationMinutes) {
  const [row] = await query(
    `insert into slots (alumni_id, starts_at, duration_minutes)
     select $1::uuid, $2::timestamptz, $3::int
     where not exists (
       select 1 from slots s where s.alumni_id = $1::uuid
         and s.starts_at < $2::timestamptz + make_interval(mins => $3::int)
         and s.starts_at + make_interval(mins => s.duration_minutes) > $2::timestamptz)
     on conflict do nothing
     returning id, starts_at as "startsAt", duration_minutes as "durationMinutes"`,
    [alumniId, startsAt.toISOString(), durationMinutes],
  );
  return row || null;
}

/** Only slots nobody has ever requested can be removed, so booking history stays intact. */
export async function removeSlot(alumniId, slotId) {
  const rows = await query(
    `delete from slots s where s.id = $1 and s.alumni_id = $2
       and not exists (select 1 from bookings b where b.slot_id = s.id)
     returning s.id`,
    [slotId, alumniId],
  );
  return rows.length > 0;
}

export function listOwnSlots(alumniId) {
  return query(
    `select s.id, s.starts_at as "startsAt", s.duration_minutes as "durationMinutes",
       exists (select 1 from bookings b where b.slot_id = s.id) as "hasBooking"
     from slots s where s.alumni_id = $1 and s.starts_at > now() order by s.starts_at`,
    [alumniId],
  );
}

/** Returns { booking, alumnus } or { problem }. */
export async function requestBooking(member, { slotId, name, topic, message }) {
  const [slot] = await query(
    `select s.starts_at, a.id as alumni_id, a.name, a.email
     from slots s join alumni a on a.id = s.alumni_id
     where s.id = $1 and s.starts_at > now() and a.status = 'verified' and a.accepts_sessions`,
    [slotId],
  );
  if (!slot) return { problem: 'That time is no longer offered. Choose another.' };
  if (slot.email === member.email) return { problem: 'You cannot book a session with yourself.' };

  const active = await query(
    `select s.alumni_id as "alumniId", s.starts_at as "startsAt"
     from bookings b join slots s on s.id = b.slot_id
     where b.member_email = $1 and b.status in ${ACTIVE} and s.starts_at > now()`,
    [member.email],
  );
  const problem = bookingProblem(
    { alumniId: slot.alumni_id, startsAt: new Date(slot.starts_at) },
    active.map((booking) => ({ ...booking, startsAt: new Date(booking.startsAt) })),
  );
  if (problem) return { problem };

  // If two members press the button together, the partial unique index lets only one insert win.
  const [booking] = await query(
    `insert into bookings (slot_id, member_email, member_name, topic, message)
     values ($1, $2, $3, $4, $5)
     on conflict (slot_id) where status in ${ACTIVE} do nothing
     returning id, status`,
    [slotId, member.email, name, topic, message],
  );
  if (!booking) return { problem: 'Someone else just booked that time. Choose another.' };
  return { booking, alumnus: { name: slot.name, email: slot.email, startsAt: new Date(slot.starts_at) } };
}

export function listMemberBookings(email) {
  return query(
    `select b.id, b.status, b.topic, b.message, b.meeting_url as "meetingUrl", s.starts_at as "startsAt",
       s.duration_minutes as "durationMinutes", a.id as "alumniId", a.name as "alumniName"
     from bookings b join slots s on s.id = b.slot_id join alumni a on a.id = s.alumni_id
     where b.member_email = $1 order by s.starts_at desc limit 100`,
    [email],
  );
}

export function listAlumnusBookings(alumniId) {
  return query(
    `select b.id, b.status, b.topic, b.message, b.meeting_url as "meetingUrl", s.starts_at as "startsAt",
       s.duration_minutes as "durationMinutes", b.member_name as "memberName", b.member_email as "memberEmail"
     from bookings b join slots s on s.id = b.slot_id
     where s.alumni_id = $1 order by s.starts_at desc limit 100`,
    [alumniId],
  );
}

const DETAILS = `b.id, b.status, b.member_name as "memberName", b.member_email as "memberEmail",
  b.meeting_url as "meetingUrl", s.starts_at as "startsAt", a.name as "alumniName", a.email as "alumniEmail"`;

/** The alumnus confirms or declines. Returns null if the booking is not theirs or not waiting. */
export async function respondToBooking(alumniId, bookingId, { status, meetingUrl }) {
  const [row] = await query(
    `update bookings b set status = $3, meeting_url = $4, updated_at = now()
     from slots s join alumni a on a.id = s.alumni_id
     where b.id = $1 and s.id = b.slot_id and s.alumni_id = $2 and b.status = 'requested'
     returning ${DETAILS}`,
    [bookingId, alumniId, status, meetingUrl],
  );
  return row || null;
}

/** Either side can cancel an upcoming session. */
export async function cancelBooking(user, bookingId) {
  const [row] = await query(
    `update bookings b set status = 'cancelled', updated_at = now()
     from slots s join alumni a on a.id = s.alumni_id
     where b.id = $1 and s.id = b.slot_id and b.status in ${ACTIVE} and s.starts_at > now()
       and (b.member_email = $2 or s.alumni_id = $3::uuid)
     returning ${DETAILS}`,
    [bookingId, user.email, user.alumniId],
  );
  return row || null;
}
