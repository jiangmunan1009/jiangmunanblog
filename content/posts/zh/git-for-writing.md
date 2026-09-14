---
title: 用 Git 管理写作流程
date: 2026-08-20
updated: 2026-08-25
summary: 把文章当作代码来管理：草稿、发布、修订都有版本可追溯，写作流程反而更轻。
tags:
  - 工作流
  - Git
---

## 把文章当作代码

博客的文章就是仓库里的 Markdown 文件，因此可以直接复用代码的工作流：

1. 新建分支写草稿
2. 提交后开一个 Pull Request 自我审阅
3. 合并到主分支即发布

## 草稿

frontmatter 里的 `draft` 字段可以暂时隐藏文章：

```yaml
---
title: 未完成的文章
draft: true
---
```

构建时会自动跳过 `draft: true` 的文章，合并后再删掉即可。

## 修订记录

`git log` 就是你的修订历史。想知道某段话什么时候改的，`git blame` 一目了然。
