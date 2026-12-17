// Minimal Razorpay REST client (Orders + Payments).
const API = 'https://api.razorpay.com/v1';

const auth = (env) => 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);

async function call(env, path, init = {}) {
  const res = await fetch(API + path, {
    ...init,
    headers: { authorization: auth(env), 'content-type': 'application/json' },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Razorpay ${path} ${res.status}: ${JSON.stringify(body)}`);
  return body;
}

export const createOrder = (env, { amountPaise, receipt, notes }) =>
  call(env, '/orders', { method: 'POST', body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }) });

export const fetchPayment = (env, paymentId) => call(env, `/payments/${encodeURIComponent(paymentId)}`);
