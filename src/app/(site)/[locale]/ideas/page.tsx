import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { sectionLabels } from '@/i18n/sections';
import { CategoryPage } from '@/components/CategoryPage';
import { languageAlternates, localizedMetadata } from '@/lib/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return localizedMetadata({
    locale,
    path: 'ideas',
    title: sectionLabels[locale].ideas,
    languages: languageAlternates(() => 'ideas'),
  });
}

export default async function IdeasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CategoryPage locale={locale} slug="ideas" />;
}
