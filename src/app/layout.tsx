import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from 'next/font/google';

import { AppShell } from '@/components/layout/AppShell';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ServiceWorker } from '@/components/layout/ServiceWorker';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { ToastProvider } from '@/components/ui/Toast';
import { OG_IMAGE, SITE, SITE_URL } from '@/lib/site';
import { TOOL_COUNT } from '@/lib/tools';

import './globals.css';

/**
 * next/font downloads and self-hosts these at build time, so there is no
 * request to fonts.googleapis.com at runtime. That's what the old CRA build did
 * via an @import, and it meant the "offline" app rendered in a fallback face and
 * leaked a request to Google on every load.
 */
const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-ui',
});

/** Headings only. The optical-size axis tightens it at large sizes, which is
 *  most of what gives the page titles their character. */
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  weight: 'variable',
  axes: ['opsz'],
  variable: '--font-display-face',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono-stack',
});

const HOME_TITLE = `${SITE.name} — ${TOOL_COUNT} Free Online Tools: Calculators, Converters & Developer Utilities`;
const HOME_DESCRIPTION = `${TOOL_COUNT} free, private tools in one app: calculator, unit and currency converters, JSON formatter, timestamp and subnet calculators, timers, finance and health tools. No signup, nothing uploaded, works offline.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    // Tool pages supply their own title; this appends the brand.
    template: `%s | ${SITE.name}`,
  },
  description: HOME_DESCRIPTION,
  applicationName: SITE.name,
  authors: [{ name: SITE.author.name, url: SITE.author.website }],
  creator: SITE.author.name,
  publisher: SITE.poweredBy.name,
  keywords: [
    'online tools',
    'free online tools',
    'utility app',
    'calculator',
    'unit converter',
    'developer tools',
    'json formatter',
    'unix timestamp converter',
    'offline tools',
    'privacy-friendly tools',
    'pwa',
    'appbox',
  ],
  category: 'utilities',
  alternates: { canonical: '/' },
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE.name,
    title: `${SITE.name} — ${TOOL_COUNT} Free Online Tools in One App`,
    description: `${TOOL_COUNT} fast, private utilities that work offline. No signup, no API keys, nothing uploaded.`,
    locale: SITE.locale,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: `${SITE.name} — ${SITE.tagline}` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — ${TOOL_COUNT} Free Online Tools`,
    description: `${TOOL_COUNT} fast, private utilities that work offline.`,
    images: [OG_IMAGE],
    creator: SITE.twitterHandle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  // Optional: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION (and the Bing one) in
  // Vercel to verify Search Console ownership with a meta tag instead of a file.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: SITE.name },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The two values match --bg in each mode, so the browser chrome and the
  // Electron window frame blend with the page instead of flashing white.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f5f1' },
    { media: '(prefers-color-scheme: dark)', color: '#11100e' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${instrumentSans.variable} ${bricolage.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        <ThemeProvider>
          <ToastProvider>
            <AppShell footer={<SiteFooter />}>{children}</AppShell>
          </ToastProvider>
        </ThemeProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
