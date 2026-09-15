import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { getAllTags } from '@/lib/posts';
import { localizePath } from '@/lib/urls';
import { languageAlternates, localizedMetadata } from '@/lib/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return localizedMetadata({
    locale,
    path: 'tags',
    title: dict.tags.title,
    languages: languageAlternates(() => 'tags'),
  });
}

export default async function TagsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const tags = getAllTags(locale);

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {dict.tags.title}
        </h1>
        <div className="mt-5 h-px bg-neutral-200 dark:bg-neutral-800" />
      </header>

      {tags.length === 0 ? (
        <p className="py-6 text-sm text-neutral-500 dark:text-neutral-400">{dict.list.empty}</p>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {tags.map(({ tag, count }) => (
            <Link
              key={tag}
              href={localizePath(locale, `tags/${tag}`)}
              className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-sm text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900/40 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white"
            >
              <span>{tag}</span>
              <span className="rounded-full bg-neutral-100 px-1.5 text-xs tabular-nums text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500">
                {count}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
