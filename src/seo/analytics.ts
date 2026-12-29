import { GA_MEASUREMENT_ID } from '../config/env';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __ypGaConfigured?: boolean;
  }
}

const GA_SCRIPT_ID = 'yp-ga4-script';

let analyticsInitialized = false;
let lastTrackedPath: string | null = null;

function isLocalHostname(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1';
}

export function initAnalytics(): void {
  if (analyticsInitialized) return;
  if (!GA_MEASUREMENT_ID) return;
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (isLocalHostname()) return;

  analyticsInitialized = true;
  window.dataLayer = window.dataLayer || [];

  if (!window.gtag) {
    window.gtag = function gtag() {
      window.dataLayer?.push(arguments);
    };
  }

  if (!window.__ypGaConfigured) {
    window.__ypGaConfigured = true;
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
  }

  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);
  }
}

export function trackPageView(pathname: string, title?: string): void {
  if (!GA_MEASUREMENT_ID) return;
  if (typeof window === 'undefined' || isLocalHostname()) return;

  if (!analyticsInitialized) {
    initAnalytics();
  }

  const normalizedPath = pathname || '/';
  if (normalizedPath === lastTrackedPath) return;
  lastTrackedPath = normalizedPath;

  window.gtag?.('event', 'page_view', {
    page_path: normalizedPath,
    page_title: title ?? (typeof document !== 'undefined' ? document.title : ''),
    page_location: window.location.href,
  });
}
