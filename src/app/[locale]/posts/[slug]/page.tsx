import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { locales, isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { formatDate } from '@/lib/format';
import {
  getAdjacentPosts,
  getPost,
  getPostSlugs,
  getTranslations,
} from '@/lib/posts';
import { absoluteUrl, localizePath } from '@/lib/urls';

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getPostSlugs(locale).map((slug) => ({ locale, slug })),
  );
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};

  const post = await getPost(locale, slug);
  if (!post) return {};

  const languages: Record<string, string> = { 'x-default': absoluteUrl(localizePath(locale, `posts/${slug}`)) };
  for (const candidate of getTranslations(slug)) {
    languages[candidate] = absoluteUrl(localizePath(candidate, `posts/${slug}`));
  }

  const url = absoluteUrl(localizePath(locale, `posts/${slug}`));

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.summary,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const post = await getPost(locale, slug);
  if (!post || post.draft) notFound();

  const dict = getDictionary(locale);
  const { previous, next } = getAdjacentPosts(locale, slug);

  return (
    <article data-pagefind-body>
      <header className="article-header">
        <h1 className="article-title">{post.title}</h1>
        <div className="article-meta">
          <time dateTime={post.date}>
            {dict.post.publishedOn} {formatDate(post.date, locale)}
          </time>
          {post.updated && post.updated !== post.date ? (
            <time dateTime={post.updated}>
              {dict.post.updatedOn} {formatDate(post.updated, locale)}
            </time>
          ) : null}
          <span>
            {post.readingMinutes} {dict.post.minutes}
          </span>
        </div>
        {post.tags.length > 0 ? (
          <ul className="tag-list article-tags">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link className="tag" href={localizePath(locale, `tags/${tag}`)}>
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />

      {previous || next ? (
        <nav className="article-nav" aria-label="Post navigation">
          <div>
            {previous ? (
              <Link href={localizePath(locale, `posts/${previous.slug}`)}>
                <span className="article-nav__label">{dict.post.previous}</span>
                {previous.title}
              </Link>
            ) : null}
          </div>
          <div className="article-nav__next">
            {next ? (
              <Link href={localizePath(locale, `posts/${next.slug}`)}>
                <span className="article-nav__label">{dict.post.next}</span>
                {next.title}
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </article>
  );
}
