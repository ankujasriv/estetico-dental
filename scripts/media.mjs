// Generates web-ready images from Media/ into src/assets/img/.
// Run once (and again whenever you change a file in Media/): npm run media
import sharp from 'sharp';
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const MEDIA = path.join(root, 'Media');
const OUT = path.join(root, 'src', 'assets', 'img');
await mkdir(path.join(OUT, 'clinic'), { recursive: true });

// Brand palette (see src/assets/css/site.css): navy #1E2B36, cloud #F5F7F8
const COLORS = { navy: [30, 43, 54], ivory: [245, 247, 248] };

// --- Logo: strip the printed border, turn white into transparency, recolour ---
async function logoVariant(src, crop, color, outName, height) {
  const { data, info } = await sharp(src)
    .extract(crop)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    // Dark ink becomes opaque; light paper becomes transparent, with soft edges.
    const a = Math.max(0, Math.min(255, Math.round((235 - data[i]) * (255 / 175))));
    rgba.set([...color, a], i * 4);
  }
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim()
    .resize({ height })
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT, outName));
}

const logoSrc = path.join(MEDIA, 'Logo.jpeg');
const meta = await sharp(logoSrc).metadata();
const inset = Math.round(meta.height * 0.07);
const full = { left: inset, top: inset, width: meta.width - inset * 2, height: meta.height - inset * 2 };
const mark = { left: inset, top: inset, width: Math.round(meta.width * 0.385) - inset, height: meta.height - inset * 2 };

for (const [name, rgb] of Object.entries(COLORS)) {
  await logoVariant(logoSrc, full, rgb, `logo-${name}.png`, 160);
  await logoVariant(logoSrc, mark, rgb, `mark-${name}.png`, 256);
}

// Favicon / app icon: navy square with the light monogram.
const markIvory = await sharp(path.join(OUT, 'mark-ivory.png')).resize({ height: 300, width: 300, fit: 'inside' }).toBuffer();
const icon = await sharp({ create: { width: 512, height: 512, channels: 4, background: '#1E2B36' } })
  .composite([{ input: markIvory, gravity: 'center' }])
  .png()
  .toBuffer();
await sharp(icon).resize(512).toFile(path.join(OUT, 'icon-512.png'));
await sharp(icon).resize(180).toFile(path.join(OUT, 'apple-touch-icon.png'));
await sharp(icon).resize(48).toFile(path.join(OUT, 'favicon-48.png'));

// --- Doctor portraits ---
const portraits = [
  ['WhatsApp Image 2026-10-05 at 6.14.19 PM.jpeg', 'dr-akshat-portrait'],
  ['WhatsApp Image 2026-10-05 at 6.14.19 PM (1).jpeg', 'dr-akshat-clinic'],
];
for (const [file, name] of portraits) {
  for (const w of [640, 960]) {
    await sharp(path.join(MEDIA, file)).resize({ width: w }).webp({ quality: 80 }).toFile(path.join(OUT, `${name}-${w}.webp`));
  }
  await sharp(path.join(MEDIA, file)).resize({ width: 960 }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, `${name}-960.jpg`));
}

// --- Social share image (1200x630) ---
const logoForOg = await sharp(path.join(OUT, 'logo-ivory.png')).resize({ height: 120 }).toBuffer();
const portraitForOg = await sharp(path.join(MEDIA, portraits[0][0])).resize(470, 630, { fit: 'cover', position: 'top' }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#1E2B36' } })
  .composite([
    { input: portraitForOg, left: 730, top: 0 },
    { input: logoForOg, left: 80, top: 255 },
  ])
  .jpeg({ quality: 85 })
  .toFile(path.join(OUT, 'og-image.jpg'));

// --- Clinic photo placeholders (only created if missing, so real photos are never overwritten) ---
const placeholders = [
  ['reception', 'Reception', 1200, 900],
  ['operatory', 'Treatment room', 1200, 900],
  ['laser', 'Laser dentistry', 1200, 900],
  ['detail', 'Clinic detail', 900, 1200],
  ['exterior', 'Clinic exterior', 1600, 900],
];
for (const [slug, label, w, h] of placeholders) {
  const file = path.join(OUT, 'clinic', `${slug}.webp`);
  try { await access(file); continue; } catch {}
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9FB3C1"/><stop offset="1" stop-color="#3C6478"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="#F5F7F8" stroke-opacity=".35"/>
    <text x="50%" y="50%" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${Math.round(w / 34)}" letter-spacing="6" fill="#F5F7F8" fill-opacity=".85">${label.toUpperCase()}</text>
    <text x="50%" y="${h / 2 + w / 22}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${Math.round(w / 60)}" fill="#F5F7F8" fill-opacity=".6">Placeholder: replace src/assets/img/clinic/${slug}.webp</text>
  </svg>`;
  await writeFile(file, await sharp(Buffer.from(svg)).webp({ quality: 80 }).toBuffer());
}

console.log('Media generated in', path.relative(root, OUT));
