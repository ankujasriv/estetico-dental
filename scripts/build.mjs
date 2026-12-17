// Renders src/pages into static HTML in dist/. Run: npm run build
import { mkdir, writeFile, cp, rm, readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { layout } from '../src/layout.mjs';
import { clinic } from '../src/data/site.mjs';
import home from '../src/pages/home.mjs';
import pages from '../src/pages/pages.mjs';

const root = path.resolve(import.meta.dirname, '..');
const DIST = path.join(root, 'dist');

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });
await cp(path.join(root, 'src', 'assets'), path.join(DIST, 'assets'), { recursive: true });
await cp(path.join(root, 'src', 'static'), DIST, { recursive: true });

// Content hash of CSS/JS, appended as ?v= so browsers fetch new versions after each deploy.
const hash = createHash('sha256');
for (const dir of ['css', 'js']) {
  const d = path.join(root, 'src', 'assets', dir);
  for (const f of (await readdir(d)).sort()) hash.update(await readFile(path.join(d, f)));
}
const version = hash.digest('hex').slice(0, 10);

const all = [home, ...pages];
for (const page of all) {
  const file = page.path.endsWith('.html')
    ? path.join(DIST, page.path)
    : path.join(DIST, page.path, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, layout(page, version));
}

const indexable = all.filter((p) => !p.noindex);
await writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url><loc>${clinic.domain}${p.path}</loc></url>`).join('\n')}
</urlset>
`,
);
await writeFile(
  path.join(DIST, 'robots.txt'),
  `User-agent: *\nDisallow: /book/payment/\nDisallow: /book/confirmed/\nDisallow: /api/\nSitemap: ${clinic.domain}/sitemap.xml\n`,
);

console.log(`Built ${all.length} pages into dist/`);
