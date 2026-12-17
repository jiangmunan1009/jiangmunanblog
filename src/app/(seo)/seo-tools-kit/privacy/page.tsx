import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/urls';

export const metadata: Metadata = {
  title: 'SEO Tools Kit · 隐私权政策 / Privacy Policy',
  description:
    'SEO Tools Kit 隐私权政策，说明应用如何访问、使用、存储和共享 Google 用户数据。',
  alternates: {
    canonical: absoluteUrl('/seo-tools-kit/privacy/'),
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

const listClass = 'space-y-2';
const dot = (
  <span
    aria-hidden
    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400 dark:bg-neutral-500"
  />
);

export default function PrivacyPage() {
  return (
    <div className="space-y-4">
      <header className="mb-8">
        <h1 className="font-display text-3xl leading-tight tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">
          隐私权政策 / Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
          生效及最后更新日期：2026-09-26
        </p>
      </header>

      <Section title="1. 应用与政策适用范围">
        <p>
          SEO Tools Kit 是一款在用户 Windows 设备本地运行的桌面应用，用于管理用户自己的 Google
          Search Console 网站资源、搜索效果数据和
          Sitemap。本政策说明应用如何访问、使用、存储和共享 Google 用户数据。
        </p>
      </Section>

      <Section title="2. 应用访问的数据">
        <ul className={listClass}>
          {[
            'Google 账号电子邮箱地址；',
            'OAuth 访问令牌、刷新令牌及已授予的权限范围；',
            '用户有权访问的 Search Console 网站资源及权限级别；',
            '搜索效果数据，包括点击、曝光、点击率、平均排名、查询词、页面、国家/地区、设备和搜索结果呈现；',
            'Sitemap 地址、状态、错误、警告以及提交和删除操作结果。',
          ].map((item) => (
            <li key={item} className="flex gap-3">
              {dot}
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="3. 数据用途">
        <ul className={listClass}>
          {[
            '在应用内标识和区分用户主动连接的 Google 账号；',
            '展示用户已授权网站的 Search Console 数据、趋势、筛选结果和对比结果；',
            '在用户明确操作时查询、提交或删除 Sitemap；',
            '刷新 OAuth 访问令牌，以维持用户授权的连接。',
          ].map((item) => (
            <li key={item} className="flex gap-3">
              {dot}
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p>应用不会将 Google 用户数据用于广告、信用评估、出售数据或与应用功能无关的用途。</p>
      </Section>

      <Section title="4. 数据存储、传输与共享">
        <p>
          Google OAuth
          刷新令牌和账号电子邮箱地址保存在用户设备的本地应用数据目录中；访问令牌仅在内存中临时缓存。
          Search Console 数据通过用户设备直接从 Google API
          获取并用于界面显示。开发者不运营用于接收或集中存储这些 Google
          用户数据的服务器。除向 Google API
          发出实现上述功能所必需的请求外，应用不会向第三方出售、出租或共享这些数据。
        </p>
      </Section>

      <Section title="5. 数据保留与删除">
        <p>
          本地账号数据会保留到用户在应用内移除相应账号或卸载并清除应用数据为止。用户在应用内移除账号时，相关本地刷新令牌会被删除。
          用户也可以通过 Google
          账号的第三方访问权限页面撤销授权。若需隐私方面的协助，可通过下方邮箱联系开发者。
        </p>
      </Section>

      <Section title="6. 数据安全">
        <p>
          应用通过 HTTPS 与 Google API
          通信，并仅请求实现应用功能所需的权限。用户应保护其 Windows
          账号和设备，避免未经授权的人员访问本地应用数据。
        </p>
      </Section>

      <Section title="7. Google API Services User Data Policy">
        <p>
          SEO Tools Kit 对从 Google API 获取的信息的使用和传输，将遵守{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            rel="noopener noreferrer"
            target="_blank"
            className="font-medium text-neutral-800 underline underline-offset-[3px] decoration-neutral-400 dark:text-neutral-200 dark:decoration-neutral-600"
          >
            Google API Services User Data Policy
          </a>
          ，包括其 Limited Use 要求。
        </p>
        <p>
          SEO Tools Kit&apos;s use and transfer of information received from Google APIs will
          adhere to the Google API Services User Data Policy, including the Limited Use
          requirements.
        </p>
      </Section>

      <Section title="8. 政策变更与联系方式">
        <p>
          本政策如有更新，将在本页面修改“最后更新日期”。如有隐私或数据删除方面的问题，请联系：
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
