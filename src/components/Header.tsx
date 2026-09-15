import { type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { localizePath } from '@/lib/urls';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NavLinks } from './NavLinks';

export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const home = localizePath(locale);
  const items = [
    { href: home, label: dict.nav.home, exact: true },
    { href: localizePath(locale, 'posts'), label: dict.nav.posts },
    { href: localizePath(locale, 'tags'), label: dict.nav.tags },
    { href: localizePath(locale, 'about'), label: dict.nav.about },
    { href: localizePath(locale, 'search'), label: dict.nav.search },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/70 bg-white/80 backdrop-blur-xl dark:border-neutral-800/70 dark:bg-canvas-dark/80">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-5 py-3 sm:px-6 md:grid md:grid-cols-3 md:gap-2 md:py-4">
        <div className="order-1 w-full overflow-x-auto md:order-none md:col-start-2 md:w-auto md:overflow-visible md:justify-self-center">
          <nav
            className="flex items-center justify-center gap-6 text-base whitespace-nowrap md:gap-9"
            aria-label="Primary"
          >
            <NavLinks items={items} />
          </nav>
        </div>

        <div className="order-2 flex shrink-0 items-center gap-2 md:order-none md:col-start-3 md:justify-self-end">
          <LanguageSwitcher locale={locale} />
          <ThemeToggle label={dict.theme.toggle} />
        </div>
      </div>
    </header>
  );
}
