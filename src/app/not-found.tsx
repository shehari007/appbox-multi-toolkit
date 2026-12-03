import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { ToolIcon } from '@/components/ToolIcon';
import { accentFor, FEATURED_TOOLS } from '@/lib/tools';

export default function NotFound() {
  return (
    <div data-accent="signal" className="mx-auto w-full max-w-2xl px-4 py-20 sm:px-6">
      <p className="eyebrow text-fg-subtle">Error 404</p>
      <h1 className="mt-3 text-[2.4rem] font-bold leading-[1.02] text-fg sm:text-5xl">
        Nothing in this drawer<span className="text-brand">.</span>
      </h1>
      <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-fg-muted">
        The page you were looking for may have been renamed or moved. Try one of these, or press{' '}
        <kbd className="rounded border border-border bg-bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-fg-muted">
          ⌘K
        </kbd>{' '}
        to search every tool.
      </p>

      <ul className="mt-8 grid gap-x-8 border-y border-border py-2 sm:grid-cols-2">
        {FEATURED_TOOLS.map((tool) => (
          <li key={tool.slug} data-accent={accentFor(tool)}>
            <Link
              href={`/${tool.slug}/`}
              className="flex items-center gap-2.5 py-2.5 text-[14px] text-fg transition-colors hover:text-accent-text"
            >
              <span className="shrink-0 text-accent-text">
                <ToolIcon name={tool.icon} className="size-4" />
              </span>
              <span className="min-w-0 truncate">{tool.name}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[13px] font-semibold text-bg transition-opacity hover:opacity-90"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to all tools
      </Link>
    </div>
  );
}
