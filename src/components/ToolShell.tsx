import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ToolIcon } from '@/components/ToolIcon';
import { breadcrumbJsonLd, jsonLd, toolJsonLd } from '@/lib/seo';
import { accentFor, categoryPath, getCategory, relatedTools, type Tool } from '@/lib/tools';
import { cn } from '@/lib/utils';

export interface ToolShellProps {
  tool: Tool;
  children: ReactNode;
  /** Extra content rendered under the tool, above the About block. */
  footer?: ReactNode;
}

/**
 * The frame every tool page shares: breadcrumb, heading, structured data, the
 * indexable "about" prose and the related-tools links.
 *
 * Setting `data-accent` here is what makes each tool visually distinct — every
 * accent-coloured element inside inherits its category's palette from this one
 * attribute, so tool components never reference a colour directly.
 */
export function ToolShell({ tool, children, footer }: ToolShellProps) {
  const category = getCategory(tool.category);
  const accent = accentFor(tool);
  const related = relatedTools(tool);

  return (
    <div data-accent={accent} className="mx-auto w-full max-w-6xl px-4 pb-14 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          toolJsonLd(tool, category.label),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: category.label, path: categoryPath(category) },
            { name: tool.name, path: `/${tool.slug}` },
          ]),
        ])}
      />

      <nav aria-label="Breadcrumb">
        <ol className="flex min-w-0 items-center gap-1.5 font-mono text-[11.5px] text-fg-subtle">
          <li>
            <Link href="/" className="transition-colors hover:text-fg">
              AppBox
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={categoryPath(category)} className="transition-colors hover:text-fg">
              {category.label}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="truncate text-fg-muted">
            {tool.navLabel}
          </li>
        </ol>
      </nav>

      <header className="mb-7 mt-5 border-b border-border pb-6">
        <p className="eyebrow flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="flex items-center gap-1.5 text-accent-text">
            <ToolIcon name={tool.icon} className="size-[15px]" />
            {category.label}
          </span>
          <span className="text-border-strong" aria-hidden="true">
            /
          </span>
          <span className={cn('flex items-center gap-1.5', tool.offline ? 'text-fg-subtle' : 'text-warning')}>
            <span
              className={cn('size-1.5 rounded-full', tool.offline ? 'bg-success' : 'bg-warning')}
              aria-hidden="true"
            />
            {tool.offline ? 'Works offline' : 'Needs internet'}
          </span>
        </p>
        <h1 className="mt-3 text-[2rem] font-bold leading-[1.05] text-fg sm:text-[2.6rem]">{tool.name}</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">{tool.description}</p>
      </header>

      <div className="space-y-5">{children}</div>

      {footer}

      {/* Real prose on every route, plus links onward. Without them these pages
          are a handful of inputs and nothing for a search engine to rank. */}
      <section className="mt-14 grid gap-10 border-t border-border pt-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div>
          <h2 className="eyebrow text-fg-subtle">About this tool</h2>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-fg-muted">{tool.about}</p>
          <p className="mt-4 max-w-[68ch] text-[13px] leading-relaxed text-fg-subtle">
            {tool.offline
              ? 'Runs entirely in your browser. Nothing you type is uploaded, and it keeps working with no connection at all — including as an installed app.'
              : 'Needs a connection to fetch fresh data, and caches the last result so it still shows something useful offline. No account or API key is required.'}
          </p>
        </div>

        <nav aria-labelledby="related-heading">
          <h2 id="related-heading" className="eyebrow text-fg-subtle">
            Related tools
          </h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {related.map((item) => (
              <li key={item.slug} data-accent={accentFor(item)}>
                <Link
                  href={`/${item.slug}/`}
                  className="group flex items-center gap-2.5 py-2.5 text-[13.5px] text-fg transition-colors"
                >
                  <span className="shrink-0 text-accent-text">
                    <ToolIcon name={item.icon} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate group-hover:underline group-hover:decoration-border-strong group-hover:underline-offset-4">
                    {item.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={categoryPath(category)}
            className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent-text hover:underline hover:underline-offset-4"
          >
            All {category.label.toLowerCase()} tools
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </nav>
      </section>
    </div>
  );
}

/**
 * Two-column layout used by tools with a primary panel and a secondary side
 * panel (calculator + history, converter + reference table). Collapses to one
 * column below `lg`, where a side-by-side split stops being readable.
 */
export function ToolColumns({
  main,
  side,
  sideWidth = 'md',
  className,
}: {
  main: ReactNode;
  side: ReactNode;
  sideWidth?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid items-start gap-5',
        sideWidth === 'sm' ? 'lg:grid-cols-[1fr_18rem]' : 'lg:grid-cols-[1fr_22rem]',
        className,
      )}
    >
      <div className="min-w-0 space-y-5">{main}</div>
      <div className="min-w-0 space-y-5">{side}</div>
    </div>
  );
}
