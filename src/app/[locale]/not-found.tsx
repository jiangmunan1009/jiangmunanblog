import Link from 'next/link';
import { defaultLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { localizePath } from '@/lib/urls';

export default function LocaleNotFound() {
  const dict = getDictionary(defaultLocale);

  return (
    <div style={{ padding: '3rem 0' }}>
      <h1 className="page-title">404 · {dict.notFound.title}</h1>
      <p className="page-intro">{dict.notFound.description}</p>
      <Link href={localizePath(defaultLocale)}>{dict.notFound.back}</Link>
    </div>
  );
}
