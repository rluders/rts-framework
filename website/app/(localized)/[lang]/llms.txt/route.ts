import { docsLlms } from '@/lib/source';
import { languages } from '@/lib/i18n';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const { lang } = await params;
  return new Response(await docsLlms.index(lang), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
