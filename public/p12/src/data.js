// Fictional bookings for room B-204. Deeply frozen so no code can change them (AC5).
// Times are local (no time zone offset), format YYYY-MM-DDTHH:mm.
export const ROOM_ID = 'B-204';

export const BOOKINGS = Object.freeze([
  Object.freeze({ start: '2026-12-01T09:00', end: '2026-12-01T10:30' }),
  Object.freeze({ start: '2026-12-01T11:00', end: '2026-12-01T12:00' }),
  Object.freeze({ start: '2026-12-01T14:00', end: '2026-12-01T15:30' }),
]);
