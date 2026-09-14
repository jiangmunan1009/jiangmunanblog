import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { Search } from '@/components/Search';
import { localizedMetadata, languageAlternates } from '@/lib/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    ...localizedMetadata({
      locale,
      path: 'search',
      title: dict.search.title,
      languages: languageAlternates(() => 'search'),
    }),
    robots: { index: false },
  };
}

export default async function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <div data-pagefind-ignore>
      <h1 className="page-title">{dict.search.title}</h1>
      <p className="page-intro">{dict.search.hint}</p>
      <Search placeholder={dict.search.placeholder} />
    </div>
  );
}
