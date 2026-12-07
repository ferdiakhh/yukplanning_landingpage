export type ServiceSlug = 'wedding-planner' | 'undangan-digital' | 'moment-camera';

export type AppRoute =
  | { page: 'home' }
  | { page: 'service'; slug: ServiceSlug };

export const NAVIGATE_EVENT = 'yp:navigate';

export const SERVICE_ROUTES: Record<ServiceSlug, string> = {
  'wedding-planner': '/layanan/wedding-planner',
  'undangan-digital': '/layanan/undangan-digital',
  'moment-camera': '/layanan/yukmoment',
};

export function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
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
  const [rawPath, hash] = to.split('#');
  const targetPath = rawPath || '/';
  const currentPath = window.location.pathname || '/';

  if (currentPath !== targetPath || (hash && window.location.hash !== `#${hash}`)) {
    window.history.pushState({}, '', hash ? `${targetPath}#${hash}` : targetPath);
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
