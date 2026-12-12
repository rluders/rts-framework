import Link from 'next/link';
import { githubReleases } from '@fumadocs/changelog/github';

export const revalidate = false;

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const portuguese = lang === 'pt-br';
  const { entries } = await githubReleases({ owner: 'rluders', repo: 'cohors', perPage: 100 });

  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:py-16">
      <Link className="text-sm font-semibold text-blue-700 underline dark:text-blue-300" href={`/${lang}/docs`}>
        {portuguese ? '← Documentação' : '← Documentation'}
      </Link>
      <h1 className="mt-5 text-4xl font-bold tracking-tight">
        {portuguese ? 'Novidades' : 'Changelog'}
      </h1>
      <p className="mt-3 text-lg leading-8 text-fd-muted-foreground">
        {portuguese
          ? 'Atualizações publicadas do Cohors, sincronizadas com as versões do GitHub.'
          : 'Published Cohors updates, synchronized with GitHub releases.'}
      </p>
      {entries.length === 0 ? (
        <p className="mt-10 rounded-xl border border-fd-border bg-fd-card p-6 text-fd-muted-foreground">
          {portuguese
            ? 'Ainda não há versões publicadas. Consulte as novidades quando a primeira versão for lançada.'
            : 'No releases have been published yet. Check back when the first release is available.'}
        </p>
      ) : (
        <ol className="mt-10 space-y-8 border-l border-fd-border pl-6">
          {entries.map((entry) => (
            <li className="relative" key={entry.id}>
              <span className="absolute -left-[1.92rem] top-1.5 size-3 rounded-full border-2 border-blue-600 bg-fd-background" />
              <time className="text-sm text-fd-muted-foreground" dateTime={entry.date.toISOString()}>
                {new Intl.DateTimeFormat(portuguese ? 'pt-BR' : 'en', {
                  dateStyle: 'long',
                }).format(entry.date)}
              </time>
              <h2 className="mt-1 text-xl font-semibold">{entry.title}</h2>
              {entry.content && (
                <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-6 text-fd-muted-foreground">
                  {entry.content}
                </pre>
              )}
              <a className="mt-3 inline-block text-sm font-semibold text-blue-700 underline dark:text-blue-300" href={entry.url}>
                {portuguese ? 'Ver versão no GitHub' : 'View release on GitHub'}
              </a>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
