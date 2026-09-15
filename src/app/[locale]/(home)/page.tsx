import { notFound } from 'next/navigation';
import { isLocale, localeMeta } from '@/i18n/config';
import { getAllPosts } from '@/lib/posts';
import { PostList } from '@/components/PostList';
import { languageAlternates, localizedMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return localizedMetadata({
    locale,
    description: localeMeta[locale].description,
    languages: languageAlternates(() => ''),
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const posts = getAllPosts(locale);

  return (
    <div className="flex max-w-2xl flex-1 flex-col">
      <PostList posts={posts} locale={locale} />
    </div>
  );
}
