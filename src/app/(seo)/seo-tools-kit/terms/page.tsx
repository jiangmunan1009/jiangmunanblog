import type { Metadata } from 'next';
import Link from 'next/link';
import { absoluteUrl } from '@/lib/urls';

export const metadata: Metadata = {
  title: 'SEO Tools Kit · 服务条款 / Terms of Service',
  description: 'SEO Tools Kit 服务条款。',
  alternates: {
    canonical: absoluteUrl('/seo-tools-kit/terms/'),
  },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-6 sm:p-7">
      <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">{title}</h2>
      <div className="mt-3 space-y-3 leading-7 text-neutral-600 dark:text-neutral-400">
        {children}
      </div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="space-y-4">
      <header className="mb-8">
        <h1 className="font-display text-3xl leading-tight tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">
          服务条款 / Terms of Service
        </h1>
        <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
          生效及最后更新日期：2026-09-26
        </p>
      </header>

      <Section title="1. 接受条款">
        <p>
          下载、安装或使用 SEO Tools Kit，即表示你同意本服务条款及本应用的隐私权政策。如不同意，请停止使用本应用。
        </p>
      </Section>

      <Section title="2. 服务内容">
        <p>
          SEO Tools Kit 提供 Google Search Console
          数据的本地桌面查看和管理功能，包括连接 Google
          账号、查看网站资源与搜索效果数据、筛选和对比数据，以及管理 Sitemap。
        </p>
      </Section>

      <Section title="3. 用户账号与授权">
        <ul className="space-y-2">
          {[
            '你只能连接自己有权使用的 Google 账号，并访问自己获准管理的网站资源；',
            '你应保护设备及账号安全，并对通过设备执行的操作负责；',
            '你可以随时在应用内移除账号，或通过 Google 账号设置撤销授权。',
          ].map((item) => (
            <li key={item} className="flex gap-3">
              <span
                aria-hidden
                className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400 dark:bg-neutral-500"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="4. 可接受的使用方式">
        <p>
          你不得使用本应用侵犯他人权利、未经授权访问数据、干扰 Google
          服务、规避安全限制，或从事违反适用法律、Google API 条款及相关政策的活动。
        </p>
      </Section>

      <Section title="5. Google 服务">
        <p>
          本应用依赖 Google OAuth 和 Google Search Console API，但并非 Google
          官方产品，也不由 Google 赞助或认可。Google
          服务的可用性、数据准确性和接口变更受 Google 自身条款和政策约束。
        </p>
      </Section>

      <Section title="6. 免责声明与责任限制">
        <p>
          本应用按“现状”提供。在法律允许的最大范围内，开发者不保证服务持续可用、完全无误或适合所有特定用途。
          用户在提交或删除 Sitemap
          等操作前应自行确认目标资源和操作内容，并对使用本应用产生的结果负责。
        </p>
      </Section>

      <Section title="7. 隐私">
        <p>
          应用处理 Google 用户数据的方式见{' '}
          <Link
            href="/seo-tools-kit/privacy/"
            className="font-medium text-neutral-800 underline underline-offset-[3px] decoration-neutral-400 dark:text-neutral-200 dark:decoration-neutral-600"
          >
            SEO Tools Kit 隐私权政策
          </Link>
          。
        </p>
      </Section>

      <Section title="8. 条款变更与联系方式">
        <p>
          本条款如有更新，将在本页面修改“最后更新日期”。如有问题，请联系：
          <a
            href="mailto:jiangmunan1009@gmail.com"
            className="font-medium text-neutral-800 underline underline-offset-[3px] decoration-neutral-400 dark:text-neutral-200 dark:decoration-neutral-600"
          >
            jiangmunan1009@gmail.com
          </a>
          。
        </p>
      </Section>
    </div>
  );
}
