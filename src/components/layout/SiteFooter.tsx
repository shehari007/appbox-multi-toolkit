import Link from 'next/link';

import { Wordmark } from '@/components/icons/BrandMark';
import { SITE } from '@/lib/site';
import { CATEGORIES, categoryPath, OFFLINE_TOOL_COUNT, TOOL_COUNT } from '@/lib/tools';

const LINK = 'text-fg-muted transition-colors hover:text-fg';

/**
 * Footer on every route, web and desktop alike. Carries the credits, plus a
 * crawlable link to every category page so each one is reachable from any URL.
 */
export function SiteFooter() {
  const year = SITE.released.slice(0, 4);

  return (
    <footer className="mt-8 border-t border-border bg-bg-subtle/60 no-print">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto_auto] lg:px-8">
        <div className="max-w-sm">
          <Link href="/" aria-label={`${SITE.name} home`} className="inline-block rounded-md">
            <Wordmark compact />
          </Link>
          <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
            {TOOL_COUNT} private, offline-first tools for the small jobs — {OFFLINE_TOOL_COUNT} of them need no
            connection at all. Free and open source under the MIT licence.
          </p>
        </div>

        <nav aria-label="Categories">
          <h2 className="eyebrow text-fg-subtle">Categories</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[13px]">
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link href={categoryPath(category)} className={LINK}>
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Project">
          <h2 className="eyebrow text-fg-subtle">Project</h2>
          <ul className="mt-3 space-y-1.5 text-[13px]">
            <li>
              <Link href="/about/" className={LINK}>
                About &amp; privacy
              </Link>
            </li>
            <li>
              <a href={SITE.releases} target="_blank" rel="noreferrer noopener" className={LINK}>
                Desktop downloads
              </a>
            </li>
            <li>
              <a href={SITE.repo} target="_blank" rel="noreferrer noopener" className={LINK}>
                Source on GitHub
              </a>
            </li>
            <li>
              <a href={`${SITE.repo}/issues`} target="_blank" rel="noreferrer noopener" className={LINK}>
                Report an issue
              </a>
            </li>
            <li>
              <a href={SITE.support} target="_blank" rel="noreferrer noopener" className={LINK}>
                Support the project
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-4 font-mono text-[11.5px] text-fg-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year}{' '}
            <a href={SITE.author.website} target="_blank" rel="noopener" className="hover:text-fg">
              {SITE.author.name}
            </a>{' '}
            · v{SITE.version}
          </p>
          <p>
            Powered by{' '}
            <a
              href={SITE.poweredBy.url}
              target="_blank"
              rel="noopener"
              className="font-medium text-fg-muted underline decoration-border-strong underline-offset-[3px] transition-colors hover:text-fg"
            >
              {SITE.poweredBy.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
