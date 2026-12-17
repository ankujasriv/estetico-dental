// Clinic booking schedule. All times are India Standard Time (UTC+05:30, no DST).
// Override with the BOOKING_SCHEDULE environment variable (JSON), e.g.
// {"days":[0,1,3,4,5,6],"sessions":[["11:00","20:00"]],"slotMinutes":30}
// days: 0 = Sunday … 6 = Saturday. The clinic is closed on Tuesdays (2).
// A session's end time is when the last appointment finishes (11:00–20:00 → last slot 19:30).

const IST_OFFSET_MIN = 330;
const DEFAULT = { days: [0, 1, 3, 4, 5, 6], sessions: [['11:00', '20:00']], slotMinutes: 30 };

export function config(env) {
  let schedule = DEFAULT;
  if (env.BOOKING_SCHEDULE) {
    try { schedule = { ...DEFAULT, ...JSON.parse(env.BOOKING_SCHEDULE) }; } catch { /* keep default */ }
  }
  return {
    ...schedule,
    // Rolling window: today plus this many days (6 → 7 days in total).
    daysAhead: Number(env.BOOKING_DAYS_AHEAD || 6),
    minLeadMinutes: Number(env.BOOKING_MIN_LEAD_MINUTES || 120),
    holdMinutes: 15,
    closedDates: String(env.CLOSED_DATES || '').split(',').map((s) => s.trim()).filter(Boolean),
    fee: Number(env.CONSULT_FEE_INR || 600),
  };
}

const pad = (n) => String(n).padStart(2, '0');
export const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const fromMinutes = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

// Today's date in IST as YYYY-MM-DD
export function istToday(now = Date.now()) {
  const d = new Date(now + IST_OFFSET_MIN * 60_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function istNowString(now = Date.now()) {
  const d = new Date(now + IST_OFFSET_MIN * 60_000);
  return `${istToday(now)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

// "YYYY-MM-DD HH:MM" (IST) -> epoch ms
export const istToEpoch = (date, time) => Date.parse(`${date}T${time}:00+05:30`);
export const istIso = (date, time) => `${date}T${time}:00+05:30`;

export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const dow = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

export function bookableDates(cfg, now = Date.now()) {
  const today = istToday(now);
  const out = [];
  for (let i = 0; i <= cfg.daysAhead; i++) {
    const date = addDays(today, i);
    if (!cfg.days.includes(dow(date)) || cfg.closedDates.includes(date)) continue;
    if (slotTimes(cfg, date, now).length) out.push(date);
  }
  return out;
}

// All schedule slot start times for a date that are still far enough in the future.
export function slotTimes(cfg, date, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  if (!cfg.days.includes(dow(date)) || cfg.closedDates.includes(date)) return [];
  const today = istToday(now);
  if (date < today || date > addDays(today, cfg.daysAhead)) return [];
  const earliest = now + cfg.minLeadMinutes * 60_000;
  const times = [];
  for (const [start, end] of cfg.sessions) {
    for (let m = toMinutes(start); m + cfg.slotMinutes <= toMinutes(end); m += cfg.slotMinutes) {
      const t = fromMinutes(m);
      if (istToEpoch(date, t) >= earliest) times.push(t);
    }
  }
  return times;
}

export const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;
