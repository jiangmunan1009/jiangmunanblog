import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { Locale } from '@/i18n/config';
import { renderMarkdown } from './markdown';

const PAGES_DIR = path.join(process.cwd(), 'content', 'pages');

export type PageContent = {
  title: string | null;
  html: string;
};

export async function getPage(locale: Locale, name: string): Promise<PageContent | null> {
  const filePath = path.join(PAGES_DIR, locale, `${name}.md`);
  if (!fs.existsSync(filePath)) return null;

  const { data, content } = matter(fs.readFileSync(filePath, 'utf8'));

  return {
    title: typeof data.title === 'string' ? data.title : null,
    html: await renderMarkdown(content),
  };
}
