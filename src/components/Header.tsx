import Link from 'next/link';
import { localeMeta, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { localizePath } from '@/lib/urls';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const items = [
    { href: localizePath(locale), label: dict.nav.home },
    { href: localizePath(locale, 'posts'), label: dict.nav.posts },
    { href: localizePath(locale, 'tags'), label: dict.nav.tags },
    { href: localizePath(locale, 'about'), label: dict.nav.about },
    { href: localizePath(locale, 'search'), label: dict.nav.search },
  ];

  return (
    <header className="site-header">
      <div className="container container-wide site-header__inner">
        <Link href={localizePath(locale)} className="brand">
          {localeMeta[locale].title}
        </Link>
        <nav className="nav" aria-label="Primary">
          {items.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <LanguageSwitcher locale={locale} />
          <ThemeToggle label={dict.theme.toggle} />
        </div>
      </div>
    </header>
  );
}
