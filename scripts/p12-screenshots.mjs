// Practice #12 UI check of the static page public/p12 (code-based track).
// Usage: npm run build && npx vite preview --port 4173 &  node scripts/p12-screenshots.mjs screenshots/p12
// Records visible decision + reason code per scenario, console errors, horizontal overflow at 360px,
// and that the bookings list is unchanged after all checks (AC5).
import { chromium } from 'playwright-core';
const out = process.argv[2] ?? 'screenshots/p12';
const url = process.env.APP_URL ?? 'http://localhost:4173/p12/index.html';
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/chromium', args: ['--no-sandbox'] });
// [name, start, duration, blocked, expected code]  (real clock is used by the UI; dates are in Dec 2026 / past)
const scenarios = [
  ['T1-available', '2026-12-01T12:30', '60', false, 'AVAILABLE'],
  ['T2-overlap', '2026-12-01T10:00', '60', false, 'OVERLAP'],
  ['T3-blocked', '2026-12-01T12:30', '60', true, 'ROOM_BLOCKED'],
  ['T4-duration-0', '2026-12-01T12:30', '0', false, 'INVALID_DURATION'],
  ['T5-duration-121', '2026-12-01T12:30', '121', false, 'INVALID_DURATION'],
  ['T6-past', '2020-01-01T10:00', '60', false, 'START_IN_PAST'],
  ['T7-adjacent', '2026-12-01T10:30', '30', false, 'AVAILABLE'],
  ['X-empty-start', '', '60', false, 'INVALID_INPUT'],
];
let failures = 0;
for (const [label, w, h] of [['desktop', 1280, 800], ['mobile360', 360, 740]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url);
  const bookingsBefore = await page.textContent('#bookings');
  for (const [name, s, d, blocked, expected] of scenarios) {
    await page.fill('#start', s);
    await page.fill('#duration', d);
    await page.setChecked('#blocked', blocked);
    await page.click('button[type=submit]');
    const code = (await page.textContent('#code')).trim();
    const decision = (await page.textContent('#decision')).trim();
    const ok = code === expected;
    if (!ok) failures++;
    console.log(`${label.padEnd(9)} ${name.padEnd(16)} expected=${expected.padEnd(16)} observed=${code.padEnd(16)} (${decision}) ${ok ? 'PASS' : 'FAIL'}`);
    if (['T1-available', 'T2-overlap', 'T4-duration-0', 'T6-past'].includes(name)) {
      await page.screenshot({ path: `${out}/${label}-${name}.png`, fullPage: true });
    }
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  const bookingsAfter = await page.textContent('#bookings');
  console.log(`${label}: horizontalOverflow=${overflow} bookingsUnchanged=${bookingsBefore === bookingsAfter} consoleErrors=${errors.length}`);
  if (overflow || bookingsBefore !== bookingsAfter || errors.length) failures++;
  await page.close();
}
await browser.close();
console.log(failures ? `FAILURES: ${failures}` : 'ALL UI CHECKS PASSED');
process.exit(failures ? 1 : 0);
