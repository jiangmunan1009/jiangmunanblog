import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nunito, DM_Serif_Display } from 'next/font/google';
import { isLocale, locales, localeMeta, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { siteConfig } from '@/site.config';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import '../../globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-nunito',
  display: 'swap',
});

const display = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display-face',
  display: 'swap',
});

const THEME_INIT = `(function(){try{var stored=localStorage.getItem('theme');var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var dark=stored?stored==='dark':prefersDark;if(dark){document.documentElement.classList.add('dark');}}catch(e){}})();`;

const htmlLang: Record<Locale, string> = {
  zh: 'zh-CN',
  en: 'en',
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: localeMeta[locale].title,
      template: `%s · ${localeMeta[locale].title}`,
    },
    description: localeMeta[locale].description,
    authors: [{ name: siteConfig.author }],
    alternates: {
      types: {
        'application/rss+xml': `/${locale}/rss.xml`,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <html
      lang={htmlLang[locale]}
      className={`${nunito.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <meta name="theme-color" content="#faf8f5" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0a0a0a" media="(prefers-color-scheme: dark)" />
        {siteConfig.analytics.umami ? (
          <script
            defer
            src={siteConfig.analytics.umami.src}
            data-website-id={siteConfig.analytics.umami.websiteId}
          />
        ) : null}
      </head>
      <body className="flex min-h-screen flex-col">
        <main className="flex flex-1 flex-col px-5 py-12 sm:px-6 sm:py-16">{children}</main>
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-5 px-5 pt-4 pb-10 sm:px-6">
          <LanguageSwitcher locale={locale} />
          <span aria-hidden className="h-3 w-px bg-neutral-200 dark:bg-neutral-800" />
          <ThemeToggle label={dict.theme.toggle} />
        </div>
      </body>
    </html>
  );
}
