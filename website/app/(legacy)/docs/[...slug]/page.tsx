import { redirect } from 'next/navigation';
import { getDocumentationMetadata } from '@/components/documentation-page';
import { source } from '@/lib/source';

type Props = {
  params: Promise<{ slug: string[] }>;
};

export default async function LegacyDocumentationPage({ params }: Props) {
  const { slug } = await params;
  redirect(`/en/docs/${slug.map(encodeURIComponent).join('/')}`);
}

export function generateStaticParams() {
  return source.getPages('en').map((page) => ({ slug: page.slugs }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return getDocumentationMetadata('en', slug);
}
