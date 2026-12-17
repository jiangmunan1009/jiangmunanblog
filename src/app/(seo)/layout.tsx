import type { Metadata } from 'next';
import { Nunito, DM_Serif_Display } from 'next/font/google';
import { siteConfig } from '@/site.config';
import { ThemeToggle } from '@/components/ThemeToggle';
import { SeoToolsKitNav } from '@/components/SeoToolsKitNav';
import '../globals.css';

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

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: 'SEO Tools Kit — Google Search Console 桌面管理工具',
  description:
    'SEO Tools Kit 是一款用于管理 Google Search Console 数据的 Windows 桌面应用。',
};

export default function SeoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="zh-CN"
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
        <header className="border-b border-neutral-200 dark:border-neutral-800">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-5 px-5 py-4 sm:px-6">
            <a
              href="/seo-tools-kit/"
              className="text-sm font-bold tracking-wide text-neutral-900 dark:text-neutral-100"
            >
              SEO Tools Kit
            </a>
            <div className="flex items-center gap-4">
              <SeoToolsKitNav />
              <ThemeToggle label="切换主题 / Toggle theme" />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-6 sm:py-14">
          {children}
        </main>

        <footer className="mx-auto w-full max-w-3xl px-5 pb-12 text-sm text-neutral-500 sm:px-6 dark:text-neutral-400">
          <div className="border-t border-neutral-200 pt-6 leading-7 dark:border-neutral-800">
            <div>
              联系方式 / Contact:{' '}
              <a
                href={`mailto:${siteConfig.email}`}
                className="font-medium text-neutral-700 underline-offset-[3px] hover:underline dark:text-neutral-300"
              >
                {siteConfig.email}
              </a>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              <a
                href="/seo-tools-kit/"
                className="font-medium text-neutral-700 underline-offset-[3px] hover:underline dark:text-neutral-300"
              >
                应用首页 / Home
              </a>
              <a
                href="/seo-tools-kit/privacy/"
                className="font-medium text-neutral-700 underline-offset-[3px] hover:underline dark:text-neutral-300"
              >
                隐私权政策 / Privacy Policy
              </a>
              <a
                href="/seo-tools-kit/terms/"
                className="font-medium text-neutral-700 underline-offset-[3px] hover:underline dark:text-neutral-300"
              >
                服务条款 / Terms of Service
              </a>
              <a
                href={siteConfig.url}
                className="font-medium text-neutral-700 underline-offset-[3px] hover:underline dark:text-neutral-300"
              >
                JN 的博客 / Blog
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
