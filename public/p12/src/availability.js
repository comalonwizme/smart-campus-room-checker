// Pure rule engine: no DOM, no Date.now(); "now" is injected so tests are deterministic.
import { validateInput, parseStart } from './validation.js';

const result = (available, reasonCode, message) => ({ available, reasonCode, message });

/**
 * @param {{startTime:string, durationMinutes:number, isBlocked:boolean, bookings:Array<{start:string,end:string}>}} input
 * @param {Date} now injected current time
 * @returns {{available:boolean, reasonCode:string, message:string}}
 * Read-only: never mutates input or bookings (AC5).
 */
export function checkAvailability(input, now) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    return result(false, 'INVALID_INPUT', 'Current time is not available.');
  }
  const invalid = validateInput(input ?? {});
  if (invalid) return result(false, invalid.reasonCode, invalid.message);

  const newStart = parseStart(input.startTime);
  const newEnd = new Date(newStart.getTime() + input.durationMinutes * 60_000);

  if (newStart <= now) {                                  // AC1
    return result(false, 'START_IN_PAST', 'The start time must be in the future.');
  }
  if (input.isBlocked) {                                  // AC4
    return result(false, 'ROOM_BLOCKED', 'Room B-204 is blocked and cannot be booked.');
  }
  const clash = input.bookings.some((b) =>                // AC3
    newStart < new Date(b.end) && newEnd > new Date(b.start));
  if (clash) {
    return result(false, 'OVERLAP', 'Room B-204 is already booked during that time.');
  }
  return result(true, 'AVAILABLE', 'Room B-204 is available for the chosen time.');
}
