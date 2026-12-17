import { clinic, whatsappLink, treatments } from './data/site.mjs';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Small inline icon set (24px grid, 1.5 stroke) so no icon library is needed.
const ICONS = {
  phone: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  whatsapp: '<path d="M3.5 20.5l1.3-4.6A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1.2-.5-2.2-1.5-2.7-2.7l.9-1-1-2z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  pin: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  car: '<path d="M5 16h14v-4l-2-5H7l-2 5zM5 16v2M19 16v2M3 11h2M19 11h2"/><circle cx="8" cy="13.5" r=".6"/><circle cx="16" cy="13.5" r=".6"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="15" cy="12" r=".8"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor" stroke="none"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".6"/>',
};
export const icon = (name, cls = 'icon') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

export const stars = (n = 5) =>
  `<span class="stars" role="img" aria-label="${n} out of 5 stars">${icon('star').repeat(n)}</span>`;

const NAV = [
  ['/about/', 'Dr. Akshat'],
  ['/treatments/', 'Treatments'],
  ['/#reviews', 'Reviews'],
  ['/contact/', 'Visit'],
];

function header(current) {
  const links = NAV.map(
    ([href, label]) =>
      `<li><a href="${href}"${current && href !== '/#reviews' && current.startsWith(href) ? ' aria-current="page"' : ''}>${label}</a></li>`,
  ).join('');
  return `
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="container header-inner">
    <a class="brand" href="/" aria-label="Estético Dental, home">
      <img src="/assets/img/logo-ivory.png" alt="Estético Dental" width="140" height="44">
    </a>
    <nav class="primary-nav" aria-label="Main">
      <ul>${links}</ul>
    </nav>
    <div class="header-actions">
      <a class="header-phone" href="tel:${clinic.phone}">${icon('phone')}<span>${clinic.phoneDisplay}</span></a>
      <a class="btn btn-light btn-sm" href="/book/">Book consultation</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu" data-nav-toggle>
        ${icon('menu', 'icon icon-open')}${icon('close', 'icon icon-close')}
      </button>
    </div>
  </div>
  <div class="mobile-nav" id="mobile-nav" hidden>
    <ul class="container">
      ${NAV.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}
      <li><a href="/book/">Book consultation</a></li>
      <li><a href="tel:${clinic.phone}">Call ${clinic.phoneDisplay}</a></li>
    </ul>
  </div>
</header>`;
}

function footer() {
  const tx = treatments.slice(0, 6).map((t) => `<li><a href="/treatments/${t.slug}/">${t.name}</a></li>`).join('');
  return `
<footer class="site-footer">
  <div class="container footer-cta">
    <p class="eyebrow eyebrow-dark">Book a visit</p>
    <h2 class="display-md">Protect what nature <em>gave you.</em></h2>
    <div class="cta-row">
      <a class="btn btn-light" href="/book/">Book a consultation ${icon('arrow')}</a>
      <a class="btn btn-ghost-light" href="${whatsappLink()}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp us</a>
    </div>
  </div>
  <div class="container footer-grid">
    <div>
      <img src="/assets/img/logo-ivory.png" alt="Estético Dental" width="160" height="50" loading="lazy">
      <p class="footer-note">Endodontics, aesthetic and laser dentistry by ${clinic.doctor}, MDS.</p>
    </div>
    <div>
      <h3 class="label">Visit</h3>
      <address>${clinic.address.line1}<br>${clinic.address.line2}</address>
      <p><a class="link-inline" href="${clinic.mapsUrl}" target="_blank" rel="noopener">Open in Google Maps</a></p>
      <p class="footer-note">Walk-ins welcome · Free parking in the same complex</p>
    </div>
    <div>
      <h3 class="label">Contact</h3>
      <ul class="plain">
        <li><a href="tel:${clinic.phone}">${clinic.phoneDisplay}</a></li>
        <li><a href="${whatsappLink()}" target="_blank" rel="noopener">WhatsApp</a></li>
        <li><a href="mailto:${clinic.email}">${clinic.email}</a></li>
      </ul>
    </div>
    <div>
      <h3 class="label">Treatments</h3>
      <ul class="plain">${tx}<li><a href="/treatments/">All treatments</a></li></ul>
    </div>
  </div>
  <div class="container footer-base">
    <p>© <span data-year>2026</span> Estético Dental, Gurugram</p>
    <p><a href="/policies/">Privacy, terms &amp; refunds</a></p>
  </div>
</footer>
<nav class="action-bar" aria-label="Quick actions">
  <a href="tel:${clinic.phone}">${icon('phone')}<span>Call</span></a>
  <a href="${whatsappLink()}" target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp</span></a>
  <a href="/book/" class="is-primary">${icon('calendar')}<span>Book</span></a>
</nav>
<a class="wa-float" href="${whatsappLink()}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon('whatsapp')}</a>`;
}

export function layout({ path, title, description, body, scripts = [], jsonLd, noindex = false, ogImage = '/assets/img/og-image.jpg' }, v = '') {
  const bust = (url) => (v ? `${url}?v=${v}` : url);
  const fullTitle = path === '/' ? title : `${title} · Estético Dental`;
  const url = clinic.domain + path;
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#1E2B36">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Estético Dental">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${clinic.domain}${ogImage}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400&family=Instrument+Serif:ital@1&display=swap">
<link rel="stylesheet" href="${bust('/assets/css/site.css')}">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
</head>
<body>
${header(path)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
<script src="${bust('/assets/js/main.js')}" defer></script>
${scripts.map((s) => `<script src="${bust(s)}" defer></script>`).join('\n')}
</body>
</html>`;
}
