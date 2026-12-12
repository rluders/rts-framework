import Link from 'next/link';

export default async function DocumentationIndex({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isPortuguese = lang === 'pt-br';
  const docsPrefix = `/${lang}/docs`;
  const sections = isPortuguese
    ? [
        { title: 'Primeiros passos', description: 'Instale o addon, execute a demonstração e conecte os nós principais.', href: '/getting-started', label: 'Comece aqui' },
        { title: 'Sistemas principais', description: 'Entenda como controlador, raycaster e câmera trabalham juntos.', href: '/core', label: 'Framework' },
        { title: 'Entidades e componentes', description: 'Crie objetos de jogo com entidades base e recursos reutilizáveis.', href: '/entities', label: 'Composição' },
        { title: 'Gerenciadores', description: 'Coordene seleção, comandos e fluxos de construção.', href: '/managers', label: 'Jogabilidade' },
        { title: 'Estados', description: 'Modele comportamentos com estados e transições reutilizáveis.', href: '/states', label: 'Comportamento' },
        { title: 'Sistema de visão', description: 'Explore a textura de visibilidade experimental e a configuração do minimapa.', href: '/features/vision', label: 'Experimental' },
      ]
    : [
        { title: 'Get started', description: 'Install the addon, run the demo, and wire the core scene nodes.', href: '/getting-started', label: 'Start here' },
        { title: 'Core systems', description: 'Learn how the controller, raycaster, and camera fit together.', href: '/core', label: 'Framework' },
        { title: 'Entities & components', description: 'Build game objects from base entities and reusable capabilities.', href: '/entities', label: 'Composition' },
        { title: 'Managers', description: 'Coordinate selection, commands, and construction workflows.', href: '/managers', label: 'Gameplay' },
        { title: 'States', description: 'Represent behavior with reusable states and transitions.', href: '/states', label: 'Behavior' },
        { title: 'Vision system', description: 'Explore the experimental visibility texture and minimap setup.', href: '/features/vision', label: 'Experimental' },
      ];
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:py-16">
      <span className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
        {isPortuguese ? 'Documentação para clientes' : 'Customer documentation'}
      </span>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">
        {isPortuguese ? 'Construa seu jogo de estratégia, sistema por sistema.' : 'Build your strategy game, system by system.'}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-fd-muted-foreground">
        {isPortuguese
          ? (
            <>
              Comece pela demonstração e explore os conceitos e componentes do framework.
              Estes guias são mantidos no site; a pasta <code>docs/</code> do repositório
              é reservada a notas de desenvolvimento.
            </>
          )
          : 'Start with the demo, then explore the framework concepts and components you want to use. These guides are maintained with the website; the repository’s docs/ directory is reserved for development notes and planning.'}
      </p>
      <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm leading-6 text-slate-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
        {isPortuguese ? 'Este projeto está em desenvolvimento. Comece pela demonstração e consulte as' : 'This project is a work in progress. Start with the included demo and check the'}
        <a
          className="mx-1 font-semibold underline underline-offset-4"
          href="https://github.com/rluders/cohors/issues"
        >
          {isPortuguese ? 'issues abertas' : 'open issues'}
        </a>
        {isPortuguese ? 'antes de depender de um recurso em produção.' : 'before depending on a feature in production.'}
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Link
            className="group rounded-xl border border-fd-border bg-fd-card p-5 transition-colors hover:border-blue-500"
            href={`${docsPrefix}${section.href}`}
            key={section.href}
          >
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
              {section.label}
            </span>
            <h2 className="mt-3 text-lg font-semibold tracking-tight">{section.title}</h2>
            <p className="mt-2 text-sm leading-6 text-fd-muted-foreground">{section.description}</p>
            <span className="mt-5 inline-block text-sm font-semibold text-blue-700 dark:text-blue-300">
              {isPortuguese ? 'Explorar' : 'Explore'} <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
