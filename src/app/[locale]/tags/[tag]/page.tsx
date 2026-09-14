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
    <>
      <h1 className="page-title">
        {dict.tags.postsWithTag}: {tag}
      </h1>
      <div style={{ marginTop: '1.5rem' }}>
        <PostList posts={posts} locale={locale} />
      </div>
    </>
  );
}
