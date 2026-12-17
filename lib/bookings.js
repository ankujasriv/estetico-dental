// Booking storage (Google Sheet) and slot availability (Google Calendar).
// In DEMO_MODE everything is kept in memory so the full flow can be tried locally.
import { sheetGetRows, sheetAppend, sheetUpdate, calendarBusy, calendarInsert, calendarGet } from './google.js';
import { isDemo } from './util.js';
import { istIso, istNowString, istToEpoch, overlaps, slotTimes } from './schedule.js';

export const HEADER = [
  'Booking ID', 'Created (IST)', 'Name', 'Phone', 'Email', 'Treatment', 'Appointment date', 'Appointment time', 'Notes',
  'Fee (INR)', 'Payment status', 'Booking status', 'Razorpay order ID', 'Razorpay payment ID', 'Calendar event ID', 'Updated (IST)', 'Source',
  'WhatsApp consent', 'WhatsApp confirmation', 'WhatsApp 24h reminder', 'WhatsApp 2h reminder',
];
const FIELDS = [
  'id', 'created', 'name', 'phone', 'email', 'treatment', 'date', 'time', 'notes', 'fee', 'paymentStatus', 'bookingStatus', 'orderId', 'paymentId', 'eventId', 'updated', 'source',
  'waConsent', 'waConfirm', 'wa24', 'wa2',
];
// Sheet column letter for each WhatsApp status field
const WA_COLUMN = { waConfirm: 'S', wa24: 'T', wa2: 'U' };

export const STATUS = {
  awaiting: 'Awaiting payment',
  confirmed: 'Confirmed',
  reschedule: 'Paid – reschedule needed',
};

const demoStore = new Map(); // id -> booking (DEMO_MODE only)

const toRow = (b) => FIELDS.map((f) => (b[f] ?? '') === '' ? '' : String(b[f]));
const fromRow = (row, i) => Object.fromEntries([...FIELDS.map((f, j) => [f, row[j] ?? '']), ['rowNumber', i + 1]]);

export async function listBookings(env) {
  if (isDemo(env)) return [...demoStore.values()];
  const rows = await sheetGetRows(env);
  return rows.map(fromRow).filter((b, i) => i > 0 && b.id);
}

export async function createBooking(env, b) {
  const booking = { ...b, created: istNowString(), updated: istNowString(), source: 'Website' };
  if (isDemo(env)) {
    demoStore.set(booking.id, booking);
    return booking;
  }
  const rows = await sheetGetRows(env);
  if (!rows.length || rows[0][0] !== HEADER[0] || rows[0].length < HEADER.length) await sheetUpdate(env, 'A1:U1', [HEADER]);
  await sheetAppend(env, toRow(booking));
  return booking;
}

export async function findBooking(env, { id, orderId }) {
  const all = await listBookings(env);
  return all.find((b) => (id && b.id === id) || (orderId && b.orderId === orderId)) || null;
}

async function saveStatus(env, booking, fields) {
  Object.assign(booking, fields, { updated: istNowString() });
  if (isDemo(env)) return booking;
  // Columns K..P: payment status, booking status, order id, payment id, event id, updated
  await sheetUpdate(env, `K${booking.rowNumber}:P${booking.rowNumber}`, [
    [booking.paymentStatus, booking.bookingStatus, booking.orderId, booking.paymentId, booking.eventId, booking.updated],
  ]);
  return booking;
}

// ---------- Availability ----------
async function busyRanges(env, cfg, date) {
  const dayStart = istIso(date, '00:00');
  const dayEnd = istIso(date, '23:59');
  if (isDemo(env)) {
    // Pretend a few slots are already taken so the UI can be checked.
    const taken = slotTimes(cfg, date).filter((_, i) => i % 4 === 1);
    const confirmed = [...demoStore.values()].filter((b) => b.date === date && b.bookingStatus === STATUS.confirmed).map((b) => b.time);
    return [...taken, ...confirmed].map((t) => [istToEpoch(date, t), istToEpoch(date, t) + cfg.slotMinutes * 60_000]);
  }
  return calendarBusy(env, dayStart, dayEnd);
}

function activeHolds(bookings, cfg, date, now = Date.now()) {
  return bookings
    .filter((b) => b.date === date && b.bookingStatus === STATUS.awaiting)
    .filter((b) => now - Date.parse(`${b.created.replace(' ', 'T')}:00+05:30`) < cfg.holdMinutes * 60_000)
    .map((b) => b.time);
}

export async function availability(env, cfg, date) {
  const times = slotTimes(cfg, date);
  if (!times.length) return [];
  const [busy, bookings] = await Promise.all([busyRanges(env, cfg, date), listBookings(env)]);
  const held = new Set(activeHolds(bookings, cfg, date));
  return times.map((time) => {
    const s = istToEpoch(date, time);
    const e = s + cfg.slotMinutes * 60_000;
    const available = !held.has(time) && !busy.some(([bs, be]) => overlaps(s, e, bs, be));
    return { time, available };
  });
}

// Records a WhatsApp send result ("Sent 2026-10-23 14:05", "Failed: …", "Skipped: …").
export async function setWhatsAppStatus(env, booking, field, value) {
  booking[field] = value;
  if (isDemo(env) || !booking.rowNumber) return;
  const col = WA_COLUMN[field];
  await sheetUpdate(env, `${col}${booking.rowNumber}`, [[value]]);
}

// ---------- Confirmation after successful payment (idempotent) ----------
// Returns { booking, transitioned }. `transitioned` is true only for the single call that
// actually confirmed the booking, so follow-up messages are sent exactly once even when the
// browser and the Razorpay webhook confirm at the same moment.
export async function confirmPaid(env, cfg, booking, paymentId) {
  if (booking.bookingStatus === STATUS.confirmed || booking.bookingStatus === STATUS.reschedule) {
    return { booking, transitioned: false };
  }

  if (isDemo(env)) {
    const b = await saveStatus(env, booking, { paymentStatus: 'Paid', bookingStatus: STATUS.confirmed, paymentId, eventId: booking.id });
    return { booking: b, transitioned: true };
  }

  const start = istToEpoch(booking.date, booking.time);
  const end = start + cfg.slotMinutes * 60_000;
  let event = await calendarGet(env, booking.id);
  let status = STATUS.confirmed;
  let transitioned = false;

  if (!event) {
    const busy = await calendarBusy(env, new Date(start).toISOString(), new Date(end).toISOString());
    if (busy.some(([bs, be]) => overlaps(start, end, bs, be))) {
      // Could be our own event created a moment ago by the webhook; check again.
      event = await calendarGet(env, booking.id);
      if (!event) { status = STATUS.reschedule; transitioned = true; }
    }
    if (!event && status === STATUS.confirmed) {
      event = await calendarInsert(env, {
        id: booking.id,
        summary: `Consultation: ${booking.name}`,
        description: [
          `Patient: ${booking.name}`,
          `Phone: ${booking.phone}`,
          booking.email ? `Email: ${booking.email}` : null,
          `Concern: ${booking.treatment}`,
          booking.notes ? `Notes: ${booking.notes}` : null,
          '',
          `Consultation fee paid online: ₹${booking.fee} (adjust against treatment)`,
          `Booking ID: ${booking.id.toUpperCase()}`,
          `Razorpay payment: ${paymentId}`,
        ].filter((l) => l !== null).join('\n'),
        start: { dateTime: istIso(booking.date, booking.time), timeZone: 'Asia/Kolkata' },
        end: { dateTime: new Date(end).toISOString(), timeZone: 'Asia/Kolkata' },
        colorId: '8',
      });
      transitioned = !event.existed;
    }
  }

  const saved = await saveStatus(env, booking, {
    paymentStatus: 'Paid',
    bookingStatus: status,
    paymentId,
    eventId: event ? event.id : '',
  });
  return { booking: saved, transitioned };
}

export async function markFailed(env, booking) {
  if (booking.bookingStatus !== STATUS.awaiting) return booking;
  return saveStatus(env, booking, { paymentStatus: 'Failed' });
}

export const publicView = (b) => ({
  id: b.id.toUpperCase(),
  name: b.name,
  date: b.date,
  time: b.time,
  treatment: b.treatment,
  fee: Number(b.fee),
  status: b.bookingStatus,
});
