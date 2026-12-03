import type { Metadata } from 'next';
import Link from 'next/link';

import { ToolIcon } from '@/components/ToolIcon';
import { breadcrumbJsonLd, jsonLd, pageMetadata } from '@/lib/seo';
import { categoryPath, TOOL_COUNT, toolsByCategory } from '@/lib/tools';

export const metadata: Metadata = pageMetadata({
  title: `All Tool Categories — ${TOOL_COUNT} Free Online Tools`,
  description: `Browse all ${TOOL_COUNT} AppBox tools by category: calculators, converters, time, developer, text, productivity, design, finance, health and weather.`,
  path: '/tools/',
});

export default function CategoriesPage() {
  const groups = toolsByCategory();

  return (
    <div data-accent="signal" className="mx-auto w-full max-w-6xl px-4 pb-14 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Categories', path: '/tools/' },
          ]),
        )}
      />

      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 font-mono text-[11.5px] text-fg-subtle">
          <li>
            <Link href="/" className="transition-colors hover:text-fg">
              AppBox
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg-muted">
            Categories
          </li>
        </ol>
      </nav>

      <header className="mb-8 mt-5">
        <h1 className="text-[2rem] font-bold leading-[1.05] text-fg sm:text-[2.6rem]">All categories</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">
          {TOOL_COUNT} tools across {groups.length} categories. Pick one to see every tool in it.
        </p>
      </header>

      <div className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(({ category, tools }) => (
          <section key={category.id} data-accent={category.accent} className="bg-card p-5">
            <h2>
              <Link
                href={categoryPath(category)}
                className="flex items-center gap-2 font-display text-lg font-semibold text-fg hover:underline hover:underline-offset-4"
              >
                <span className="chip" aria-hidden="true" />
                {category.label}
                <span className="ml-auto font-mono text-[12px] font-normal text-fg-subtle">{tools.length}</span>
              </Link>
            </h2>
            <ul className="mt-3 space-y-1.5">
              {tools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}/`}
                    className="flex items-center gap-2 text-[13.5px] text-fg-muted transition-colors hover:text-fg"
                  >
                    <span className="text-accent-text">
                      <ToolIcon name={tool.icon} className="size-3.5" />
                    </span>
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
