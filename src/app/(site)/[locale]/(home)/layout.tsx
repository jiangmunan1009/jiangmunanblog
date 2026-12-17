import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { Sidebar } from '@/components/Sidebar';

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-24">
      <Sidebar locale={locale} />
      <div className="flex min-w-0 flex-col">{children}</div>
    </div>
  );
}
