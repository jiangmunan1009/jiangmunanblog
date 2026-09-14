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
      className="icon-button"
      aria-label={`${localeNames[target]}`}
      title={localeNames[target]}
    >
      {target === 'en' ? 'EN' : '中'}
    </Link>
  );
}
