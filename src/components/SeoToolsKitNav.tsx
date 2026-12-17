import Link from 'next/link';

const links = [
  { href: '/seo-tools-kit/', label: '应用介绍', labelEn: 'About' },
  { href: '/seo-tools-kit/privacy/', label: '隐私政策', labelEn: 'Privacy' },
  { href: '/seo-tools-kit/terms/', label: '服务条款', labelEn: 'Terms' },
];

export function SeoToolsKitNav() {
  return (
    <nav aria-label="SEO Tools Kit">
      <ul className="flex items-center gap-4 text-sm text-neutral-500 dark:text-neutral-400">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="transition-colors hover:text-neutral-900 dark:hover:text-neutral-100"
            >
              <span className="hidden sm:inline">{link.label}</span>
              <span className="sm:hidden">{link.labelEn}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
