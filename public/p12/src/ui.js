// UI only: reads form, calls the pure engine, renders with textContent (never innerHTML).
import { checkAvailability } from './availability.js';
import { BOOKINGS } from './data.js';

const $ = (id) => document.getElementById(id);
const fmt = (s) => s.replace('T', ' ');

for (const b of BOOKINGS) {
  const li = document.createElement('li');
  li.textContent = `${fmt(b.start)} – ${fmt(b.end).slice(11)}`;
  $('bookings').appendChild(li);
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = $('duration').value;
  const input = {
    startTime: $('start').value,
    durationMinutes: raw === '' ? NaN : Number(raw),
    isBlocked: $('blocked').checked,
    bookings: BOOKINGS,
  };
  const r = checkAvailability(input, new Date()); // the only place the real clock is read
  const box = $('result');
  box.hidden = false;
  box.className = r.available ? 'ok' : (r.reasonCode.startsWith('INVALID') ? 'warn' : 'no');
  $('decision').textContent = r.available ? 'Available' : 'Unavailable';
  $('message').textContent = r.message;
  $('code').textContent = r.reasonCode;
});
