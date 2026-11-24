# Test Results

Repo: smart-campus-room-checker, branch `practice-12`. Run: `npm run test:p12` (`node --test tests/p12/`) on Node v26.13.1, 2026-11-24. "Now" is fixed to `2026-11-30T12:00` inside the tests.
Observed (code-based) values below come from the real run (all 11 tests passed, 0 failed; T1–T8 are the 8 required ones).

| ID | Input | Expected | Observed (code-based) | Observed (low-code) |
|----|-------|----------|-----------------------|---------------------|
| T1 | 2026-12-01 12:30, 60 min, not blocked | Available (AVAILABLE) | PASS – available=true, AVAILABLE | TO FILL |
| T2 | 2026-12-01 10:00, 60 min | Unavailable (OVERLAP) | PASS – available=false, OVERLAP | TO FILL |
| T3 | 2026-12-01 12:30, 60 min, isBlocked=true | Unavailable (ROOM_BLOCKED) | PASS – available=false, ROOM_BLOCKED | TO FILL |
| T4 | duration 0 | INVALID_DURATION | PASS – INVALID_DURATION | TO FILL |
| T5 | duration 121 | INVALID_DURATION | PASS – INVALID_DURATION | TO FILL |
| T6 | start 2026-11-29 10:00 (past), 60 min | START_IN_PAST | PASS – START_IN_PAST | TO FILL |
| T7 | 2026-12-01 10:30, 30 min (adjacent) | Available (AVAILABLE) | PASS – available=true, AVAILABLE | TO FILL |
| T8 | all checks above, then compare bookings | bookings deep-equal to original (and frozen) | PASS – unchanged | TO FILL |

Extra code-only tests (not in the low-code comparison): invalid input -> INVALID_INPUT; 120 min allowed; start == now rejected.

## Raw output (verbatim, `evidence/p12/02-p12-tests.txt`)

```
✔ T1: free slot 12:30, 60 min -> AVAILABLE (6.063804ms)
✔ T2: 10:00, 60 min overlaps 09:00-10:30 -> OVERLAP (0.231381ms)
✔ T3: free interval but room blocked -> ROOM_BLOCKED (0.184099ms)
✔ T4: duration 0 -> INVALID_DURATION (0.163426ms)
✔ T5: duration 121 -> INVALID_DURATION (0.199394ms)
✔ T6: start in the past -> START_IN_PAST (0.210289ms)
✔ T7: adjacent 10:30, 30 min -> AVAILABLE (no overlap) (0.165871ms)
✔ T8: bookings unchanged after all checks (0.915745ms)
✔ extra: invalid input -> INVALID_INPUT with readable message (0.290535ms)
✔ extra: 120 min is allowed (upper bound inclusive) (0.416806ms)
✔ extra: start equal to now is in the past (must be strictly future) (0.207216ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 97.806506
exit=0
```

## UI run (code-based, real browser, `evidence/p12/03-ui-check.txt`)

`node scripts/p12-screenshots.mjs` drives `public/p12/index.html` in headless Chromium at 1280px and 360px with the **real clock** (2026-11-24, so Dec 2026 is future). All 8 scenarios + an empty-input case gave the expected reason code on both widths; 0 console errors, no horizontal overflow, bookings list unchanged. Screenshots: `screenshots/p12/`.
