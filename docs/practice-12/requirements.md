# Requirements – Smart Campus Room Availability Checker

## User story
As a student, I want to check whether campus room B-204 is free for a chosen future time and duration, so that I can plan a booking.

## Inputs
| Name | Type | Notes |
|------|------|-------|
| startTime | ISO datetime string | local time, e.g. `2026-12-01T12:30` |
| durationMinutes | integer | 1–120 |
| isBlocked | boolean | room blocked flag |
| bookings | fixed fictional array | frozen, read-only |

## Output
`{ available: boolean, reasonCode: string, message: string }`

Reason codes: `AVAILABLE`, `OVERLAP`, `ROOM_BLOCKED`, `START_IN_PAST`, `INVALID_DURATION`, `INVALID_INPUT`.

## Fictional bookings (room B-204)
- 2026-12-01 09:00–10:30
- 2026-12-01 11:00–12:00
- 2026-12-01 14:00–15:30

## Acceptance criteria
- **AC1:** Start time must be in the future.
- **AC2:** Duration must be > 0 and <= 120 minutes.
- **AC3:** Overlapping bookings are unavailable (overlap = newStart < existingEnd && newEnd > existingStart).
- **AC4:** Blocked room is unavailable.
- **AC5:** Display a clear decision without changing existing bookings.
- **AC6:** Invalid input receives understandable feedback.

## Test inputs ("now" = 2026-11-30T12:00)
| ID | Input | Expected |
|----|-------|----------|
| T1 | 2026-12-01 12:30, 60 min | Available |
| T2 | 2026-12-01 10:00, 60 min | Unavailable (OVERLAP) |
| T3 | free interval, isBlocked = true | Unavailable (ROOM_BLOCKED) |
| T4 | duration 0 | INVALID_DURATION |
| T5 | duration 121 | INVALID_DURATION |
| T6 | start in the past | START_IN_PAST |
| T7 | 2026-12-01 10:30, 30 min (adjacent) | Available |
| T8 | bookings deep-equal to original after all checks | pass |

## Design decisions (interpretations)
- Check order: invalid input -> invalid duration -> start in past -> blocked -> overlap. So a blocked room with a past start reports START_IN_PAST.
- "Future" means strictly after now (start == now is START_IN_PAST).
- Non-integer or non-numeric duration is INVALID_INPUT; an integer outside 1–120 is INVALID_DURATION.
