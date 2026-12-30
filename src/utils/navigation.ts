import {
  ServicePlanCode,
  resolveAvailablePlanCode,
  resolveAvailablePlanCodes,
} from '../config/catalog';

export type ServiceSlug = 'wedding-planner' | 'undangan-digital' | 'moment-camera';

export type AppRoute =
  | { page: 'home' }
  | { page: 'service'; slug: ServiceSlug }
  | {
      page: 'login';
      initialEmail?: string;
      loggedOut?: boolean;
      nextPath?: string;
      planCode?: ServicePlanCode;
      planCodes?: ServicePlanCode[];
    }
  | {
      page: 'register';
      initialEmail?: string;
      nextPath?: string;
      planCode?: ServicePlanCode;
      planCodes?: ServicePlanCode[];
    }
  | {
      page: 'select_service';
      planCode?: ServicePlanCode;
      planCodes?: ServicePlanCode[];
    }
  | {
      page: 'checkout';
      preferWaiting?: boolean;
      planCode?: ServicePlanCode;
      planCodes?: ServicePlanCode[];
      planName?: string;
    }
  | { page: 'not_found' };

export const NAVIGATE_EVENT = 'yp:navigate';

export const AUTH_ROUTES = {
  login: '/masuk',
  register: '/daftar',
  selectService: '/pilih-layanan',
  checkout: '/checkout',
} as const;

export const SERVICE_ROUTES: Record<ServiceSlug, string> = {
  'wedding-planner': '/layanan/wedding-planner',
  'undangan-digital': '/layanan/undangan-digital',
  'moment-camera': '/layanan/yukmoment',
};

/** Allow only safe same-origin relative paths (prevents open redirect tampering). */
export function sanitizeNextPath(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('://')) {
    return undefined;
  }
  const allowedPrefixes = ['/pilih-layanan', '/checkout', '/layanan/', '/'];
  const matches = allowedPrefixes.some((prefix) =>
    prefix === '/' ? trimmed === '/' : trimmed.startsWith(prefix)
  );
  return matches ? trimmed : undefined;
}

/**
 * Parses `plans` (`?plans=wedding_planner,undangan_digital`) or single `plan`
 * from a URL query string into deduplicated, available `ServicePlanCode[]`.
 */
export function parsePlanCodesFromSearch(search: string): ServicePlanCode[] {
  const params = new URLSearchParams(search);
  const rawPlans = params.get('plans')?.trim();
  if (rawPlans) {
    const parsed = resolveAvailablePlanCodes(rawPlans);
    if (parsed.length > 0) return parsed;
  }
  const rawPlan = params.get('plan')?.trim();
  if (rawPlan) {
    return [resolveAvailablePlanCode(rawPlan)];
  }
  return [];
}

export function buildAuthRoute(
  base: (typeof AUTH_ROUTES)[keyof typeof AUTH_ROUTES],
  options?: {
    email?: string;
    nextPath?: string;
    planCode?: ServicePlanCode;
    planCodes?: ServicePlanCode[];
    waiting?: boolean;
  }
): string {
  const params = new URLSearchParams();
  if (options?.email) params.set('email', options.email);
  const safeNext = sanitizeNextPath(options?.nextPath);
  if (safeNext) params.set('next', safeNext);

  const normalizedList = options?.planCodes
    ? resolveAvailablePlanCodes(options.planCodes)
    : [];

  if (normalizedList.length > 1) {
    params.set('plans', normalizedList.join(','));
  } else if (normalizedList.length === 1) {
    params.set('plan', normalizedList[0]);
  } else if (options?.planCode) {
    params.set('plan', options.planCode);
  }

  if (options?.waiting) params.set('waiting', '1');
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function parseRoute(pathname: string, search = ''): AppRoute {
  const withLeadingSlash = pathname ? (pathname.startsWith('/') ? pathname : `/${pathname}`) : '/';
  const normalized = withLeadingSlash.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  const email = params.get('email')?.trim() || undefined;
  const nextPath = sanitizeNextPath(params.get('next'));
  const parsedPlanCodes = parsePlanCodesFromSearch(search);
  const planCodes = parsedPlanCodes.length > 0 ? parsedPlanCodes : undefined;
  const planCode = planCodes ? planCodes[0] : undefined;

  if (normalized === '/') {
    return { page: 'home' };
  }

  if (normalized === '/masuk' || normalized === '/login') {
    const loggedOut = params.get('logged_out') === '1';
    return { page: 'login', initialEmail: email, loggedOut, nextPath, planCode, planCodes };
  }

  if (normalized === '/daftar' || normalized === '/register') {
    return { page: 'register', initialEmail: email, nextPath, planCode, planCodes };
  }

  if (normalized === '/pilih-layanan' || normalized === '/paket') {
    return { page: 'select_service', planCode, planCodes };
  }

  if (normalized === '/checkout') {
    const preferWaiting = params.get('waiting') === '1';
    const planName = params.get('paket')?.trim() || undefined;
    return { page: 'checkout', preferWaiting, planCode, planCodes, planName };
  }

  if (normalized === '/layanan/wedding-planner') {
    return { page: 'service', slug: 'wedding-planner' };
  }
  if (normalized === '/layanan/undangan-digital') {
    return { page: 'service', slug: 'undangan-digital' };
  }
  if (normalized === '/layanan/yukmoment' || normalized === '/layanan/moment-camera') {
    return { page: 'service', slug: 'moment-camera' };
  }

  return { page: 'not_found' };
}

export function navigateTo(to: string): void {
  if (typeof window === 'undefined') return;
  const [rawPathAndQuery, hash] = to.split('#');
  const [rawPath, rawQuery] = (rawPathAndQuery || '/').split('?');
  const targetPath = rawPath || '/';
  const targetSearch = rawQuery ? `?${rawQuery}` : '';
  const targetFull = `${targetPath}${targetSearch}`;

  const currentPath = window.location.pathname || '/';
  const currentSearch = window.location.search || '';
  const currentFull = `${currentPath}${currentSearch}`;

  if (currentFull !== targetFull || (hash && window.location.hash !== `#${hash}`)) {
    window.history.pushState({}, '', hash ? `${targetFull}#${hash}` : targetFull);
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  }

  if (hash) {
    window.setTimeout(() => {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, currentPath !== targetPath ? 90 : 0);
  } else {
    window.scrollTo(0, 0);
  }
}
