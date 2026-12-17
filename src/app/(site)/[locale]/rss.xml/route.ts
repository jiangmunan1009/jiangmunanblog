import { Feed } from 'feed';
import { isLocale, locales, localeMeta, type Locale } from '@/i18n/config';
import { getAllPosts } from '@/lib/posts';
import { siteConfig } from '@/site.config';
import { absoluteUrl, localizePath } from '@/lib/urls';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const feedLanguage: Record<Locale, string> = {
  zh: 'zh-CN',
  en: 'en',
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return new Response('Not found', { status: 404 });
  }

  const siteLink = absoluteUrl(localizePath(locale));
  const feed = new Feed({
    title: localeMeta[locale].title,
    description: localeMeta[locale].description,
    id: siteLink,
    link: siteLink,
    language: feedLanguage[locale],
    copyright: `© ${new Date().getFullYear()} ${siteConfig.author}`,
    feedLinks: {
      rss: absoluteUrl(`${localizePath(locale)}rss.xml`),
    },
    author: {
      name: siteConfig.author,
      link: siteConfig.url,
    },
  });

  for (const post of getAllPosts(locale).slice(0, 30)) {
    const url = absoluteUrl(localizePath(locale, `posts/${post.slug}`));
    feed.addItem({
      title: post.title,
      id: url,
      link: url,
      description: post.summary,
      date: new Date(post.date),
      category: post.tags.map((name) => ({ name })),
    });
  }

  return new Response(feed.rss2(), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
