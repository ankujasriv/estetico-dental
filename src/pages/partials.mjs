import { clinic } from '../data/site.mjs';
import { esc, icon, stars } from '../layout.mjs';

export const reviewCard = (r, reveal = true) => `
<figure class="review-card${reveal ? ' reveal' : ''}">
  ${stars(5)}
  <blockquote><p>${esc(r.text)}</p></blockquote>
  <figcaption>
    <span class="avatar" aria-hidden="true">${esc(r.name.trim()[0].toUpperCase())}</span>
    <span><span class="review-name">${esc(r.name)}</span><span class="label">Google review · ${esc(r.tag)}</span></span>
  </figcaption>
</figure>`;

// Self-scrolling review strip. The list is rendered twice so the loop is seamless;
// the copy is hidden from assistive tech. Pauses on hover/focus and via the button.
export const reviewMarquee = (reviews) => {
  const cards = reviews.map((r) => reviewCard(r, false)).join('');
  return `
<div class="marquee" data-marquee>
  <div class="marquee-track" style="--marquee-duration: ${reviews.length * 9}s">
    <div class="marquee-group">${cards}</div>
    <div class="marquee-group" aria-hidden="true" inert>${cards}</div>
  </div>
</div>
<div class="marquee-controls">
  <button type="button" class="link-arrow marquee-toggle" data-marquee-toggle aria-pressed="false">
    ${icon('pause', 'icon icon-pause')}${icon('play', 'icon icon-play')}<span>Pause reviews</span>
  </button>
</div>`;
};

export const faqList =(items) => `
<div class="faq">
  ${items
    .map(
      ([q, a]) => `<details class="faq-item">
    <summary><span>${esc(q)}</span>${icon('plus', 'icon faq-icon')}</summary>
    <div class="faq-answer"><p>${esc(a)}</p></div>
  </details>`,
    )
    .join('')}
</div>`;

export const mapBlock = () => `
<div class="map-grid">
  <div class="map-frame reveal">
    <iframe src="${clinic.mapsEmbed}" title="Map showing Estético Dental, AVA Court, Malibu Towne, Sector 47, Gurugram" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
  </div>
  <ul class="visit-list">
    <li class="reveal">${icon('pin')}<div><h3>Address</h3><p>${clinic.name}<br>${clinic.address.line1}<br>${clinic.address.line2}</p><a class="link-arrow" href="${clinic.mapsUrl}" target="_blank" rel="noopener">Get directions ${icon('arrow')}</a></div></li>
    <li class="reveal">${icon('car')}<div><h3>Parking</h3><p>${clinic.parking}</p></div></li>  </ul>
</div>`;

export const pageHero = ({ eyebrow, title, lede }) => `
<section class="page-hero section-dark">
  <div class="container">
    <p class="eyebrow eyebrow-dark">${eyebrow}</p>
    <h1 class="display-xl">${title}</h1>
    ${lede ? `<p class="lede lede-dark">${lede}</p>` : ''}
  </div>
</section>`;
