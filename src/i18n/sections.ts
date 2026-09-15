import type { Locale } from './config';

export const sectionSlugs = ['seo', 'ai', 'ideas', 'tools', 'learning', 'docs'] as const;

export type SectionSlug = (typeof sectionSlugs)[number];

export const sectionLabels: Record<Locale, Record<SectionSlug, string>> = {
  zh: {
    seo: 'SEO',
    ai: 'AI',
    ideas: '想法',
    tools: '工具',
    learning: '学习',
    docs: '文档',
  },
  en: {
    seo: 'SEO',
    ai: 'AI',
    ideas: 'Ideas',
    tools: 'Tools',
    learning: 'Learning',
    docs: 'Docs',
  },
};

export const sectionDescriptions: Record<Locale, Record<SectionSlug, string>> = {
  zh: {
    seo: '搜索引擎优化相关的方法、实验与观察。',
    ai: '人工智能与工具使用的笔记。',
    ideas: '零散的想法与更长线的思考。',
    tools: '自己做的、或日常使用的小工具。',
    learning: '学习过程中的记录与总结。',
    docs: '整理成文档、便于查阅的参考内容。',
  },
  en: {
    seo: 'Methods, experiments, and observations on search engine optimization.',
    ai: 'Notes on artificial intelligence and working with AI tools.',
    ideas: 'Loose thoughts and longer-term ideas.',
    tools: 'Small tools I build or use day to day.',
    learning: 'Records and summaries from learning.',
    docs: 'Reference material organized for easy lookup.',
  },
};

export function isSectionSlug(value: string): value is SectionSlug {
  return (sectionSlugs as readonly string[]).includes(value);
}
