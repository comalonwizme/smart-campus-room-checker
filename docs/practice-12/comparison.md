# Comparison: code-based vs low-code

Only the code-based column is filled with facts. Fill the rest after you build and test the Appsmith version.

| Criterion | Code-based (HTML/JS + Node) | Low-code (Appsmith) |
|-----------|-----------------------------|---------------------|
| Functional tests (/8) | 8/8 pass (T1–T8, real `node --test` run; plus 3 extra tests, 11/11 total). Also 17/17 UI scenarios in a real browser (desktop + 360px) | TO FILL |
| Unresolved defects | 0 known (one console-noise issue, a missing favicon, was fixed) | TO FILL |
| Build and repair time (min) | TO FILL (enter your own measured total) | TO FILL |
| – setup (min) | TO FILL | TO FILL |
| – implementation (min) | TO FILL | TO FILL |
| – debugging (min) | TO FILL | TO FILL |
| – testing (min) | TO FILL | TO FILL |
| Review / export / version control | Changes reviewed as a git diff on branch `practice-12` (baseline tag `practice12-baseline`); source is plain files; export = clone | TO FILL |
| Customization | Full control of rules, markup and CSS; every change is a code edit. Rule engine is separate from the UI | TO FILL |
| Security controls | UI uses `textContent` (no `innerHTML`); input validated before rules; data frozen; no secrets; no network calls; no dependencies. Not independently audited | TO FILL |
| Versioning / portability | Plain files in git; runs in any modern browser and Node; no vendor lock-in | TO FILL |
| Ongoing cost | No runtime dependencies or hosting needed locally; maintenance is developer time only | TO FILL |

## Recommendation
_TO FILL after both builds are complete: which approach would you choose and why? Reference the measured times, test results and security findings._

## Measured vs impression
Rows with numbers are measured; everything else is the author's judgement. Mark in the final text which statements are impressions. Time values must come from your own stopwatch or log, not from the AI.
