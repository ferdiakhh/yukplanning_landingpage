import { API_BASE_URL, DASHBOARD_URL as DEFAULT_DASHBOARD_URL } from '../config/env';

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
