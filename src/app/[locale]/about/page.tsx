import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { getPage } from '@/lib/pages';
import { languageAlternates, localizedMetadata } from '@/lib/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const page = await getPage(locale, 'about');
  return localizedMetadata({
    locale,
    path: 'about',
    title: page?.title ?? dict.about.title,
    languages: languageAlternates(() => 'about'),
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const page = await getPage(locale, 'about');

  return (
    <>
      <h1 className="page-title">{page?.title ?? dict.about.title}</h1>
      {page ? (
        <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
      ) : (
        <p className="empty-state">
          Add <code>content/pages/{locale}/about.md</code> to edit this page.
        </p>
      )}
    </>
  );
}
