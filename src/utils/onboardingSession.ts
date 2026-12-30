import { API_BASE_URL, DASHBOARD_URL as DEFAULT_DASHBOARD_URL } from '../config/env';
import {
  CORE_ENTITLEMENTS,
  DEFAULT_PUBLIC_PLANS,
  normalizePlanCode,
  PublicServicePlan,
  ServicePlanCode,
} from '../config/catalog';

declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        options?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

export interface AuthUser {
  id: string;
  email: string;
  display_name: string;
  phone_number: string;
  is_email_verified: boolean;
  is_lifetime_active: boolean;
  has_active_access: boolean;
  entitlements?: string[];
  active_plan_code?: string | null;
}

export interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface CheckoutData {
  order_id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  plan_code?: string;
  plan_codes?: string[];
  order_kind?: string;
  credit_applied_idr?: number;
  granted_entitlements?: string[];
  amount: number;
  original_amount?: number;
  discount_amount?: number;
  promo_code?: string | null;
  status: string;
  payment_url: string;
  snap_token?: string;
  midtrans_client_key?: string;
  is_production?: boolean;
  is_simulator_mode: boolean;
  expires_at: string;
}

export interface OrderStatusData {
  order_id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  plan_code?: string;
  plan_codes?: string[];
  order_kind?: string;
  credit_applied_idr?: number;
  granted_entitlements?: string[];
  amount: number;
  original_amount?: number;
  discount_amount?: number;
  promo_code?: string | null;
  status: string;
  payment_url: string;
  snap_token?: string;
  payment_type?: string;
  is_simulator_mode: boolean;
  paid_at?: string;
  dashboard_url: string;
  expires_at: string;
}

export interface MyOrderResponse {
  is_lifetime_active: boolean;
  has_active_access: boolean;
  active_order?: OrderStatusData | null;
}

export interface QuoteLineItem {
  code: string;
  name: string;
  short_name: string;
  pillar: string;
  price_idr: number;
  original_price_idr: number;
  entitlements: string[];
}

export interface PaymentQuoteData {
  requested_plan_codes: string[];
  resolved_plan_codes: string[];
  primary_plan_code: string;
  /** `"initial"`, `"addon"`, or `"upgrade"` */
  order_kind: 'initial' | 'addon' | 'upgrade' | string;
  target_owner_user_id: string;
  is_partner_upgrade: boolean;
  auto_bundled: boolean;
  auto_bundle_savings_idr: number;
  auto_bundle_note?: string | null;
  mutual_exclusion_note?: string | null;
  items: QuoteLineItem[];
  original_amount: number;
  credit_applied_idr: number;
  subtotal_after_credit: number;
  promo_code?: string | null;
  discount_amount: number;
  final_amount: number;
  granted_entitlements: string[];
  new_entitlements: string[];
}

export interface UpgradeOptionItem {
  plan_code: string;
  name: string;
  short_name: string;
  pillar: string;
  badge: string;
  tagline: string;
  catalog_price_idr: number;
  original_price_idr: number;
  entitlements: string[];
  new_entitlements: string[];
  already_owned: boolean;
  /** `"initial"`, `"addon"`, `"upgrade"`, or `"owned"` */
  order_kind: 'initial' | 'addon' | 'upgrade' | 'owned' | string;
  credit_applied_idr: number;
  payable_amount_idr: number;
  is_recommended: boolean;
}

export interface UpgradeOptionsData {
  owner_user_id: string;
  is_inherited: boolean;
  active_plan_code?: string | null;
  current_entitlements: string[];
  catalog_credit_idr: number;
  options: UpgradeOptionItem[];
}

export type LandingSessionStatus =
  | 'guest'
  | 'unverified'
  | 'pending_payment'
  | 'unpaid'
  | 'active';

export const SESSION_STORAGE_KEY = 'yp_lp_onboarding_session_v1';
export const SESSION_CHANGED_EVENT = 'yp-lp-session-changed';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function extractApiError(json: Record<string, unknown> | null, fallback: string): string {
  if (!json) return fallback;
  if (Array.isArray(json.errors) && json.errors.length > 0) {
    return json.errors.map(String).join(', ');
  }
  if (typeof json.message === 'string' && json.message.trim()) {
    return json.message;
  }
  return fallback;
}

/**
 * Returns the user's normalized entitlement list.
 */
export function getUserEntitlements(user?: AuthUser | null): string[] {
  if (!user) return [];
  if (Array.isArray(user.entitlements)) {
    return user.entitlements;
  }
  return [];
}

/**
 * Returns `true` when the user already owns all 3 core All-in-One entitlements
 * (`planner`, `invitation`, `guestbook_qr`).
 */
export function hasFullAllInOne(user?: AuthUser | null): boolean {
  if (!user) return false;
  const entitlements = getUserEntitlements(user);
  if (entitlements.length === 0) {
    // Fallback for legacy/unhydrated user payloads where active_plan_code is all_in_one
    return user.active_plan_code === 'all_in_one';
  }
  return CORE_ENTITLEMENTS.every((req) => entitlements.includes(req));
}

/**
 * Fetches live public catalog from `GET /api/v1/public/catalog`,
 * falling back cleanly to `DEFAULT_PUBLIC_PLANS` on error or empty response.
 */
export async function fetchPublicCatalog(): Promise<PublicServicePlan[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/public/catalog`);
    if (!res.ok) return DEFAULT_PUBLIC_PLANS;
    const json = await res.json();
    const rawList = Array.isArray(json?.data) ? json.data : null;
    if (!rawList || rawList.length === 0) return DEFAULT_PUBLIC_PLANS;

    const parsed: PublicServicePlan[] = [];
    for (const item of rawList) {
      const code = normalizePlanCode(item?.code);
      if (!code) continue;
      parsed.push({
        code,
        name: String(item.name ?? ''),
        short_name: String(item.short_name ?? item.name ?? ''),
        pillar: String(item.pillar ?? ''),
        badge: String(item.badge ?? ''),
        tagline: String(item.tagline ?? ''),
        description: String(item.description ?? ''),
        price_idr: typeof item.price_idr === 'number' ? item.price_idr : 0,
        original_price_idr:
          typeof item.original_price_idr === 'number' ? item.original_price_idr : 0,
        entitlements: Array.isArray(item.entitlements) ? item.entitlements.map(String) : [],
        benefits: Array.isArray(item.benefits) ? item.benefits.map(String) : [],
        is_available: Boolean(item.is_available),
        is_coming_soon: Boolean(item.is_coming_soon),
        is_recommended: Boolean(item.is_recommended),
        sort_order: typeof item.sort_order === 'number' ? item.sort_order : 99,
      });
    }

    return parsed.length > 0
      ? parsed.sort((a, b) => a.sort_order - b.sort_order)
      : DEFAULT_PUBLIC_PLANS;
  } catch {
    return DEFAULT_PUBLIC_PLANS;
  }
}

/**
 * Calls `POST /api/v1/payments/quote` to compute Smart Cart resolution,
 * auto-bundle savings, upgrade credit, and optional promo discount on the server.
 */
export async function fetchPaymentQuote(
  accessToken: string,
  planCodes: ServicePlanCode[],
  promoCode?: string
): Promise<PaymentQuoteData> {
  const res = await fetch(`${API_BASE_URL}/payments/quote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      plan_codes: planCodes,
      ...(promoCode?.trim() ? { promo_code: promoCode.trim() } : {}),
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data) {
    throw new Error(extractApiError(json, 'Gagal menghitung simulasi tagihan layanan.'));
  }
  return json.data as PaymentQuoteData;
}

/**
 * Calls `GET /api/v1/payments/upgrade-options` to retrieve owned entitlements,
 * catalog credit, and upgrade/add-on pricing options for the signed-in user or partner.
 */
export async function fetchUpgradeOptions(accessToken: string): Promise<UpgradeOptionsData> {
  const res = await fetch(`${API_BASE_URL}/payments/upgrade-options`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data) {
    throw new Error(extractApiError(json, 'Gagal memuat opsi upgrade & tambah layanan.'));
  }
  return json.data as UpgradeOptionsData;
}

export function loadStoredSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (parsed?.accessToken && parsed?.user?.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: StoredSession | null, notify = true): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
    if (notify) {
      window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
    }
  } catch {
    // Ignore storage quota / private mode errors
  }
}

/**
 * Menghitung sisa waktu invoice dalam format `MM:SS` atau null jika sudah kadaluarsa.
 */
export function getRemainingCountdown(expiresAt?: string | null): {
  remainingMs: number;
  label: string;
} | null {
  if (!expiresAt) return null;
  const target = new Date(expiresAt).getTime();
  if (Number.isNaN(target)) return null;
  const diff = target - Date.now();
  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    remainingMs: diff,
    label: hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`,
  };
}

/**
 * Helper fetch terautentikasi dengan auto-refresh token saat HTTP 401.
 */
export async function authFetchWithRefresh(
  path: string,
  session: StoredSession,
  init: RequestInit = {}
): Promise<{ res: Response; activeSession: StoredSession | null }> {
  const doFetch = (token: string) =>
    fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });

  let res = await doFetch(session.accessToken);
  if (res.status === 401 && session.refreshToken) {
    try {
      const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      });
      if (refreshRes.ok) {
        const refreshJson = await refreshRes.json();
        if (refreshJson?.data?.access_token && refreshJson?.data?.user) {
          const refreshed: StoredSession = {
            accessToken: refreshJson.data.access_token,
            refreshToken: refreshJson.data.refresh_token || session.refreshToken,
            user: refreshJson.data.user as AuthUser,
          };
          saveStoredSession(refreshed, false);
          res = await doFetch(refreshed.accessToken);
          return { res, activeSession: refreshed };
        }
      }
    } catch {
      // Fallback below
    }
    saveStoredSession(null, true);
    return { res, activeSession: null };
  }

  return { res, activeSession: session };
}

/**
 * Memuat script Midtrans Snap (`snap.js`) secara dinamis sesuai mode Sandbox/Production.
 */
export function ensureMidtransSnapScript(clientKey: string, isProduction: boolean): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.snap) {
      resolve(true);
      return;
    }

    const existingScript = document.getElementById('midtrans-snap-script') as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(Boolean(window.snap)));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.id = 'midtrans-snap-script';
    script.src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.async = true;
    script.onload = () => resolve(Boolean(window.snap));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function launchMidtransPaymentUrl(
  target: Pick<
    CheckoutData,
    'payment_url' | 'snap_token' | 'midtrans_client_key' | 'is_production' | 'is_simulator_mode'
  >,
  onEvent?: () => void
): Promise<void> {
  if (!target.is_simulator_mode && target.snap_token && target.midtrans_client_key) {
    const snapReady = await ensureMidtransSnapScript(
      target.midtrans_client_key,
      Boolean(target.is_production)
    );
    if (snapReady && window.snap) {
      window.snap.pay(target.snap_token, {
        onSuccess: () => onEvent?.(),
        onPending: () => onEvent?.(),
        onError: () => onEvent?.(),
        onClose: () => onEvent?.(),
      });
      return;
    }
  }

  if (target.payment_url) {
    window.open(target.payment_url, '_blank', 'noopener,noreferrer');
  }
}

/**
 * Mengarahkan user yang sudah aktif ke Flutter Web Dashboard via One-Time Handoff Code (`?handoff=dh_...`).
 */
export async function openDashboardWithHandoff(
  session: StoredSession | null,
  overrideDashboardUrl?: string
): Promise<void> {
  const rawDashboardUrl = (overrideDashboardUrl || DEFAULT_DASHBOARD_URL).replace(/\/$/, '');
  const emailFallback = session?.user.email || '';
  const fallbackUrl = emailFallback
    ? `${rawDashboardUrl}/?email=${encodeURIComponent(emailFallback)}`
    : rawDashboardUrl;

  if (!session) {
    window.location.href = fallbackUrl;
    return;
  }

  try {
    const { res } = await authFetchWithRefresh('/auth/dashboard-handoff', session, {
      method: 'POST',
    });
    const json = await res.json();
    if (res.ok && json?.data?.code) {
      window.location.href = `${rawDashboardUrl}/?handoff=${encodeURIComponent(json.data.code)}`;
      return;
    }
  } catch {
    // Fallback aman ke URL login
  }

  window.location.href = fallbackUrl;
}
