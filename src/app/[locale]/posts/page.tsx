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
    <div className="mx-auto max-w-4xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {dict.list.title}
        </h1>
        <p className="mt-2 text-sm text-neutral-400 dark:text-neutral-500">
          {posts.length} {dict.list.unit}
        </p>
        <div className="mt-5 h-px bg-neutral-200 dark:bg-neutral-800" />
      </header>
      <PostList posts={posts} locale={locale} />
    </div>
  );
}
