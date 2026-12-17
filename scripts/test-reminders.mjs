// Offline tests for reminder timing, Google Calendar busy parsing (incl. JWT signing)
// and the WhatsApp request format. Network calls are mocked. Run: npm test
import assert from 'node:assert/strict';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import { remindersDue } from '../lib/notify.js';
import { calendarBusy } from '../lib/google.js';
import { sendTemplate, fmtDate, fmtTime } from '../lib/whatsapp.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('  ✓', name); };
const ist = (s) => Date.parse(s.replace(' ', 'T') + ':00+05:30');
const booking = (o) => ({ id: 'ed0000000001', name: 'Test Patient', phone: '+91 9876543210', bookingStatus: 'Confirmed', waConsent: 'Yes', wa24: '', wa2: '', ...o });

console.log('Reminder timing');
await test('24h reminder due 24h before, not earlier', () => {
  const b = booking({ date: '2026-10-30', time: '11:00', created: '2026-10-26 10:00' });
  assert.equal(remindersDue([b], ist('2026-10-29 10:59')).length, 0);
  const due = remindersDue([b], ist('2026-10-29 11:00'));
  assert.deepEqual(due.map((d) => [d.field, d.skip]), [['wa24', undefined]]);
});
await test('2h reminder due 2h before; 24h already sent is left alone', () => {
  const b = booking({ date: '2026-10-30', time: '17:00', created: '2026-10-26 10:00', wa24: 'Sent' });
  assert.deepEqual(remindersDue([b], ist('2026-10-30 15:00')).map((d) => [d.field, d.skip]), [['wa2', undefined]]);
});
await test('same-day booking 7h ahead: 24h skipped, 2h sent', () => {
  const b = booking({ date: '2026-10-30', time: '18:00', created: '2026-10-30 11:00' });
  const due = remindersDue([b], ist('2026-10-30 16:00'));
  assert.deepEqual(due.map((d) => [d.field, Boolean(d.skip)]), [['wa24', true], ['wa2', false]]);
});
await test('booking 3h ahead: 2h reminder skipped (confirmation just sent)', () => {
  const b = booking({ date: '2026-10-30', time: '15:00', created: '2026-10-30 12:00', wa24: 'Skipped' });
  assert.equal(remindersDue([b], ist('2026-10-30 13:00'))[0].skip, 'Skipped: booked shortly before');
});
await test('no reminders without consent, unconfirmed, or after the appointment', () => {
  const at = ist('2026-10-30 16:00');
  assert.equal(remindersDue([booking({ date: '2026-10-30', time: '17:00', created: '2026-10-20 10:00', waConsent: 'No' })], at).length, 0);
  assert.equal(remindersDue([booking({ date: '2026-10-30', time: '17:00', created: '2026-10-20 10:00', bookingStatus: 'Awaiting payment' })], at).length, 0);
  assert.equal(remindersDue([booking({ date: '2026-10-30', time: '15:00', created: '2026-10-20 10:00' })], at).length, 0);
});

console.log('Google Calendar sync');
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const env = {
  GOOGLE_CALENDAR_ID: 'doctor@gmail.com',
  GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'site@x.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) }),
};
const realFetch = globalThis.fetch;
let eventsQuery = null;
globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  if (url.startsWith('https://oauth2.googleapis.com/token')) {
    const jwt = new URLSearchParams(init.body).get('assertion');
    const [h, c, s] = jwt.split('.');
    const ok = createVerify('RSA-SHA256').update(`${h}.${c}`).verify(publicKey, Buffer.from(s, 'base64url'));
    assert.ok(ok, 'JWT signature must verify with the service account key');
    assert.equal(JSON.parse(Buffer.from(c, 'base64url')).iss, 'site@x.iam.gserviceaccount.com');
    return new Response(JSON.stringify({ access_token: 'tok', expires_in: 3600 }));
  }
  if (url.includes('/calendar/v3/calendars/')) {
    eventsQuery = new URL(url);
    return new Response(JSON.stringify({ items: [
      { status: 'confirmed', start: { dateTime: '2026-10-30T13:00:00+05:30' }, end: { dateTime: '2026-10-30T14:00:00+05:30' } }, // lunch block
      { status: 'confirmed', transparency: 'transparent', start: { dateTime: '2026-10-30T16:00:00+05:30' }, end: { dateTime: '2026-10-30T17:00:00+05:30' } }, // marked Free
      { status: 'confirmed', start: { date: '2026-10-31' }, end: { date: '2026-11-01' } }, // all-day leave
      { status: 'confirmed', start: { dateTime: '2026-10-30T18:00:00+05:30' }, end: { dateTime: '2026-10-30T19:00:00+05:30' }, attendees: [{ self: true, responseStatus: 'declined' }] },
      { status: 'cancelled', start: { dateTime: '2026-10-30T11:00:00+05:30' }, end: { dateTime: '2026-10-30T12:00:00+05:30' } },
    ] }));
  }
  throw new Error('Unexpected fetch ' + url);
};
// Only the lunch block and the all-day leave may block: "Free", declined and cancelled events don't.
await test('JWT signed correctly; timed + all-day events block, Free/declined/cancelled do not', async () => {
  const busy = await calendarBusy(env, '2026-10-30T00:00:00+05:30', '2026-11-01T00:00:00+05:30');
  assert.equal(eventsQuery.searchParams.get('singleEvents'), 'true');
  assert.deepEqual(busy, [
    [ist('2026-10-30 13:00'), ist('2026-10-30 14:00')],
    [ist('2026-10-31 00:00'), ist('2026-11-01 00:00')],
  ]);
});

console.log('WhatsApp request');
let sent = null;
globalThis.fetch = async (url, init) => { sent = { url: String(url), init }; return new Response(JSON.stringify({ messages: [{ id: 'wamid.1' }] })); };
await test('template message has the Cloud API shape', async () => {
  const r = await sendTemplate({ WHATSAPP_TOKEN: 't', WHATSAPP_PHONE_NUMBER_ID: '123' }, '+91 98765 43210', 'appointment_confirmed', ['Test', fmtDate('2026-10-30'), fmtTime('17:30'), 'ED0000000001']);
  assert.deepEqual(r, { ok: true, id: 'wamid.1' });
  assert.match(sent.url, /graph\.facebook\.com\/v\d+\.\d+\/123\/messages$/);
  const body = JSON.parse(sent.init.body);
  assert.equal(body.to, '919876543210');
  assert.equal(body.template.name, 'appointment_confirmed');
  assert.deepEqual(body.template.components[0].parameters.map((p) => p.text), ['Test', 'Fri, 30 Oct', '5:30 pm', 'ED0000000001']);
});
await test('API errors are reported, never thrown', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'Template not found' } }), { status: 400 });
  assert.deepEqual(await sendTemplate({ WHATSAPP_TOKEN: 't', WHATSAPP_PHONE_NUMBER_ID: '1' }, '+91 1', 'x', []), { ok: false, error: 'Template not found' });
});

globalThis.fetch = realFetch;
console.log(`\n${passed} tests passed`);
