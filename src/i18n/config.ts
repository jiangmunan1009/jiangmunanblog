export const locales = ['zh', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'zh';

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export const localeNames: Record<Locale, string> = {
  zh: '中文',
  en: 'English',
};

export const localeMeta: Record<Locale, { title: string; description: string }> = {
  zh: {
    title: 'JN 的博客',
    description: '技术笔记与思考，关于 Web、工程实践与工具。',
  },
  en: {
    title: "JN's Blog",
    description: 'Technical notes and thoughts on the web, engineering, and tools.',
  },
};
