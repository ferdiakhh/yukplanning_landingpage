import { useEffect } from 'react';
import { GSC_VERIFICATION } from '../config/env';
import type { AppRoute } from '../utils/navigation';
import { getRouteSeoPayload } from './seoConfig';

function upsertMetaTag(attribute: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLdScript(data: Record<string, unknown>): void {
  let script = document.getElementById('yp-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'yp-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function useDocumentSeo(route: AppRoute, priceIdr?: number): void {
  const routePage = route.page;
  const serviceSlug = route.page === 'service' ? route.slug : undefined;

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const stableRoute: AppRoute =
      routePage === 'service' && serviceSlug
        ? { page: 'service', slug: serviceSlug }
        : ({ page: routePage } as AppRoute);

    const payload = getRouteSeoPayload(stableRoute, { priceIdr });

    document.title = payload.title;
    upsertMetaTag('name', 'description', payload.description);
    upsertMetaTag('name', 'robots', payload.robots);
    upsertCanonicalLink(payload.canonicalUrl);

    upsertMetaTag('property', 'og:title', payload.ogTitle);
    upsertMetaTag('property', 'og:description', payload.ogDescription);
    upsertMetaTag('property', 'og:type', payload.ogType);
    upsertMetaTag('property', 'og:url', payload.canonicalUrl);
    upsertMetaTag('property', 'og:image', payload.ogImage);
    upsertMetaTag('property', 'og:image:width', '1200');
    upsertMetaTag('property', 'og:image:height', '630');
    upsertMetaTag('property', 'og:locale', payload.locale);
    upsertMetaTag('property', 'og:site_name', payload.siteName);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', payload.ogTitle);
    upsertMetaTag('name', 'twitter:description', payload.ogDescription);
    upsertMetaTag('name', 'twitter:image', payload.ogImage);

    if (GSC_VERIFICATION) {
      upsertMetaTag('name', 'google-site-verification', GSC_VERIFICATION);
    }

    upsertJsonLdScript(payload.jsonLd);
  }, [routePage, serviceSlug, priceIdr]);
}
