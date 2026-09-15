import type { Locale } from './config';

export type Dictionary = {
  nav: {
    home: string;
    posts: string;
    tags: string;
    about: string;
    search: string;
  };
  home: {
    latest: string;
    allPosts: string;
    kicker: string;
    about: string;
    browseTags: string;
    name: string;
    bio: string[];
  };
  post: {
    publishedOn: string;
    updatedOn: string;
    readingTime: string;
    minutes: string;
    tags: string;
    backToPosts: string;
    tableOfContents: string;
    previous: string;
    next: string;
  };
  list: {
    title: string;
    empty: string;
    unit: string;
    readMore: string;
  };
  tags: {
    title: string;
    all: string;
    postsWithTag: string;
    empty: string;
  };
  about: {
    title: string;
  };
  search: {
    title: string;
    placeholder: string;
    hint: string;
    noResults: string;
  };
  notFound: {
    title: string;
    description: string;
    back: string;
  };
  footer: {
    rss: string;
    source: string;
    rights: string;
  };
  language: string;
  theme: {
    toggle: string;
  };
};

const zh: Dictionary = {
  nav: {
    home: '首页',
    posts: '文章',
    tags: '标签',
    about: '关于',
    search: '搜索',
  },
  home: {
    latest: '最新文章',
    allPosts: '查看全部',
    kicker: '技术笔记 · 工程实践 · 长期主义',
    about: '关于我',
    browseTags: '浏览标签',
    name: 'Jiang',
    bio: [
      '我是一名营销人员，目前主要在做 SEO，偶尔制作一些工具，平时关注搜索引擎、网站制作和人工智能。',
      '这个博客主要记录我的思考、项目，以及一些长期感兴趣的话题。',
    ],
  },
  post: {
    publishedOn: '发布于',
    updatedOn: '更新于',
    readingTime: '阅读时长',
    minutes: '分钟',
    tags: '标签',
    backToPosts: '返回文章列表',
    tableOfContents: '目录',
    previous: '上一篇',
    next: '下一篇',
  },
  list: {
    title: '全部文章',
    empty: '暂无文章。',
    unit: '篇',
    readMore: '阅读全文',
  },
  tags: {
    title: '标签',
    all: '全部',
    postsWithTag: '标签',
    empty: '该标签下暂无文章。',
  },
  about: {
    title: '关于',
  },
  search: {
    title: '搜索',
    placeholder: '输入关键词…',
    hint: '在文章标题与正文中搜索。',
    noResults: '没有找到匹配的结果。',
  },
  notFound: {
    title: '页面不存在',
    description: '你访问的页面可能已被移动或删除。',
    back: '返回首页',
  },
  footer: {
    rss: 'RSS 订阅',
    source: '源码',
    rights: '保留所有权利。',
  },
  language: '语言',
  theme: {
    toggle: '切换主题',
  },
};

const en: Dictionary = {
  nav: {
    home: 'Home',
    posts: 'Posts',
    tags: 'Tags',
    about: 'About',
    search: 'Search',
  },
  home: {
    latest: 'Latest posts',
    allPosts: 'View all',
    kicker: 'Notes · Engineering · Long-form',
    about: 'About me',
    browseTags: 'Browse tags',
    name: 'Jiang',
    bio: [
      "I'm a marketer. I spend most of my time on SEO, build the occasional tool, and follow search engines, web development, and AI.",
      'This blog is where I record my thoughts, projects, and topics I keep coming back to.',
    ],
  },
  post: {
    publishedOn: 'Published on',
    updatedOn: 'Updated on',
    readingTime: 'Reading time',
    minutes: 'min',
    tags: 'Tags',
    backToPosts: 'Back to posts',
    tableOfContents: 'Contents',
    previous: 'Previous',
    next: 'Next',
  },
  list: {
    title: 'All posts',
    empty: 'No posts yet.',
    unit: 'posts',
    readMore: 'Read more',
  },
  tags: {
    title: 'Tags',
    all: 'All',
    postsWithTag: 'Tag',
    empty: 'No posts with this tag yet.',
  },
  about: {
    title: 'About',
  },
  search: {
    title: 'Search',
    placeholder: 'Type keywords…',
    hint: 'Search across titles and content.',
    noResults: 'No matching results.',
  },
  notFound: {
    title: 'Page not found',
    description: 'The page you are looking for may have been moved or deleted.',
    back: 'Back home',
  },
  footer: {
    rss: 'RSS feed',
    source: 'Source',
    rights: 'All rights reserved.',
  },
  language: 'Language',
  theme: {
    toggle: 'Toggle theme',
  },
};

export const dictionaries: Record<Locale, Dictionary> = { zh, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
