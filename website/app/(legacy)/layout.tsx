import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteProvider } from '@/components/site-provider';
import '../global.css';

const assetPrefix = process.env.GITHUB_PAGES === 'true' ? '/cohors' : '';
const searchApi = process.env.GITHUB_PAGES === 'true' ? '/cohors/api/search' : '/api/search';

export const metadata: Metadata = {
  metadataBase: new URL('https://rluders.github.io/cohors/'),
  title: 'Cohors — Real-Time Strategy Framework',
  description: 'A modular, open-source framework for building real-time strategy games with Godot 4.',
  icons: { icon: `${assetPrefix}/logo-icon.png` },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SiteProvider lang="en" searchApi={searchApi}>
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
