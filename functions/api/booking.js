// POST /api/booking — validate details, hold the slot, create a Razorpay order.
// The appointment is only added to the calendar after payment (see verify.js / razorpay-webhook.js).
import { config } from '../../lib/schedule.js';
import { availability, createBooking, publicView, STATUS } from '../../lib/bookings.js';
import { createOrder } from '../../lib/razorpay.js';
import { json, handleError, HttpError, isDemo, newBookingId, readJson, sameOrigin, verifyTurnstile } from '../../lib/util.js';
import { treatments } from '../../src/data/site.mjs';
import { PHONE_COUNTRIES, digitsLabel, normalisePhone } from '../../src/data/phone.mjs';

const TREATMENTS = {
  general: 'General check-up / not sure',
  pain: 'Tooth pain / emergency',
  ...Object.fromEntries(treatments.map((t) => [t.slug, t.name])),
};

function validate(input) {
  const errors = {};
  const str = (v) => (typeof v === 'string' ? v.trim() : '');

  const name = str(input.name).replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 80 || !/^[\p{L}\p{M} .'-]+$/u.test(name)) errors.name = 'Please enter your full name (letters only).';

  const country = PHONE_COUNTRIES.find((c) => c.iso === str(input.country));
  const phone = country ? normalisePhone(country.iso, str(input.phone)) : null;
  if (!country) errors.phone = 'Please choose your country code.';
  else if (!phone) errors.phone = `Please enter a valid ${digitsLabel(country)} mobile number for ${country.name} (+${country.dial}).`;

  const email = str(input.email).toLowerCase();
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) errors.email = 'Please enter a valid email address, or leave it blank.';

  const treatment = TREATMENTS[str(input.treatment)] ? str(input.treatment) : 'general';
  const date = str(input.date);
  const time = str(input.time);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = 'Please choose a date.';
  if (!/^\d{2}:\d{2}$/.test(time)) errors.slot = 'Please choose a time.';

  const notes = str(input.notes).slice(0, 500);
  if (input.consent !== true) errors.consent = 'Please confirm you understand the consultation fee.';

  const waConsent = input.whatsapp === true ? 'Yes' : 'No';

  return { errors, data: { name, phone: phone ? phone.display : '', phoneE164: phone ? phone.e164 : '', email, treatment: TREATMENTS[treatment], date, time, notes, waConsent } };
}

export async function onRequestPost({ request, env }) {
  try {
    if (!sameOrigin(request)) throw new HttpError(403, 'Forbidden.');
    const input = await readJson(request);

    const human = await verifyTurnstile(env, input.turnstileToken, request.headers.get('cf-connecting-ip'));
    if (!human) throw new HttpError(400, 'Please complete the security check and try again.', { field: 'turnstile' });

    const { errors, data } = validate(input);
    if (Object.keys(errors).length) throw new HttpError(422, 'Please check the highlighted fields.', { errors });

    const cfg = config(env);
    const slots = await availability(env, cfg, data.date);
    const slot = slots.find((s) => s.time === data.time);
    if (!slot) throw new HttpError(422, 'That time is not available for booking.', { errors: { slot: 'Please choose another time.' } });
    if (!slot.available) throw new HttpError(409, 'Sorry, that time was just taken. Please choose another.', { errors: { slot: 'This time was just taken. Please pick another.' } });

    const id = newBookingId();
    const amountPaise = Math.round(cfg.fee * 100);
    const order = isDemo(env)
      ? { id: `order_demo_${id}` }
      : await createOrder(env, { amountPaise, receipt: id, notes: { booking_id: id, date: data.date, time: data.time } });

    const booking = await createBooking(env, {
      id,
      ...data,
      fee: cfg.fee,
      paymentStatus: 'Pending',
      bookingStatus: STATUS.awaiting,
      orderId: order.id,
      paymentId: '',
      eventId: '',
    });

    return json({
      booking: publicView(booking),
      payment: {
        demo: isDemo(env),
        keyId: env.RAZORPAY_KEY_ID || '',
        orderId: order.id,
        amount: amountPaise,
        currency: 'INR',
        prefill: { name: data.name, contact: data.phoneE164, email: data.email },
      },
      holdMinutes: cfg.holdMinutes,
    });
  } catch (err) {
    return handleError(err);
  }
}
