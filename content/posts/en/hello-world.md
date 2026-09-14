---
title: Welcome to My Blog
date: 2026-09-01
summary: The first post. Why this blog exists, the tech stack behind it, and how notes are written in Markdown.
tags:
  - Blog
  - Next.js
  - Guide
---

## Why blog at all

Writing technical notes is a **low-cost, high-return** habit. The act of writing forces you to explain fuzzy ideas clearly — and clear notes help your future self.

This blog aims to stay simple:

- Keep technical notes and lessons learned
- Write in both Chinese and English
- Stay minimal and keep only what is actually needed

## The stack

The site is statically exported: the build output is just HTML files, hosted on Cloudflare Pages.

| Part | Choice |
| --- | --- |
| Framework | Next.js (App Router) |
| Content | Markdown + Git |
| Hosting | Cloudflare Pages |
| Search | Pagefind |

## A code sample

```ts
export function formatDate(iso: string, locale: 'zh' | 'en'): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(iso));
}
```

## Writing a new post

Create a `.md` file under `content/posts/en/`, fill in the frontmatter, then commit:

```bash
git add .
git commit -m "post: new article"
git push
```

Cloudflare Pages rebuilds and publishes automatically on every push.
