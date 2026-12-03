import Link from 'next/link';

import { ToolIcon } from '@/components/ToolIcon';
import type { Tool } from '@/lib/tools';

/** A category's tools as a ruled list with full descriptions — the body of each
 *  category landing page. */
export function CategoryToolList({ tools }: { tools: readonly Tool[] }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {tools.map((tool) => (
        <li key={tool.slug}>
          <Link
            href={`/${tool.slug}/`}
            className="group -mx-3 grid gap-1 rounded-md px-3 py-5 transition-colors hover:bg-card sm:grid-cols-[16rem_minmax(0,1fr)] sm:gap-8"
          >
            <span className="flex items-start gap-3">
              <span className="mt-1 shrink-0 text-accent-text">
                <ToolIcon name={tool.icon} className="size-[18px]" />
              </span>
              <span>
                <span className="block font-display text-[17px] font-semibold leading-snug text-fg">{tool.name}</span>
                <span className="mt-1 block font-mono text-[10.5px] uppercase tracking-wide text-fg-subtle">
                  {tool.offline ? 'Works offline' : 'Needs internet'}
                </span>
              </span>
            </span>
            <span className="pl-[30px] text-[14px] leading-relaxed text-fg-muted sm:pl-0">{tool.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
