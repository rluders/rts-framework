import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteProvider } from '@/components/site-provider';
import { i18n, isLanguage } from '@/lib/i18n';
import '../../global.css';

const assetPrefix = process.env.GITHUB_PAGES === 'true' ? '/cohors' : '';
const searchApi = process.env.GITHUB_PAGES === 'true' ? '/cohors/api/search' : '/api/search';

export const metadata: Metadata = {
  metadataBase: new URL('https://rluders.github.io/cohors/'),
  title: {
    default: 'Cohors',
    template: '%s | Cohors',
  },
  description:
    'A modular, open-source framework for building real-time strategy games with Godot 4.',
  icons: {
    icon: `${assetPrefix}/logo-icon.png`,
  },
  openGraph: {
    type: 'website',
    title: 'Cohors',
    description:
      'A modular, open-source framework for building real-time strategy games with Godot 4.',
    images: [`${assetPrefix}/hero.png`],
  },
};

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isLanguage(rawLang)) notFound();

  return (
    <html lang={rawLang === 'pt-br' ? 'pt-BR' : 'en'} suppressHydrationWarning>
      <body>
        <SiteProvider lang={rawLang} searchApi={searchApi}>
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
