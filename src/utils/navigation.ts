export type ServiceSlug = 'wedding-planner' | 'undangan-digital' | 'moment-camera';

export type AppRoute =
  | { page: 'home' }
  | { page: 'service'; slug: ServiceSlug }
  | { page: 'login'; initialEmail?: string; loggedOut?: boolean }
  | { page: 'checkout'; preferWaiting?: boolean; planName?: string };

export const NAVIGATE_EVENT = 'yp:navigate';

export const AUTH_ROUTES = {
  login: '/masuk',
  checkout: '/checkout',
} as const;

export const SERVICE_ROUTES: Record<ServiceSlug, string> = {
  'wedding-planner': '/layanan/wedding-planner',
  'undangan-digital': '/layanan/undangan-digital',
  'moment-camera': '/layanan/yukmoment',
};

export function parseRoute(pathname: string, search = ''): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (normalized === '/masuk' || normalized === '/login') {
    const email = params.get('email')?.trim() || undefined;
    const loggedOut = params.get('logged_out') === '1';
    return { page: 'login', initialEmail: email, loggedOut };
  }

  if (normalized === '/checkout' || normalized === '/daftar' || normalized === '/register') {
    const preferWaiting = params.get('waiting') === '1';
    const planName = params.get('paket')?.trim() || undefined;
    return { page: 'checkout', preferWaiting, planName };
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
  return { page: 'home' };
}

export function navigateTo(to: string): void {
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
    // Allow page to mount if navigating across routes before scrolling to anchor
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
