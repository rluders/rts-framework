import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og';
import { i18n } from '@/lib/i18n';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await params;
  const page = source.getPage(slug.slice(0, -1), lang);
  if (!page) notFound();

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: 'Cohors',
  });
}

export function generateStaticParams() {
  return i18n.languages.flatMap((lang) =>
    source.getPages(lang).map((page) => ({ lang, slug: [...page.slugs, 'image.png'] })),
  );
}
