import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images');
const OG_DIR = path.join(IMAGES_DIR, 'og');

const RASTER_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const MAX_WIDTH = 1600;
const WEBP_QUALITY = 84;
const WEBP_ALPHA_QUALITY = 90;

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const OG_JPEG_QUALITY = 86;

const OG_CARDS = [
  {
    filename: 'og-home.jpg',
    heroBase: 'hero_wedding_couple',
    eyebrow: 'PLATFORM PERSIAPAN PERNIKAHAN',
    titleLines: ['YukPlanning —', 'Wedding Planner, Undangan', 'Digital & Buku Tamu QR'],
    subtitle: 'Kelola tabungan, anggaran, checklist berdua, hingga resepsi elegan dalam satu ekosistem.',
    footerTag: 'yukplanning.tech',
  },
  {
    filename: 'og-wedding-planner.jpg',
    heroBase: 'hero_wedding_planning',
    eyebrow: 'LAYANAN · WEDDING PLANNER',
    titleLines: ['Wedding Planner', 'Kolaboratif Berdua —', 'YukPlanning'],
    subtitle: 'Sinkronisasi real-time tabungan bersama, alokasi anggaran, vendor hub & timeline persiapan.',
    footerTag: 'yukplanning.tech/layanan/wedding-planner',
  },
  {
    filename: 'og-undangan-digital.jpg',
    heroBase: 'hero_qr_checkin',
    eyebrow: 'LAYANAN · UNDANGAN DIGITAL',
    titleLines: ['Undangan Digital &', 'Buku Tamu QR —', 'YukPlanning'],
    subtitle: 'Tema editorial mewah, RSVP otomatis, WhatsApp personal & check-in tamu instan di hari H.',
    footerTag: 'yukplanning.tech/layanan/undangan-digital',
  },
  {
    filename: 'og-yukmoment.jpg',
    heroBase: 'hero_moment_camera',
    eyebrow: 'EARLY ACCESS · COMING SOON',
    titleLines: ['YukMoment —', 'Digital Disposable', 'Camera Resepsi'],
    subtitle: 'Biarkan tamu mengabadikan momen candid resepsi via QR tanpa instal aplikasi.',
    footerTag: 'yukplanning.tech/layanan/yukmoment',
  },
];

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

async function walkFiles(dir) {
  const results = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

async function getFolderSize(dir) {
  const files = await walkFiles(dir);
  let total = 0;
  for (const f of files) {
    const stat = await fs.stat(f);
    total += stat.size;
  }
  return { totalBytes: total, fileCount: files.length };
}

function isInsideDir(filePath, parentDir) {
  const rel = path.relative(parentDir, filePath);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

async function extractBrandMarkPaths() {
  const markPath = path.join(IMAGES_DIR, 'logo_yuk_planning_mark.svg');
  try {
    const svgRaw = await fs.readFile(markPath, 'utf8');
    const paths = svgRaw.match(/<path[\s\S]*?\/>/g) ?? [];
    return paths.join('\n      ');
  } catch {
    return '';
  }
}

async function resolveHeroSource(heroBase) {
  const candidates = [
    path.join(IMAGES_DIR, `${heroBase}.webp`),
    path.join(IMAGES_DIR, `${heroBase}.jpg`),
    path.join(IMAGES_DIR, `${heroBase}.jpeg`),
    path.join(IMAGES_DIR, `${heroBase}.png`),
  ];
  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next
    }
  }
  throw new Error(`Hero image source not found for ${heroBase}`);
}

function buildOgOverlaySvg(card, markPaths) {
  const titleSvg = card.titleLines
    .map((line, index) => {
      const y = 248 + index * 66;
      return `<text x="76" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="52" font-weight="700" fill="#FAF6F1" letter-spacing="-0.5">${escapeXml(line)}</text>`;
    })
    .join('\n    ');

  const subtitleY = 248 + card.titleLines.length * 66 + 18;
  // Wrap subtitle around ~52 chars per line for clean editorial width on the left panel
  const words = card.subtitle.split(' ');
  const subLines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > 52 && current) {
      subLines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) subLines.push(current);

  const subtitleSvg = subLines
    .slice(0, 3)
    .map((line, idx) => {
      const y = subtitleY + idx * 32;
      return `<text x="76" y="${y}" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="400" fill="#EFE4D8" opacity="0.92">${escapeXml(line)}</text>`;
    })
    .join('\n    ');

  const eyebrowWidth = Math.max(220, card.eyebrow.length * 10.2 + 36);

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <defs>
    <linearGradient id="bgScrim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#270B11" stop-opacity="0.98" />
      <stop offset="46%" stop-color="#341118" stop-opacity="0.95" />
      <stop offset="68%" stop-color="#5C1F2B" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#341118" stop-opacity="0.22" />
    </linearGradient>
    <linearGradient id="vignetteBottom" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#240910" stop-opacity="0.28" />
      <stop offset="50%" stop-color="#240910" stop-opacity="0" />
      <stop offset="100%" stop-color="#20080D" stop-opacity="0.58" />
    </linearGradient>
    <linearGradient id="goldAccent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E7C893" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#E7C893" stop-opacity="0.15" />
    </linearGradient>
  </defs>

  <!-- Rich Burgundy editorial gradient over photography -->
  <rect x="0" y="0" width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#bgScrim)" />
  <rect x="0" y="0" width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#vignetteBottom)" />

  <!-- Champagne Gold editorial frame -->
  <rect x="28" y="28" width="${OG_WIDTH - 56}" height="${OG_HEIGHT - 56}" rx="18" fill="none" stroke="#E7C893" stroke-opacity="0.38" stroke-width="1.5" />
  <rect x="36" y="36" width="${OG_WIDTH - 72}" height="${OG_HEIGHT - 72}" rx="12" fill="none" stroke="#E7C893" stroke-opacity="0.14" stroke-width="1" />

  <!-- Top-left brand mark + wordmark -->
  <g transform="translate(74, 62)">
    <svg x="0" y="0" width="44" height="44" viewBox="710 488 184 184">
      ${markPaths}
    </svg>
    <text x="56" y="29" font-family="Georgia, 'Times New Roman', serif" font-size="24" font-weight="700" fill="#FAF6F1" letter-spacing="2.2">YUKPLANNING</text>
  </g>

  <!-- Eyebrow pill -->
  <g transform="translate(76, 146)">
    <rect x="0" y="0" width="${eyebrowWidth}" height="32" rx="16" fill="#5C1F2B" fill-opacity="0.88" stroke="#E7C893" stroke-opacity="0.55" stroke-width="1" />
    <text x="18" y="21" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700" fill="#E7C893" letter-spacing="1.8">${escapeXml(card.eyebrow)}</text>
  </g>

  <!-- Main serif headline -->
  ${titleSvg}

  <!-- Supporting subtitle -->
  ${subtitleSvg}

  <!-- Bottom divider & URL -->
  <rect x="76" y="532" width="460" height="1.5" fill="url(#goldAccent)" />
  <text x="76" y="568" font-family="'Segoe UI', Arial, sans-serif" font-size="18" font-weight="600" fill="#E7C893" letter-spacing="0.6">${escapeXml(card.footerTag)}</text>
  <circle cx="1116" cy="562" r="5" fill="#E7C893" opacity="0.85" />
</svg>`);
}

async function convertActiveImages() {
  const allFiles = await walkFiles(IMAGES_DIR);
  const targets = allFiles.filter((filePath) => {
    if (isInsideDir(filePath, OG_DIR)) return false;
    const ext = path.extname(filePath).toLowerCase();
    return RASTER_EXTENSIONS.has(ext);
  });

  const converted = [];
  for (const srcPath of targets) {
    const ext = path.extname(srcPath).toLowerCase();
    const relSrc = path.relative(IMAGES_DIR, srcPath).replace(/\\/g, '/');
    const outPath = srcPath.slice(0, -ext.length) + '.webp';
    const relOut = path.relative(IMAGES_DIR, outPath).replace(/\\/g, '/');

    const beforeStat = await fs.stat(srcPath);
    const meta = await sharp(srcPath).metadata();
    let pipeline = sharp(srcPath).rotate();

    if (meta.width && meta.width > MAX_WIDTH) {
      pipeline = pipeline.resize({
        width: MAX_WIDTH,
        withoutEnlargement: true,
        fit: 'inside',
      });
    }

    const webpOptions =
      ext === '.png' || meta.hasAlpha
        ? { quality: WEBP_QUALITY, alphaQuality: WEBP_ALPHA_QUALITY, effort: 6 }
        : { quality: WEBP_QUALITY, effort: 6 };

    await pipeline.webp(webpOptions).toFile(outPath);

    const afterStat = await fs.stat(outPath);
    if (afterStat.size === 0) {
      throw new Error(`Generated empty WebP file: ${relOut}`);
    }

    await fs.unlink(srcPath);

    const outMeta = await sharp(outPath).metadata();
    converted.push({
      from: relSrc,
      to: relOut,
      beforeBytes: beforeStat.size,
      afterBytes: afterStat.size,
      origWidth: meta.width,
      origHeight: meta.height,
      width: outMeta.width,
      height: outMeta.height,
      hasAlpha: Boolean(outMeta.hasAlpha),
    });
  }

  return converted;
}

async function generateOgCards() {
  await fs.mkdir(OG_DIR, { recursive: true });
  const markPaths = await extractBrandMarkPaths();
  const generated = [];

  for (const card of OG_CARDS) {
    const heroPath = await resolveHeroSource(card.heroBase);
    const outPath = path.join(OG_DIR, card.filename);

    // Position the hero photograph richly on the right 62% of the 1200x630 canvas
    const photoWidth = 780;
    const photoBuffer = await sharp(heroPath)
      .resize(photoWidth, OG_HEIGHT, { fit: 'cover', position: 'attention' })
      .modulate({ saturation: 1.05, brightness: 0.94 })
      .toBuffer();

    const overlaySvg = buildOgOverlaySvg(card, markPaths);

    await sharp({
      create: {
        width: OG_WIDTH,
        height: OG_HEIGHT,
        channels: 4,
        background: { r: 39, g: 11, b: 17, alpha: 1 },
      },
    })
      .composite([
        { input: photoBuffer, left: OG_WIDTH - photoWidth, top: 0 },
        { input: overlaySvg, left: 0, top: 0 },
      ])
      .jpeg({ quality: OG_JPEG_QUALITY, mozjpeg: true, progressive: true })
      .toFile(outPath);

    const stat = await fs.stat(outPath);
    const meta = await sharp(outPath).metadata();
    generated.push({
      file: `og/${card.filename}`,
      width: meta.width,
      height: meta.height,
      bytes: stat.size,
    });
  }

  return generated;
}

async function collectFinalDimensionsMap() {
  const allFiles = (await walkFiles(IMAGES_DIR)).sort();
  const map = {};
  for (const filePath of allFiles) {
    const ext = path.extname(filePath).toLowerCase();
    const rel = `/images/${path.relative(IMAGES_DIR, filePath).replace(/\\/g, '/')}`;
    const stat = await fs.stat(filePath);
    if (ext === '.svg') {
      map[rel] = { format: 'svg', bytes: stat.size };
      continue;
    }
    const meta = await sharp(filePath).metadata();
    map[rel] = {
      format: meta.format,
      width: meta.width,
      height: meta.height,
      hasAlpha: Boolean(meta.hasAlpha),
      bytes: stat.size,
    };
  }
  return map;
}

async function main() {
  const before = await getFolderSize(IMAGES_DIR);
  console.log(`=== YukPlanning Media Optimizer ===`);
  console.log(`Before: ${before.fileCount} files, ${formatBytes(before.totalBytes)} (${before.totalBytes} bytes)`);

  const converted = await convertActiveImages();
  console.log(`\nConverted & cleaned ${converted.length} raster images to WebP:`);
  for (const item of converted) {
    const savedPct = (((item.beforeBytes - item.afterBytes) / item.beforeBytes) * 100).toFixed(1);
    const resizeNote =
      item.origWidth !== item.width ? ` [resized ${item.origWidth}x${item.origHeight} -> ${item.width}x${item.height}]` : ` [${item.width}x${item.height}]`;
    const alphaNote = item.hasAlpha ? ' [alpha]' : '';
    console.log(
      `  - ${item.to}: ${formatBytes(item.beforeBytes)} -> ${formatBytes(item.afterBytes)} (-${savedPct}%)${resizeNote}${alphaNote}`
    );
  }

  const ogCards = await generateOgCards();
  console.log(`\nGenerated ${ogCards.length} branded OG cards (1200x630 JPEG q=${OG_JPEG_QUALITY}):`);
  for (const og of ogCards) {
    console.log(`  - ${og.file}: ${og.width}x${og.height} (${formatBytes(og.bytes)})`);
  }

  const after = await getFolderSize(IMAGES_DIR);
  const deltaBytes = before.totalBytes - after.totalBytes;
  const deltaPct = before.totalBytes > 0 ? ((deltaBytes / before.totalBytes) * 100).toFixed(1) : '0.0';
  console.log(`\nAfter: ${after.fileCount} files, ${formatBytes(after.totalBytes)} (${after.totalBytes} bytes)`);
  console.log(`Net change in public/images/: -${formatBytes(deltaBytes)} (-${deltaPct}%)`);

  const dimensionsMap = await collectFinalDimensionsMap();
  console.log(`\n=== Image Dimensions Map ===`);
  console.log(JSON.stringify(dimensionsMap, null, 2));
}

main().catch((err) => {
  console.error('Image optimization failed:', err);
  process.exit(1);
});
