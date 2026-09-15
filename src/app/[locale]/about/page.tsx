import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { getPage } from '@/lib/pages';
import { languageAlternates, localizedMetadata } from '@/lib/metadata';

const ABOUT_PROSE = [
  'article-prose prose prose-neutral max-w-none dark:prose-invert',
  'prose-headings:font-serif prose-headings:font-semibold prose-headings:tracking-tight',
  'prose-a:font-normal prose-a:text-brand-600 prose-a:no-underline hover:prose-a:underline dark:prose-a:text-brand-400',
  'prose-code:before:content-none prose-code:after:content-none',
].join(' ');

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
    <div className="mx-auto max-w-4xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {page?.title ?? dict.about.title}
        </h1>
        <div className="mt-5 h-px bg-neutral-200 dark:bg-neutral-800" />
      </header>
      {page ? (
        <div className={ABOUT_PROSE} dangerouslySetInnerHTML={{ __html: page.html }} />
      ) : (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Add <code>content/pages/{locale}/about.md</code> to edit this page.
        </p>
      )}
    </div>
  );
}
