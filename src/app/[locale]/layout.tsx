import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, locales, localeMeta, type Locale } from '@/i18n/config';
import { siteConfig } from '@/site.config';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import '../globals.css';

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

  return (
    <html lang={htmlLang[locale]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0f1115" media="(prefers-color-scheme: dark)" />
        {siteConfig.analytics.umami ? (
          <script
            defer
            src={siteConfig.analytics.umami.src}
            data-website-id={siteConfig.analytics.umami.websiteId}
          />
        ) : null}
      </head>
      <body>
        <Header locale={locale} />
        <main>
          <div className="container">{children}</div>
        </main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
