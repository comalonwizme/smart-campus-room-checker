# Security checklist

Scope: your own code and your own Appsmith app only. Do not scan or probe third-party services.

## A. Code-based app

### A1. Injection / XSS review (static, done on the code)
- [x] `public/p12/src/ui.js` writes to the DOM only via `textContent` and `createElement`. `grep innerHTML public/p12/src/*.js` finds only a comment.
- [x] No `eval`, `new Function`, `document.write`, or inline event handlers; the only script is a module file.
- [x] User input (start, duration, blocked) is validated in `public/p12/src/validation.js` with a strict regex and type checks before use.
- [x] Error messages are fixed strings; user input is never echoed back into them.
- [ ] You: re-run `grep -rnE "innerHTML|eval\(|new Function|document\.write" public/p12` and confirm nothing but comments.
- Residual risk: no Content-Security-Policy header/meta is set. Consider adding `<meta http-equiv="Content-Security-Policy" content="default-src 'self'">` (not added yet; it is an optional hardening step).

### A2. Secrets
- [x] No API keys, tokens or passwords in the code; no `.env`; no network requests.
- [ ] You: run `git log -p | grep -iE "key|token|secret|password"` before pushing.

### A3. Permissions / public sharing
- [x] Runs locally; nothing is deployed.
- [ ] You: if you push to GitHub, use a repo with only fictional data; decide public vs private deliberately.

### A4. Dependencies (SCA)
- [x] The P12 page has zero dependencies (plain JS, Node built-in test runner). The surrounding repo has React/Vite/Vitest from earlier practices.
- [ ] You: run `npm audit` for the repo (the P12 page itself ships no third-party code; findings, if any, come from the React/Vite/Vitest toolchain of earlier practices, so note which package and whether it reaches the P12 page: it does not). Keep Node itself updated.

### A5. Safe manual runtime checks (DAST) in your own browser
Run `npm run build && npx vite preview --port 4173`, open `http://localhost:4173/p12/index.html` (ES modules need http, not file://) and try:
- [ ] Duration `<img src=x onerror=alert(1)>` -> input type=number rejects it; no alert.
- [ ] Duration `1e3`, `-5`, `0`, `121`, `60.5`, empty -> clear message, no crash.
- [ ] Clear the start field -> "valid start date" message.
- [ ] Open DevTools Console: no errors after each check.
- [ ] In DevTools, edit the DOM value of the start field to a script string, then submit -> INVALID_INPUT message, no script runs.
- [ ] Resize to 360px width: no horizontal scrolling, controls usable.
- [ ] After many checks, bookings list is unchanged (AC5).

## B. Low-code (Appsmith) – items for you to check manually
- [ ] App/page sharing: not public; no "make public" toggle enabled; only intended people invited.
- [ ] Workspace permissions: members have least-needed role (View vs Edit).
- [ ] No real data, credentials, datasources or API keys connected; only the fictional bookings JS Object.
- [ ] Widgets bound to user input are Text/Input widgets (no HTML/iframe/custom widget rendering user input).
- [ ] Try the same XSS-style strings from A5 in the Appsmith UI; confirm they are shown as plain text or rejected.
- [ ] Who can edit `Data.bookings`? (Anyone with Edit access can; note it as a risk for AC5/T8.)
- [ ] Platform responsibility: Appsmith hosts and patches the platform (shared responsibility); you own app config and access. Note the version/date shown in your workspace.
- [ ] Export / Git sync: note whether the app JSON export contains anything sensitive before sharing.
- [ ] Audit logs / version history: check whether available on the free plan and record the answer.
