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
    <div className="mx-auto max-w-4xl" data-pagefind-ignore>
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {dict.search.title}
        </h1>
        <p className="mt-2 text-sm text-neutral-400 dark:text-neutral-500">
          {dict.search.hint}
        </p>
        <div className="mt-5 h-px bg-neutral-200 dark:bg-neutral-800" />
      </header>
      <Search placeholder={dict.search.placeholder} />
    </div>
  );
}
