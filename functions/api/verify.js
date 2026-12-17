// POST /api/verify — called by the payment page after Razorpay Checkout succeeds.
// Verifies the payment signature server-side before confirming anything.
import { config } from '../../lib/schedule.js';
import { confirmPaid, findBooking, publicView } from '../../lib/bookings.js';
import { notifyConfirmation } from '../../lib/notify.js';
import { fetchPayment } from '../../lib/razorpay.js';
import { json, handleError, HttpError, hmacHex, isDemo, readJson, safeEqual, sameOrigin } from '../../lib/util.js';

export async function onRequestPost({ request, env, waitUntil }) {
  try {
    if (!sameOrigin(request)) throw new HttpError(403, 'Forbidden.');
    const body = await readJson(request);
    const cfg = config(env);
    const orderId = String(body.razorpay_order_id || '');
    const booking = await findBooking(env, { orderId });
    if (!booking) throw new HttpError(404, 'Booking not found.');

    let paymentId;
    if (isDemo(env) && orderId.startsWith('order_demo_')) {
      paymentId = `pay_demo_${booking.id}`;
    } else {
      paymentId = String(body.razorpay_payment_id || '');
      const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`);
      if (!safeEqual(expected, String(body.razorpay_signature || ''))) throw new HttpError(400, 'Payment could not be verified.');

      const payment = await fetchPayment(env, paymentId);
      const okStatus = payment.status === 'captured' || payment.status === 'authorized';
      if (!okStatus || payment.order_id !== orderId || payment.amount !== Math.round(Number(booking.fee) * 100)) {
        throw new HttpError(400, 'Payment could not be verified.');
      }
    }

    const { booking: confirmed, transitioned } = await confirmPaid(env, cfg, booking, paymentId);
    // Send the WhatsApp confirmation after responding, so the patient isn't kept waiting.
    if (transitioned) waitUntil(notifyConfirmation(env, confirmed).catch((e) => console.error('WhatsApp confirmation', e)));
    return json({ booking: publicView(confirmed) });
  } catch (err) {
    return handleError(err);
  }
}
