import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { formatDate } from '@/lib/format';
import type { PostMeta } from '@/lib/posts';
import { localizePath } from '@/lib/urls';

export function PostList({
  posts,
  locale,
  showSummary = true,
}: {
  posts: PostMeta[];
  locale: Locale;
  showSummary?: boolean;
}) {
  const dict = getDictionary(locale);

  if (posts.length === 0) {
    return (
      <p className="text-sm text-neutral-500 dark:text-neutral-400">{dict.list.empty}</p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {posts.map((post) => (
        <li
          key={post.slug}
          className="border border-neutral-200 bg-neutral-100 p-5 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
            <time dateTime={post.date} className="font-mono tabular-nums">
              {formatDate(post.date, locale)}
            </time>
            <span className="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-600" />
            <span>
              {post.readingMinutes} {dict.post.minutes}
            </span>
          </div>

          <h3 className="mt-1.5 text-lg leading-snug font-semibold">
            <Link
              href={localizePath(locale, `posts/${post.slug}`)}
              className="text-neutral-900 hover:underline dark:text-neutral-50"
            >
              {post.title}
            </Link>
          </h3>

          {showSummary && post.summary ? (
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              {post.summary}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
