import { useEffect } from 'react';
import {
  buildAbsoluteAssetUrl,
  buildCanonicalUrl,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_KEYWORDS,
  SITE_DEFAULT_OG_IMAGE_PATH,
  SITE_NAME,
} from '../config/siteConfig';

export interface SEOOptions {
  title: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let meta = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

const DYNAMIC_JSONLD_ATTR = 'data-seo-jsonld';

export function useSEO({
  title,
  description,
  keywords,
  canonicalPath,
  ogImage,
  ogType = 'website',
  noIndex = false,
  jsonLd,
}: SEOOptions) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    const metaDesc = description?.trim() || SITE_DEFAULT_DESCRIPTION;
    const metaKeywords = keywords?.trim() || SITE_DEFAULT_KEYWORDS;
    const basePrefix = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
    const fallbackPath =
      typeof window !== 'undefined'
        ? (basePrefix && window.location.pathname.startsWith(basePrefix)
            ? window.location.pathname.slice(basePrefix.length)
            : window.location.pathname) || '/'
        : '/';
    const canonicalUrl = buildCanonicalUrl(canonicalPath ?? fallbackPath);
    const resolvedOgImage = buildAbsoluteAssetUrl(ogImage || SITE_DEFAULT_OG_IMAGE_PATH);

    document.title = fullTitle;

    upsertMeta('name', 'description', metaDesc);
    upsertMeta('name', 'keywords', metaKeywords);
    upsertMeta('name', 'robots', noIndex ? 'noindex, follow' : 'index, follow');
    upsertCanonical(canonicalUrl);

    // Open Graph
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', metaDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', resolvedOgImage);
    upsertMeta('property', 'og:image:alt', fullTitle);

    // Twitter Card
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', metaDesc);
    upsertMeta('name', 'twitter:image', resolvedOgImage);
    upsertMeta('name', 'twitter:image:alt', fullTitle);

    // Per-page Schema.org JSON-LD (replaced cleanly on route change)
    const existingScript = document.querySelector(`script[${DYNAMIC_JSONLD_ATTR}="page"]`);
    if (jsonLdString) {
      let script = existingScript as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute(DYNAMIC_JSONLD_ATTR, 'page');
        document.head.appendChild(script);
      }
      script.textContent = jsonLdString;
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const stale = document.querySelector(`script[${DYNAMIC_JSONLD_ATTR}="page"]`);
      if (stale) stale.remove();
    };
  }, [title, description, keywords, canonicalPath, ogImage, ogType, noIndex, jsonLdString]);
}
