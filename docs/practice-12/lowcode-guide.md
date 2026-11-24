# Low-code guide: the same checker in Appsmith (free cloud plan)

Use only fictional data. Record your build start/end time for the comparison.

## 1. Setup
1. Sign up at appsmith.com (free cloud plan) and create a new app, e.g. `Room B-204 Checker`.
2. Keep the app **private** (do not publish publicly or add anonymous access).

## 2. Widgets (drag onto the canvas)
| Widget | Name | Settings |
|--------|------|----------|
| Datepicker | `dpStart` | Date format `YYYY-MM-DD`, time precision *Minute* (enable time). Default empty |
| Input (Number) | `inDuration` | Data type *Number*, placeholder "Minutes (1–120)" |
| Switch | `swBlocked` | Label "Room is blocked" |
| Button | `btnCheck` | Label "Check availability"; onClick -> `{{Checker.run()}}` |
| Text | `txtDecision` | Text `{{Checker.result ? Checker.result.decision : ''}}` |
| Text | `txtMessage` | Text `{{Checker.result ? Checker.result.message : ''}}` |
| Text | `txtCode` | Text `{{Checker.result ? Checker.result.reasonCode : ''}}` |
| Table | `tblBookings` | Table data `{{Data.bookings}}` (read-only; disable editing) |

Text widgets render text, not HTML, so user input is not interpreted as markup.

## 3. JS Object: `Data` (Explorer -> + -> New JS Object)
```js
export default {
  bookings: [
    { start: "2026-12-01T09:00", end: "2026-12-01T10:30" },
    { start: "2026-12-01T11:00", end: "2026-12-01T12:00" },
    { start: "2026-12-01T14:00", end: "2026-12-01T15:30" }
  ]
}
```

## 4. JS Object: `Checker`
`now` is a parameter so you can test with a fixed time (T1–T8 use 2026-11-30T12:00).
```js
export default {
  result: null,
  decide(startTime, durationMinutes, isBlocked, bookings, now) {
    const r = (available, reasonCode, message) =>
      ({ available, decision: available ? "Available" : "Unavailable", reasonCode, message });
    const start = new Date(startTime);
    if (!startTime || isNaN(start.getTime()))
      return r(false, "INVALID_INPUT", "Please enter a valid start date and time.");
    if (typeof durationMinutes !== "number" || !Number.isInteger(durationMinutes))
      return r(false, "INVALID_INPUT", "Duration must be a whole number of minutes.");
    if (durationMinutes <= 0 || durationMinutes > 120)
      return r(false, "INVALID_DURATION", "Duration must be more than 0 and at most 120 minutes.");
    if (start <= now)
      return r(false, "START_IN_PAST", "The start time must be in the future.");
    if (isBlocked)
      return r(false, "ROOM_BLOCKED", "Room B-204 is blocked and cannot be booked.");
    const end = new Date(start.getTime() + durationMinutes * 60000);
    const clash = bookings.some(b => start < new Date(b.end) && end > new Date(b.start));
    if (clash) return r(false, "OVERLAP", "Room B-204 is already booked during that time.");
    return r(true, "AVAILABLE", "Room B-204 is available for the chosen time.");
  },
  run() {
    this.result = this.decide(
      dpStart.selectedDate ? moment(dpStart.selectedDate).format("YYYY-MM-DDTHH:mm") : "",
      inDuration.text === "" ? NaN : Number(inDuration.text),
      swBlocked.isSwitchedOn,
      Data.bookings,
      new Date()
    );
    return this.result;
  }
}
```
Note: assigning `this.result` inside a JS Object may not trigger widget refresh in some Appsmith versions; if the text widgets stay empty, use `storeValue("result", ...)` and bind widgets to `{{appsmith.store.result.message}}` etc.

## 5. How to run T1–T8
Time on the real clock is 2026-11 or later, so dates in Dec 2026 are future. T6 needs a past date, so it works with the real clock. To reproduce the exact "now = 2026-11-30T12:00", run the pure function from the JS Object editor:
1. Open `Checker`, select function `decide`, and in the *Run with parameters* box enter the arguments, e.g. T1:
   `"2026-12-01T12:30", 60, false, Data.bookings, new Date("2026-11-30T12:00")`
2. Run and read the output (decision, reasonCode). Record it in `docs/test-results.md`, low-code column.

| ID | startTime | duration | isBlocked | Expected |
|----|-----------|----------|-----------|----------|
| T1 | 2026-12-01T12:30 | 60 | false | AVAILABLE |
| T2 | 2026-12-01T10:00 | 60 | false | OVERLAP |
| T3 | 2026-12-01T12:30 | 60 | true | ROOM_BLOCKED |
| T4 | 2026-12-01T12:30 | 0 | false | INVALID_DURATION |
| T5 | 2026-12-01T12:30 | 121 | false | INVALID_DURATION |
| T6 | 2026-11-29T10:00 | 60 | false | START_IN_PAST |
| T7 | 2026-12-01T10:30 | 30 | false | AVAILABLE |
| T8 | run T1–T7, then check `Data.bookings` | – | – | unchanged (3 entries, same times) |

Also test through the real UI (widgets + button) for at least T1, T2, T4, and T6.

## 6. Requirements that may be hard in low-code
- **Deterministic time (AC1/tests):** the clock is easy to read but awkward to inject; you must pass `now` manually to test with a fixed time.
- **Automated tests:** the free plan has no built-in test runner for JS Objects; T1–T8 are manual (or require paid/Git workflows).
- **Freezing data (T8):** JS objects can be edited in the UI by anyone with edit access; `Object.freeze` helps at runtime only, not against editors.
- **Integer / type validation:** widgets return strings or numbers inconsistently (empty input -> `""`, `NaN`, or `null`).
- **Time zones:** Datepicker returns ISO strings that may include an offset; mismatch with bookings stored without offset can shift results.
- **Separation of rules and UI:** possible with JS Objects, but bindings `{{ }}` tempt you to put logic in widgets.
- **Version control / portability:** Git sync may need a paid plan; export is a JSON file tied to Appsmith.
- **Responsive 360px layout:** Appsmith's canvas is designed mainly for desktop; check the mobile view manually.
