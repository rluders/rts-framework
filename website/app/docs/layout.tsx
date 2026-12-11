import type { ReactNode } from 'react';
import { DocumentationLayout } from '@/components/documentation-layout';

export default function LegacyDocumentationLayout({ children }: { children: ReactNode }) {
  return <DocumentationLayout lang="en">{children}</DocumentationLayout>;
}
