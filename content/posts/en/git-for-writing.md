---
title: Managing Your Writing Workflow with Git
date: 2026-08-20
updated: 2026-08-25
summary: "Treat posts like code: drafts, publishing, and revisions all become traceable, and the workflow gets lighter."
tags:
  - Workflow
  - Git
---

## Treat posts like code

Posts are just Markdown files in the repository, so you can reuse your code workflow:

1. Create a branch for drafts
2. Commit and open a Pull Request for self-review
3. Merging to the main branch publishes the post

## Drafts

The `draft` field in the frontmatter hides a post temporarily:

```yaml
---
title: Work in progress
draft: true
---
```

Posts with `draft: true` are skipped at build time. Remove the field once you are ready.

## Revision history

`git log` is your revision history. Curious when a sentence changed? `git blame` tells you instantly.
