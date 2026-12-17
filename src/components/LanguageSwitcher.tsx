'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, type Locale } from '@/i18n/config';

const shortLabels: Record<Locale, string> = {
  zh: '中',
  en: 'EN',
};

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname() || '/';
  const segments = pathname.split('/').filter(Boolean);
  const rest = segments.slice(1).join('/');

  return (
    <span className="flex items-center gap-2 text-xs tracking-wide">
      {locales.map((item, index) => {
        const href = rest ? `/${item}/${rest}/` : `/${item}/`;
        return (
          <span key={item} className="flex items-center gap-2">
            {index > 0 ? (
              <span aria-hidden className="text-neutral-300 dark:text-neutral-700">
                /
              </span>
            ) : null}
            {item === locale ? (
              <span className="font-semibold text-neutral-800 dark:text-neutral-100">
                {shortLabels[item]}
              </span>
            ) : (
              <Link
                href={href}
                className="text-neutral-400 transition-colors hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100"
              >
                {shortLabels[item]}
              </Link>
            )}
          </span>
        );
      })}
    </span>
  );
}
