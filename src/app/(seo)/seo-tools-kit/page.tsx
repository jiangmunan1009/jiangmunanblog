import type { Metadata } from 'next';
import Link from 'next/link';
import { absoluteUrl } from '@/lib/urls';

export const metadata: Metadata = {
  title: 'SEO Tools Kit — Google Search Console 桌面管理工具',
  description:
    'SEO Tools Kit 是一款用于管理 Google Search Console 数据的 Windows 桌面应用。',
  alternates: {
    canonical: absoluteUrl('/seo-tools-kit/'),
  },
};

const features = [
  '通过 Google OAuth 连接和区分多个 Google 账号；',
  '查看网站的点击、曝光、点击率、平均排名及趋势图；',
  '查看热门查询、热门页面，并按日期、国家/地区、设备等条件筛选；',
  '查询、提交或删除用户所管理网站的 Sitemap。',
];

export default function SeoToolsKitPage() {
  return (
    <div className="space-y-4">
      <header className="mb-8">
        <p className="eyebrow">Windows 桌面应用</p>
        <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight text-neutral-900 sm:text-5xl dark:text-neutral-50">
          SEO Tools Kit
        </h1>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="pill">Windows 桌面应用</span>
          <span className="pill">Google Search Console</span>
          <span className="pill">多账号管理</span>
        </div>
      </header>

      <section className="card p-6 sm:p-7">
        <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          应用介绍 / About
        </h2>
        <div className="mt-3 space-y-3 leading-7 text-neutral-600 dark:text-neutral-400">
          <p>
            <b className="font-semibold text-neutral-800 dark:text-neutral-200">
              SEO Tools Kit
            </b>{' '}
            是一款运行于 Windows 的桌面应用，帮助网站所有者在一个界面中连接多个 Google
            账号并管理其 Google Search Console
            网站资源。应用只访问登录用户已经拥有访问权限的资源。
          </p>
          <p>
            <b className="font-semibold text-neutral-800 dark:text-neutral-200">
              SEO Tools Kit
            </b>{' '}
            is a Windows desktop application that lets website owners connect multiple Google
            accounts and manage their Google Search Console properties in one place. It only
            accesses properties that the signed-in user is already permitted to access.
          </p>
        </div>
      </section>

      <section className="card p-6 sm:p-7">
        <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          主要功能 / Key features
        </h2>
        <ul className="mt-3 space-y-2 leading-7 text-neutral-600 dark:text-neutral-400">
          {features.map((feature) => (
            <li key={feature} className="flex gap-3">
              <span
                aria-hidden
                className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400 dark:bg-neutral-500"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-6 sm:p-7">
        <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          为何请求 Google 数据 / Why Google access is requested
        </h2>
        <div className="mt-3 space-y-3 leading-7 text-neutral-600 dark:text-neutral-400">
          <p>
            应用请求 Google Search Console
            权限，是为了代表用户读取其有权访问的网站资源、搜索效果数据和 Sitemap
            信息，并在用户主动操作时提交或删除 Sitemap。电子邮箱地址仅用于在应用内标识已连接账号。
          </p>
          <p>
            The app requests Google Search Console access to display the user&apos;s authorized
            properties, search performance data and sitemap information, and to submit or remove a
            sitemap only when the user initiates that action. The Google account email address is
            used only to identify the connected account inside the app.
          </p>
        </div>
      </section>

      <section className="card p-6 sm:p-7">
        <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          数据处理 / Data handling
        </h2>
        <div className="mt-3 space-y-3 leading-7 text-neutral-600 dark:text-neutral-400">
          <p>
            SEO Tools Kit 在用户本机运行。OAuth
            刷新令牌仅保存在用户设备上，访问令牌仅在内存中临时缓存；Search Console
            数据按需从 Google API 获取并显示。本应用没有用于收集这些数据的开发者服务器，不出售
            Google 用户数据，也不将其用于广告。用户可以在应用内移除账号，或在 Google
            账号安全设置中撤销授权。
          </p>
          <p>
            详细信息请阅读
            <Link
              href="/seo-tools-kit/privacy/"
              className="font-medium text-neutral-800 underline underline-offset-[3px] decoration-neutral-400 dark:text-neutral-200 dark:decoration-neutral-600"
            >
              隐私权政策
            </Link>
            和
            <Link
              href="/seo-tools-kit/terms/"
              className="font-medium text-neutral-800 underline underline-offset-[3px] decoration-neutral-400 dark:text-neutral-200 dark:decoration-neutral-600"
            >
              服务条款
            </Link>
            。
          </p>
        </div>
      </section>
    </div>
  );
}
