import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getMessages } from 'next-intl/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { getDirection } from '@/lib/direction';
import Providers from '@/components/providers/Providers';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as AppLocale)) notFound();
  setRequestLocale(locale);

  const dir = getDirection(locale);
  const messages = await getMessages();

  // dir + lang are set on <html> on the server → correct direction on first paint, no flash.
  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body style={{ margin: 0 }}>
        <Providers locale={locale} messages={messages}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
