import { DocumentationPage, getDocumentationMetadata } from '@/components/documentation-page';
import { source } from '@/lib/source';

type Props = {
  params: Promise<{ lang: string; slug: string[] }>;
};

export default async function LocalizedDocumentationPage({ params }: Props) {
  const { lang, slug } = await params;
  return <DocumentationPage lang={lang} slug={slug} />;
}

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  return getDocumentationMetadata(lang, slug);
}
