export type ServicePlanCode =
  | 'all_in_one'
  | 'wedding_planner'
  | 'undangan_digital'
  | 'undangan_digital_pro'
  | 'yukmoment';

export type EntitlementCode = 'planner' | 'invitation' | 'guestbook_qr' | 'yukmoment';

export const CORE_ENTITLEMENTS: readonly EntitlementCode[] = [
  'planner',
  'invitation',
  'guestbook_qr',
] as const;

export const DEFAULT_PLAN_CODE: ServicePlanCode = 'all_in_one';

/**
 * Matches `PublicServicePlanDto` from `GET /api/v1/public/catalog`.
 */
export interface PublicServicePlan {
  code: ServicePlanCode;
  name: string;
  short_name: string;
  pillar: string;
  badge: string;
  tagline: string;
  description: string;
  price_idr: number;
  original_price_idr: number;
  entitlements: string[];
  benefits: string[];
  is_available: boolean;
  is_coming_soon: boolean;
  is_recommended: boolean;
  sort_order: number;
}

/**
 * Legacy-compatible shape for components reading camelCase metadata.
 */
export interface ServiceCatalogItem {
  code: ServicePlanCode;
  name: string;
  shortName: string;
  pillar: string;
  tagline: string;
  description: string;
  badge: string;
  priceIdr: number;
  originalPriceIdr: number;
  entitlements: string[];
  /** True when this SKU can be selected and checked out directly via Midtrans */
  available: boolean;
  /** True when the SKU is strictly Coming Soon & non-interactive (YukMoment) */
  isComingSoon?: boolean;
  isRecommended?: boolean;
  benefits: string[];
  waInquiryMessage?: string;
}

/**
 * Default fallback catalog matching the 5 seeded SKUs in `service_plans`
 * (`skema_layanan_yukplanning_terkunci.md`).
 */
export const DEFAULT_PUBLIC_PLANS: PublicServicePlan[] = [
  {
    code: 'wedding_planner',
    name: 'Wedding Planner',
    short_name: 'Wedding Planner',
    pillar: 'planner',
    badge: 'Satuan · 01',
    tagline: 'Tabungan, anggaran, 112 todo list, vendor & PDF',
    description:
      'Ruang persiapan pra-nikah kolaboratif berdua: tabungan komitmen, alokasi anggaran & DP vendor, 112 todo list persiapan, seserahan, vendor hub, hingga ekspor Master Plan PDF.',
    price_idr: 79999,
    original_price_idr: 119999,
    entitlements: ['planner'],
    benefits: [
      'Beranda Planner & kolaborasi real-time berdua',
      'Cashflow: tabungan komitmen, anggaran & jadwal DP vendor',
      '112 Todo List persiapan, seserahan, vendor hub & ekspor PDF',
      'Manajemen daftar tamu & kuota porsi katering',
    ],
    is_available: true,
    is_coming_soon: false,
    is_recommended: false,
    sort_order: 10,
  },
  {
    code: 'undangan_digital',
    name: 'Undangan Digital',
    short_name: 'Undangan Digital',
    pillar: 'invitation',
    badge: 'Satuan · 02',
    tagline: 'Canvas Studio, publikasi URL, WA auto-link & RSVP',
    description:
      'Desain halaman undangan web elegan di Canvas Studio (8 widget standar), publikasi URL khusus, auto-link WhatsApp di Buku Tamu, serta RSVP & Kotak Doa Restu online.',
    price_idr: 149999,
    original_price_idr: 249999,
    entitlements: ['invitation'],
    benefits: [
      'Canvas Studio dengan 8 widget standar & kuota 40 media pribadi',
      'Publikasi URL undangan web + masa tayang aktif hingga H+6 bulan',
      'Auto-link kirim WhatsApp personal dari Buku Tamu',
      'RSVP online & Kotak Doa Restu terintegrasi',
    ],
    is_available: true,
    is_coming_soon: false,
    is_recommended: false,
    sort_order: 20,
  },
  {
    code: 'undangan_digital_pro',
    name: 'Undangan Digital Pro',
    short_name: 'Undangan Digital Pro',
    pillar: 'invitation',
    badge: 'Satuan · 03 · + Guestbook QR',
    tagline: 'Undangan Digital + E-Ticket QR, Akun Pager Ayu & Scan Hari-H',
    description:
      'Seluruh fitur Undangan Digital ditambah sistem Meja Penerima Tamu Hari-H: Widget ke-9 E-Ticket QR (YUK-XXXX), akun login Pager Ayu, kios kamera scan QR, deteksi VIP, dan kontrol suvenir anti-dobel.',
    price_idr: 499999,
    original_price_idr: 799999,
    entitlements: ['invitation', 'guestbook_qr'],
    benefits: [
      'Seluruh fitur Undangan Digital Basic (Studio, URL, WA, RSVP)',
      'Widget ke-9 E-Ticket QR (YUK-XXXX) untuk setiap tamu undangan',
      'Akun login Pager Ayu (receptionist) & kios kamera scan QR Hari-H',
      'Deteksi tamu VIP otomatis & kontrol pengambilan suvenir anti-dobel',
    ],
    is_available: true,
    is_coming_soon: false,
    is_recommended: false,
    sort_order: 30,
  },
  {
    code: 'all_in_one',
    name: 'Paket All-in-One',
    short_name: 'All-in-One',
    pillar: 'bundle',
    badge: 'Paling Hemat · Recommended',
    tagline: 'Sekali bayar untuk 1 acara · Semua fitur lengkap',
    description:
      'Akses penuh Wedding Planner, Undangan Digital Studio, dan Sistem Buku Tamu Digital QR Hari-H dalam satu akun kolaboratif berdua di Web & Android.',
    price_idr: 549999,
    original_price_idr: 919999,
    entitlements: ['planner', 'invitation', 'guestbook_qr'],
    benefits: [
      'Wedding Planner lengkap: tabungan berdua, anggaran, 112 todo list, vendor & Master Plan PDF',
      'Undangan Digital Studio (40 media pribadi), auto-link WA & RSVP online',
      'Buku Tamu Digital QR Hari-H: E-Ticket QR, akun Pager Ayu, deteksi VIP & kontrol suvenir',
      'Sekali bayar untuk 1 acara pernikahan (tanpa langganan bulanan), hemat Rp 30.000 dibanding beli terpisah',
    ],
    is_available: true,
    is_coming_soon: false,
    is_recommended: true,
    sort_order: 40,
  },
  {
    code: 'yukmoment',
    name: 'YukMoment',
    short_name: 'YukMoment',
    pillar: 'yukmoment',
    badge: 'Coming Soon',
    tagline: 'Digital Disposable Camera QR meja resepsi',
    description:
      'Kamera digital sekali pakai berbasis scan QR di meja resepsi agar setiap momen candid tamu terkumpul otomatis dalam satu galeri tanpa install aplikasi.',
    price_idr: 0,
    original_price_idr: 0,
    entitlements: ['yukmoment'],
    benefits: [
      'Scan QR meja resepsi tanpa install aplikasi',
      'Galeri momen candid tamu real-time',
    ],
    is_available: false,
    is_coming_soon: true,
    is_recommended: false,
    sort_order: 50,
  },
];

export function toServiceCatalogItem(plan: PublicServicePlan): ServiceCatalogItem {
  return {
    code: plan.code,
    name: plan.name,
    shortName: plan.short_name,
    pillar: plan.pillar,
    tagline: plan.tagline,
    description: plan.description,
    badge: plan.badge,
    priceIdr: plan.price_idr,
    originalPriceIdr: plan.original_price_idr,
    entitlements: plan.entitlements,
    available: plan.is_available && !plan.is_coming_soon,
    isComingSoon: plan.is_coming_soon,
    isRecommended: plan.is_recommended,
    benefits: plan.benefits,
  };
}

export const SERVICE_CATALOG: ServiceCatalogItem[] = DEFAULT_PUBLIC_PLANS.map(toServiceCatalogItem);

/**
 * Normalizes any raw plan code string (including legacy aliases like `undangan_qr`)
 * to a canonical `ServicePlanCode`, or `null` if unrecognized.
 */
export function normalizePlanCode(raw?: string | null): ServicePlanCode | null {
  const normalized = (raw || '').trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === 'all_in_one' || normalized === 'all-in-one') return 'all_in_one';
  if (normalized === 'wedding_planner' || normalized === 'wedding-planner') return 'wedding_planner';
  if (normalized === 'undangan_digital' || normalized === 'undangan-digital') {
    return 'undangan_digital';
  }
  if (
    normalized === 'undangan_digital_pro' ||
    normalized === 'undangan-digital-pro' ||
    normalized === 'undangan_qr' ||
    normalized === 'undangan-qr'
  ) {
    return 'undangan_digital_pro';
  }
  if (normalized === 'yukmoment' || normalized === 'moment-camera' || normalized === 'moment_camera') {
    return 'yukmoment';
  }
  return null;
}

export function resolvePlanCode(raw?: string | null): ServicePlanCode {
  return normalizePlanCode(raw) ?? DEFAULT_PLAN_CODE;
}

export function getPublicPlan(
  code: ServicePlanCode,
  plans: PublicServicePlan[] = DEFAULT_PUBLIC_PLANS
): PublicServicePlan {
  const source = plans.length > 0 ? plans : DEFAULT_PUBLIC_PLANS;
  return (
    source.find((item) => item.code === code) ??
    DEFAULT_PUBLIC_PLANS.find((item) => item.code === code) ??
    source[0]
  );
}

export function resolveAvailablePlanCode(
  raw?: string | null,
  plans: PublicServicePlan[] = DEFAULT_PUBLIC_PLANS
): ServicePlanCode {
  const resolved = resolvePlanCode(raw);
  const source = plans.length > 0 ? plans : DEFAULT_PUBLIC_PLANS;
  const found = source.find(
    (item) => item.code === resolved && item.is_available && !item.is_coming_soon
  );
  if (found) return found.code;
  const fallback = source.find((item) => item.code === DEFAULT_PLAN_CODE && item.is_available);
  return fallback ? fallback.code : DEFAULT_PLAN_CODE;
}

export function resolveAvailablePlanCodes(
  rawCodes?: (string | null | undefined)[] | string | null,
  plans: PublicServicePlan[] = DEFAULT_PUBLIC_PLANS
): ServicePlanCode[] {
  const list = Array.isArray(rawCodes)
    ? rawCodes
    : typeof rawCodes === 'string'
      ? rawCodes.split(',')
      : [];

  const source = plans.length > 0 ? plans : DEFAULT_PUBLIC_PLANS;
  const result: ServicePlanCode[] = [];

  for (const raw of list) {
    const code = normalizePlanCode(raw);
    if (!code) continue;
    const plan = source.find((p) => p.code === code);
    if (!plan || !plan.is_available || plan.is_coming_soon) continue;
    if (!result.includes(code)) {
      result.push(code);
    }
  }

  return result;
}

export function getCatalogItem(
  code: ServicePlanCode,
  plans: PublicServicePlan[] = DEFAULT_PUBLIC_PLANS
): ServiceCatalogItem {
  return toServiceCatalogItem(getPublicPlan(code, plans));
}

// =============================================================================
// Smart Cart Pure Helpers (mirrors backend `resolve_smart_cart` rules)
// =============================================================================

const CORE_INDIVIDUAL_PLANS: readonly ServicePlanCode[] = [
  'wedding_planner',
  'undangan_digital',
  'undangan_digital_pro',
] as const;

function formatIdrShort(amount: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.max(0, amount));
}

function cleanBundleSavings(rawSavings: number): number {
  const positive = Math.max(0, rawSavings);
  if (positive > 1000 && positive % 1000 === 999) {
    return positive + 1;
  }
  return positive;
}

export interface SmartCartToggleResult {
  selectedCodes: ServicePlanCode[];
  autoBundled: boolean;
  autoBundleSavingsIdr: number;
  autoBundleMessage: string | null;
  mutualExclusionNote: string | null;
}

export interface SmartCartSummary {
  items: PublicServicePlan[];
  effectivePlanCodes: ServicePlanCode[];
  subtotalIdr: number;
  originalTotalIdr: number;
  savingsIdr: number;
  autoBundled: boolean;
  autoBundleSavingsIdr: number;
  autoBundleMessage: string | null;
  coveredEntitlements: string[];
}

function findPlan(plans: PublicServicePlan[], code: ServicePlanCode): PublicServicePlan | undefined {
  return plans.find((p) => p.code === code) ?? DEFAULT_PUBLIC_PLANS.find((p) => p.code === code);
}

/**
 * Pure Smart Cart toggle handler:
 * - Clicking `all_in_one` selects `['all_in_one']`.
 * - Clicking a satuan plan while `all_in_one` is selected switches to `[clicked]`.
 * - Clicking `undangan_digital` vs `undangan_digital_pro` applies mutual exclusion (swaps cleanly).
 * - Combining `wedding_planner` + `undangan_digital_pro` (or any combination with `ownedEntitlements`
 *   that covers all 3 core entitlements `planner`, `invitation`, `guestbook_qr` not yet fully owned)
 *   auto-bundles to `['all_in_one']` with savings calculation.
 * - Combining `wedding_planner` + `undangan_digital` keeps BOTH `['wedding_planner', 'undangan_digital']`.
 */
export function toggleSmartCartPlan(
  currentCodes: ServicePlanCode[],
  clicked: ServicePlanCode,
  plans: PublicServicePlan[] = DEFAULT_PUBLIC_PLANS,
  ownedEntitlements: string[] = []
): SmartCartToggleResult {
  const source = plans.length > 0 ? plans : DEFAULT_PUBLIC_PLANS;
  const clickedPlan = findPlan(source, clicked);

  if (!clickedPlan || !clickedPlan.is_available || clickedPlan.is_coming_soon) {
    return {
      selectedCodes: currentCodes.length > 0 ? [...currentCodes] : [DEFAULT_PLAN_CODE],
      autoBundled: false,
      autoBundleSavingsIdr: 0,
      autoBundleMessage: null,
      mutualExclusionNote: null,
    };
  }

  // Clicking all_in_one always selects ['all_in_one']
  if (clicked === 'all_in_one') {
    return {
      selectedCodes: ['all_in_one'],
      autoBundled: false,
      autoBundleSavingsIdr: 0,
      autoBundleMessage: null,
      mutualExclusionNote: null,
    };
  }

  let working: ServicePlanCode[] = currentCodes.filter((c) => c !== 'all_in_one');
  let mutualExclusionNote: string | null = null;

  if (working.includes(clicked)) {
    // Allow deselecting when more than 1 item is selected; keep sole item so cart stays valid
    if (working.length > 1) {
      working = working.filter((c) => c !== clicked);
    }
  } else {
    // Mutual exclusion between undangan_digital and undangan_digital_pro
    if (clicked === 'undangan_digital' && working.includes('undangan_digital_pro')) {
      working = working.filter((c) => c !== 'undangan_digital_pro');
      mutualExclusionNote =
        'Undangan Digital Pro digantikan oleh Undangan Digital Basic agar tidak terjadi pembelian ganda.';
    } else if (clicked === 'undangan_digital_pro' && working.includes('undangan_digital')) {
      working = working.filter((c) => c !== 'undangan_digital');
      mutualExclusionNote =
        'Undangan Digital Basic otomatis digantikan oleh Undangan Digital Pro yang sudah mencakup seluruh fiturnya.';
    }
    working.push(clicked);
  }

  // Evaluate auto-bundle to all_in_one
  const ownedSet = new Set(ownedEntitlements);
  const alreadyOwnsAllCore = CORE_ENTITLEMENTS.every((e) => ownedSet.has(e));
  const combinedEntitlements = new Set<string>(ownedEntitlements);
  for (const code of working) {
    const plan = findPlan(source, code);
    plan?.entitlements.forEach((e) => combinedEntitlements.add(e));
  }

  const hasPlannerAndPro =
    working.includes('wedding_planner') && working.includes('undangan_digital_pro');
  const coversAllCore = CORE_ENTITLEMENTS.every((e) => combinedEntitlements.has(e));
  const aioPlan = findPlan(source, 'all_in_one');

  if (
    !alreadyOwnsAllCore &&
    (hasPlannerAndPro || coversAllCore) &&
    aioPlan &&
    aioPlan.is_available &&
    !aioPlan.is_coming_soon
  ) {
    const replacedCorePrice = working
      .filter((c) => CORE_INDIVIDUAL_PLANS.includes(c))
      .reduce((sum, c) => sum + (findPlan(source, c)?.price_idr ?? 0), 0);

    // If upgrading from owned entitlements (e.g. owned wedding_planner + clicked undangan_digital_pro),
    // compute savings against owned credit + clicked plan vs all_in_one price.
    const ownedCatalogApprox = ownedEntitlements.length > 0 && working.length === 1
      ? source
          .filter(
            (p) =>
              p.code !== 'all_in_one' &&
              p.entitlements.length === 1 &&
              ownedSet.has(p.entitlements[0])
          )
          .reduce((sum, p) => sum + p.price_idr, 0)
      : 0;

    const comparableSum = replacedCorePrice + ownedCatalogApprox;
    const savings = cleanBundleSavings(comparableSum - aioPlan.price_idr);

    const nonCore = working.filter((c) => !CORE_INDIVIDUAL_PLANS.includes(c));
    const bundledCodes: ServicePlanCode[] = ['all_in_one', ...nonCore];

    return {
      selectedCodes: bundledCodes,
      autoBundled: true,
      autoBundleSavingsIdr: savings,
      autoBundleMessage:
        savings > 0
          ? `Keranjang otomatis digabung ke Paket All-in-One (Hemat Rp ${formatIdrShort(savings)})`
          : 'Keranjang otomatis digabung ke Paket All-in-One untuk akses lengkap.',
      mutualExclusionNote,
    };
  }

  // Sort deterministically by catalog sort_order
  const sorted = [...working].sort((a, b) => {
    const pa = findPlan(source, a)?.sort_order ?? 999;
    const pb = findPlan(source, b)?.sort_order ?? 999;
    return pa - pb;
  });

  return {
    selectedCodes: sorted,
    autoBundled: false,
    autoBundleSavingsIdr: 0,
    autoBundleMessage: null,
    mutualExclusionNote,
  };
}

/**
 * Summarizes the active Smart Cart selection: resolves mutual exclusion / auto-bundle,
 * returns line items, subtotal, original total, total savings, and effective plan codes.
 */
export function summarizeSmartCart(
  selectedCodes: ServicePlanCode[],
  plans: PublicServicePlan[] = DEFAULT_PUBLIC_PLANS,
  ownedEntitlements: string[] = []
): SmartCartSummary {
  const source = plans.length > 0 ? plans : DEFAULT_PUBLIC_PLANS;
  const cleaned = resolveAvailablePlanCodes(selectedCodes, source);
  let effective: ServicePlanCode[] = cleaned.length > 0 ? [...cleaned] : [DEFAULT_PLAN_CODE];

  // Mutual exclusion guard (prefer Pro if both somehow appear in URL)
  if (effective.includes('undangan_digital') && effective.includes('undangan_digital_pro')) {
    effective = effective.filter((c) => c !== 'undangan_digital');
  }

  // Deduplicate core plans if all_in_one is already present
  if (effective.includes('all_in_one')) {
    effective = effective.filter((c) => !CORE_INDIVIDUAL_PLANS.includes(c));
  }

  let autoBundled = false;
  let autoBundleSavingsIdr = 0;
  let autoBundleMessage: string | null = null;

  const ownedSet = new Set(ownedEntitlements);
  const alreadyOwnsAllCore = CORE_ENTITLEMENTS.every((e) => ownedSet.has(e));
  const combinedEntitlements = new Set<string>(ownedEntitlements);
  for (const code of effective) {
    findPlan(source, code)?.entitlements.forEach((e) => combinedEntitlements.add(e));
  }

  const coversAllCore = CORE_ENTITLEMENTS.every((e) => combinedEntitlements.has(e));
  const hasPlannerAndPro =
    effective.includes('wedding_planner') && effective.includes('undangan_digital_pro');
  const aioPlan = findPlan(source, 'all_in_one');

  if (
    !effective.includes('all_in_one') &&
    !alreadyOwnsAllCore &&
    (hasPlannerAndPro || coversAllCore) &&
    aioPlan &&
    aioPlan.is_available &&
    !aioPlan.is_coming_soon
  ) {
    const replacedCorePrice = effective
      .filter((c) => CORE_INDIVIDUAL_PLANS.includes(c))
      .reduce((sum, c) => sum + (findPlan(source, c)?.price_idr ?? 0), 0);

    effective = ['all_in_one', ...effective.filter((c) => !CORE_INDIVIDUAL_PLANS.includes(c))];
    autoBundled = true;
    autoBundleSavingsIdr = cleanBundleSavings(replacedCorePrice - aioPlan.price_idr);
    autoBundleMessage =
      autoBundleSavingsIdr > 0
        ? `Keranjang otomatis digabung ke Paket All-in-One (Hemat Rp ${formatIdrShort(autoBundleSavingsIdr)})`
        : 'Keranjang otomatis digabung ke Paket All-in-One untuk akses lengkap.';
  }

  const items = effective
    .map((code) => findPlan(source, code))
    .filter((p): p is PublicServicePlan => Boolean(p))
    .sort((a, b) => a.sort_order - b.sort_order);

  const effectivePlanCodes = items.map((p) => p.code);
  const subtotalIdr = items.reduce((sum, p) => sum + p.price_idr, 0);
  const originalTotalIdr = items.reduce(
    (sum, p) => sum + (p.original_price_idr > p.price_idr ? p.original_price_idr : p.price_idr),
    0
  );
  const savingsIdr = Math.max(0, originalTotalIdr - subtotalIdr);

  const coveredSet = new Set<string>();
  items.forEach((p) => p.entitlements.forEach((e) => coveredSet.add(e)));

  return {
    items,
    effectivePlanCodes,
    subtotalIdr,
    originalTotalIdr,
    savingsIdr,
    autoBundled,
    autoBundleSavingsIdr,
    autoBundleMessage,
    coveredEntitlements: Array.from(coveredSet),
  };
}
