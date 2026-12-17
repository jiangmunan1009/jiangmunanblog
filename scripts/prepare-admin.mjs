import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'out');
const adminDir = path.join(outDir, 'admin');

if (!fs.existsSync(outDir)) {
  console.error('out/ 不存在，请先运行 next build。');
  process.exit(1);
}

fs.mkdirSync(adminDir, { recursive: true });
fs.copyFileSync(path.join(__dirname, 'admin-ui.html'), path.join(adminDir, 'index.html'));

const chunksDir = path.join(outDir, '_next', 'static', 'chunks');
let css = '';
if (fs.existsSync(chunksDir)) {
  const files = fs
    .readdirSync(chunksDir)
    .filter((file) => file.endsWith('.css'))
    .sort();
  css = files.map((file) => fs.readFileSync(path.join(chunksDir, file), 'utf8')).join('\n');
}

if (!css) {
  css = `
body { margin: 0; background: #faf8f5; color: #1f1c19; font-family: ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif; line-height: 1.75; }
.article-prose { max-width: 42rem; margin: 0 auto; padding: 1.5rem; }
.article-prose h2 { border-left: 3px solid #c9c2b8; padding-left: 1rem; }
.article-prose pre { background: #f6f3ee; border: 1px solid #e6e2dc; border-radius: 6px; padding: 1rem; overflow-x: auto; }
.article-prose code { background: #efeae2; border-radius: 4px; padding: .1rem .35rem; }
.article-prose pre code { background: none; padding: 0; }
.article-prose blockquote { border-left: 3px solid #d5cec4; padding-left: 1rem; color: #6b625a; }
`;
}

fs.writeFileSync(path.join(outDir, 'site.css'), css, 'utf8');
console.log(
  `Admin prepared: out/admin/index.html, out/site.css (${(css.length / 1024).toFixed(1)} KB)`,
);
