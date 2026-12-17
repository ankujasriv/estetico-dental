// GET /api/slots?date=YYYY-MM-DD — available appointment times for a date.
import { config } from '../../lib/schedule.js';
import { availability } from '../../lib/bookings.js';
import { json, handleError } from '../../lib/util.js';

export async function onRequestGet({ request, env }) {
  try {
    const date = new URL(request.url).searchParams.get('date') || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: 'Invalid date.' }, 400);
    const slots = await availability(env, config(env), date);
    return json({ date, slots });
  } catch (err) {
    return handleError(err);
  }
}
