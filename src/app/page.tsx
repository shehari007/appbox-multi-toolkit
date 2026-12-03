import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { ToolIndex } from '@/components/home/ToolIndex';
import { itemListJsonLd, jsonLd, siteJsonLd, websiteJsonLd } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { CATEGORIES, OFFLINE_TOOL_COUNT, TOOL_COUNT, TOOLS } from '@/lib/tools';

/**
 * The home page is a server component apart from the index's search box. Every
 * tool name, description and category ships as real HTML, giving crawlers the
 * full picture of the site from one document.
 */

const SPEC: ReadonlyArray<readonly [string, string]> = [
  ['Tools', String(TOOL_COUNT)],
  ['Work offline', `${OFFLINE_TOOL_COUNT} of ${TOOL_COUNT}`],
  ['Categories', String(CATEGORIES.length)],
  ['Accounts needed', 'None'],
  ['Ads & trackers', 'None'],
  ['Runs on', 'Web · Win · Mac · Linux'],
  ['Licence', 'MIT'],
];

const PLATFORMS = [
  { name: 'Windows', detail: 'Windows 10 & 11 · x64 and ARM64', file: '.exe installer' },
  { name: 'macOS', detail: 'Apple silicon and Intel', file: '.dmg' },
  { name: 'Linux', detail: 'x64 · most distributions', file: 'AppImage · .deb' },
] as const;

export default function HomePage() {
  return (
    <div data-accent="signal" className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          websiteJsonLd(),
          siteJsonLd(TOOL_COUNT),
          itemListJsonLd(TOOLS, `${SITE.name} tools`),
        ])}
      />

      {/* ── Masthead ─────────────────────────────────────────────────── */}
      <section className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16">
        <div>
          <p className="eyebrow text-fg-subtle">
            {SITE.name} {SITE.version} — {TOOL_COUNT} tools, one window
          </p>
          <h1 className="mt-4 text-[2.75rem] font-bold leading-[0.95] tracking-[-0.04em] text-fg sm:text-6xl lg:text-[4.5rem]">
            The toolbox for
            <br />
            small jobs<span className="text-brand">.</span>
          </h1>
          <p className="mt-6 max-w-[36rem] text-[16px] leading-relaxed text-fg-muted sm:text-[17px]">
            Calculators, converters, developer utilities, timers and trackers, in one fast app. It all runs on
            your device: no account, no ads, nothing uploaded — and {OFFLINE_TOOL_COUNT} of the {TOOL_COUNT}{' '}
            tools work with no connection at all.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px]">
            <Link
              href="/calculator/"
              className="inline-flex h-11 items-center rounded-lg bg-fg px-5 font-semibold text-bg transition-opacity hover:opacity-90"
            >
              Open the calculator
            </Link>
            <a
              href={SITE.releases}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 font-medium text-fg underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-fg"
            >
              Get the desktop app
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <dl className="card overflow-hidden p-0 text-[13px]" aria-label="At a glance">
          <div className="flex items-center gap-2 border-b border-border bg-bg-subtle px-4 py-2.5">
            <span className="chip bg-brand" aria-hidden="true" />
            <span className="eyebrow text-fg-muted">Spec sheet</span>
          </div>
          {SPEC.map(([label, value]) => (
            <div key={label} className="flex items-baseline gap-2 border-b border-border px-4 py-2.5 last:border-b-0">
              <dt className="shrink-0 text-fg-muted">{label}</dt>
              <span className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-border-strong" aria-hidden="true" />
              <dd className="shrink-0 font-mono text-[12.5px] font-medium text-fg">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ToolIndex />

      {/* ── Desktop ──────────────────────────────────────────────────── */}
      <section
        aria-labelledby="desktop-heading"
        className="mt-16 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16"
      >
        <div>
          <p className="eyebrow text-fg-subtle">Desktop app</p>
          <h2 id="desktop-heading" className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-fg">
            Same tools, in a native window.
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-fg-muted">
            Its own window, a native menu bar with every tool in it, and keyboard shortcuts — no browser tab in
            the way. Prefer the web? Install this page as an app from your browser&apos;s address bar; it works
            offline either way.
          </p>
        </div>

        <ul className="card divide-y divide-border p-0">
          {PLATFORMS.map((platform) => (
            <li key={platform.name}>
              <a
                href={SITE.releases}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-card-hover"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[17px] font-semibold text-fg">{platform.name}</span>
                  <span className="mt-0.5 block text-[13px] text-fg-muted">{platform.detail}</span>
                </span>
                <span className="hidden font-mono text-[11.5px] text-fg-subtle sm:block">{platform.file}</span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-fg-subtle transition-colors group-hover:text-fg"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
