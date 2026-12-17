// WhatsApp Business Platform (Cloud API) template messages.
// Templates must be created and approved in WhatsApp Manager with exactly these names
// and parameter counts. Wording is in SETUP.md.
import { isDemo } from './util.js';

export const TEMPLATES = {
  confirmed: 'appointment_confirmed',        // {{1}} name, {{2}} date, {{3}} time, {{4}} booking ID
  reminder: 'appointment_reminder',          // {{1}} name, {{2}} "tomorrow, Thu 29 Oct" / "today", {{3}} time, {{4}} booking ID
  reschedule: 'appointment_reschedule_needed', // {{1}} name, {{2}} booking ID
};

export const whatsappConfigured = (env) => Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID);

// Returns { ok: true, id } or { ok: false, error }. Never throws, so a messaging
// problem can never undo a confirmed booking.
export async function sendTemplate(env, toE164, template, params) {
  const to = String(toE164).replace(/\D/g, '');
  if (isDemo(env) && !whatsappConfigured(env)) {
    console.log(`[demo] WhatsApp ${template} → +${to}: ${JSON.stringify(params)}`);
    return { ok: true, id: 'demo' };
  }
  if (!whatsappConfigured(env)) return { ok: false, error: 'WhatsApp not configured' };

  const version = env.WHATSAPP_API_VERSION || 'v23.0';
  try {
    const res = await fetch(`https://graph.facebook.com/${version}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: template,
          language: { code: env.WHATSAPP_TEMPLATE_LANG || 'en' },
          components: [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text: String(text).slice(0, 200) })) }],
        },
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: body.error?.message || `HTTP ${res.status}` };
    return { ok: true, id: body.messages?.[0]?.id || '' };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
}

// ---------- Formatting helpers (IST) ----------
const opts = { timeZone: 'Asia/Kolkata' };
export const fmtDate = (date) =>
  new Date(`${date}T12:00:00+05:30`).toLocaleDateString('en-IN', { ...opts, weekday: 'short', day: 'numeric', month: 'short' });
export const fmtTime = (time) => {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
