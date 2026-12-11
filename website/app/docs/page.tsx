import Link from 'next/link';
import { source } from '@/lib/source';

export default function DocumentationIndex() {
  const pages = source.getPages();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Documentation</h1>
      <p className="mt-3 text-fd-muted-foreground">
        Browse the framework guides and reference pages maintained in the repository.
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {pages.map((page) => (
          <li key={page.url}>
            <Link
              className="block rounded-lg border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary"
              href={page.url}
            >
              <span className="font-medium">{page.data.title}</span>
              {page.data.description && (
                <span className="mt-1 block text-sm text-fd-muted-foreground">
                  {page.data.description}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
