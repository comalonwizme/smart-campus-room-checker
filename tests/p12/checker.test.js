import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAvailability } from '../../public/p12/src/availability.js';
import { BOOKINGS } from '../../public/p12/src/data.js';

const NOW = new Date('2026-11-30T12:00:00');
const check = (startTime, durationMinutes, isBlocked = false, now = NOW) =>
  checkAvailability({ startTime, durationMinutes, isBlocked, bookings: BOOKINGS }, now);

test('T1: free slot 12:30, 60 min -> AVAILABLE', () => {
  const r = check('2026-12-01T12:30', 60);
  assert.equal(r.available, true);
  assert.equal(r.reasonCode, 'AVAILABLE');
});

test('T2: 10:00, 60 min overlaps 09:00-10:30 -> OVERLAP', () => {
  const r = check('2026-12-01T10:00', 60);
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'OVERLAP');
});

test('T3: free interval but room blocked -> ROOM_BLOCKED', () => {
  const r = check('2026-12-01T12:30', 60, true);
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'ROOM_BLOCKED');
});

test('T4: duration 0 -> INVALID_DURATION', () => {
  const r = check('2026-12-01T12:30', 0);
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'INVALID_DURATION');
});

test('T5: duration 121 -> INVALID_DURATION', () => {
  const r = check('2026-12-01T12:30', 121);
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'INVALID_DURATION');
});

test('T6: start in the past -> START_IN_PAST', () => {
  const r = check('2026-11-29T10:00', 60);
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'START_IN_PAST');
});

test('T7: adjacent 10:30, 30 min -> AVAILABLE (no overlap)', () => {
  const r = check('2026-12-01T10:30', 30);
  assert.equal(r.available, true);
  assert.equal(r.reasonCode, 'AVAILABLE');
});

test('T8: bookings unchanged after all checks', () => {
  const snapshot = JSON.parse(JSON.stringify(BOOKINGS));
  check('2026-12-01T12:30', 60);
  check('2026-12-01T10:00', 60);
  check('2026-12-01T12:30', 60, true);
  check('2026-12-01T12:30', 0);
  check('2026-11-29T10:00', 60);
  assert.deepEqual(BOOKINGS, snapshot);
  assert.ok(Object.isFrozen(BOOKINGS));
});

test('extra: invalid input -> INVALID_INPUT with readable message', () => {
  for (const bad of ['', 'not-a-date', null, undefined]) {
    const r = check(bad, 60);
    assert.equal(r.reasonCode, 'INVALID_INPUT');
    assert.ok(r.message.length > 10);
  }
  assert.equal(check('2026-12-01T12:30', 'abc').reasonCode, 'INVALID_INPUT');
  assert.equal(check('2026-12-01T12:30', 60.5).reasonCode, 'INVALID_INPUT');
  assert.equal(check('2026-12-01T12:30', 60, 'yes').reasonCode, 'INVALID_INPUT');
});

test('extra: 120 min is allowed (upper bound inclusive)', () => {
  assert.equal(check('2026-12-01T12:00', 120).reasonCode, 'AVAILABLE');
});

test('extra: start equal to now is in the past (must be strictly future)', () => {
  assert.equal(check('2026-11-30T12:00', 30).reasonCode, 'START_IN_PAST');
});
