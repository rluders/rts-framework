'use client';

import type { ReactNode } from 'react';
import { i18nProvider } from 'fumadocs-ui/i18n';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { translations } from '@/lib/translations';
import type { Language } from '@/lib/i18n';

export function SiteProvider({
  children,
  lang,
}: {
  children: ReactNode;
  lang: Language;
}) {
  return (
    <RootProvider
      i18n={i18nProvider(translations, lang)}
      theme={{
        defaultTheme: 'light',
        enableSystem: false,
      }}
      search={{
        options: {
          type: 'static',
          api: process.env.GITHUB_PAGES === 'true' ? '/cohors/api/search' : '/api/search',
        },
      }}
    >
      {children}
    </RootProvider>
  );
}
