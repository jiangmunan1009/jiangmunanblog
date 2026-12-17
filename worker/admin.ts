import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeStringify from 'rehype-stringify';
import { TEMPLATES } from '../scripts/admin-templates.mjs';
import { authenticate } from './auth';
import { HttpError, deleteFile, getFile, listDir, putFile, type GitHubEnv } from './github';

interface AssetsFetcher {
  fetch(input: Request): Promise<Response>;
}

interface Env extends GitHubEnv {
  ASSETS: AssetsFetcher;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_DEV_BYPASS?: string;
}

const TYPES = new Set(['posts', 'pages']);
const LOCALES = new Set(['zh', 'en']);
const MAX_BODY_BYTES = 2_000_000;

const PROSE_CLASSES = [
  'article-prose prose prose-neutral max-w-none dark:prose-invert',
  'prose-headings:font-serif prose-headings:font-semibold prose-headings:tracking-tight',
  'prose-a:font-normal prose-a:text-neutral-900 prose-a:no-underline hover:prose-a:underline dark:prose-a:text-neutral-100',
  'prose-code:before:content-none prose-code:after:content-none',
  'prose-blockquote:font-normal prose-blockquote:not-italic',
].join(' ');

const markdownProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeSlug)
  .use(rehypeAutolinkHeadings, { behavior: 'wrap' })
  .use(rehypeStringify, { allowDangerousHtml: true });

async function renderMarkdown(markdown: string): Promise<string> {
  const file = await markdownProcessor.process(markdown || '');
  return String(file);
}

function json(status: number, payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function validateTypeLocale(type: string, locale: string): void {
  if (!TYPES.has(type) || !LOCALES.has(locale)) throw new HttpError(400, 'bad params');
}

function validateSlug(slug: string): void {
  if (!slug) throw new HttpError(400, 'bad params');
  if (!/^[\w.-]+$/.test(slug)) throw new HttpError(400, 'slug 只能包含字母、数字、连字符、下划线、点');
}

function contentPath(type: string, locale: string, slug: string): string {
  return `content/${type}/${locale}/${slug}.md`;
}

function toDateStr(value: unknown): string {
  if (value === undefined || value === null || value === '') return '';
  const date = value instanceof Date ? value : new Date(value as string);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toISOString().slice(0, 10);
}

function yamlString(value: unknown): string {
  return JSON.stringify(String(value));
}

function serialize(frontmatter: Record<string, unknown>, body: string): string {
  const fm = frontmatter || {};
  const lines = ['---'];
  if (fm.title) lines.push(`title: ${yamlString(fm.title)}`);
  if (fm.date) lines.push(`date: ${yamlString(fm.date)}`);
  if (fm.updated) lines.push(`updated: ${yamlString(fm.updated)}`);
  if (fm.summary) lines.push(`summary: ${yamlString(fm.summary)}`);
  if (Array.isArray(fm.tags) && fm.tags.length) {
    lines.push('tags:');
    for (const tag of fm.tags) lines.push(`  - ${yamlString(tag)}`);
  }
  if (fm.section) lines.push(`section: ${yamlString(fm.section)}`);
  if (fm.draft) lines.push('draft: true');
  lines.push('---', '');

  const text = typeof body === 'string' ? body.replace(/\s+$/, '') : '';
  return `${lines.join('\n')}${text}\n`;
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const length = Number(request.headers.get('content-length') || 0);
  if (length > MAX_BODY_BYTES) throw new HttpError(413, '内容过大');
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) throw new HttpError(413, '内容过大');
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not object');
    return parsed as Record<string, unknown>;
  } catch {
    throw new HttpError(400, '请求体不是合法的 JSON');
  }
}

function templateFor(rel: string) {
  return TEMPLATES.find((item) => item.path === rel);
}

async function readItems(env: Env, type: string, locale: string) {
  const dir = `content/${type}/${locale}`;
  const entries = await listDir(env, dir);
  const mdFiles = entries.filter((entry) => entry.name.endsWith('.md'));

  const items = await Promise.all(
    mdFiles.map(async (entry) => {
      const slug = entry.name.replace(/\.md$/, '');
      let data: Record<string, unknown> = {};
      try {
        const file = await getFile(env, entry.path);
        if (file) data = (matter(file.content).data || {}) as Record<string, unknown>;
      } catch {
        data = {};
      }
      return {
        slug,
        title: typeof data.title === 'string' && data.title.trim() ? data.title : slug,
        date: toDateStr(data.date),
        draft: Boolean(data.draft),
        section: typeof data.section === 'string' ? data.section : '',
      };
    }),
  );

  return items.sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title),
  );
}

async function readItem(env: Env, type: string, locale: string, slug: string) {
  const file = await getFile(env, contentPath(type, locale, slug));
  if (!file) return null;
  const parsed = matter(file.content);
  const data = (parsed.data || {}) as Record<string, unknown>;
  return {
    frontmatter: {
      title: typeof data.title === 'string' ? data.title : '',
      date: toDateStr(data.date),
      updated: toDateStr(data.updated),
      summary: typeof data.summary === 'string' ? data.summary : '',
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      section: typeof data.section === 'string' ? data.section : '',
      draft: Boolean(data.draft),
    },
    body: parsed.content.replace(/^\s*\n/, ''),
  };
}

async function handleApi(request: Request, env: Env, subPath: string): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method;

  if (method !== 'GET' && request.headers.get('x-admin-request') !== '1') {
    throw new HttpError(403, '缺少请求校验头');
  }

  if (method === 'GET' && subPath === '/meta') {
    return json(200, {
      proseClasses: PROSE_CLASSES,
      hasSiteCss: true,
      online: true,
    });
  }

  if (method === 'GET' && subPath === '/templates') {
    return json(200, { items: TEMPLATES });
  }

  if (method === 'GET' && subPath === '/file') {
    const rel = url.searchParams.get('path') || '';
    const template = templateFor(rel);
    if (!template) return json(404, { error: 'not allowed' });
    const file = await getFile(env, template.path);
    if (!file) return json(404, { error: 'not found' });
    return json(200, {
      path: template.path,
      label: template.label,
      content: file.content,
    });
  }

  if (method === 'POST' && subPath === '/file') {
    const body = await readJsonBody(request);
    const rel = String(body.path || '');
    const template = templateFor(rel);
    if (!template) return json(400, { error: 'not allowed' });
    if (typeof body.content !== 'string') return json(400, { error: 'content required' });
    const existing = await getFile(env, template.path);
    await putFile(
      env,
      template.path,
      body.content,
      `chore(admin): update ${template.path}`,
      existing?.sha,
    );
    return json(200, { ok: true });
  }

  if (method === 'GET' && subPath === '/list') {
    const type = url.searchParams.get('type') || 'posts';
    const locale = url.searchParams.get('locale') || 'zh';
    validateTypeLocale(type, locale);
    return json(200, { items: await readItems(env, type, locale) });
  }

  if (method === 'GET' && subPath === '/item') {
    const type = url.searchParams.get('type') || 'posts';
    const locale = url.searchParams.get('locale') || 'zh';
    const slug = url.searchParams.get('slug') || '';
    validateTypeLocale(type, locale);
    validateSlug(slug);
    const item = await readItem(env, type, locale, slug);
    if (!item) return json(404, { error: 'not found' });
    return json(200, item);
  }

  if (method === 'POST' && subPath === '/preview') {
    const body = await readJsonBody(request);
    const html = await renderMarkdown(typeof body.content === 'string' ? body.content : '');
    return json(200, { html });
  }

  if (method === 'POST' && subPath === '/item') {
    const body = await readJsonBody(request);
    const type = String(body.type || 'posts');
    const locale = String(body.locale || 'zh');
    const slug = String(body.slug || '').trim();
    validateTypeLocale(type, locale);
    validateSlug(slug);

    const originalSlug = String(body.originalSlug || '').trim();
    if (originalSlug && !/^[\w.-]+$/.test(originalSlug)) throw new HttpError(400, '原 slug 不合法');

    const frontmatter = (body.frontmatter || {}) as Record<string, unknown>;
    const content = typeof body.content === 'string' ? body.content : '';
    const serialized = serialize(frontmatter, content);
    const path = contentPath(type, locale, slug);
    const existing = await getFile(env, path);
    const message = existing
      ? `content: update ${type}/${locale}/${slug}`
      : `content: create ${type}/${locale}/${slug}`;
    await putFile(env, path, serialized, message, existing?.sha);

    if (originalSlug && originalSlug !== slug) {
      const oldPath = contentPath(type, locale, originalSlug);
      const oldFile = await getFile(env, oldPath);
      if (oldFile) {
        await deleteFile(env, oldPath, oldFile.sha, `content: rename ${type}/${locale}/${originalSlug} -> ${slug}`);
      }
    }

    return json(200, { ok: true, slug });
  }

  if (method === 'POST' && subPath === '/delete') {
    const body = await readJsonBody(request);
    const type = String(body.type || 'posts');
    const locale = String(body.locale || 'zh');
    const slug = String(body.slug || '').trim();
    validateTypeLocale(type, locale);
    validateSlug(slug);
    const path = contentPath(type, locale, slug);
    const existing = await getFile(env, path);
    if (existing) {
      await deleteFile(env, path, existing.sha, `content: delete ${type}/${locale}/${slug}`);
    }
    return json(200, { ok: true });
  }

  if (method === 'POST' && subPath === '/git') {
    return json(200, {
      ok: true,
      output:
        '线上后台的每次保存、删除和模板修改都会直接提交到 GitHub。\n' +
        '如果仓库已连接 Cloudflare Workers Builds（或 GitHub Actions），推送后会自动重新构建并部署。\n' +
        '无需再手动执行 git commit/push。',
    });
  }

  return json(404, { error: 'not found' });
}

async function serveAdmin(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  url.pathname = '/admin/';
  url.search = '';
  return env.ASSETS.fetch(new Request(url.toString(), request));
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      if (pathname === '/admin' || pathname.startsWith('/admin/')) {
        const auth = await authenticate(request, env);
        if (!auth.ok) return json(auth.status, { error: auth.error });

        if (pathname === '/admin/api' || pathname.startsWith('/admin/api/')) {
          const subPath = pathname.slice('/admin/api'.length) || '/';
          return await handleApi(request, env, subPath);
        }

        if (pathname === '/admin' || pathname === '/admin/') {
          return await serveAdmin(request, env);
        }

        return new Response('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }

      return env.ASSETS.fetch(request);
    } catch (error) {
      if (error instanceof HttpError) return json(error.status, { error: error.message });
      const message = error instanceof Error ? error.message : String(error);
      return json(500, { error: message });
    }
  },
};
