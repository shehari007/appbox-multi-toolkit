import type { Metadata } from 'next';

import { OG_IMAGE, SITE, SITE_URL } from './site';
import type { Category, Tool } from './tools';

/**
 * Metadata builders.
 *
 * Every tool route gets its own title, description, canonical URL, keywords and
 * OG/Twitter card from its registry entry — that per-route uniqueness is the
 * whole reason the app is a static export with real URLs rather than the single
 * client-rendered page it used to be.
 */

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
}

/** Normalises to the `trailingSlash: true` form the export actually produces,
 *  so canonical tags match the URLs that are really served. */
function canonicalPath(path: string): string {
  if (path === '/' || path === '') return '/';
  const withLeading = path.startsWith('/') ? path : `/${path}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function pageMetadata({ title, description, path, keywords }: PageMetaInput): Metadata {
  const url = `${SITE_URL}${canonicalPath(path)}`;

  return {
    title,
    description,
    keywords: keywords ? [...keywords] : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      siteName: SITE.name,
      title,
      description,
      locale: SITE.locale,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: `${SITE.name} — ${SITE.tagline}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
      creator: SITE.twitterHandle,
    },
  };
}

export function toolMetadata(tool: Tool): Metadata {
  return pageMetadata({
    // "Name — Free Online Tool | AppBox" reads naturally in a SERP and keeps the
    // distinguishing part first, which is what survives title truncation.
    title: `${tool.name} — Free Online Tool`,
    description: tool.description,
    path: `/${tool.slug}`,
    keywords: [...tool.keywords, 'free', 'online', 'offline', 'no signup', SITE.name.toLowerCase()],
  });
}

// ─── Structured data ──────────────────────────────────────────────────────

const AUTHOR = {
  '@type': 'Person',
  name: SITE.author.name,
  url: SITE.author.website,
  sameAs: [SITE.author.github],
} as const;

const PUBLISHER = {
  '@type': 'Organization',
  name: SITE.poweredBy.name,
  url: SITE.poweredBy.url,
} as const;

/**
 * Each tool page is a WebApplication. `offers` with price 0 is what makes
 * Google eligible to show the "Free" annotation, and `browserRequirements`
 * signals that it runs client-side.
 */
export function toolJsonLd(tool: Tool, categoryLabel: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.description,
    url: `${SITE_URL}/${tool.slug}/`,
    applicationCategory: tool.category === 'dev' ? 'DeveloperApplication' : 'UtilitiesApplication',
    applicationSubCategory: categoryLabel,
    operatingSystem: 'Web, Windows, macOS, Linux',
    browserRequirements: 'Requires JavaScript',
    softwareVersion: SITE.version,
    dateModified: SITE.released,
    inLanguage: 'en',
    isAccessibleForFree: true,
    keywords: tool.keywords.join(', '),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: AUTHOR,
    publisher: PUBLISHER,
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: `${SITE_URL}/` },
    featureList: tool.offline
      ? 'Runs entirely in the browser. Works offline. No account, upload or API key required.'
      : 'No account or API key required. Caches the last result for offline use.',
  };
}

/** WebSite is what Google reads for the site name shown above each result. */
export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    alternateName: ['AppBox Toolbox', 'AppBox Multi Toolkit'],
    url: `${SITE_URL}/`,
    inLanguage: 'en',
    publisher: PUBLISHER,
  };
}

export function siteJsonLd(toolCount: number): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE.name,
    alternateName: 'AppBox Multi Toolkit',
    description: `${toolCount} offline-first utilities in one app — calculators, converters, developer tools, timers, finance and health tools.`,
    url: `${SITE_URL}/`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web, Windows, macOS, Linux',
    softwareVersion: SITE.version,
    dateModified: SITE.released,
    downloadUrl: SITE.releases,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: AUTHOR,
    publisher: PUBLISHER,
    license: 'https://opensource.org/licenses/MIT',
  };
}

/** An ItemList of tool URLs — tells crawlers the page is a directory and
 *  which pages it points at, in order. */
export function itemListJsonLd(tools: readonly Tool[], name: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${SITE_URL}/${tool.slug}/`,
      name: tool.name,
    })),
  };
}

export function collectionJsonLd(category: Category, path: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.title,
    description: category.description,
    url: `${SITE_URL}${canonicalPath(path)}`,
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: `${SITE_URL}/` },
    publisher: PUBLISHER,
  };
}

/** Breadcrumbs give the SERP a readable path instead of a bare URL. */
export function breadcrumbJsonLd(trail: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${canonicalPath(item.path)}`,
    })),
  };
}

/** Serialise JSON-LD for a <script> tag. Escaping `<` keeps a stray `</script>`
 *  inside any string from closing the tag early. */
export function jsonLd(data: Record<string, unknown> | Array<Record<string, unknown>>): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
