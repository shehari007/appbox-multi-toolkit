'use client';

import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';

import { ToolIcon } from '@/components/ToolIcon';
import { accentFor, categoryPath, FEATURED_TOOLS, searchTools, toolsByCategory } from '@/lib/tools';

/**
 * The searchable directory on the home page.
 *
 * Prerendered with every tool listed (so crawlers and no-JS visitors get the
 * full index as plain links), then filtered in place as you type. Enter opens
 * the best match.
 */
export function ToolIndex() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  const ranked = useMemo(() => (query.trim() ? searchTools(query) : null), [query]);

  const groups = useMemo(() => {
    const all = toolsByCategory();
    if (!ranked) return all;
    const hits = new Set(ranked.map((tool) => tool.slug));
    return all
      .map((group) => ({ ...group, tools: group.tools.filter((tool) => hits.has(tool.slug)) }))
      .filter((group) => group.tools.length > 0);
  }, [ranked]);

  return (
    <section aria-labelledby="index-heading" className="mt-14">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="index-heading" className="font-display text-2xl font-bold tracking-tight text-fg">
            The index
          </h2>
          <p className="mt-1 text-[14px] text-fg-muted">Every tool, grouped by the job it does.</p>
        </div>

        <form
          role="search"
          className="relative w-full md:max-w-sm"
          onSubmit={(event) => {
            event.preventDefault();
            const best = ranked?.[0];
            if (best) router.push(`/${best.slug}/`);
          }}
        >
          <label htmlFor="home-search" className="sr-only">
            Find a tool
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="home-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('');
            }}
            placeholder="Find a tool — “json”, “loan”, “time zone”"
            autoComplete="off"
            spellCheck={false}
            className="h-12 w-full rounded-lg border border-border-strong bg-card pl-11 pr-4 text-[15px] text-fg placeholder:text-fg-subtle focus:border-fg focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
        </form>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px]">
        <span className="eyebrow mr-1 text-fg-subtle">Popular</span>
        {FEATURED_TOOLS.map((tool) => (
          <Link
            key={tool.slug}
            href={`/${tool.slug}/`}
            data-accent={accentFor(tool)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            <span className="text-accent-text">
              <ToolIcon name={tool.icon} className="size-3.5" />
            </span>
            {tool.navLabel}
          </Link>
        ))}
      </div>

      <div className="mt-8 border-b border-border">
        {groups.length === 0 && (
          <div className="border-t border-border py-14 text-center">
            <p className="text-[15px] font-medium text-fg">Nothing matches “{query.trim()}”.</p>
            <p className="mt-1 text-[13px] text-fg-muted">
              Try a shorter word, or{' '}
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="font-medium text-fg underline decoration-border-strong underline-offset-4"
              >
                clear the search
              </button>
              .
            </p>
          </div>
        )}

        {groups.map(({ category, tools }, index) => (
          <div
            key={category.id}
            data-accent={category.accent}
            className="grid gap-4 border-t border-border py-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8"
          >
            <div className="flex items-baseline gap-3 md:block">
              <span className="font-mono text-[12px] text-fg-subtle">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg md:mt-1">
                <span className="chip" aria-hidden="true" />
                {category.label}
              </h3>
              <Link
                href={categoryPath(category)}
                className="ml-auto inline-flex items-center gap-1 text-[12.5px] text-fg-muted transition-colors hover:text-fg md:ml-0 md:mt-2"
              >
                {tools.length} {tools.length === 1 ? 'tool' : 'tools'}
                <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </div>

            <ul className="grid gap-x-8 sm:grid-cols-2">
              {tools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}/`}
                    className="group -mx-2 flex items-start gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-card"
                  >
                    <span className="mt-0.5 shrink-0 text-accent-text">
                      <ToolIcon name={tool.icon} className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[14.5px] font-medium text-fg">
                        {tool.name}
                        {!tool.offline && (
                          <span className="font-mono text-[9.5px] font-normal uppercase tracking-wide text-warning">
                            online
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-[13px] leading-relaxed text-fg-muted">
                        {tool.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
