import { docsLlms } from '@/lib/source';

export const dynamic = 'force-static';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; path: string[] }> },
) {
  const { lang, path } = await params;
  const response = await docsLlms.serve(`/${path.join('/')}`, lang);
  if (!response) {
    throw new Error(`No LLM markdown file found for /${path.join('/')} (${lang})`);
  }
  return response;
}

export async function generateStaticParams() {
  const filesByLanguage = await Promise.all(
    ['en', 'pt-br'].map(async (lang) =>
      (await docsLlms.files(lang))
        .filter((file) => file.endsWith('.md') && !file.endsWith('/llms-full.txt'))
        .map((file) => ({ lang, path: file.replace(/^\//, '').split('/') })),
    ),
  );
  return filesByLanguage.flat();
}
