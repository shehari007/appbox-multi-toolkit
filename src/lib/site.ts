/** Canonical site metadata. Single place to change the domain or branding. */

/**
 * Vercel sets NEXT_PUBLIC_SITE_URL for previews; production falls back to the
 * canonical domain. Canonical URLs always point at the web deployment even in
 * the Electron build — search engines only ever see the web one, and pointing
 * `app://` at itself would emit nonsense into the sitemap.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://appbox.msyb.dev').replace(/\/$/, '');

export const SITE = {
  name: 'AppBox',
  tagline: 'The small-jobs toolbox',
  url: SITE_URL,
  locale: 'en_US',
  /** Bumped alongside package.json — shown in About, the sidebar and the footer. */
  version: '4.0.0',
  /** ISO date of this release. Drives sitemap `lastmod` and structured data. */
  released: '2026-12-03',
  author: {
    name: 'Muhammad Sheharyar Butt',
    email: 'shehariyar@gmail.com',
    github: 'https://github.com/shehari007',
    website: 'https://msyb.dev',
  },
  /** Credited in the footer of every page and in the desktop About panel. */
  poweredBy: {
    name: 'Systronium Technologies',
    url: 'https://www.systronium.com',
  },
  repo: 'https://github.com/shehari007/appbox-multi-toolkit',
  releases: 'https://github.com/shehari007/appbox-multi-toolkit/releases/latest',
  support: 'https://www.buymeacoffee.com/shehari007',
  twitterHandle: '@shehari007',
} as const;

export const OG_IMAGE = `${SITE_URL}/og.png`;
