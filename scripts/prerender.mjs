import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const distSsrDir = path.join(rootDir, 'dist-ssr');

const SEO_HEAD_PATTERN = /<!--\s*SEO_HEAD_START\s*-->[\s\S]*?<!--\s*SEO_HEAD_END\s*-->/;
const ROOT_DIV_PATTERN = /<div\s+id=["']root["']\s*><\/div>/;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveSsrEntryPath() {
  const candidates = ['entry-server.js', 'entry-server.mjs'];
  for (const filename of candidates) {
    const fullPath = path.join(distSsrDir, filename);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }
  throw new Error(
    `SSR entry bundle not found in ${distSsrDir}. Run "vite build --ssr src/entry-server.tsx --outDir dist-ssr" first.`
  );
}

async function runPrerender() {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Client build template not found at ${templatePath}. Run "vite build" first.`);
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');
  if (!SEO_HEAD_PATTERN.test(templateHtml)) {
    throw new Error('Missing <!-- SEO_HEAD_START -->...<!-- SEO_HEAD_END --> markers in dist/index.html');
  }
  if (!ROOT_DIV_PATTERN.test(templateHtml)) {
    throw new Error('Missing <div id="root"></div> mount point in dist/index.html');
  }

  const ssrEntryPath = resolveSsrEntryPath();
  const ssrModule = await import(pathToFileURL(ssrEntryPath).href);
  const {
    renderRoute,
    PRERENDER_ROUTES,
    renderSeoHeadTags,
    SITE_URL,
    GSC_VERIFICATION,
    GA_MEASUREMENT_ID,
  } = ssrModule;

  const baseUrl = String(SITE_URL || 'https://yukplanning.tech').replace(/\/+$/, '');
  const gaId = String(GA_MEASUREMENT_ID || '').trim();
  const gaHeadTags =
    gaId && /^G-[A-Z0-9]+$/i.test(gaId)
      ? [
          '',
          `    <!-- Google tag (gtag.js) -->`,
          `    <script id="yp-ga4-script" async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`,
          `    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;if(!['localhost','127.0.0.1','0.0.0.0','::1'].includes(location.hostname)){window.__ypGaConfigured=true;gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false});}</script>`,
        ].join('\n')
      : '';
  const lastmod = new Date().toISOString().slice(0, 10);
  const sitemapEntries = [];

  console.log(`[prerender] Rendering ${PRERENDER_ROUTES.length} static routes...`);

  for (const entry of PRERENDER_ROUTES) {
    const { appHtml, seoPayload } = renderRoute(entry.path);
    const seoHeadTags = renderSeoHeadTags(seoPayload, {
      gscVerification: GSC_VERIFICATION || '',
    });

    const heroPreloadTag =
      entry.path === '/'
        ? '\n    <link rel="preload" as="image" href="/images/hero_wedding_planning.webp" type="image/webp" fetchpriority="high" />'
        : '';

    const headBlock = `<!-- SEO_HEAD_START -->\n    ${seoHeadTags}${heroPreloadTag}${gaHeadTags}\n    <!-- SEO_HEAD_END -->`;

    let html = templateHtml.replace(SEO_HEAD_PATTERN, () => headBlock);
    html = html.replace(ROOT_DIV_PATTERN, () => `<div id="root">${appHtml}</div>`);

    const outputPath = path.join(distDir, entry.outputFile);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, html, 'utf-8');

    const kb = (Buffer.byteLength(html, 'utf-8') / 1024).toFixed(1);
    console.log(
      `  ✓ ${entry.path.padEnd(28)} -> dist/${entry.outputFile.padEnd(36)} (${kb} KB) [${entry.indexable ? 'index' : 'noindex'}]`
    );

    if (entry.indexable) {
      const loc =
        seoPayload?.canonicalUrl ||
        (entry.path === '/' ? `${baseUrl}/` : `${baseUrl}${entry.path}`);
      sitemapEntries.push({
        loc,
        lastmod,
        changefreq: entry.changefreq || 'weekly',
        priority: entry.priority || (entry.path === '/' ? '1.0' : '0.8'),
      });
    }
  }

  // Generate dist/sitemap.xml (indexable routes only)
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries.map(
      (item) =>
        `  <url>\n    <loc>${escapeXml(item.loc)}</loc>\n    <lastmod>${item.lastmod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`[prerender] Generated dist/sitemap.xml (${sitemapEntries.length} URLs)`);

  // Generate dist/robots.txt
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /checkout',
    'Disallow: /pilih-layanan',
    'Disallow: /masuk',
    'Disallow: /daftar',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');

  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
  console.log('[prerender] Generated dist/robots.txt');
}

try {
  await runPrerender();
} finally {
  if (fs.existsSync(distSsrDir)) {
    fs.rmSync(distSsrDir, { recursive: true, force: true });
    console.log('[prerender] Cleaned up dist-ssr/');
  }
}
