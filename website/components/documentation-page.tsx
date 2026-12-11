import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/page';
import { Mermaid } from '@/components/mdx/mermaid';
import { getPageImageUrl, source } from '@/lib/source';

export async function DocumentationPage({
  lang,
  slug,
}: {
  lang: string;
  slug: string[];
}) {
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <DocsPage full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      {page.data.description && <DocsDescription>{page.data.description}</DocsDescription>}
      <DocsBody>
        <MDX components={{ a: createRelativeLink(source, page), Mermaid }} />
      </DocsBody>
    </DocsPage>
  );
}

export async function getDocumentationMetadata(
  lang: string,
  slug: string[],
): Promise<Metadata> {
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: [getPageImageUrl(lang, page.slugs)],
    },
  };
}
