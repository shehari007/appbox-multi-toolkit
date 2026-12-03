import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { CategoryToolList } from '@/components/CategoryList';
import { breadcrumbJsonLd, collectionJsonLd, itemListJsonLd, jsonLd, pageMetadata } from '@/lib/seo';
import { CATEGORIES, categoryPath, getCategoryBySlug, TOOLS } from '@/lib/tools';

/**
 * One landing page per category (`/tools/developer/` and so on).
 *
 * These exist for search: "online developer tools" is a query a single tool
 * page can't answer, and a hub page that links every member gives each tool
 * one more relevant internal link.
 */

type Params = { category: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return CATEGORIES.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  const tools = TOOLS.filter((tool) => tool.category === category.id);

  return pageMetadata({
    title: `${category.title} — ${tools.length} Free Tools`,
    description: category.description,
    path: categoryPath(category),
    keywords: [...new Set(tools.flatMap((tool) => tool.keywords.slice(0, 2)))],
  });
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const tools = TOOLS.filter((tool) => tool.category === category.id);
  const others = CATEGORIES.filter((other) => other.id !== category.id);

  return (
    <div data-accent={category.accent} className="mx-auto w-full max-w-6xl px-4 pb-14 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          collectionJsonLd(category, categoryPath(category)),
          itemListJsonLd(tools, category.title),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Categories', path: '/tools/' },
            { name: category.label, path: categoryPath(category) },
          ]),
        ])}
      />

      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 font-mono text-[11.5px] text-fg-subtle">
          <li>
            <Link href="/" className="transition-colors hover:text-fg">
              AppBox
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/tools/" className="transition-colors hover:text-fg">
              Categories
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg-muted">
            {category.label}
          </li>
        </ol>
      </nav>

      <header className="mb-8 mt-5">
        <p className="eyebrow flex items-center gap-2 text-accent-text">
          <span className="chip" aria-hidden="true" />
          {category.label} · {tools.length} {tools.length === 1 ? 'tool' : 'tools'}
        </p>
        <h1 className="mt-3 text-[2rem] font-bold leading-[1.05] text-fg sm:text-[2.6rem]">{category.title}</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">{category.description}</p>
      </header>

      <CategoryToolList tools={tools} />

      <nav aria-labelledby="more-heading" className="mt-12">
        <h2 id="more-heading" className="eyebrow text-fg-subtle">
          More categories
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {others.map((other) => (
            <li key={other.id} data-accent={other.accent}>
              <Link
                href={categoryPath(other)}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-[13px] text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
              >
                <span className="chip size-2" aria-hidden="true" />
                {other.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
