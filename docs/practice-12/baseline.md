# Task #01 – Baseline (frozen before Practice #12 work)

| Item | Value |
|------|-------|
| Repository | github.com/comalonwizme/smart-campus-room-checker (public) |
| Baseline | git tag `practice12-baseline` = commit `0598071` (`main`, merge of Practice #11 submission) |
| Stack | React 18 + TypeScript + Vite + Vitest |
| Rule engine | `src/lib/availability.ts` (pure, `now` injectable), booking data `src/data/bookings.ts` |
| Fictional room | A-101 (Seminar), not blocked |
| Fictional bookings | 2099-01-15 09:00–10:30 · 13:00–14:00 · 16:00–17:00 |
| Rules | start+end input; invalid input; past start; duration 30–120 min; blocked room; overlap (back-to-back allowed); corrupt stored booking fails closed |
| Reason codes | INVALID, PAST, DURATION, BLOCKED, OVERLAP, DATA_ERROR |

## Existing checks (real output)
- `npx vitest run`: 3 files, **78/78 passed** – `evidence/p12/01-baseline-tests.txt`
- `npx tsc --noEmit`: exit 0 – `evidence/p12/01-baseline-tsc.txt`
- `npx vite build`: OK – `evidence/p12/01-baseline-build.txt`
- Baseline screenshot: `screenshots/p12/baseline-react-overlap.png`

## Rules were not modified
`git diff practice12-baseline -- src` is empty (0 lines): no baseline rule or test file was changed during Practice #12.

## Why a second engine exists (deviation, stated openly)
The Practice #12 contract differs from the baseline: input is **start + duration** (not start + end), duration must be **> 0 and ≤ 120** (baseline: 30–120), the room is **B-204** with the three fictional bookings of 2026-12-01, and the reason codes are AVAILABLE / OVERLAP / ROOM_BLOCKED / START_IN_PAST / INVALID_DURATION / INVALID_INPUT.
Using the baseline engine unchanged would reject 1–29 minute bookings, which AC2 allows; changing it would modify the frozen baseline. So the code-based Practice #12 solution is a **separate static page** (`public/p12/`, plain JS, no dependencies) beside the React app, with its own tests (`tests/p12/checker.test.js`). The React app and its 78 tests are untouched. `AGENTS.md` says core logic lives only in `src/lib/availability.ts`; this applies to the Practice #11 app. The P12 engine is a deliberate, documented second implementation for the comparison.
