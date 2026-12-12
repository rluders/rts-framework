import { llms, loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { i18n } from '@/lib/i18n';

const docs = defineDocs({
  dir: 'content/docs',
});

export const source = loader({
  baseUrl: '/docs',
  i18n,
  source: docs.toFumadocsSource(),
});

export const docsLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${await page.data.getText('processed')}`,
  renderUrl: (item, { lang }) => {
    const basePath = process.env.GITHUB_PAGES === 'true' ? '/cohors' : '';
    return `${basePath}/${lang}/llms.mdx${item.url}.md`;
  },
});

export function getPageImageUrl(lang: string, slugs: string[]): string {
  const basePath = process.env.GITHUB_PAGES === 'true' ? '/cohors' : '';
  return `${basePath}/${lang}/og/docs/${[...slugs, 'image.png'].join('/')}`;
}
