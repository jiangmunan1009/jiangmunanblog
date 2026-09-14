import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, localeMeta } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { localizePath } from '@/lib/urls';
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

  const dict = getDictionary(locale);
  const posts = getAllPosts(locale).slice(0, 10);

  return (
    <>
      <h1 className="page-title">{localeMeta[locale].title}</h1>
      <p className="page-intro">{localeMeta[locale].description}</p>
      <div className="section-heading">
        <span>{dict.home.latest}</span>
        <Link href={localizePath(locale, 'posts')}>{dict.home.allPosts}</Link>
      </div>
      <PostList posts={posts} locale={locale} />
    </>
  );
}
