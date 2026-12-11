import type { ReactNode } from 'react';
import Image from 'next/image';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { i18n } from '@/lib/i18n';
import { source } from '@/lib/source';

const assetPrefix = process.env.GITHUB_PAGES === 'true' ? '/cohors' : '';

export function DocumentationLayout({
  children,
  lang,
}: {
  children: ReactNode;
  lang: string;
}) {
  return (
    <DocsLayout
      tree={source.getPageTree(lang)}
      githubUrl="https://github.com/rluders/cohors"
      i18n={{
        defaultLanguage: i18n.defaultLanguage,
        languages: [...i18n.languages],
      }}
      links={[
        { text: 'Changelog', url: `/${lang}/changelog` },
        { text: 'LLM index', url: `/${lang}/llms.txt` },
      ]}
      nav={{
        title: (
          <span className="docs-brand">
            <Image src={`${assetPrefix}/logo-icon.png`} alt="" width={34} height={34} />
            <span>Cohors</span>
          </span>
        ),
      }}
    >
      {children}
    </DocsLayout>
  );
}
