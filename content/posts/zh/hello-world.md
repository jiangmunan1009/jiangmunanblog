---
title: 欢迎来到我的博客
date: 2026-09-01
summary: 这是第一篇文章，介绍这个博客的定位、技术选型，以及如何用 Markdown 写笔记。
tags:
  - 博客
  - Next.js
  - 指南
---

## 为什么写博客

记录技术笔记是一种**低成本、高回报**的投入。写下来的过程会逼你把模糊的理解讲清楚，而写清楚之后又能帮助未来的自己。

这个博客的目标很简单：

- 记录技术笔记与踩坑经验
- 用中文和英文两种语言写作
- 保持极简，只保留真正需要的功能

## 技术选型

本站使用静态导出，构建后只是一堆 HTML 文件，部署在 Cloudflare Pages 上。

| 部分 | 选择 |
| --- | --- |
| 框架 | Next.js（App Router） |
| 内容 | Markdown + Git |
| 托管 | Cloudflare Pages |
| 搜索 | Pagefind |

## 一个代码示例

```ts
export function formatDate(iso: string, locale: 'zh' | 'en'): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(iso));
}
```

## 如何写新文章

在 `content/posts/zh/` 下新建一个 `.md` 文件，写好 frontmatter，然后提交即可：

```bash
git add .
git commit -m "post: 新文章"
git push
```

推送后 Cloudflare Pages 会自动重新构建并发布。
