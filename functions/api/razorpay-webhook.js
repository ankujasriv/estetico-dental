// POST /api/razorpay-webhook — server-to-server safety net from Razorpay.
// Confirms bookings even if the patient closes the browser right after paying.
import { config } from '../../lib/schedule.js';
import { confirmPaid, findBooking, markFailed } from '../../lib/bookings.js';
import { notifyConfirmation } from '../../lib/notify.js';
import { hmacHex, json, safeEqual } from '../../lib/util.js';

export async function onRequestPost({ request, env, waitUntil }) {
  const raw = await request.text();
  if (!env.RAZORPAY_WEBHOOK_SECRET) return json({ error: 'Webhook not configured' }, 401);
  const expected = await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, raw);
  if (!safeEqual(expected, request.headers.get('x-razorpay-signature') || '')) {
    return json({ error: 'Invalid signature' }, 401);
  }

  let event;
  try { event = JSON.parse(raw); } catch { return json({ error: 'Bad payload' }, 400); }
  const payment = event.payload?.payment?.entity;
  if (!payment?.order_id) return json({ ok: true });

  try {
    const booking = await findBooking(env, { orderId: payment.order_id });
    if (!booking) return json({ ok: true, note: 'No matching booking' });

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      if (payment.amount === Math.round(Number(booking.fee) * 100)) {
        const { booking: confirmed, transitioned } = await confirmPaid(env, config(env), booking, payment.id);
        if (transitioned) waitUntil(notifyConfirmation(env, confirmed).catch((e) => console.error('WhatsApp confirmation', e)));
      }
    } else if (event.event === 'payment.failed') {
      await markFailed(env, booking);
    }
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    // A 5xx makes Razorpay retry later, which is what we want for transient Google errors.
    return json({ error: 'Temporary error' }, 500);
  }
}
