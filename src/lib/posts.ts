import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { locales, type Locale } from '@/i18n/config';
import { renderMarkdown } from './markdown';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export type PostMeta = {
  slug: string;
  locale: Locale;
  title: string;
  date: string;
  updated: string | null;
  summary: string;
  tags: string[];
  section: string | null;
  draft: boolean;
  readingMinutes: number;
};

export type Post = PostMeta & {
  html: string;
};

function postsDir(locale: Locale): string {
  return path.join(CONTENT_DIR, locale);
}

function listFiles(locale: Locale): string[] {
  const dir = postsDir(locale);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md') || file.endsWith('.mdx'));
}

function slugFromFile(file: string): string {
  return file.replace(/\.mdx?$/, '');
}

function toIsoDate(value: unknown, fallback: Date): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return fallback.toISOString();
}

function excerpt(markdown: string, length = 160): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_>~#-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

function readingMinutes(markdown: string): number {
  const cjk = markdown.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/g)?.length ?? 0;
  const words = markdown
    .replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/g, ' ')
    .match(/[A-Za-z0-9]+/g)?.length ?? 0;
  const minutes = cjk / 300 + words / 200;
  return Math.max(1, Math.round(minutes));
}

function parsePost(locale: Locale, slug: string): PostMeta | null {
  const filePath = path.join(postsDir(locale), `${slug}.md`);
  const mdxPath = path.join(postsDir(locale), `${slug}.mdx`);
  const resolved = fs.existsSync(filePath) ? filePath : fs.existsSync(mdxPath) ? mdxPath : null;
  if (!resolved) return null;

  const raw = fs.readFileSync(resolved, 'utf8');
  const { data, content } = matter(raw);
  const stats = fs.statSync(resolved);

  return {
    slug,
    locale,
    title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : slug,
    date: toIsoDate(data.date, stats.mtime),
    updated: data.updated ? toIsoDate(data.updated, stats.mtime) : null,
    summary:
      typeof data.summary === 'string'
        ? data.summary
        : typeof data.description === 'string'
          ? data.description
          : excerpt(content),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    section: typeof data.section === 'string' && data.section.trim() ? data.section.trim() : null,
    draft: Boolean(data.draft),
    readingMinutes: readingMinutes(content),
  };
}

export function getPostSlugs(locale: Locale, includeDrafts = false): string[] {
  return listFiles(locale)
    .map(slugFromFile)
    .filter((slug) => includeDrafts || !parsePost(locale, slug)?.draft);
}

export function getAllPosts(locale: Locale, includeDrafts = false): PostMeta[] {
  return listFiles(locale)
    .map(slugFromFile)
    .map((slug) => parsePost(locale, slug))
    .filter((post): post is PostMeta => post !== null)
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

export async function getPost(locale: Locale, slug: string): Promise<Post | null> {
  const meta = parsePost(locale, slug);
  if (!meta) return null;

  const filePath = path.join(postsDir(locale), `${slug}.md`);
  const mdxPath = path.join(postsDir(locale), `${slug}.mdx`);
  const resolved = fs.existsSync(filePath) ? filePath : mdxPath;
  const { content } = matter(fs.readFileSync(resolved, 'utf8'));

  return { ...meta, html: await renderMarkdown(content) };
}

export function getAllTags(locale: Locale): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of getAllPosts(locale)) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getPostsByTag(locale: Locale, tag: string): PostMeta[] {
  return getAllPosts(locale).filter((post) => post.tags.includes(tag));
}

export function getPostsBySection(locale: Locale, section: string): PostMeta[] {
  return getAllPosts(locale).filter((post) => post.section === section);
}

export function getAdjacentPosts(
  locale: Locale,
  slug: string,
): { previous: PostMeta | null; next: PostMeta | null } {
  const posts = getAllPosts(locale);
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index < posts.length - 1 ? posts[index + 1] : null,
    next: index > 0 ? posts[index - 1] : null,
  };
}

export function getTranslations(slug: string): Locale[] {
  return locales.filter((locale) => fs.existsSync(path.join(postsDir(locale), `${slug}.md`)) ||
    fs.existsSync(path.join(postsDir(locale), `${slug}.mdx`)));
}
