// GET /api/config — public booking settings for the booking page.
import { config, bookableDates, istToday, addDays } from '../../lib/schedule.js';
import { json, isDemo } from '../../lib/util.js';

// Cloudflare's documented always-pass test key, used only in demo mode.
const TEST_SITE_KEY = '1x00000000000000000000AA';

export function onRequestGet({ env }) {
  const cfg = config(env);
  const today = istToday();
  return json({
    fee: cfg.fee,
    currency: 'INR',
    demo: isDemo(env),
    turnstileSiteKey: env.TURNSTILE_SITE_KEY || (isDemo(env) ? TEST_SITE_KEY : ''),
    windowStart: today,
    windowEnd: addDays(today, cfg.daysAhead),
    dates: bookableDates(cfg),
    closedWeekdays: [0, 1, 2, 3, 4, 5, 6].filter((d) => !cfg.days.includes(d)),
    closedDates: cfg.closedDates,
  });
}
