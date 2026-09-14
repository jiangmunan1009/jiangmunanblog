import type { Metadata } from 'next';
import { defaultLocale, locales, type Locale } from '@/i18n/config';
import { absoluteUrl, localizePath } from './urls';

export function languageAlternates(
  pathForLocale: (locale: Locale) => string | null,
): Record<string, string> {
  const languages: Record<string, string> = {};

  for (const locale of locales) {
    const path = pathForLocale(locale);
    if (path !== null) {
      languages[locale] = absoluteUrl(localizePath(locale, path));
    }
  }

  const fallback = pathForLocale(defaultLocale) ?? pathForLocale(defaultLocale === 'zh' ? 'en' : 'zh');
  if (fallback) {
    languages['x-default'] = absoluteUrl(localizePath(defaultLocale, fallback));
  }

  return languages;
}

export function localizedMetadata({
  locale,
  path = '',
  title,
  description,
  languages,
}: {
  locale: Locale;
  path?: string;
  title?: string;
  description?: string;
  languages?: Record<string, string>;
}): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl(localizePath(locale, path)),
      languages,
    },
  };
}
