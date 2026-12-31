// Puts the rendered page into every built HTML file, so the content is in the HTML before any JavaScript runs.
// Runs after `vite build`, `vite build -c vite.ar.config.ts` and `vite build --ssr src/entry-server.tsx --outDir dist-ssr` (see the build script in package.json).
// It also finishes the Arabic stylesheet: the mirrored CSS from dist-ar plus the Arabic faces, linked from the Arabic pages only.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve('dist');
const ssr = resolve('dist-ssr', 'entry-server.js');
if (!existsSync(ssr)) throw new Error('prerender: dist-ssr/entry-server.js is missing');
const { render, paths, ready } = await import(pathToFileURL(ssr).href);
await ready();

/* the two stylesheets */
const home = readFileSync(join(root, 'index.html'), 'utf8');
const english = home.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/)?.[1];
if (!english) throw new Error('prerender: the stylesheet link was not found in dist/index.html');
const arDir = resolve('dist-ar', 'assets');
const mirrored = existsSync(arDir) ? readdirSync(arDir).filter((name) => name.endsWith('.css')) : [];
if (mirrored.length !== 1) throw new Error(`prerender: expected one stylesheet in dist-ar/assets, found ${mirrored.length}`);
const arabicCss = readFileSync(resolve('src', 'ar-fonts.css'), 'utf8') + readFileSync(join(arDir, mirrored[0]), 'utf8');
const arabic = `/assets/style-ar-${createHash('sha256').update(arabicCss).digest('base64url').slice(0, 8)}.css`;
writeFileSync(join(root, arabic), arabicCss);
const sheets = `<meta name="styles-en" content="${english}" />\n    <meta name="styles-ar" content="${arabic}" />\n  </head>`;

const marker = '<div id="root"></div>';
let written = 0;
for (const path of paths) {
  const html = render(path);
  const isArabic = path === '/ar' || path.startsWith('/ar/');
  const files = path === '/' ? [join(root, 'index.html')] : [join(root, `${path}.html`), join(root, path, 'index.html')];
  for (const file of files) {
    let page = readFileSync(file, 'utf8');
    if (!page.includes(marker)) throw new Error(`prerender: no empty root in ${file}`);
    if (isArabic !== page.includes('<html lang="ar" dir="rtl">')) throw new Error(`prerender: the language of ${file} does not match ${path}`);
    page = page.replace(marker, () => `<div id="root">${html}</div>`).replace('</head>', () => sheets);
    if (isArabic) page = page.replace(`href="${english}"`, `href="${arabic}"`);
    writeFileSync(file, page);
    written += 1;
  }
  console.log(`prerender: ${path} (${Math.round(html.length / 1024)} KB of HTML)`);
}
rmSync(resolve('dist-ssr'), { recursive: true, force: true });
rmSync(resolve('dist-ar'), { recursive: true, force: true });
console.log(`prerender: ${written} files updated, Arabic styles at ${arabic}`);
