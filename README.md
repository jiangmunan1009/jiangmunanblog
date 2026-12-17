# JN's Blog

中英双语个人博客，使用 Next.js（App Router）静态导出，部署在 Cloudflare Workers Static Assets 上。

- 文章内容：`content/posts/{zh,en}/*.md`（frontmatter 支持 `title`、`date`、`updated`、`summary`、`tags`、`section`、`draft`）
- 站点页面：`src/app/(site)/[locale]/...`
- SEO Tools Kit 落地页：`src/app/(seo)/seo-tools-kit/...`
- 搜索：构建时由 Pagefind 生成 `out/pagefind`
- RSS / sitemap / robots：`src/app/(site)/[locale]/rss.xml/route.ts`、`src/app/sitemap.ts`、`src/app/robots.ts`

## 常用命令

```bash
npm run dev        # 本地开发
npm run build      # 静态导出 + Pagefind 索引 + 准备线上后台页面
npm run preview    # 预览 out/
npm run admin      # 本地内容管理后台（http://localhost:4310）
npm run typecheck  # 类型检查
npx wrangler deploy  # 部署到 Cloudflare Workers
```

`npm run build` 最后会执行 `scripts/prepare-admin.mjs`，把 `scripts/admin-ui.html` 复制到 `out/admin/index.html`，并把站点的 CSS 合并为 `out/site.css` 供后台预览使用。

## 后台

### 本地后台

`npm run admin`（或双击 `admin.cmd`）启动本地 Node 服务，直接读写本地文件并调用 git 提交推送，仅监听 `127.0.0.1`。

### 线上后台

线上后台挂在 `https://www.jiangmunan.blog/admin/`，由同一个 Cloudflare Worker 提供：

- `worker/admin.ts`：Worker 入口，拦截 `/admin` 与 `/admin/*`，并实现后台 API（`/admin/api/*`）
- `worker/auth.ts`：校验 Cloudflare Access 的 JWT（`Cf-Access-Jwt-Assertion`）
- `worker/github.ts`：通过 GitHub Contents API 读写仓库
- `scripts/admin-templates.mjs`：本地/线上后台共用的可编辑模板白名单（文章/页面与源码模板）

线上模式与本地模式的区别：

- 保存文章、删除文章、编辑模板时，Worker 直接通过 GitHub API 提交到仓库（不再需要手动“提交推送”）
- 预览 Markdown 在 Worker 内完成，出于体积考虑未启用 Shiki 语法高亮（显示为普通代码块）
- 线上保存后是否自动部署取决于仓库是否接入了自动构建（见下文）

#### 首次配置

1. **配置 GitHub Token**

   在 GitHub 创建一个 fine-grained personal access token，仅授权仓库 `jiangmunan1009/jiangmunanblog`，权限选择 `Contents: Read and write`。然后写入 Worker secret：

   ```bash
   npx wrangler secret put GITHUB_TOKEN
   ```

   仓库和分支名已在 `wrangler.jsonc` 的 `vars` 中配置为 `GITHUB_REPO` / `GITHUB_BRANCH`，需要时可以修改。

2. **配置 Cloudflare Access（必须）**

   在 Cloudflare Zero Trust 中新建一个 Self-hosted Application：

   - 域名：`jiangmunan.blog`（以及 `www.jiangmunan.blog`，如果两个域名都启用）
   - 路径：`admin`（同时覆盖 `/admin`、`/admin/*` 和 `/admin/api/*`）
   - 策略：Allow，只包含你自己的邮箱（或你信任的登录方式）

   然后配置 Worker 变量（`wrangler secret put` 或在 Cloudflare 控制台 Variables 中添加）：

   ```bash
   npx wrangler secret put ACCESS_TEAM_DOMAIN   # 例如 your-team.cloudflareaccess.com
   npx wrangler secret put ACCESS_AUD          # Zero Trust 应用里的 Application Audience (AUD) Tag
   ```

   未配置 Access 凭证时，Worker 会拒绝线上 `/admin` 请求。鉴权失败也会在 Worker 内再次校验 JWT，而不只依赖 Access 路由。

3. **配置自动构建部署**

   线上保存只是向 GitHub 提交 commit。要让提交后自动上线，在 Cloudflare 控制台为 Worker 接入 Workers Builds（连接 GitHub 仓库）：

   - Build command：`npm run build`
   - Deploy command：`npx wrangler deploy`

   或者改用 GitHub Actions 在 push 后执行 `npm run build && npx wrangler deploy`。若暂时不接自动构建，提交后需要手动在本地执行部署。

4. **部署**

   ```bash
   npm run build
   npx wrangler deploy
   ```

   部署完成后访问 `https://www.jiangmunan.blog/admin/`，会先经过 Cloudflare Access 登录，然后进入后台。

#### 本地调试 Worker

复制 `.dev.vars.example` 为 `.dev.vars`，填入 `GITHUB_TOKEN`，然后：

```bash
npm run build
npx wrangler dev
# 打开 http://localhost:8787/admin/
```

`.dev.vars` 已加入 `.gitignore`。`ADMIN_DEV_BYPASS=true` 只对没有 Cloudflare 边缘 `cf-ray` 请求头的本地请求生效，不会绕过线上鉴权。

#### 安全说明

- `/admin` 与 `/admin/api/*` 全部要求 Cloudflare Access JWT，写操作还要求自定义请求头 `X-Admin-Request: 1` 以防 CSRF
- 内容写入只允许 `content/{posts,pages}/{zh,en}/{slug}.md`，slug 有格式校验
- 模板编辑只允许 `scripts/admin-templates.mjs` 白名单里的仓库文件
- `GITHUB_TOKEN` 只存在 Worker secret 中，不会返回给浏览器
- 后台页面带有 `noindex`，且构建脚本在 Pagefind 索引之后才生成 `out/admin/`，不会被站内搜索收录
