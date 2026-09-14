import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { siteConfig } from '@/site.config';
import { localizePath } from '@/lib/urls';

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container container-wide site-footer__inner">
        <span>
          © {year} {siteConfig.author}. {dict.footer.rights}
        </span>
        <span style={{ display: 'flex', gap: '1.1rem', flexWrap: 'wrap' }}>
          <Link href={`${localizePath(locale)}rss.xml`}>{dict.footer.rss}</Link>
          {siteConfig.social.github ? (
            <a href={siteConfig.social.github} target="_blank" rel="noreferrer noopener">
              {dict.footer.source}
            </a>
          ) : null}
        </span>
      </div>
    </footer>
  );
}
