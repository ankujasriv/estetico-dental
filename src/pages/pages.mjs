import { clinic, doctor, reviews, treatments, faqs, whatsappLink } from '../data/site.mjs';
import { esc, icon } from '../layout.mjs';
import { faqList, mapBlock, pageHero, reviewCard } from './partials.mjs';
import { PHONE_COUNTRIES, digitsLabel } from '../data/phone.mjs';

const about = {
  path: '/about/',
  title: 'Dr. Akshat Srivastava, MDS · Endodontist & Aesthetic Dental Surgeon',
  description:
    'Meet Dr. Akshat Srivastava: MDS Gold Medalist in Conservative Dentistry & Endodontics, Fellowship in Laser & Aesthetic Dentistry (ILAMED, Germany), practising since 2014.',
  body: `
${pageHero({ eyebrow: 'Your dentist', title: 'Dr. Akshat <em>Srivastava</em>', lede: `${doctor.title} · MDS, Gold Medalist` })}
<section class="section section-white">
  <div class="container doc-grid doc-grid-about">
    <figure class="doc-figure doc-figure-sticky">
      <picture>
        <source type="image/webp" srcset="/assets/img/dr-akshat-portrait-640.webp 640w, /assets/img/dr-akshat-portrait-960.webp 960w" sizes="(min-width: 960px) 40vw, 90vw">
        <img src="/assets/img/dr-akshat-portrait-960.jpg" alt="Portrait of Dr. Akshat Srivastava" width="960" height="1280">
      </picture>
    </figure>
    <div class="prose prose-lg">
      ${doctor.bio.map((p) => `<p>${esc(p)}</p>`).join('')}
      <h2 class="label label-rule">Credentials</h2>
      <ul class="cred-list">
        ${doctor.credentials.map(([a, b]) => `<li><span>${esc(a)}</span><span class="cred-sub">${esc(b)}</span></li>`).join('')}
      </ul>
      <div class="cta-row">
        <a class="btn btn-dark" href="/book/">Book with Dr. Akshat ${icon('arrow')}</a>
        <a class="btn btn-ghost" href="/treatments/">See treatments</a>
      </div>
    </div>
  </div>
</section>
<section class="section section-ivory">
  <div class="container">
    <p class="eyebrow">What patients notice</p>
    <h2 class="display-lg">Explained clearly.<br>Treated <em>gently.</em></h2>
    <div class="review-grid review-grid-3">
      ${reviews.slice(0, 3).map(reviewCard).join('')}
    </div>
  </div>
</section>`,
};

const treatmentsIndex = {
  path: '/treatments/',
  title: 'Dental Treatments in Sector 47, Gurugram',
  description:
    'Root canal treatment, smile design and veneers, laser dentistry, whitening, crowns, implants, aligners, cleaning, extractions and kids’ dentistry at Estético Dental, Gurugram.',
  body: `
${pageHero({ eyebrow: 'Treatments', title: 'Care for health.<br>Craft for <em>confidence.</em>', lede: 'Every treatment begins with a thorough consultation and a clear explanation of your options, so nothing is a surprise.' })}
<section class="section section-white">
  <div class="container">
    <ul class="tx-cards">
      ${treatments
        .map(
          (t, i) => `<li class="reveal"><a class="tx-card" href="/treatments/${t.slug}/">
        <span class="label">${String(i + 1).padStart(2, '0')}</span>
        <h2>${esc(t.name)}</h2>
        <p>${esc(t.short)}</p>
        <span class="link-arrow">Learn more ${icon('arrow')}</span>
      </a></li>`,
        )
        .join('')}
    </ul>
  </div>
</section>`,
};

const treatmentPages = treatments.map((t, i) => {
  const others = treatments.filter((o) => o.slug !== t.slug).slice(0, 3);
  return {
    path: `/treatments/${t.slug}/`,
    title: `${t.name} in Gurugram`,
    description: `${t.short} ${t.name} at Estético Dental, Sector 47, Gurugram, by Dr. Akshat Srivastava, MDS.`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'MedicalProcedure',
      name: t.name,
      description: t.lead,
      url: `${clinic.domain}/treatments/${t.slug}/`,
    },
    body: `
${pageHero({ eyebrow: `<a href="/treatments/">Treatments</a> / ${String(i + 1).padStart(2, '0')}`, title: esc(t.name), lede: esc(t.short) })}
<section class="section section-white">
  <div class="container split split-top">
    <div class="prose prose-lg">
      <p class="lede">${esc(t.lead)}</p>
      <h2 class="label label-rule">When it may help</h2>
      <ul class="check-list">${t.when.map((w) => `<li>${icon('check')}<span>${esc(w)}</span></li>`).join('')}</ul>
    </div>
    <figure class="tx-figure">
      <img src="/assets/img/clinic/${t.image}.webp" alt="" width="1200" height="900" loading="lazy">
    </figure>
  </div>
</section>
<section class="section section-ivory">
  <div class="container">
    <p class="eyebrow">What to expect</p>
    <ol class="pillars pillars-4">
      ${t.steps.map(([h, p], n) => `<li class="reveal"><span class="label">0${n + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}
    </ol>
    <p class="note-card">${icon('shield')}<span>${esc(t.notes)}</span></p>
  </div>
</section>
<section class="section section-dark">
  <div class="container split">
    <div>
      <p class="eyebrow eyebrow-dark">Next step</p>
      <h2 class="display-lg">Start with a <em>consultation.</em></h2>
    </div>
    <div class="prose prose-dark">
      <p>Dr. Akshat will examine, explain your options and costs, and answer every question before anything begins. The consultation fee is adjusted against your treatment if you go ahead.</p>
      <div class="cta-row">
        <a class="btn btn-light" href="/book/?treatment=${t.slug}">Book a consultation ${icon('arrow')}</a>
        <a class="btn btn-ghost-light" href="${whatsappLink(`Hello, I would like to know more about ${t.name}.`)}" target="_blank" rel="noopener">${icon('whatsapp')} Ask on WhatsApp</a>
      </div>
    </div>
  </div>
</section>
<section class="section section-white">
  <div class="container">
    <p class="eyebrow">Related treatments</p>
    <ul class="tx-cards tx-cards-3">
      ${others
        .map(
          (o) => `<li><a class="tx-card" href="/treatments/${o.slug}/"><h2>${esc(o.name)}</h2><p>${esc(o.short)}</p><span class="link-arrow">Learn more ${icon('arrow')}</span></a></li>`,
        )
        .join('')}
    </ul>
  </div>
</section>`,
  };
});

const contact = {
  path: '/contact/',
  title: 'Visit Estético Dental · AVA Court, Sector 47, Gurugram',
  description: 'Find Estético Dental at AVA Court, UG-15, Chestnut St, Malibu Towne, Sector 47, Gurugram. Walk-ins welcome, free parking in the same complex. Call or WhatsApp +91 99368 95985.',
  body: `
${pageHero({ eyebrow: 'Visit', title: 'Come and <em>see us.</em>', lede: clinic.walkIns })}
<section class="section section-white">
  <div class="container">
    ${mapBlock()}
  </div>
</section>
<section class="section section-ivory">
  <div class="container contact-cards">
    <a class="contact-card" href="tel:${clinic.phone}">${icon('phone')}<span class="label">Call</span><span class="contact-big">${clinic.phoneDisplay}</span></a>
    <a class="contact-card" href="${whatsappLink()}" target="_blank" rel="noopener">${icon('whatsapp')}<span class="label">WhatsApp</span><span class="contact-big">Chat with us</span></a>
    <a class="contact-card" href="mailto:${clinic.email}">${icon('mail')}<span class="label">Email</span><span class="contact-big">${clinic.email}</span></a>
    <a class="contact-card" href="/book/">${icon('calendar')}<span class="label">Book online</span><span class="contact-big">Reserve a time</span></a>
  </div>
</section>
<section class="section section-white">
  <div class="container split split-top">
    <h2 class="display-lg">Questions <em>answered.</em></h2>
    ${faqList(faqs)}
  </div>
</section>`,
};

const book = {
  path: '/book/',
  title: 'Book a Consultation',
  description: 'Book a consultation with Dr. Akshat Srivastava at Estético Dental, Gurugram. Choose a time and confirm securely online.',
  scripts: ['/assets/js/book.js'],
  body: `
${pageHero({ eyebrow: 'Book a consultation', title: 'Reserve your <em>time.</em>', lede: 'Choose a time, share a few details, then confirm with a secure online payment. Your appointment goes straight into Dr. Akshat’s calendar.' })}
<section class="section section-white">
  <div class="container book-grid">
    <form class="book-form" id="book-form" novalidate>
      <ol class="progress" aria-label="Booking progress">
        <li aria-current="step"><span>1</span> Details</li>
        <li><span>2</span> Payment</li>
        <li><span>3</span> Confirmed</li>
      </ol>

      <div class="form-error-summary" id="error-summary" tabindex="-1" role="alert" hidden></div>

      <fieldset>
        <legend class="label label-rule">Your details</legend>
        <div class="field">
          <label for="name">Full name <span class="req" aria-hidden="true">*</span></label>
          <input id="name" name="name" type="text" autocomplete="name" required maxlength="80" aria-describedby="name-err">
          <p class="field-error" id="name-err"></p>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="phone">Mobile number <span class="req" aria-hidden="true">*</span></label>
            <div class="phone-group">
              <select id="country" name="country" autocomplete="tel-country-code" aria-label="Country code" required>
                ${PHONE_COUNTRIES.map(
                  (c) => `<option value="${c.iso}" data-min="${c.min}" data-max="${c.max}" data-start="${c.start || ''}" data-dial="${c.dial}" data-example="${c.example}" data-name="${esc(c.name)}">${esc(c.name)} (+${c.dial})</option>`,
                ).join('')}
              </select>
              <input id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" required maxlength="20" placeholder="${PHONE_COUNTRIES[0].example}" aria-describedby="phone-help phone-err">
            </div>
            <p class="field-help" id="phone-help">${digitsLabel(PHONE_COUNTRIES[0])} mobile number, without the country code.</p>
            <p class="field-error" id="phone-err"></p>
          </div>
          <div class="field">
            <label for="email">Email <span class="optional">(optional)</span></label>
            <input id="email" name="email" type="email" autocomplete="email" maxlength="120" aria-describedby="email-help email-err">
            <p class="field-help" id="email-help">For your payment receipt.</p>
            <p class="field-error" id="email-err"></p>
          </div>
        </div>
        <div class="field">
          <label for="treatment">What would you like help with?</label>
          <select id="treatment" name="treatment">
            <option value="general">Not sure / general check-up</option>
            ${treatments.map((t) => `<option value="${t.slug}">${esc(t.name)}</option>`).join('')}
            <option value="pain">Tooth pain / emergency</option>
          </select>
        </div>
      </fieldset>

      <fieldset>
        <legend class="label label-rule">Date &amp; time</legend>
        <div class="field">
          <p class="field-label" id="date-label">Date <span class="req" aria-hidden="true">*</span></p>
          <div class="cal" id="date-grid"><div class="skeleton" aria-hidden="true" style="height:220px"></div></div>
          <p class="field-error" id="date-err"></p>
          <p class="cal-note">${icon('phone')}<span>Online booking is open for the next 7 days. For an appointment further ahead, call <a href="tel:${clinic.phone}">${clinic.phoneDisplay}</a> or <a href="${whatsappLink('Hello, I would like to book an appointment for a later date.')}" target="_blank" rel="noopener">WhatsApp us</a>.</span></p>
        </div>
        <div class="field">
          <p class="field-label" id="slot-label">Time <span class="req" aria-hidden="true">*</span></p>
          <div class="slot-grid" id="slot-grid" role="radiogroup" aria-labelledby="slot-label" aria-describedby="slot-err" aria-live="polite">
            <p class="muted">Choose a date to see available times.</p>
          </div>
          <p class="field-error" id="slot-err"></p>
        </div>
      </fieldset>

      <fieldset>
        <legend class="label label-rule">Anything we should know?</legend>
        <div class="field">
          <label for="notes">Notes <span class="optional">(optional)</span></label>
          <textarea id="notes" name="notes" rows="3" maxlength="500" placeholder="E.g. pain in lower left tooth since last week"></textarea>
        </div>
        <div class="field field-check">
          <input id="consent" name="consent" type="checkbox" required aria-describedby="consent-err">
          <label for="consent">I understand the consultation fee is paid online to confirm this booking, and that it is adjusted against any treatment I go ahead with. I agree to the <a href="/policies/" target="_blank">privacy policy and terms</a>.</label>
          <p class="field-error" id="consent-err"></p>
        </div>
        <div class="field field-check">
          <input id="whatsapp" name="whatsapp" type="checkbox" checked>
          <label for="whatsapp">Send my booking confirmation and appointment reminders (24 hours and 2 hours before) on WhatsApp.</label>
        </div>
      </fieldset>

      <div class="turnstile-wrap" id="turnstile"></div>

      <button class="btn btn-dark btn-block" type="submit" id="submit-btn">
        <span class="btn-label">Continue to payment</span> ${icon('arrow')}
      </button>
      <p class="muted small">You will review your booking before paying.</p>
    </form>

    <aside class="book-aside">
      <div class="aside-card">
        <p class="label">Consultation fee</p>
        <p class="fee-amount" data-fee>—</p>
        <p>${icon('check')}<span><strong>Adjusted against your treatment</strong> if you go ahead with any treatment suggested during the consultation.</span></p>
        <p>${icon('shield')}<span>Payments are processed securely by Razorpay (UPI, cards, net banking). We never see or store your card details.</span></p>
        <p>${icon('calendar')}<span>Need to reschedule? Call or WhatsApp us; your fee carries over.</span></p>
      </div>
      <div class="aside-card aside-card-quiet">
        <p class="label">Prefer not to book online?</p>
        <p>Walk-ins are welcome, or reach us directly.</p>
        <div class="cta-col">
          <a class="btn btn-ghost" href="tel:${clinic.phone}">${icon('phone')} ${clinic.phoneDisplay}</a>
          <a class="btn btn-ghost" href="${whatsappLink()}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>
        </div>
      </div>
    </aside>
  </div>
</section>`,
};

const payment = {
  path: '/book/payment/',
  title: 'Confirm & Pay',
  description: 'Review your booking and pay the consultation fee securely.',
  noindex: true,
  scripts: ['/assets/js/pay.js'],
  body: `
${pageHero({ eyebrow: 'Book a consultation', title: 'Review &amp; <em>pay.</em>' })}
<section class="section section-white">
  <div class="container narrow">
    <ol class="progress" aria-label="Booking progress">
      <li class="is-done"><span>1</span> Details</li>
      <li aria-current="step"><span>2</span> Payment</li>
      <li><span>3</span> Confirmed</li>
    </ol>
    <div id="pay-root">
      <p class="muted">Loading your booking…</p>
    </div>
  </div>
</section>`,
};

const confirmed = {
  path: '/book/confirmed/',
  title: 'Booking Confirmed',
  description: 'Your consultation at Estético Dental is confirmed.',
  noindex: true,
  scripts: ['/assets/js/confirmed.js'],
  body: `
${pageHero({ eyebrow: 'Book a consultation', title: 'See you <em>soon.</em>' })}
<section class="section section-white">
  <div class="container narrow">
    <ol class="progress" aria-label="Booking progress">
      <li class="is-done"><span>1</span> Details</li>
      <li class="is-done"><span>2</span> Payment</li>
      <li aria-current="step"><span>3</span> Confirmed</li>
    </ol>
    <div id="confirm-root">
      <p class="muted">Loading…</p>
    </div>
    <div class="confirm-visit">
      <h2 class="label label-rule">Getting here</h2>
      <p>${clinic.name}, ${clinic.address.line1}, ${clinic.address.line2}</p>
      <p>${clinic.parking}</p>
      <div class="cta-row">
        <a class="btn btn-dark" href="${clinic.mapsUrl}" target="_blank" rel="noopener">${icon('pin')} Directions</a>
        <a class="btn btn-ghost" href="${whatsappLink()}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp us</a>
      </div>
    </div>
  </div>
</section>`,
};

const policies = {
  path: '/policies/',
  title: 'Privacy Policy, Terms & Refund Policy',
  description: 'Privacy policy, terms of use, and cancellation & refund policy for Estético Dental online bookings.',
  body: `
${pageHero({ eyebrow: 'Policies', title: 'Privacy, terms <em>&amp; refunds.</em>' })}
<section class="section section-white">
  <div class="container narrow prose prose-lg policies">
    <p class="muted">Last updated: October 2026</p>

    <h2 id="privacy">Privacy policy</h2>
    <p>When you book online we collect your name, mobile number, optional email address, the treatment you are interested in, your chosen appointment time and any notes you add. We use this only to schedule and provide your care and to contact you about your appointment.</p>
    <p>Booking records are stored securely in access-restricted systems used by the clinic (Google Sheets and Google Calendar). Payments are processed by Razorpay; we never receive or store your card, UPI or bank credentials. We do not sell or share your information for marketing.</p>
    <p>If you choose to receive WhatsApp updates when booking, your name, mobile number and appointment details are used to send your booking confirmation and reminders through Meta’s WhatsApp Business Platform. These are appointment messages only, not marketing. You can opt out at any time by unticking the WhatsApp box when booking, or by letting us know.</p>
    <p>You can ask us to view, correct or delete your information at any time by contacting <a href="mailto:${clinic.email}">${clinic.email}</a> or calling ${clinic.phoneDisplay}.</p>

    <h2 id="terms">Terms of use</h2>
    <p>Information on this website is general in nature and is not a substitute for a clinical examination. Treatment recommendations are made only after consultation. Treatment outcomes vary from person to person.</p>
    <p>An online booking is confirmed only after the consultation fee has been paid successfully. The consultation fee is adjusted against the cost of any treatment suggested during the consultation that you choose to go ahead with.</p>

    <h2 id="refunds">Cancellation &amp; refund policy</h2>
    <p>To reschedule, contact us by phone or WhatsApp before your appointment; your consultation fee carries over to the new time.</p>
    <p>If you cancel at least 24 hours before your appointment, you will receive a full refund of the consultation fee. Refunds are processed to the original payment method within 5–7 working days. Cancellations within 24 hours of the appointment, or missed appointments, are not eligible for a refund but may be rescheduled once.</p>
    <p>If we need to cancel or cannot honour your booked time, we will offer a new time or a full refund.</p>

    <h2 id="contact">Contact</h2>
    <p>${clinic.name}, ${clinic.address.line1}, ${clinic.address.line2}. Phone ${clinic.phoneDisplay}. Email <a href="mailto:${clinic.email}">${clinic.email}</a>.</p>
  </div>
</section>`,
};

const notFound = {
  path: '/404.html',
  title: 'Page not found',
  description: 'This page could not be found.',
  noindex: true,
  body: `
${pageHero({ eyebrow: '404', title: 'This page has <em>moved on.</em>', lede: 'Try the home page, or reach us directly.' })}
<section class="section section-white">
  <div class="container cta-row">
    <a class="btn btn-dark" href="/">Home ${icon('arrow')}</a>
    <a class="btn btn-ghost" href="/treatments/">Treatments</a>
    <a class="btn btn-ghost" href="tel:${clinic.phone}">${icon('phone')} Call us</a>
  </div>
</section>`,
};

export default [about, treatmentsIndex, ...treatmentPages, contact, book, payment, confirmed, policies, notFound];
