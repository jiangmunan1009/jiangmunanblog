export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.jiangmunan.blog').replace(/\/$/, ''),
  author: 'Jiangmunan',
  email: 'jiangmunan1009@gmail.com',
  social: {
    github: 'https://github.com/yourname',
    x: 'https://x.com/yourname',
  },
  analytics: {
    umami:
      process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && process.env.NEXT_PUBLIC_UMAMI_URL
        ? {
            src: process.env.NEXT_PUBLIC_UMAMI_URL,
            websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
          }
        : null,
  },
} as const;
