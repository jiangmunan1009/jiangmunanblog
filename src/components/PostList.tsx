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
    return <p className="empty-state">{dict.list.empty}</p>;
  }

  return (
    <ul className="post-list">
      {posts.map((post) => (
        <li key={post.slug} className="post-list__item">
          <h2 className="post-list__title">
            <Link href={localizePath(locale, `posts/${post.slug}`)}>{post.title}</Link>
          </h2>
          <div className="post-list__meta">
            <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
            <span>
              {post.readingMinutes} {dict.post.minutes}
            </span>
            {post.tags.length > 0 ? <span>{post.tags.join(' · ')}</span> : null}
          </div>
          {showSummary && post.summary ? (
            <p className="post-list__summary">{post.summary}</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
