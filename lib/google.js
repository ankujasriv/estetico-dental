// Google APIs (Sheets + Calendar) via a service account, using WebCrypto only.
// The service account must be given access to the sheet (Editor) and the calendar
// ("Make changes to events"). See SETUP.md.

const SCOPES = 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/calendar.events';
let cachedToken = null; // { token, exp }

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlStr = (s) => b64url(new TextEncoder().encode(s));

async function importKey(pem) {
  const body = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}

async function accessToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.exp - 60 > now) return cachedToken.token;
  const sa = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
  const header = b64urlStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64urlStr(
    JSON.stringify({ iss: sa.client_email, scope: SCOPES, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }),
  );
  const key = await importKey(sa.private_key);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claims}`));
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claims}.${b64url(sig)}` }),
  });
  if (!res.ok) throw new Error(`Google auth failed: ${res.status} ${await res.text()}`);
  const json = await res.json();
  cachedToken = { token: json.access_token, exp: now + json.expires_in };
  return cachedToken.token;
}

async function gfetch(env, url, init = {}) {
  const token = await accessToken(env);
  const res = await fetch(url, {
    ...init,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...(init.headers || {}) },
  });
  return res;
}

async function gjson(env, url, init) {
  const res = await gfetch(env, url, init);
  if (!res.ok) throw new Error(`Google API ${res.status}: ${await res.text()}`);
  return res.json();
}

// ---------- Sheets ----------
const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets';
const tab = (env) => env.GOOGLE_SHEET_TAB || 'Bookings';
const range = (env, r) => encodeURIComponent(`${tab(env)}!${r}`);

export async function sheetGetRows(env) {
  const json = await gjson(env, `${SHEETS}/${env.GOOGLE_SHEET_ID}/values/${range(env, 'A1:U')}`);
  return json.values || [];
}

export async function sheetAppend(env, row) {
  return gjson(env, `${SHEETS}/${env.GOOGLE_SHEET_ID}/values/${range(env, 'A1:U1')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: 'POST',
    body: JSON.stringify({ values: [row] }),
  });
}

export async function sheetUpdate(env, a1, values) {
  return gjson(env, `${SHEETS}/${env.GOOGLE_SHEET_ID}/values/${range(env, a1)}?valueInputOption=RAW`, {
    method: 'PUT',
    body: JSON.stringify({ values }),
  });
}

// ---------- Calendar ----------
const CAL = 'https://www.googleapis.com/calendar/v3';

// Busy ranges [startMs, endMs] on the doctor's calendar, read live on every request so
// changes the doctor makes in Google Calendar show on the booking page immediately.
//  - Timed events block their time, unless marked "Free" (transparent) or declined.
//  - All-day events (e.g. "On leave") block the whole day, even though Google marks
//    all-day events as "Free" by default.
export async function calendarBusy(env, timeMin, timeMax) {
  const params = new URLSearchParams({
    timeMin, timeMax, singleEvents: 'true', maxResults: '250', timeZone: 'Asia/Kolkata',
    fields: 'items(id,status,transparency,start,end,attendees(self,responseStatus))',
  });
  const json = await gjson(env, `${CAL}/calendars/${encodeURIComponent(env.GOOGLE_CALENDAR_ID)}/events?${params}`);
  const busy = [];
  for (const ev of json.items || []) {
    if (ev.status === 'cancelled') continue;
    if (ev.attendees?.some((a) => a.self && a.responseStatus === 'declined')) continue;
    if (ev.start?.date) {
      // All-day: end.date is exclusive. Dates are in the calendar's local day (IST).
      busy.push([Date.parse(`${ev.start.date}T00:00:00+05:30`), Date.parse(`${ev.end.date}T00:00:00+05:30`)]);
    } else if (ev.transparency !== 'transparent') {
      busy.push([Date.parse(ev.start.dateTime), Date.parse(ev.end.dateTime)]);
    }
  }
  return busy;
}

// Inserts an event with a deterministic id so repeated calls (browser + webhook) are idempotent.
export async function calendarInsert(env, event) {
  const res = await gfetch(env, `${CAL}/calendars/${encodeURIComponent(env.GOOGLE_CALENDAR_ID)}/events`, {
    method: 'POST',
    body: JSON.stringify(event),
  });
  if (res.status === 409) return { id: event.id, existed: true };
  if (!res.ok) throw new Error(`Calendar insert ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function calendarGet(env, id) {
  const res = await gfetch(env, `${CAL}/calendars/${encodeURIComponent(env.GOOGLE_CALENDAR_ID)}/events/${id}`);
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) throw new Error(`Calendar get ${res.status}: ${await res.text()}`);
  const ev = await res.json();
  return ev.status === 'cancelled' ? null : ev;
}
