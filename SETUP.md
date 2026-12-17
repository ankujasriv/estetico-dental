# Estético Dental website: setup & go-live guide

A static website with a small booking backend, hosted on **Cloudflare Pages** (free), plus a tiny scheduled **Cloudflare Worker** that sends WhatsApp reminders.

| Piece | Service | Cost |
|---|---|---|
| Website + booking API | Cloudflare Pages + Functions | Free |
| WhatsApp reminders (runs every 15 min) | Cloudflare Worker with Cron Trigger | Free |
| HTTPS, firewall, DDoS protection | Cloudflare | Free |
| Spam/bot protection on the form | Cloudflare Turnstile | Free |
| Payments | Razorpay | No setup or annual fee; ~2% + GST per payment |
| Booking records ("database") | Google Sheet | Free |
| Appointments | Doctor's Google Calendar | Free |
| Confirmations & reminders | WhatsApp Business Platform (Meta) | A fraction of a rupee per message (Utility rate) |

**How a booking works**

1. The patient picks a date in the next 7 days (Tuesdays closed) and a 30-minute slot between 11:00 and 19:30. Slots are read **live** from Dr. Akshat's Google Calendar every time, and refreshed every minute while the page is open.
2. The patient enters their details, chooses whether to get WhatsApp updates, and passes the Turnstile check. A row is added to the Google Sheet as *Awaiting payment*; the slot is held for 15 minutes.
3. The patient pays the ₹600 consultation fee through Razorpay Checkout.
4. The server checks Razorpay's signature and the amount. Only then does it add the appointment to the calendar, mark the row *Paid / Confirmed*, and send the WhatsApp confirmation.
5. A Razorpay webhook repeats step 4 from Razorpay's servers, in case the patient closes the browser. Running it twice is safe: no duplicate events or messages.
6. The reminder Worker sends WhatsApp reminders **24 hours** and **2 hours** before. Each send is logged in the sheet.

If someone else takes the slot while the patient is paying, the payment is still recorded, the row is marked **"Paid – reschedule needed"**, and the patient gets a WhatsApp message saying the clinic will call.

### How the doctor's calendar controls availability

| In Google Calendar | Effect on online booking |
|---|---|
| Add a timed event (lunch, surgery, personal) | Those slots are greyed out |
| Add an **all-day** event (leave, conference) | The whole day is greyed out |
| Delete or move an event | Slots free up again immediately |
| Delete a patient's appointment event | That slot opens for booking again (cancel the patient by phone and refund in Razorpay) |
| Event marked **"Free"** (Show as → Available) | Does **not** block slots; use this for reminders/notes |

---

## 1. Try it locally (no accounts needed)

```bash
npm install
npm run dev
```

Open http://localhost:8788. `.dev.vars` sets `DEMO_MODE=true`, which simulates payment, calendar, sheet and WhatsApp (messages are printed in the terminal). Run the offline tests with `npm test`.

## 2. Put in real photos

- Clinic photos: replace the files in `src/assets/img/clinic/` with your own, keeping the **same file names**: `reception.webp`, `operatory.webp`, `laser.webp`, `detail.webp`, `exterior.webp`.
- Logo or doctor photos changed in `Media/`? Run `npm run media`.
- Text such as the address, email, treatments and FAQs is in `src/data/site.mjs`.

## 3. Domain → Cloudflare

1. Create a free Cloudflare account → **Add a site → esteticodental.com → Free plan**.
2. Review the DNS records Cloudflare imports. **Keep any MX (email) records** so existing email keeps working.
3. At your domain registrar, replace the nameservers with the two Cloudflare shows. Wait until the site shows **Active** (usually under an hour, up to 24 h).
4. Email for `Infocare@esteticodental.com`: either **Email Routing** in Cloudflare (free forwarding to a Gmail inbox) or Google Workspace (paid, full mailbox).

## 4. Google Sheet + Calendar (about 20 minutes)

1. Go to https://console.cloud.google.com (signed in as the doctor) and create a project, e.g. "Estetico Dental Website".
2. **APIs & Services → Library**: enable **Google Sheets API** and **Google Calendar API**.
3. **IAM & Admin → Service Accounts → Create**. Name it "website-booking" and skip the optional role steps.
4. Open it → **Keys → Add key → JSON**, and download the file. **Treat it like a password.**
5. Create a Google Sheet "Estético Dental Bookings", rename the first tab to `Bookings`, and **Share** it with the service account's email (`…@….iam.gserviceaccount.com`) as **Editor**. The sheet ID is the long string in its URL between `/d/` and `/edit`.
6. Google Calendar → **Settings for** the doctor's calendar → **Share with specific people → Add** the service account email with **"Make changes to events"**. The **Calendar ID** is under "Integrate calendar" (for a personal calendar it is the Gmail address).

The header row is created automatically on the first booking. Columns R–U record WhatsApp consent, confirmation and the two reminders ("Sent …", "Failed: …" or "Skipped: …").

## 5. Razorpay

1. Sign up at https://razorpay.com and complete KYC (PAN, bank account, business proof). Razorpay reviews the live website, so **deploy first (step 9)**; test mode works meanwhile.
2. **Settings → Payment capture → Automatic.**
3. **Settings → API Keys**: generate **Test mode** keys now; **Live mode** keys after activation.
4. **Settings → Webhooks → Add** (for test mode now, and again for live mode later):
   - URL: `https://esteticodental.com/api/razorpay-webhook`
   - Secret: a long random string you make up
   - Events: `payment.captured`, `payment.failed`, `order.paid`

## 6. WhatsApp Business Platform (Meta)

**Choose the sending number.** Either connect the clinic's existing **WhatsApp Business app** number (+91 99368 95985) using Meta's coexistence option, so you can keep chatting in the app, or use a **new number that is not on WhatsApp**. If the clinic number is on personal WhatsApp, move it to the WhatsApp Business app first or use a new number.

1. https://business.facebook.com → create a **Business portfolio** "Estético Dental" (website `esteticodental.com`). Start **Business verification** in Security Centre with a GST / Udyam / Shop & Establishment certificate. You can send to a limited number of patients per day before verification, which is enough to launch.
2. https://developers.facebook.com → **Create app → Business** → add the **WhatsApp** product → link it to the portfolio.
3. **WhatsApp → API Setup → Add phone number**. Display name **Estético Dental**, verify by SMS or call. Note the **Phone number ID**.
4. **Business Settings → Users → System users → Add** (Admin) → **Assign assets** (the app and the WhatsApp account) → **Generate token** with `whatsapp_business_messaging` and `whatsapp_business_management`. Copy the token (it does not expire).
5. **WhatsApp Manager → Billing**: add a payment method.
6. **WhatsApp Manager → Message templates → Create**. Category **Utility**, language **English** (code `en`). Names and placeholders must match exactly:

   **`appointment_confirmed`**
   > Hi {{1}}, your consultation at Estético Dental with Dr. Akshat Srivastava is confirmed for {{2}} at {{3}}.
   > Booking ID: {{4}}
   > Address: AVA Court, UG-15, Chestnut St, Malibu Towne, Sector 47, Gurugram. Free parking is available in the same complex.
   > Your consultation fee is adjusted against any treatment you go ahead with. To reschedule, reply here or call +91 99368 95985.

   Sample values for Meta's review: `Asha`, `Fri, 30 Oct`, `11:30 am`, `ED3F9A2C71B0`

   **`appointment_reminder`**
   > Hi {{1}}, this is a reminder of your appointment at Estético Dental {{2}} at {{3}} (Booking ID {{4}}). Please arrive 5–10 minutes early. To reschedule, reply here or call +91 99368 95985.

   Samples: `Asha`, `tomorrow, Fri 30 Oct`, `11:30 am`, `ED3F9A2C71B0`. The 2-hour reminder fills {{2}} with `today`.

   **`appointment_reschedule_needed`**
   > Hi {{1}}, we have received your payment for booking {{2}}, but your chosen time is no longer available. Our team will call you shortly to fix a new time. Your fee is safe.

   Samples: `Asha`, `ED3F9A2C71B0`

   If Meta gives the templates a different language code (e.g. `en_US`), set `WHATSAPP_TEMPLATE_LANG` to match.

Reminder rules: 24 h before and 2 h before. A reminder is skipped (and noted in the sheet) if the booking was made too close to it, so a patient never gets a confirmation and a reminder minutes apart. Only patients who ticked the WhatsApp box are messaged.

## 7. Cloudflare Turnstile

Cloudflare → **Turnstile → Add widget**. Hostname `esteticodental.com`, mode **Managed**. Copy the **Site key** and **Secret key**.

## 8. Settings you can change (in `wrangler.toml` `[vars]` or the dashboard)

| Variable | Default | Meaning |
|---|---|---|
| `CONSULT_FEE_INR` | `600` | Consultation fee in rupees |
| `BOOKING_SCHEDULE` | Every day except Tuesday, 11:00–20:00, 30-min slots | JSON, e.g. `{"days":[0,1,3,4,5,6],"sessions":[["11:00","20:00"]],"slotMinutes":30}` (0 = Sunday). The end time is when the last appointment finishes. |
| `BOOKING_DAYS_AHEAD` | `6` | Today + 6 days = 7 days bookable online |
| `BOOKING_MIN_LEAD_MINUTES` | `120` | Minimum notice for an online booking |
| `CLOSED_DATES` | none | Holidays, comma-separated, e.g. `2026-11-08,2026-11-09` (or add an all-day event in the calendar) |

## 9. Deploy

### Website

```bash
npx wrangler login
```
```bash
npm run deploy
```

Then **Workers & Pages → estetico-dental → Settings → Variables and Secrets**. Add the values below, marking 🔒 ones as **Encrypt**, and redeploy:

| Name | Value |
|---|---|
| `RAZORPAY_KEY_ID` | `rzp_test_…` first, `rzp_live_…` after activation |
| `RAZORPAY_KEY_SECRET` 🔒 | matching secret |
| `RAZORPAY_WEBHOOK_SECRET` 🔒 | webhook secret |
| `GOOGLE_SERVICE_ACCOUNT_JSON` 🔒 | entire contents of the JSON key file |
| `GOOGLE_SHEET_ID` | sheet ID |
| `GOOGLE_CALENDAR_ID` | calendar ID |
| `TURNSTILE_SITE_KEY` | Turnstile site key |
| `TURNSTILE_SECRET_KEY` 🔒 | Turnstile secret |
| `WHATSAPP_TOKEN` 🔒 | system-user token |
| `WHATSAPP_PHONE_NUMBER_ID` | phone number ID |

**Never** set `DEMO_MODE` in production. Then **Custom domains → Set up a custom domain**: add `esteticodental.com` and `www.esteticodental.com`.

### Reminder Worker

```bash
npm run deploy:reminders
```

Add its secrets once each (it asks you to paste the value):

```bash
npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_JSON --config reminders/wrangler.toml
```
```bash
npx wrangler secret put GOOGLE_SHEET_ID --config reminders/wrangler.toml
```
```bash
npx wrangler secret put WHATSAPP_TOKEN --config reminders/wrangler.toml
```
```bash
npx wrangler secret put WHATSAPP_PHONE_NUMBER_ID --config reminders/wrangler.toml
```

Its run history is under **Workers & Pages → estetico-reminders → Logs**.

## 10. Test before taking real payments

With Razorpay **test** keys:

1. Book with your own WhatsApp number using a Razorpay test payment. Check the sheet row (*Awaiting payment* → *Paid / Confirmed*), the calendar event, and the WhatsApp confirmation.
2. Book a slot 4–5 hours ahead and confirm the 2-hour reminder arrives (within 15 minutes of its time).
3. Close the browser right after paying: the webhook should still confirm the booking.
4. Add a "Lunch" event and an all-day "Leave" event in the calendar: those slots and that day should grey out within a minute.

Go live: swap in the **live** Razorpay keys (and live webhook), redeploy, then make one real booking and refund it from the Razorpay dashboard.

## Security notes

- Secrets live only in Cloudflare's encrypted settings, never in the code or the browser.
- The fee is set on the server; the browser cannot change what is charged.
- Every payment is verified twice: the Razorpay signature (HMAC-SHA256) and a direct check with Razorpay's API of the amount and order.
- Webhooks are rejected unless correctly signed.
- The booking API refuses requests from other websites, validates every field, and uses Turnstile against bots.
- Sheet writes use raw mode, so patient text can never run as a spreadsheet formula.
- A WhatsApp failure never undoes a confirmed booking; it is recorded in the sheet instead.
- Strict security headers (HTTPS-only, Content-Security-Policy, no framing): see `src/static/_headers`.
- Card, UPI and bank details are handled entirely by Razorpay and never reach this site.
- Keep the Google Sheet shared only with clinic staff and the service account.
