// Estético Dental — WhatsApp reminder Worker.
// Runs every 15 minutes (see wrangler.toml), reads the bookings sheet and sends
// 24-hour and 2-hour reminders. Each send is logged in the sheet so nothing repeats.
import { runReminders } from '../lib/notify.js';

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      runReminders(env)
        .then((log) => { if (log.length) console.log(log.join('\n')); })
        .catch((err) => console.error('Reminder run failed', err)),
    );
  },

  // No public HTTP interface.
  async fetch() {
    return new Response('Not found', { status: 404 });
  },
};
