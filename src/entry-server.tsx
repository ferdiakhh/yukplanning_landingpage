import { renderToString } from 'react-dom/server';
import App from './App';
import { parseRoute, type AppRoute } from './utils/navigation';
import {
  getRouteSeoPayload,
  PRERENDER_ROUTES,
  renderSeoHeadTags,
  type SeoPayload,
} from './seo/seoConfig';
import { SITE_URL, GSC_VERIFICATION, GA_MEASUREMENT_ID } from './config/env';

export interface RenderedRouteResult {
  appHtml: string;
  seoPayload: SeoPayload;
  route: AppRoute;
}

export function renderRoute(pathname: string): RenderedRouteResult {
  const route = parseRoute(pathname, '');
  const appHtml = renderToString(<App initialRoute={route} isPrerender />);
  const seoPayload = getRouteSeoPayload(route);
  return { appHtml, seoPayload, route };
}

export { PRERENDER_ROUTES, renderSeoHeadTags, SITE_URL, GSC_VERIFICATION, GA_MEASUREMENT_ID };
