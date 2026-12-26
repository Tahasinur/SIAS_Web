const HOUR = 60 * 60 * 1000;

export const MIN_NOTICE_HOURS = 24;
export const MAX_ACTIVE_BOOKINGS = 3;
// Each request emails the alumnus, so booking and cancelling over and over has to stop somewhere.
export const MAX_REQUESTS_PER_DAY = 10;

/**
 * Decides whether a member may request a slot. Returns a message explaining why not, or null.
 *
 * @param {{ alumniId: string, startsAt: Date }} slot
 * @param {{ alumniId: string, startsAt: Date }[]} activeBookings the member's upcoming sessions
 */
export function bookingProblem(slot, activeBookings, now = new Date()) {
  if (slot.startsAt.getTime() - now.getTime() < MIN_NOTICE_HOURS * HOUR) {
    return `Sessions must be booked at least ${MIN_NOTICE_HOURS} hours ahead. Choose a later time.`;
  }
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return `You already have ${MAX_ACTIVE_BOOKINGS} upcoming sessions. Cancel one to book another.`;
  }
  // TODO(human): decide whether one member can hold several sessions with the same alumnus
  return null;
}
