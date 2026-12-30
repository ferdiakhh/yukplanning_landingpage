import { SITE_URL, SUPPORT_EMAIL } from '../config/env';
import { FAQ_ITEMS } from '../data/faqData';
import type { AppRoute } from '../utils/navigation';

export interface SeoPayload {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'website';
  locale: 'id_ID';
  siteName: 'YukPlanning';
  jsonLd: Record<string, unknown>;
}

export interface PrerenderRouteEntry {
  path: string;
  outputFile: string;
  indexable: boolean;
  priority?: string;
  changefreq?: string;
}

export const PRERENDER_ROUTES: PrerenderRouteEntry[] = [
  {
    path: '/',
    outputFile: 'index.html',
    indexable: true,
    priority: '1.0',
    changefreq: 'weekly',
  },
  {
    path: '/layanan/wedding-planner',
    outputFile: 'layanan/wedding-planner/index.html',
    indexable: true,
    priority: '0.9',
    changefreq: 'weekly',
  },
  {
    path: '/layanan/undangan-digital',
    outputFile: 'layanan/undangan-digital/index.html',
    indexable: true,
    priority: '0.9',
    changefreq: 'weekly',
  },
  {
    path: '/layanan/yukmoment',
    outputFile: 'layanan/yukmoment/index.html',
    indexable: true,
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/masuk',
    outputFile: 'masuk/index.html',
    indexable: false,
  },
  {
    path: '/daftar',
    outputFile: 'daftar/index.html',
    indexable: false,
  },
  {
    path: '/pilih-layanan',
    outputFile: 'pilih-layanan/index.html',
    indexable: false,
  },
  {
    path: '/checkout',
    outputFile: 'checkout/index.html',
    indexable: false,
  },
  {
    path: '/404',
    outputFile: '404.html',
    indexable: false,
  },
];

const DEFAULT_PRICE_IDR = 549999;

function normalizeBaseUrl(raw?: string): string {
  return (raw || SITE_URL || 'https://yukplanning.tech').replace(/\/+$/, '');
}

function buildOrganizationRef(baseUrl: string): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: 'YukPlanning',
    url: `${baseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/images/favicon.svg`,
    },
    email: SUPPORT_EMAIL,
  };
}

function buildBreadcrumbList(
  baseUrl: string,
  pageName: string,
  pageUrl: string
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Beranda',
        item: `${baseUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: pageName,
        item: pageUrl,
      },
    ],
  };
}

export function getRouteSeoPayload(
  route: AppRoute,
  options?: { priceIdr?: number; siteUrl?: string }
): SeoPayload {
  const baseUrl = normalizeBaseUrl(options?.siteUrl);
  const priceIdr =
    typeof options?.priceIdr === 'number' && options.priceIdr > 0
      ? options.priceIdr
      : DEFAULT_PRICE_IDR;

  if (route.page === 'home') {
    const canonicalUrl = `${baseUrl}/`;
    const ogImage = `${baseUrl}/images/og/og-home.jpg`;
    const title = 'YukPlanning — Aplikasi Wedding Planner, Undangan Digital & Persiapan Pernikahan';
    const description =
      'Aplikasi wedding planner Indonesia kolaboratif berdua, undangan digital pernikahan & buku tamu QR code terintegrasi, hingga YukMoment. Sekali bayar selamanya.';

    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogTitle: title,
      ogDescription:
        'Atur tabungan nikah, budget & checklist berdua, kirim undangan digital + buku tamu QR code, hingga YukMoment dalam satu platform pernikahan digital.',
      ogImage,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            ...buildOrganizationRef(baseUrl),
            description:
              'Ekosistem pernikahan digital Indonesia yang menyatukan aplikasi wedding planner kolaboratif berdua, undangan digital & buku tamu QR code, serta YukMoment.',
          },
          {
            '@type': 'WebSite',
            '@id': `${baseUrl}/#website`,
            name: 'YukPlanning',
            url: canonicalUrl,
            inLanguage: 'id-ID',
            publisher: { '@id': `${baseUrl}/#organization` },
          },
          {
            '@type': 'SoftwareApplication',
            '@id': `${baseUrl}/#software`,
            name: 'YukPlanning — Partner Pernikahan Digital',
            applicationCategory: 'LifestyleApplication',
            operatingSystem: 'Web, Android',
            inLanguage: 'id-ID',
            url: canonicalUrl,
            image: ogImage,
            description,
            publisher: { '@id': `${baseUrl}/#organization` },
            offers: {
              '@type': 'Offer',
              name: 'Paket All-in-One Lifetime YukPlanning',
              price: String(priceIdr),
              priceCurrency: 'IDR',
              availability: 'https://schema.org/InStock',
              url: `${baseUrl}/#harga`,
            },
          },
          {
            '@type': 'FAQPage',
            '@id': `${baseUrl}/#faq`,
            mainEntity: FAQ_ITEMS.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.a,
              },
            })),
          },
        ],
      },
    };
  }

  if (route.page === 'service' && route.slug === 'wedding-planner') {
    const canonicalUrl = `${baseUrl}/layanan/wedding-planner`;
    const ogImage = `${baseUrl}/images/og/og-wedding-planner.jpg`;
    const title =
      'Aplikasi Wedding Planner Indonesia: Tabungan, Budget & Checklist Nikah — YukPlanning';
    const description =
      'Kelola tabungan komitmen berdua, alokasi budget & DP vendor, checklist persiapan nikah, katalog seserahan, hingga Master Plan PDF dalam satu aplikasi wedding planner.';

    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogTitle: title,
      ogDescription:
        'Tabungan nikah berdua, alokasi anggaran & vendor hub, checklist persiapan otomatis, katalog seserahan, dan Master Plan PDF kolaboratif.',
      ogImage,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            '@id': `${canonicalUrl}#software`,
            name: 'Wedding Planner YukPlanning',
            applicationCategory: 'LifestyleApplication',
            operatingSystem: 'Web, Android',
            inLanguage: 'id-ID',
            url: canonicalUrl,
            image: ogImage,
            description,
            publisher: buildOrganizationRef(baseUrl),
            offers: {
              '@type': 'Offer',
              name: 'Paket All-in-One Lifetime YukPlanning',
              price: String(priceIdr),
              priceCurrency: 'IDR',
              availability: 'https://schema.org/InStock',
              url: `${baseUrl}/#harga`,
            },
          },
          {
            '@type': 'Service',
            '@id': `${canonicalUrl}#service`,
            name: 'Aplikasi Wedding Planner Indonesia — YukPlanning',
            serviceType: 'Aplikasi Wedding Planner & Persiapan Pernikahan',
            areaServed: 'ID',
            url: canonicalUrl,
            image: ogImage,
            description,
            provider: { '@id': `${baseUrl}/#organization` },
          },
          buildBreadcrumbList(baseUrl, 'Wedding Planner', canonicalUrl),
        ],
      },
    };
  }

  if (route.page === 'service' && route.slug === 'undangan-digital') {
    const canonicalUrl = `${baseUrl}/layanan/undangan-digital`;
    const ogImage = `${baseUrl}/images/og/og-undangan-digital.jpg`;
    const title = 'Undangan Digital Pernikahan & Buku Tamu QR Code Terintegrasi — YukPlanning';
    const description =
      'Buat undangan digital pernikahan elegan di Studio, kirim via WhatsApp dengan RSVP otomatis, dan scan QR pass tamu di meja resepsi untuk kehadiran & kontrol souvenir.';

    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogTitle: title,
      ogDescription:
        'Studio undangan digital pernikahan, pengiriman WhatsApp + RSVP otomatis, hingga kios scan Buku Tamu QR code dan pantauan souvenir di hari-H.',
      ogImage,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            '@id': `${canonicalUrl}#service`,
            name: 'Undangan Digital Pernikahan & Buku Tamu QR Code — YukPlanning',
            serviceType: 'Undangan Digital Pernikahan & Buku Tamu QR Code',
            areaServed: 'ID',
            url: canonicalUrl,
            image: ogImage,
            description,
            provider: buildOrganizationRef(baseUrl),
            offers: {
              '@type': 'Offer',
              name: 'Paket All-in-One Lifetime YukPlanning',
              price: String(priceIdr),
              priceCurrency: 'IDR',
              availability: 'https://schema.org/InStock',
              url: `${baseUrl}/#harga`,
            },
          },
          buildBreadcrumbList(baseUrl, 'Undangan Digital & Buku Tamu QR', canonicalUrl),
        ],
      },
    };
  }

  if (route.page === 'service' && route.slug === 'moment-camera') {
    const canonicalUrl = `${baseUrl}/layanan/yukmoment`;
    const ogImage = `${baseUrl}/images/og/og-yukmoment.jpg`;
    const title =
      'YukMoment — Digital Disposable Camera & Kamera QR Resepsi Pernikahan | YukPlanning';
    const description =
      'Abadikan momen candid resepsi pernikahan dari sudut pandang para tamu lewat YukMoment: digital disposable camera berbasis scan QR di meja tanpa install aplikasi.';

    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogTitle: 'YukMoment — Digital Disposable Camera & Kamera QR Resepsi Pernikahan',
      ogDescription:
        'Kamera QR resepsi pernikahan tanpa install aplikasi. Tamu cukup scan QR di meja untuk memotret momen candid dan mengumpulkan semuanya dalam satu galeri.',
      ogImage,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            '@id': `${canonicalUrl}#service`,
            name: 'YukMoment — Digital Disposable Camera & Kamera QR Resepsi Pernikahan',
            serviceType: 'Digital Disposable Camera & Kamera QR Resepsi Pernikahan',
            areaServed: 'ID',
            url: canonicalUrl,
            image: ogImage,
            description,
            provider: buildOrganizationRef(baseUrl),
          },
          buildBreadcrumbList(baseUrl, 'YukMoment', canonicalUrl),
        ],
      },
    };
  }

  const ogHome = `${baseUrl}/images/og/og-home.jpg`;

  if (route.page === 'login') {
    const canonicalUrl = `${baseUrl}/masuk`;
    const title = 'Masuk Akun — YukPlanning';
    const description =
      'Masuk ke akun YukPlanning untuk mengakses Wedding Planner, Undangan Digital, Buku Tamu QR, dan status pembayaranmu.';
    return {
      title,
      description,
      canonicalUrl,
      robots: 'noindex, nofollow',
      ogTitle: title,
      ogDescription: description,
      ogImage: ogHome,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        url: canonicalUrl,
        inLanguage: 'id-ID',
      },
    };
  }

  if (route.page === 'register') {
    const canonicalUrl = `${baseUrl}/daftar`;
    const title = 'Daftar Akun — YukPlanning';
    const description =
      'Buat akun YukPlanning untuk mulai merencanakan pernikahan bersama pasangan dalam satu platform digital.';
    return {
      title,
      description,
      canonicalUrl,
      robots: 'noindex, nofollow',
      ogTitle: title,
      ogDescription: description,
      ogImage: ogHome,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        url: canonicalUrl,
        inLanguage: 'id-ID',
      },
    };
  }

  if (route.page === 'select_service') {
    const canonicalUrl = `${baseUrl}/pilih-layanan`;
    const title = 'Pilih Layanan — YukPlanning';
    const description =
      'Pilih paket layanan YukPlanning yang paling sesuai dengan kebutuhan persiapan dan hari-H pernikahanmu.';
    return {
      title,
      description,
      canonicalUrl,
      robots: 'noindex, nofollow',
      ogTitle: title,
      ogDescription: description,
      ogImage: ogHome,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        url: canonicalUrl,
        inLanguage: 'id-ID',
      },
    };
  }

  if (route.page === 'checkout') {
    const canonicalUrl = `${baseUrl}/checkout`;
    const title = 'Pembayaran — YukPlanning';
    const description = 'Selesaikan pembayaran Paket All-in-One YukPlanning secara aman dan instan.';
    return {
      title,
      description,
      canonicalUrl,
      robots: 'noindex, nofollow',
      ogTitle: title,
      ogDescription: description,
      ogImage: ogHome,
      ogType: 'website',
      locale: 'id_ID',
      siteName: 'YukPlanning',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        url: canonicalUrl,
        inLanguage: 'id-ID',
      },
    };
  }

  // route.page === 'not_found'
  const canonicalUrl = `${baseUrl}/404`;
  const title = 'Halaman Tidak Ditemukan (404) — YukPlanning';
  const description =
    'Maaf, halaman yang kamu cari tidak tersedia. Kembali ke beranda atau jelajahi layanan pernikahan digital YukPlanning.';
  return {
    title,
    description,
    canonicalUrl,
    robots: 'noindex, nofollow',
    ogTitle: title,
    ogDescription: description,
    ogImage: ogHome,
    ogType: 'website',
    locale: 'id_ID',
    siteName: 'YukPlanning',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: canonicalUrl,
      inLanguage: 'id-ID',
    },
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function renderSeoHeadTags(
  payload: SeoPayload,
  options?: { gscVerification?: string }
): string {
  const gsc = options?.gscVerification?.trim();
  const lines: string[] = [
    `<title>${escapeHtml(payload.title)}</title>`,
    `<meta name="description" content="${escapeHtml(payload.description)}" />`,
    `<meta name="robots" content="${escapeHtml(payload.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(payload.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(payload.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(payload.ogDescription)}" />`,
    `<meta property="og:type" content="${escapeHtml(payload.ogType)}" />`,
    `<meta property="og:url" content="${escapeHtml(payload.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(payload.ogImage)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${escapeHtml(payload.locale)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(payload.siteName)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(payload.ogTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(payload.ogDescription)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(payload.ogImage)}" />`,
  ];

  if (gsc) {
    lines.push(`<meta name="google-site-verification" content="${escapeHtml(gsc)}" />`);
  }

  lines.push(`<script id="yp-jsonld" type="application/ld+json">${serializeJsonLd(payload.jsonLd)}</script>`);

  return lines.join('\n    ');
}
