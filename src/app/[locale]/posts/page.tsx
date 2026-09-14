import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { getAllPosts } from '@/lib/posts';
import { PostList } from '@/components/PostList';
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
    path: 'posts',
    title: dict.list.title,
    languages: languageAlternates(() => 'posts'),
  });
}

export default async function PostsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const posts = getAllPosts(locale);

  return (
    <>
      <h1 className="page-title">{dict.list.title}</h1>
      <div style={{ marginTop: '1.5rem' }}>
        <PostList posts={posts} locale={locale} />
      </div>
    </>
  );
}
