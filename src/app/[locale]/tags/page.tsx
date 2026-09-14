import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { getAllTags } from '@/lib/posts';
import { localizePath } from '@/lib/urls';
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
    path: 'tags',
    title: dict.tags.title,
    languages: languageAlternates(() => 'tags'),
  });
}

export default async function TagsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const tags = getAllTags(locale);

  return (
    <>
      <h1 className="page-title">{dict.tags.title}</h1>
      {tags.length === 0 ? (
        <p className="empty-state">{dict.list.empty}</p>
      ) : (
        <ul className="tag-list" style={{ marginTop: '1.5rem', gap: '0.6rem' }}>
          {tags.map(({ tag, count }) => (
            <li key={tag}>
              <Link className="tag" href={localizePath(locale, `tags/${tag}`)}>
                {tag} ({count})
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
