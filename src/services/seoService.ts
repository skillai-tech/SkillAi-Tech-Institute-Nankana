import { adminStore } from './adminStore';
import { websiteStore } from './websiteStore';
import {
  AEO_FAQS,
  FAQItem,
  matchSeoRoute,
  buildStructuredDataGraph
} from '../data/seoConfig';

export type { FAQItem };
export const INSTITUTE_FAQS: FAQItem[] = AEO_FAQS;

const JSON_LD_SCRIPT_ID = 'skillai-structured-data-graph';

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(url: string) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function syncDynamicSEOSchema(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const cleanOrigin = window.location.origin;
  const pathname = window.location.pathname || '/';
  const route = matchSeoRoute(pathname);
  const canonicalUrl = route.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${route.path}`;

  document.title = route.title;
  upsertMetaTag('name', 'description', route.description);
  upsertMetaTag('name', 'keywords', route.keywords);
  upsertMetaTag(
    'name',
    'robots',
    route.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );
  upsertCanonicalLink(canonicalUrl);

  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:title', route.title);
  upsertMetaTag('property', 'og:description', route.description);
  upsertMetaTag('property', 'og:image', `${cleanOrigin}/og-preview.jpg`);

  upsertMetaTag('name', 'twitter:title', route.title);
  upsertMetaTag('name', 'twitter:description', route.description);
  upsertMetaTag('name', 'twitter:image', `${cleanOrigin}/og-preview.jpg`);

  const courses = adminStore.getCourses();
  const blogs = websiteStore.getBlogs();
  const graph = buildStructuredDataGraph(cleanOrigin, pathname, courses, blogs);

  let scriptEl = document.getElementById(JSON_LD_SCRIPT_ID) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = JSON_LD_SCRIPT_ID;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(graph);
}
