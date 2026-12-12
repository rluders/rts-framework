import Link from 'next/link';

export default function LegacyDocumentationIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:py-16">
      <h1 className="text-4xl font-bold tracking-tight">Cohors documentation</h1>
      <p className="mt-4 text-lg leading-8 text-fd-muted-foreground">
        Documentation is now available in English and Brazilian Portuguese.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link className="font-semibold text-blue-700 underline dark:text-blue-300" href="/en/docs">
          English
        </Link>
        <Link className="font-semibold text-blue-700 underline dark:text-blue-300" href="/pt-br/docs">
          Português (Brasil)
        </Link>
      </div>
    </main>
  );
}
