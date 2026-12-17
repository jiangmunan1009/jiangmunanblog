import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { locales, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { getAllTags, getPostsByTag } from '@/lib/posts';
import { PostList } from '@/components/PostList';
import { languageAlternates, localizedMetadata } from '@/lib/metadata';

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getAllTags(locale).map(({ tag }) => ({ locale, tag })),
  );
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; tag: string }>;
}): Promise<Metadata> {
  const { locale, tag } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return localizedMetadata({
    locale,
    path: `tags/${tag}`,
    title: `${dict.tags.postsWithTag}: ${tag}`,
    languages: languageAlternates(() => `tags/${tag}`),
  });
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ locale: string; tag: string }>;
}) {
  const { locale, tag } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const posts = getPostsByTag(locale, tag);

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8">
        <p className="eyebrow">{dict.tags.title}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{tag}</h1>
        <div className="mt-5 h-px bg-neutral-200 dark:bg-neutral-800" />
      </header>
      <PostList posts={posts} locale={locale} />
    </div>
  );
}
