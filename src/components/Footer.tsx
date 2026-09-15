import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { siteConfig } from '@/site.config';
import { localizePath } from '@/lib/urls';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();
  const items = [
    { href: localizePath(locale), label: dict.nav.home },
    { href: localizePath(locale, 'posts'), label: dict.nav.posts },
    { href: localizePath(locale, 'tags'), label: dict.nav.tags },
    { href: localizePath(locale, 'about'), label: dict.nav.about },
    { href: localizePath(locale, 'search'), label: dict.nav.search },
  ];

  return (
    <footer className="relative border-t border-neutral-200/70 dark:border-neutral-800/70">
      <div className="via-brand-400/60 dark:via-brand-500/40 pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent" />
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6">
        <nav
          className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-base font-bold"
          aria-label="Footer"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 flex flex-col items-center gap-4 border-t border-neutral-200/70 pt-6 sm:flex-row sm:justify-between dark:border-neutral-800/70">
          <p className="text-xs text-neutral-400 dark:text-neutral-500">
            © {year} {siteConfig.author}. {dict.footer.rights}
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              href={`${localizePath(locale)}rss.xml`}
              className="text-neutral-400 transition-colors hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-200"
            >
              {dict.footer.rss}
            </Link>
            {siteConfig.social.github ? (
              <a
                href={siteConfig.social.github}
                target="_blank"
                rel="noreferrer noopener"
                className="text-neutral-400 transition-colors hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-200"
              >
                {dict.footer.source}
              </a>
            ) : null}
            <LanguageSwitcher locale={locale} />
            <ThemeToggle label={dict.theme.toggle} />
          </div>
        </div>
      </div>
    </footer>
  );
}
