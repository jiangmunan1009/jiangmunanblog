import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import {
  sectionSlugs,
  sectionLabels,
  sectionDescriptions,
  type SectionSlug,
} from '@/i18n/sections';
import { getDictionary } from '@/i18n/dictionaries';
import { getPostsBySection } from '@/lib/posts';
import { localizePath } from '@/lib/urls';
import { PostList } from './PostList';

export async function CategoryPage({
  locale,
  slug,
  children,
}: {
  locale: Locale;
  slug: SectionSlug;
  children?: React.ReactNode;
}) {
  const dict = getDictionary(locale);
  const posts = getPostsBySection(locale, slug);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <nav
        className="mb-14 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium"
        aria-label="Sections"
      >
        <Link
          href={localizePath(locale)}
          className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
        >
          {dict.nav.home}
        </Link>
        {sectionSlugs.map((item) => (
          <Link
            key={item}
            href={localizePath(locale, item)}
            aria-current={item === slug ? 'page' : undefined}
            className={
              item === slug
                ? 'text-neutral-900 dark:text-neutral-50'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
            }
          >
            {sectionLabels[locale][item]}
          </Link>
        ))}
      </nav>

      <header className="mb-10">
        <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
          {sectionLabels[locale][slug]}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-neutral-500 dark:text-neutral-400">
          {sectionDescriptions[locale][slug]}
        </p>
      </header>

      {children}

      <PostList posts={posts} locale={locale} />
    </div>
  );
}
