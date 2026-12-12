import type { ReactNode } from 'react';
import { DocumentationLayout } from '@/components/documentation-layout';

export default async function LocalizedDocumentationLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return <DocumentationLayout lang={lang}>{children}</DocumentationLayout>;
}
