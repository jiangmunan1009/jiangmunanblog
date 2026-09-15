import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { locales, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { formatDate } from '@/lib/format';
import {
  getAdjacentPosts,
  getPost,
  getPostSlugs,
  getTranslations,
} from '@/lib/posts';
import { extractToc } from '@/lib/toc';
import { absoluteUrl, localizePath } from '@/lib/urls';
import { TableOfContents } from '@/components/TableOfContents';

const PROSE_CLASSES = [
  'article-prose prose prose-neutral max-w-none dark:prose-invert',
  'prose-headings:font-serif prose-headings:font-semibold prose-headings:tracking-tight',
  'prose-a:font-normal prose-a:text-neutral-900 prose-a:no-underline hover:prose-a:underline dark:prose-a:text-neutral-100',
  'prose-code:before:content-none prose-code:after:content-none',
  'prose-blockquote:font-normal prose-blockquote:not-italic',
].join(' ');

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

  const languages: Record<string, string> = {
    'x-default': absoluteUrl(localizePath(locale, `posts/${slug}`)),
  };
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
  const toc = extractToc(post.html);

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <article className="min-w-0" data-pagefind-body>
        <header className="mb-10">
          {post.tags.length > 0 ? (
            <ul className="mb-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag}>
                  <Link href={localizePath(locale, `tags/${tag}`)} className="pill">
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-[2.6rem]">
            {post.title}
          </h1>
          {post.summary ? (
            <p className="mt-4 font-serif text-lg leading-relaxed text-neutral-500 dark:text-neutral-400">
              {post.summary}
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-neutral-400 dark:text-neutral-500">
            <time dateTime={post.date}>
              {dict.post.publishedOn} {formatDate(post.date, locale)}
            </time>
            {post.updated && post.updated !== post.date ? (
              <>
                <span className="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                <time dateTime={post.updated}>
                  {dict.post.updatedOn} {formatDate(post.updated, locale)}
                </time>
              </>
            ) : null}
            <span className="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <span>
              {post.readingMinutes} {dict.post.minutes}
            </span>
          </div>
          <div className="mt-8 h-px bg-neutral-200 dark:bg-neutral-800" />
        </header>

        <div className={PROSE_CLASSES} dangerouslySetInnerHTML={{ __html: post.html }} />

        {previous || next ? (
          <nav
            className="mt-16 grid grid-cols-1 gap-3 border-t border-neutral-200/70 pt-6 sm:grid-cols-2 dark:border-neutral-800/70"
            aria-label="Post navigation"
          >
            <div>
              {previous ? (
                <Link
                  href={localizePath(locale, `posts/${previous.slug}`)}
                  className="card card-hover group flex h-full flex-col p-4"
                >
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs tracking-widest text-neutral-400 uppercase dark:text-neutral-500">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M19 12H5M11 18l-6-6 6-6" />
                    </svg>
                    {dict.post.previous}
                  </span>
                  <span className="text-sm leading-snug text-neutral-700 dark:text-neutral-300">
                    {previous.title}
                  </span>
                </Link>
              ) : null}
            </div>
            <div>
              {next ? (
                <Link
                  href={localizePath(locale, `posts/${next.slug}`)}
                  className="card card-hover group flex h-full flex-col p-4 text-right"
                >
                  <span className="mb-1.5 flex items-center justify-end gap-1.5 text-xs tracking-widest text-neutral-400 uppercase dark:text-neutral-500">
                    {dict.post.next}
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                  <span className="text-sm leading-snug text-neutral-700 dark:text-neutral-300">
                    {next.title}
                  </span>
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </article>

      {toc.length > 0 ? (
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <TableOfContents items={toc} label={dict.post.tableOfContents} />
          </div>
        </aside>
      ) : null}
    </div>
  );
}
