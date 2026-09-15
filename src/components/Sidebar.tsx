import Link from 'next/link';
import { localeMeta, type Locale } from '@/i18n/config';
import { sectionSlugs, sectionLabels } from '@/i18n/sections';
import { getDictionary } from '@/i18n/dictionaries';
import { localizePath } from '@/lib/urls';

export function Sidebar({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <aside className="lg:sticky lg:top-12 lg:self-start">
      <h1 className="sr-only">{localeMeta[locale].title}</h1>
      <p className="font-display text-5xl leading-none tracking-tight text-neutral-900 sm:text-6xl dark:text-neutral-50">
        {dict.home.name}
      </p>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
        {dict.home.bio.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <nav className="mt-8" aria-label="Sections">
        <ul className="space-y-1">
          {sectionSlugs.map((slug) => (
            <li key={slug}>
              <Link
                href={localizePath(locale, slug)}
                className="group flex h-7 items-center gap-3 text-xl font-semibold tracking-wide text-black dark:text-neutral-50"
              >
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 shrink-0 -translate-y-px bg-neutral-400 dark:bg-neutral-500"
                />
                <span className="uppercase leading-none group-hover:underline">
                  {sectionLabels[locale][slug]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
