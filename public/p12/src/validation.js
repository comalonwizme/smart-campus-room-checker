// Input validation only. No booking rules here.
export const MAX_DURATION_MINUTES = 120;

const ISO_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;

/** Returns a Date for a valid ISO local datetime string, otherwise null. */
export function parseStart(startTime) {
  if (typeof startTime !== 'string' || !ISO_LOCAL.test(startTime)) return null;
  const d = new Date(startTime);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Validates raw input. Returns null when OK, or { reasonCode, message }.
 * INVALID_INPUT: wrong types / unparseable. INVALID_DURATION: integer but out of range (AC2).
 */
export function validateInput({ startTime, durationMinutes, isBlocked, bookings }) {
  if (parseStart(startTime) === null) {
    return { reasonCode: 'INVALID_INPUT', message: 'Please enter a valid start date and time (for example 2026-12-01 12:30).' };
  }
  if (typeof durationMinutes !== 'number' || !Number.isInteger(durationMinutes)) {
    return { reasonCode: 'INVALID_INPUT', message: 'Duration must be a whole number of minutes.' };
  }
  if (typeof isBlocked !== 'boolean') {
    return { reasonCode: 'INVALID_INPUT', message: 'Room blocked status must be true or false.' };
  }
  if (!Array.isArray(bookings)) {
    return { reasonCode: 'INVALID_INPUT', message: 'Bookings data is missing or malformed.' };
  }
  if (durationMinutes <= 0 || durationMinutes > MAX_DURATION_MINUTES) {
    return { reasonCode: 'INVALID_DURATION', message: `Duration must be more than 0 and at most ${MAX_DURATION_MINUTES} minutes.` };
  }
  return null;
}
