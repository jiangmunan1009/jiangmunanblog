'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, localeNames, type Locale } from '@/i18n/config';

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname() || '/';
  const segments = pathname.split('/').filter(Boolean);
  const rest = segments.slice(1).join('/');
  const target = locales.find((candidate) => candidate !== locale) ?? locale;
  const href = rest ? `/${target}/${rest}/` : `/${target}/`;

  return (
    <Link
      href={href}
      aria-label={localeNames[target]}
      title={localeNames[target]}
      className="inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-neutral-200 px-2 text-xs font-medium text-neutral-500 transition-colors hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-100"
    >
      {target === 'en' ? 'EN' : '中'}
    </Link>
  );
}
