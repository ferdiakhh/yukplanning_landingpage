export type ServicePlanCode = 'all_in_one' | 'wedding_planner' | 'undangan_qr' | 'yukmoment';

export interface ServiceCatalogItem {
  code: ServicePlanCode;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  badge: string;
  /** True when this SKU can be selected and checked out directly via Midtrans */
  available: boolean;
  /** True when the SKU is strictly Coming Soon & non-interactive (YukMoment) */
  isComingSoon?: boolean;
  isRecommended?: boolean;
  benefits: string[];
  waInquiryMessage?: string;
}

export const DEFAULT_PLAN_CODE: ServicePlanCode = 'all_in_one';

export const SERVICE_CATALOG: ServiceCatalogItem[] = [
  {
    code: 'all_in_one',
    name: 'Paket All-in-One Lifetime',
    shortName: 'All-in-One Lifetime',
    tagline: 'Sekali bayar selamanya · Tanpa langganan bulanan',
    description:
      'Akses penuh seluruh ruang persiapan pernikahan YukPlanning dalam satu akun kolaboratif di Web & Android.',
    badge: 'Tersedia · Paling Hemat',
    available: true,
    isRecommended: true,
    benefits: [
      'Wedding Planner lengkap: tabungan berdua, alokasi anggaran, todo list, vendor hub, seserahan & master plan PDF',
      'Undangan Digital Studio + kirim WA & RSVP + Kios Buku Tamu QR dalam satu alur terhubung',
      'Kolaborasi real-time bersama pasangan & akun panitia dengan kontrol privasi anggaran',
      'Prioritas akses saat layanan YukMoment resmi diluncurkan',
    ],
  },
  {
    code: 'wedding_planner',
    name: 'Wedding Planner',
    shortName: 'Wedding Planner',
    tagline: 'Layanan satuan · 01',
    description:
      'Tabungan komitmen berdua, alokasi anggaran & DP vendor, todo list persiapan, katalog seserahan, hingga buku master plan PDF.',
    badge: 'Segera Hadir',
    available: false,
    benefits: [
      'Tabungan bersama & alokasi anggaran',
      'Todo list otomatis & vendor hub',
      'Daftar tamu & ekspor Master Plan PDF',
    ],
    waInquiryMessage:
      'Halo Tim YukPlanning, saya ingin tanya ketersediaan pembelian satuan untuk Wedding Planner saja.',
  },
  {
    code: 'undangan_qr',
    name: 'Undangan Digital & Buku Tamu QR',
    shortName: 'Undangan Digital & QR',
    tagline: 'Layanan satuan · 02',
    description:
      'Desain undangan web elegan di Studio, sebar undangan via WhatsApp + RSVP otomatis, hingga kios scan QR di meja resepsi.',
    badge: 'Segera Hadir',
    available: false,
    benefits: [
      'Studio undangan digital siap pakai',
      'Kirim undangan WA & pantau RSVP',
      'Kios scan QR tamu di hari-H',
    ],
    waInquiryMessage:
      'Halo Tim YukPlanning, saya ingin tanya ketersediaan pembelian satuan untuk Undangan Digital & Buku Tamu QR saja.',
  },
  {
    code: 'yukmoment',
    name: 'YukMoment',
    shortName: 'YukMoment',
    tagline: 'Layanan satuan · 03',
    description:
      'Digital disposable camera lewat scan QR di meja resepsi agar setiap momen candid tamu terkumpul dalam satu galeri tanpa install aplikasi.',
    badge: 'Coming Soon',
    available: false,
    isComingSoon: true,
    benefits: [
      'Scan QR meja tanpa install aplikasi',
      'Galeri momen candid tamu real-time',
    ],
  },
];

export function resolvePlanCode(raw?: string | null): ServicePlanCode {
  const normalized = (raw || '').trim().toLowerCase();
  if (normalized === 'all_in_one') return 'all_in_one';
  if (normalized === 'wedding_planner' || normalized === 'wedding-planner') return 'wedding_planner';
  if (normalized === 'undangan_qr' || normalized === 'undangan-digital') return 'undangan_qr';
  if (normalized === 'yukmoment') return 'yukmoment';
  return DEFAULT_PLAN_CODE;
}

export function resolveAvailablePlanCode(raw?: string | null): ServicePlanCode {
  const resolved = resolvePlanCode(raw);
  const found = SERVICE_CATALOG.find((item) => item.code === resolved && item.available);
  return found ? found.code : DEFAULT_PLAN_CODE;
}

export function getCatalogItem(code: ServicePlanCode): ServiceCatalogItem {
  return SERVICE_CATALOG.find((item) => item.code === code) ?? SERVICE_CATALOG[0];
}
