// WhatsApp confirmation (on payment) and reminders (24 h and 2 h before).
import { listBookings, setWhatsAppStatus, STATUS } from './bookings.js';
import { sendTemplate, TEMPLATES, fmtDate, fmtTime } from './whatsapp.js';
import { istNowString, istToEpoch, istToday } from './schedule.js';

const HOUR = 3_600_000;
const e164 = (phone) => '+' + String(phone).replace(/\D/g, '');
const firstName = (name) => String(name).trim().split(/\s+/)[0];
const result = (r) => (r.ok ? `Sent ${istNowString()}` : `Failed: ${r.error}`.slice(0, 200));

// Called once, right after a booking is confirmed (or found to need rescheduling).
export async function notifyConfirmation(env, booking) {
  if (booking.waConsent !== 'Yes' || booking.waConfirm) return;
  const id = booking.id.toUpperCase();
  const r = booking.bookingStatus === STATUS.reschedule
    ? await sendTemplate(env, e164(booking.phone), TEMPLATES.reschedule, [firstName(booking.name), id])
    : await sendTemplate(env, e164(booking.phone), TEMPLATES.confirmed, [firstName(booking.name), fmtDate(booking.date), fmtTime(booking.time), id]);
  await setWhatsAppStatus(env, booking, 'waConfirm', result(r));
}

// Pure scheduling rule, kept separate so it can be tested.
// A reminder is due once its time has passed and the appointment hasn't started.
// It is skipped when the booking was made too close to that reminder to be useful
// (the patient has just received their confirmation).
export function remindersDue(bookings, now = Date.now()) {
  const out = [];
  for (const b of bookings) {
    if (b.bookingStatus !== STATUS.confirmed || b.waConsent !== 'Yes') continue;
    const appt = istToEpoch(b.date, b.time);
    if (!(appt > now)) continue;
    const created = Date.parse(`${String(b.created).replace(' ', 'T')}:00+05:30`);
    for (const [field, before, minNotice] of [['wa24', 24 * HOUR, 26 * HOUR], ['wa2', 2 * HOUR, 4 * HOUR]]) {
      if (b[field] || now < appt - before) continue;
      // The 2 h reminder supersedes a 24 h one that was never sent in time.
      if (field === 'wa24' && now >= appt - 2 * HOUR) { out.push({ booking: b, field, skip: 'Skipped: superseded by 2h reminder' }); continue; }
      if (appt - created < minNotice) { out.push({ booking: b, field, skip: 'Skipped: booked shortly before' }); continue; }
      out.push({ booking: b, field });
    }
  }
  return out;
}

// Runs from the scheduled Worker (every 15 minutes).
export async function runReminders(env, now = Date.now()) {
  const due = remindersDue(await listBookings(env), now);
  const today = istToday(now);
  const log = [];
  for (const { booking: b, field, skip } of due) {
    if (skip) {
      await setWhatsAppStatus(env, b, field, skip);
      log.push(`${b.id} ${field}: ${skip}`);
      continue;
    }
    const when = b.date === today ? 'today' : `tomorrow, ${fmtDate(b.date)}`;
    const r = await sendTemplate(env, e164(b.phone), TEMPLATES.reminder, [firstName(b.name), when, fmtTime(b.time), b.id.toUpperCase()]);
    await setWhatsAppStatus(env, b, field, result(r));
    log.push(`${b.id} ${field}: ${result(r)}`);
  }
  return log;
}
