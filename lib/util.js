// Shared helpers for the booking API.

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export const isDemo = (env) => String(env.DEMO_MODE).toLowerCase() === 'true';

// Reject cross-site form posts: browsers always send Origin on POST.
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  return new URL(origin).host === new URL(request.url).host;
}

export async function readJson(request, maxBytes = 8_000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, 'Request too large.');
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, 'Invalid request.');
  }
}

export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export function handleError(err) {
  if (err instanceof HttpError) return json({ error: err.message, ...err.extra }, err.status);
  console.error(err);
  return json({ error: 'Something went wrong on our side. Please call or WhatsApp us to book.' }, 500);
}

// Booking ids are lowercase hex with an "ed" prefix: valid as Google Calendar event ids (base32hex).
export function newBookingId() {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return 'ed' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Constant-time string comparison for signatures.
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return isDemo(env);
  if (!token || typeof token !== 'string') return false;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip || '' }),
  });
  const data = await res.json();
  return data.success === true;
}
