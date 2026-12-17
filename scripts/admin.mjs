import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile, exec } from 'node:child_process';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeShiki from '@shikijs/rehype';
import rehypeStringify from 'rehype-stringify';
import { TEMPLATES } from './admin-templates.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const contentDir = path.join(root, 'content');
const outDir = path.join(root, 'out');
const port = Number(process.env.ADMIN_PORT || 4310);

const TYPES = new Set(['posts', 'pages']);
const LOCALES = new Set(['zh', 'en']);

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
  .use(rehypeShiki, {
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: 'light',
  })
  .use(rehypeStringify, { allowDangerousHtml: true });

async function renderMarkdown(markdown) {
  const file = await markdownProcessor.process(markdown || '');
  return String(file);
}

const FALLBACK_CSS = `
body { margin: 0; background: #faf8f5; color: #1f1c19; font-family: ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif; line-height: 1.75; }
.article-prose { max-width: 42rem; margin: 0 auto; padding: 1.5rem; }
.article-prose h1, .article-prose h2, .article-prose h3 { line-height: 1.3; margin: 2rem 0 .75rem; }
.article-prose h2 { border-left: 3px solid #c9c2b8; padding-left: 1rem; }
.article-prose p, .article-prose ul, .article-prose ol, .article-prose blockquote { margin: 1rem 0; }
.article-prose a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
.article-prose code { background: #efeae2; border-radius: 4px; padding: .1rem .35rem; font-size: .875em; }
.article-prose pre { background: #f6f3ee; border: 1px solid #e6e2dc; border-radius: 6px; padding: 1rem; overflow-x: auto; }
.article-prose pre code { background: none; padding: 0; }
.article-prose blockquote { border-left: 3px solid #d5cec4; padding-left: 1rem; color: #6b625a; }
.article-prose table { border-collapse: collapse; }
.article-prose th, .article-prose td { border: 1px solid #e6e2dc; padding: .4rem .7rem; }
`;

let cachedCss = null;

function getSiteCss() {
  if (cachedCss) return cachedCss;
  const chunksDir = path.join(outDir, '_next', 'static', 'chunks');
  if (fs.existsSync(chunksDir)) {
    const files = fs.readdirSync(chunksDir).filter((file) => file.endsWith('.css'));
    if (files.length) {
      cachedCss = files.map((file) => fs.readFileSync(path.join(chunksDir, file), 'utf8')).join('\n');
      return cachedCss;
    }
  }
  return FALLBACK_CSS;
}

function toDateStr(value) {
  if (value === undefined || value === null || value === '') return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toISOString().slice(0, 10);
}

function dirFor(type, locale) {
  return path.join(contentDir, type, locale);
}

function fileFor(type, locale, slug) {
  return path.join(dirFor(type, locale), `${slug}.md`);
}

function readItems(type, locale) {
  const dir = dirFor(type, locale);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      let data = {};
      try {
        data = matter(fs.readFileSync(path.join(dir, file), 'utf8')).data || {};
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
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

function readItem(type, locale, slug) {
  const file = fileFor(type, locale, slug);
  if (!fs.existsSync(file)) return null;

  const parsed = matter(fs.readFileSync(file, 'utf8'));
  const data = parsed.data || {};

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

function yamlString(value) {
  return JSON.stringify(String(value));
}

function serialize(frontmatter, body) {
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

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5_000_000) req.destroy();
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function serveFile(res, filePath, type) {
  if (!fs.existsSync(filePath)) return sendJson(res, 404, { error: 'not found' });
  res.writeHead(200, { 'Content-Type': type });
  res.end(fs.readFileSync(filePath));
}

function runGit(message) {
  const steps = [
    ['git', ['add', '-A']],
    ['git', ['commit', '-m', message || 'content: update posts']],
    ['git', ['push']],
  ];

  return steps.reduce(async (previous, [cmd, args]) => {
    const results = await previous;
    const result = await new Promise((resolve) => {
      execFile(cmd, args, { cwd: root }, (error, stdout, stderr) => {
        resolve({ ok: !error, output: `${stdout || ''}${stderr || ''}`.trim() });
      });
    });
    results.push(result);
    return results;
  }, Promise.resolve([]));
}

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.js': 'text/javascript; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${port}`);

  try {
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      const html = fs.readFileSync(path.join(__dirname, 'admin-ui.html'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/site.css') {
      res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(getSiteCss());
      return;
    }

    if (req.method === 'GET' && url.pathname.startsWith('/_next/')) {
      const rel = url.pathname.replace(/^\/_next\//, '');
      const filePath = path.join(outDir, '_next', rel);
      return serveFile(res, filePath, MIME[path.extname(filePath)] || 'application/octet-stream');
    }

    if (req.method === 'GET' && url.pathname === '/api/meta') {
      return sendJson(res, 200, {
        proseClasses: PROSE_CLASSES,
        hasSiteCss: getSiteCss() !== FALLBACK_CSS,
        online: false,
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/templates') {
      return sendJson(res, 200, { items: TEMPLATES });
    }

    if (req.method === 'GET' && url.pathname === '/api/file') {
      const rel = url.searchParams.get('path') || '';
      const template = TEMPLATES.find((item) => item.path === rel);
      if (!template) return sendJson(res, 404, { error: 'not allowed' });
      const file = path.join(root, template.path);
      if (!fs.existsSync(file)) return sendJson(res, 404, { error: 'not found' });
      return sendJson(res, 200, {
        path: template.path,
        label: template.label,
        content: fs.readFileSync(file, 'utf8'),
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/file') {
      const body = await readRequestBody(req);
      const rel = String(body.path || '');
      const template = TEMPLATES.find((item) => item.path === rel);
      if (!template) return sendJson(res, 400, { error: 'not allowed' });
      if (typeof body.content !== 'string') return sendJson(res, 400, { error: 'content required' });
      fs.writeFileSync(path.join(root, template.path), body.content, 'utf8');
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'GET' && url.pathname === '/api/list') {
      const type = url.searchParams.get('type') || 'posts';
      const locale = url.searchParams.get('locale') || 'zh';
      if (!TYPES.has(type) || !LOCALES.has(locale)) return sendJson(res, 400, { error: 'bad params' });
      return sendJson(res, 200, { items: readItems(type, locale) });
    }

    if (req.method === 'GET' && url.pathname === '/api/item') {
      const type = url.searchParams.get('type') || 'posts';
      const locale = url.searchParams.get('locale') || 'zh';
      const slug = url.searchParams.get('slug') || '';
      if (!TYPES.has(type) || !LOCALES.has(locale) || !slug) return sendJson(res, 400, { error: 'bad params' });
      const item = readItem(type, locale, slug);
      if (!item) return sendJson(res, 404, { error: 'not found' });
      return sendJson(res, 200, item);
    }

    if (req.method === 'POST' && url.pathname === '/api/preview') {
      const body = await readRequestBody(req);
      const html = await renderMarkdown(body.content || '');
      return sendJson(res, 200, { html });
    }

    if (req.method === 'POST' && url.pathname === '/api/item') {
      const body = await readRequestBody(req);
      const type = body.type || 'posts';
      const locale = body.locale || 'zh';
      const slug = String(body.slug || '').trim();
      if (!TYPES.has(type) || !LOCALES.has(locale) || !slug) return sendJson(res, 400, { error: 'bad params' });
      if (!/^[\w.-]+$/.test(slug)) return sendJson(res, 400, { error: 'slug 只能包含字母、数字、连字符、下划线' });

      fs.mkdirSync(dirFor(type, locale), { recursive: true });
      fs.writeFileSync(fileFor(type, locale, slug), serialize(body.frontmatter, body.content), 'utf8');

      const originalSlug = String(body.originalSlug || '').trim();
      if (originalSlug && originalSlug !== slug) {
        const old = fileFor(type, locale, originalSlug);
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }

      return sendJson(res, 200, { ok: true, slug });
    }

    if (req.method === 'POST' && url.pathname === '/api/delete') {
      const body = await readRequestBody(req);
      const type = body.type || 'posts';
      const locale = body.locale || 'zh';
      const slug = String(body.slug || '').trim();
      if (!TYPES.has(type) || !LOCALES.has(locale) || !slug) return sendJson(res, 400, { error: 'bad params' });
      const file = fileFor(type, locale, slug);
      if (fs.existsSync(file)) fs.unlinkSync(file);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'POST' && url.pathname === '/api/git') {
      const body = await readRequestBody(req).catch(() => ({}));
      const results = await runGit(body.message);
      return sendJson(res, 200, {
        ok: results.every((result) => result.ok),
        output: results
          .map((result) => result.output)
          .filter(Boolean)
          .join('\n\n'),
      });
    }

    return sendJson(res, 404, { error: 'not found' });
  } catch (error) {
    return sendJson(res, 500, { error: String(error?.message || error) });
  }
});

server.listen(port, '127.0.0.1', () => {
  const url = `http://localhost:${port}`;
  console.log(`内容管理后台已启动：${url}`);
  console.log('（仅本机可访问，按 Ctrl+C 停止）');
  if (getSiteCss() === FALLBACK_CSS) {
    console.log('提示：预览使用基础样式。运行一次 npm run build 可让预览与线上完全一致。');
  }

  if (process.argv.includes('--open') && !process.env.ADMIN_NO_OPEN) {
    const command =
      process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
    exec(command, () => {});
  }
});
