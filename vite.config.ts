import { defineConfig, type Plugin } from 'vite';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { alternates, headHtml, pageUrl, routes } from './src/seo/routes.ts';
import { rtlStyles } from './vite.rtl.ts';

/* The address every absolute URL (canonical, og:image, sitemap) is built from.
   SITE_URL wins; on Vercel the production address comes from the platform; locally it falls back to the preview server. */
function siteAddress() {
  const env = process.env;
  if (env.SITE_URL) return env.SITE_URL.replace(/\/+$/, '');
  // the live address; a fixed value because Vercel's own production-URL variable can still point to the old project name
  if (env.VERCEL_ENV === 'production') return 'https://www.mhigazy.com';
  const vercel = env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://127.0.0.1:4173';
}

/* Gives every route its own HTML file with its own head, plus sitemap.xml and robots.txt. The app itself is untouched. */
function seoPages(): Plugin {
  const site = siteAddress();
  let outDir = 'dist';
  return {
    name: 'seo-pages',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace('<!--app-head-->', headHtml(routes[0], site));
      },
    },
    closeBundle() {
      const root = join(process.cwd(), outDir);
      const indexFile = join(root, 'index.html');
      if (!existsSync(indexFile)) return;
      const home = readFileSync(indexFile, 'utf8');
      const homeHead = headHtml(routes[0], site);
      if (!home.includes(homeHead)) throw new Error('seo-pages: the home head block was not found in dist/index.html');
      for (const route of routes.slice(1)) {
        let html = home.replace(homeHead, headHtml(route, site));
        // Arabic pages say so in the HTML itself, before any script runs
        if (route.lang === 'ar') {
          if (!html.includes('<html lang="en">')) throw new Error('seo-pages: <html lang="en"> not found');
          html = html.replace('<html lang="en">', '<html lang="ar" dir="rtl">')
            .replace(/<noscript>[^<]*<\/noscript>/, '<noscript>محمد حجازي، مصمم تجربة مستخدم. يُرجى تفعيل JavaScript لعرض الموقع.</noscript>');
        }
        // /work/x is served from x.html (cleanUrls) and /work/x/ from x/index.html, so both forms get the same page
        const folderFile = join(root, route.path, 'index.html');
        mkdirSync(dirname(folderFile), { recursive: true });
        writeFileSync(folderFile, html);
        writeFileSync(join(root, `${route.path}.html`), html);
      }
      // each page with its English and Arabic versions
      const urls = routes.map((route) => [
        `  <url>`,
        `    <loc>${pageUrl(site, route.path)}</loc>`,
        ...alternates(route, site).map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`),
        `  </url>`,
      ].join('\n')).join('\n');
      writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
      const robotsFile = join(root, 'robots.txt');
      const robots = existsSync(robotsFile) ? readFileSync(robotsFile, 'utf8').trimEnd() : 'User-agent: *\nAllow: /';
      writeFileSync(robotsFile, `${robots}\n\nSitemap: ${site}/sitemap.xml\n`);
      console.log(`seo-pages: ${routes.length} pages, sitemap and robots written for ${site}`);
    },
  };
}

/* The build itself keeps the English styles as they are; the Arabic stylesheet is built apart (vite.ar.config.ts).
   The dev server mirrors the layout in place, so both languages can be worked on there. */
export default defineConfig(({ command }) => ({
  plugins: [seoPages()],
  // one stylesheet per language, in the same order as the sources (the Arabic case studies load apart and share the English styles)
  build: { cssCodeSplit: false },
  css: command === 'serve' ? { postcss: { plugins: rtlStyles() } } : undefined,
}));
