import { clinic, doctor, reviews, treatments, faqs, whatsappLink } from '../data/site.mjs';
import { esc, icon, stars } from '../layout.mjs';
import { faqList, mapBlock, reviewMarquee } from './partials.mjs';

const featured = treatments.filter((t) =>
  ['root-canal-treatment', 'smile-design-veneers', 'laser-dentistry', 'teeth-whitening', 'dental-implants', 'clear-aligners'].includes(t.slug),
);

export default {
  path: '/',
  title: 'Estético Dental · Root Canal, Laser & Aesthetic Dentistry in Sector 47, Gurugram',
  description:
    'Specialist root canal, laser and aesthetic dentistry by Dr. Akshat Srivastava (MDS, Gold Medalist) at Estético Dental, AVA Court, Malibu Towne, Sector 47, Gurugram. Book online or walk in.',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: clinic.name,
    url: clinic.domain,
    telephone: clinic.phone,
    email: clinic.email,
    image: `${clinic.domain}/assets/img/og-image.jpg`,
    logo: `${clinic.domain}/assets/img/icon-512.png`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: clinic.address.street,
      addressLocality: clinic.address.locality,
      addressRegion: clinic.address.region,
      postalCode: clinic.address.postalCode,
      addressCountry: 'IN',
    },
    hasMap: clinic.mapsUrl,
    medicalSpecialty: ['Endodontics', 'Cosmetic dentistry'],
    employee: {
      '@type': 'Person',
      name: clinic.doctor,
      jobTitle: doctor.title,
      alumniOf: 'Rama University',
    },
  },
  body: `
<section class="hero section-dark">
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow eyebrow-dark reveal">Endodontics · Laser · Aesthetic dentistry</p>
      <h1 class="display-xl reveal">Precise dentistry,<br><em>gently</em> done.</h1>
      <p class="lede lede-dark reveal">Specialist root canal, laser and smile design care by ${clinic.doctor}, Gold Medalist endodontist, in Sector 47, Gurugram.</p>
      <div class="cta-row reveal">
        <a class="btn btn-light" href="/book/">Book a consultation ${icon('arrow')}</a>
        <a class="btn btn-ghost-light" href="/treatments/">Explore treatments</a>
      </div>
      <dl class="hero-meta reveal">
        <div><dt class="label">Visit</dt><dd>AVA Court, Sector 47, Gurgaon</dd></div>
        <div><dt class="label">Call</dt><dd><a href="tel:${clinic.phone}">${clinic.phoneDisplay}</a></dd></div>
        <div><dt class="label">Walk-ins</dt><dd>Always welcome</dd></div>
      </dl>
    </div>
    <figure class="hero-figure reveal">
      <picture>
        <source type="image/webp" srcset="/assets/img/dr-akshat-portrait-640.webp 640w, /assets/img/dr-akshat-portrait-960.webp 960w" sizes="(min-width: 960px) 40vw, 90vw">
        <img src="/assets/img/dr-akshat-portrait-960.jpg" alt="Dr. Akshat Srivastava in black scrubs, arms crossed, at Estético Dental" width="960" height="1280" fetchpriority="high">
      </picture>
      <figcaption><span class="label">${clinic.doctor}</span><span>MDS · Endodontist</span></figcaption>
    </figure>
  </div>
</section>

<section class="section section-white" aria-labelledby="approach-title">
  <div class="container">
    <p class="eyebrow"><span class="num">01</span> Our approach</p>
    <div class="split">
      <h2 class="display-lg" id="approach-title">Save what nature<br>gave you <em>first.</em></h2>
      <div class="prose reveal">
        <p>Every plan at Estético Dental starts with one question: how much of your natural tooth can we keep? From specialist root canals to subtle smile enhancements, treatment is minimally invasive, carefully explained and never rushed.</p>
        <p><a class="link-arrow" href="/about/">Meet Dr. Akshat ${icon('arrow')}</a></p>
      </div>
    </div>
    <ol class="pillars">
      <li class="reveal"><span class="label">01 / Preserve</span><h3>Natural teeth first</h3><p>Conservative and endodontic expertise to rescue teeth that might otherwise be extracted.</p></li>
      <li class="reveal"><span class="label">02 / Precision</span><h3>Laser-trained care</h3><p>International fellowship training in laser and aesthetic dentistry for gentler, more precise treatment.</p></li>
      <li class="reveal"><span class="label">03 / Clarity</span><h3>Explained, never pushed</h3><p>Clear options and honest advice, so every decision about your teeth is yours.</p></li>
    </ol>
  </div>
</section>

<section class="section section-dark" aria-labelledby="treat-title">
  <div class="container">
    <p class="eyebrow eyebrow-dark"><span class="num">02</span> Treatments</p>
    <div class="split">
      <h2 class="display-lg" id="treat-title">Care for health.<br>Craft for <em>confidence.</em></h2>
      <p class="lede lede-dark">From everyday prevention to complex root canals and smile design, the same standard applies: precise, comfortable and transparent.</p>
    </div>
    <div class="treat-grid">
      <ul class="treat-list">
        ${featured
          .map(
            (t, i) => `<li class="reveal"><a href="/treatments/${t.slug}/">
          <span class="treat-num">${String(i + 1).padStart(2, '0')}</span>
          <span class="treat-body"><span class="treat-name">${esc(t.name)}</span><span class="treat-short">${esc(t.short)}</span></span>
          ${icon('arrow', 'icon treat-arrow')}
        </a></li>`,
          )
          .join('')}
      </ul>
      <figure class="treat-figure reveal">
        <img src="/assets/img/clinic/operatory.webp" alt="Treatment room at Estético Dental" width="1200" height="900" loading="lazy">
      </figure>
    </div>
    <p class="section-foot"><a class="btn btn-ghost-light" href="/treatments/">All ${treatments.length} treatments ${icon('arrow')}</a></p>
  </div>
</section>

<section class="section section-ivory" aria-labelledby="doc-title">
  <div class="container doc-grid">
    <figure class="doc-figure reveal">
      <picture>
        <source type="image/webp" srcset="/assets/img/dr-akshat-clinic-640.webp 640w, /assets/img/dr-akshat-clinic-960.webp 960w" sizes="(min-width: 960px) 40vw, 90vw">
        <img src="/assets/img/dr-akshat-clinic-960.jpg" alt="Dr. Akshat Srivastava smiling in front of the Estético Dental sign" width="960" height="1280" loading="lazy">
      </picture>
    </figure>
    <div>
      <p class="eyebrow"><span class="num">03</span> Your dentist</p>
      <h2 class="display-lg" id="doc-title">${clinic.doctor}</h2>
      <p class="lede">${doctor.title}. A Gold Medalist endodontist combining meticulous precision with a gentle, patient-first approach, in practice since 2014.</p>
      <ul class="cred-list">
        ${doctor.credentials.map(([a, b]) => `<li class="reveal"><span>${esc(a)}</span><span class="cred-sub">${esc(b)}</span></li>`).join('')}
      </ul>
      <a class="link-arrow" href="/about/">Read Dr. Akshat’s story ${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="section section-white" id="reviews" aria-labelledby="rev-title">
  <div class="container">
    <p class="eyebrow"><span class="num">04</span> Patient reviews</p>
    <div class="split">
      <h2 class="display-lg" id="rev-title">Comfortable care,<br>in their <em>words.</em></h2>
      <div class="rating-summary reveal">
        <p class="rating-big">5.0</p>
        ${stars(5)}
        <p class="muted">Every review shown is a five-star Google review.</p>
        <a class="link-arrow" href="${clinic.mapsUrl}" target="_blank" rel="noopener">Read all reviews on Google ${icon('arrow')}</a>
      </div>
    </div>
  </div>
  ${reviewMarquee(reviews)}
</section>

<section class="section section-dark fee-band" aria-labelledby="fee-title">
  <div class="container split">
    <div>
      <p class="eyebrow eyebrow-dark"><span class="num">05</span> Booking</p>
      <h2 class="display-lg" id="fee-title">Book online.<br>Arrive at <em>ease.</em></h2>
    </div>
    <div class="prose prose-dark">
      <ol class="steps-inline">
        <li><span class="label">Step 1</span>Choose a date and time that suits you.</li>
        <li><span class="label">Step 2</span>Pay the consultation fee securely online to confirm.</li>
        <li><span class="label">Step 3</span>Your slot is reserved in Dr. Akshat’s calendar.</li>
      </ol>
      <p class="fee-note">${icon('check')}<span>The consultation fee is <strong>adjusted against your treatment</strong> if you go ahead with any treatment suggested during the consultation.</span></p>
      <div class="cta-row">
        <a class="btn btn-light" href="/book/">Book a consultation ${icon('arrow')}</a>
        <a class="btn btn-ghost-light" href="${whatsappLink()}" target="_blank" rel="noopener">${icon('whatsapp')} Prefer WhatsApp?</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-ivory" aria-labelledby="visit-title">
  <div class="container">
    <p class="eyebrow"><span class="num">06</span> Getting here</p>
    <div class="split">
      <h2 class="display-lg" id="visit-title">Easy to find.<br>Easy to <em>park.</em></h2>
      <p class="lede">${clinic.walkIns}</p>
    </div>
    ${mapBlock()}
  </div>
</section>

<section class="section section-white" aria-labelledby="faq-title">
  <div class="container split split-top">
    <div>
      <p class="eyebrow"><span class="num">07</span> Before your visit</p>
      <h2 class="display-lg" id="faq-title">A little clarity<br>goes a long <em>way.</em></h2>
      <p class="muted">Anything else? <a class="link-inline" href="${whatsappLink('Hello, I have a question about a treatment.')}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p>
    </div>
    ${faqList(faqs)}
  </div>
</section>
`,
};
