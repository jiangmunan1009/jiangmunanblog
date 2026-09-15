import Link from 'next/link';
import { defaultLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { localizePath } from '@/lib/urls';

export default function LocaleNotFound() {
  const dict = getDictionary(defaultLocale);

  return (
    <div className="mx-auto max-w-4xl py-16 text-center">
      <p className="text-6xl font-bold tracking-tight">404</p>
      <h1 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
        {dict.notFound.title}
      </h1>
      <p className="mt-3 text-neutral-500 dark:text-neutral-400">{dict.notFound.description}</p>
      <Link href={localizePath(defaultLocale)} className="btn btn-primary mt-7">
        {dict.notFound.back}
      </Link>
    </div>
  );
}
