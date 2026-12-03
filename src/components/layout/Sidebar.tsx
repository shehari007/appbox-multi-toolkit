'use client';

import { Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { GithubMark } from '@/components/icons/GithubMark';
import { Wordmark } from '@/components/icons/BrandMark';
import { ThemeToggle } from '@/components/layout/ThemeProvider';
import { ToolIcon } from '@/components/ToolIcon';
import { useElectron } from '@/lib/hooks';
import { SITE } from '@/lib/site';
import { matchesQuery, toolsByCategory } from '@/lib/tools';
import { cn } from '@/lib/utils';

export interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onOpenPalette: () => void;
}

/**
 * Primary navigation over every tool, grouped by category.
 *
 * One field at the top filters the list in place; the ⌘K chip beside it opens
 * the command palette, which is the faster path when you already know the name.
 * On mobile the whole thing becomes an overlay drawer.
 */
export function Sidebar({ open, onClose, onOpenPalette }: SidebarProps) {
  const pathname = usePathname();
  const electron = useElectron();
  const [filter, setFilter] = useState('');

  const groups = useMemo(() => {
    const all = toolsByCategory();
    if (!filter.trim()) return all;
    return all
      .map((group) => ({ ...group, tools: group.tools.filter((tool) => matchesQuery(tool, filter)) }))
      .filter((group) => group.tools.length > 0);
  }, [filter]);

  // Close the drawer on navigation, otherwise tapping a tool on mobile leaves
  // the overlay covering the page you just opened.
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  const isActive = (slug: string) => pathname === `/${slug}` || pathname === `/${slug}/`;

  return (
    <>
      {/* Scrim. Rendered only when open so it never intercepts clicks otherwise. */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[16.5rem] flex-col border-r border-border bg-bg-subtle',
          'transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0 shadow-lift lg:shadow-none' : '-translate-x-full',
          // In Electron the custom title bar occupies the top strip, so the
          // sidebar starts below it rather than under the traffic lights.
          electron && 'lg:top-11',
        )}
        aria-label="Tool navigation"
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
          <Link href="/" aria-label={`${SITE.name} home`} className="min-w-0 rounded-md">
            <Wordmark />
          </Link>
          <span className="ml-auto font-mono text-[11px] text-fg-subtle">v{SITE.version}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="-mr-1 grid size-8 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-card hover:text-fg lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="px-3 pb-3">
          <div className="relative">
            <label className="sr-only" htmlFor="sidebar-filter">
              Filter tools
            </label>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
              aria-hidden="true"
            />
            <input
              id="sidebar-filter"
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.currentTarget.value)}
              placeholder="Filter tools"
              autoComplete="off"
              className="h-9 w-full rounded-lg border border-border bg-card pl-8 pr-12 text-[13px] text-fg placeholder:text-fg-subtle focus:border-fg-subtle focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            <button
              type="button"
              onClick={onOpenPalette}
              title="Open the command palette"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded border border-border bg-bg-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-fg-subtle transition-colors hover:border-border-strong hover:text-fg"
            >
              ⌘K
            </button>
          </div>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {groups.length === 0 && (
            <p className="px-2 py-6 text-center text-[13px] text-fg-subtle">Nothing matches “{filter}”.</p>
          )}

          {groups.map(({ category, tools }) => (
            <div key={category.id} data-accent={category.accent} className="mb-4 last:mb-0">
              <h2 className="flex items-center gap-2 px-2 pb-1.5 pt-1">
                <span className="chip size-2" aria-hidden="true" />
                <span className="eyebrow flex-1 text-[10.5px] text-fg-muted">{category.label}</span>
                <span className="font-mono text-[10.5px] text-fg-subtle">{tools.length}</span>
              </h2>
              <ul>
                {tools.map((tool) => {
                  const active = isActive(tool.slug);
                  return (
                    <li key={tool.slug}>
                      <Link
                        href={`/${tool.slug}/`}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group relative flex items-center gap-2.5 rounded-md px-2 py-[6px] text-[13px] transition-colors',
                          active
                            ? 'bg-card font-medium text-fg shadow-sm before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-accent'
                            : 'text-fg-muted hover:bg-card/70 hover:text-fg',
                        )}
                      >
                        <span
                          className={cn(
                            'shrink-0 transition-colors',
                            active ? 'text-accent-text' : 'text-fg-subtle group-hover:text-accent-text',
                          )}
                        >
                          <ToolIcon name={tool.icon} className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{tool.navLabel}</span>
                        {!tool.offline && (
                          <span className="font-mono text-[9.5px] uppercase tracking-wide text-fg-subtle" title="Needs an internet connection">
                            net
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2.5">
          <ThemeToggle />
          <div className="flex items-center gap-1">
            <Link
              href="/about/"
              className="rounded-md px-2 py-1 text-[12px] font-medium text-fg-muted transition-colors hover:bg-card hover:text-fg"
            >
              About
            </Link>
            <a
              href={SITE.repo}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="View source on GitHub"
              className="grid size-7 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-card hover:text-fg"
            >
              <GithubMark className="size-4" />
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
