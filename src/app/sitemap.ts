import type { MetadataRoute } from 'next';
import { locales, type Locale } from '@/i18n/config';
import { sectionSlugs } from '@/i18n/sections';
import { getAllPosts, getAllTags } from '@/lib/posts';
import { siteConfig } from '@/site.config';
import { absoluteUrl, localizePath } from '@/lib/urls';

export const dynamic = 'force-static';

function languagesFor(resolve: (locale: Locale) => string | null): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    const path = resolve(locale);
    if (path !== null) {
      languages[locale] = absoluteUrl(localizePath(locale, path));
    }
  }
  return languages;
}

function entry(
  locale: Locale,
  path: string,
  lastModified: Date,
  languages: Record<string, string>,
): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(localizePath(locale, path)),
    lastModified,
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.7,
    alternates: { languages },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    entries.push(entry(locale, '', now, languagesFor(() => '')));
    for (const path of ['posts', 'tags', 'about', ...sectionSlugs]) {
      entries.push(entry(locale, path, now, languagesFor(() => path)));
    }

    for (const post of getAllPosts(locale)) {
      entries.push(
        entry(
          locale,
          `posts/${post.slug}`,
          new Date(post.updated ?? post.date),
          languagesFor(() => `posts/${post.slug}`),
        ),
      );
    }

    for (const { tag } of getAllTags(locale)) {
      entries.push(entry(locale, `tags/${tag}`, now, languagesFor(() => `tags/${tag}`)));
    }
  }

  return entries;
}
