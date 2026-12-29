import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_NAME = "Mao Students' Union (MSU)";
const BASE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/+$/, '');
const DEFAULT_DESCRIPTION =
  "Official portal of the Mao Students' Union (MSU), established 1933. Access notices, events, executive leadership, constituent units, and student resources.";

const upsertMeta = (attrName, attrValue, content) => {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

/**
 * Updates document title, meta description, canonical URL, and Open Graph / Twitter tags per route.
 */
export const useSEO = ({ title, description } = {}) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Official Portal`;
    const metaDesc = (description || DEFAULT_DESCRIPTION).trim();
    const canonicalUrl = `${BASE_URL}${pathname === '/' ? '/' : pathname}`;

    document.title = fullTitle;
    upsertMeta('name', 'description', metaDesc);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', metaDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', metaDesc);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, pathname]);
};
