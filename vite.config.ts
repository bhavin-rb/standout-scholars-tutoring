import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * The deployed origin.
 *
 * Vercel exposes the production host through `VERCEL_PROJECT_PRODUCTION_URL`
 * (the custom domain) and `VERCEL_URL` (the project host) at build time. In a
 * local build both are absent, so the origin is left empty and the app falls
 * back to `window.location.origin` at runtime.
 */
function resolveSiteUrl(mode: string): string {
  const env = loadEnv(mode, process.cwd(), '');
  const raw =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    env.VITE_SITE_URL ||
    '';
  return raw ? `https://${raw.replace(/^https?:\/\//, '').replace(/\/$/, '')}` : '';
}

/** Replaces the `__SITE_URL__` placeholder in index.html with the real origin. */
function htmlSiteUrl(siteUrl: string): Plugin {
  return {
    name: 'standout-html-site-url',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', siteUrl);
    },
  };
}

const ROUTES = ['/', '/book'];

/** Serves robots.txt and sitemap.xml with the real origin baked in. */
function seoFiles(siteUrl: string): Plugin {
  const origin = siteUrl || 'https://standout-scholars.vercel.app';

  const robots = () =>
    ['User-agent: *', 'Allow: /', '', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n');

  const sitemap = () =>
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    ROUTES.map(
      (route) =>
        `  <url>\n    <loc>${origin}${route}</loc>\n    <changefreq>weekly</changefreq>\n` +
        `    <priority>${route === '/' ? '1.0' : '0.8'}</priority>\n  </url>`,
    ).join('\n') +
    `\n</urlset>\n`;

  return {
    name: 'standout-seo-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(robots());
          return;
        }
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(sitemap());
          return;
        }
        next();
      });
    },
    buildStart() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
    },
  };
}

/**
 * Preloads the two faces that render above the fold — Inter (body) and
 * Poppins 600 (headings) — so the text paints as soon as the fonts land
 * instead of waiting for the stylesheet to be parsed and applied.
 */
function preloadFonts(): Plugin {
  const PRELOAD = [/^inter-latin-wght-normal.*\.woff2$/, /^poppins-latin-600-normal.*\.woff2$/];

  return {
    name: 'standout-preload-fonts',
    closeBundle() {
      const outDir = path.resolve(process.cwd(), 'dist');
      const htmlPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(htmlPath)) return;

      const fontDir = path.join(outDir, 'assets');
      if (!fs.existsSync(fontDir)) return;

      const fonts = fs
        .readdirSync(fontDir)
        .filter((name) => PRELOAD.some((pattern) => pattern.test(name)))
        .map((name) => `/assets/${name}`);

      if (!fonts.length) return;

      const links = fonts
        .map(
          (href) =>
            `    <link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`,
        )
        .join('\n');

      const html = fs.readFileSync(htmlPath, 'utf8');
      if (html.includes('rel="preload"')) return;

      fs.writeFileSync(htmlPath, html.replace('    <title>', `${links}\n    <title>`), 'utf8');
    },
  };
}

export default defineConfig(({ mode }) => {
  const siteUrl = resolveSiteUrl(mode);

  return {
    plugins: [react(), tailwindcss(), htmlSiteUrl(siteUrl), seoFiles(siteUrl), preloadFonts()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    build: {
      target: 'es2022',
      cssMinify: 'lightningcss',
      assetsInlineLimit: 2048,
    },
  };
});
