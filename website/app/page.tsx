import Link from 'next/link';
import { source } from '@/lib/source';

const sections = [
  {
    title: 'Core systems',
    description: 'Explore the framework controller, camera controller, and raycasting utilities.',
    pageTitle: 'Core Systems',
  },
  {
    title: 'Entities and components',
    description: 'Build units, buildings, and resources from reusable entity components.',
    pageTitle: 'Entities',
  },
  {
    title: 'Managers and states',
    description: 'Coordinate selection, commands, construction, and state-driven behavior.',
    pageTitle: 'Managers',
  },
  {
    title: 'Guides and tutorials',
    description: 'Follow practical walkthroughs for common RTS gameplay systems.',
    pageTitle: 'Constructing a Building System',
  },
];

export const metadata = {
  title: 'RTS Framework Documentation',
  description: 'Documentation for the modular, signal-driven RTS framework for Godot 4.',
};

export default function HomePage() {
  const pages = source.getPages();
  const cards = sections.flatMap((section) => {
    const page = pages.find((item) => item.data.title === section.pageTitle);
    return page ? [{ ...section, page }] : [];
  });

  const firstPage = pages.find((page) => page.data.title === 'Core Systems') ?? pages.at(0);

  return (
    <main className="home-shell">
      <nav className="home-nav" aria-label="Main navigation">
        <Link className="home-brand" href="/">RTS Framework</Link>
        <Link className="home-button" href="/docs">Browse documentation</Link>
      </nav>

      <section className="home-hero">
        <span className="home-eyebrow">Godot 4 · Modular RTS architecture</span>
        <h1>Build strategy games with reusable systems.</h1>
        <p>
          Explore the RTS Framework documentation for its components, entities,
          managers, states, and gameplay tutorials. This project is a work in
          progress; see the repository README for its current status.
        </p>
        <div className="home-actions">
          {firstPage && (
            <Link className="home-button home-button-primary" href={firstPage.url}>
              Get started
            </Link>
          )}
          <Link className="home-button" href="/docs/planning/README">
            Project planning
          </Link>
        </div>
      </section>

      <section className="home-section" aria-labelledby="explore-heading">
        <h2 id="explore-heading">Explore the documentation</h2>
        <div className="home-grid">
          {cards.map(({ title, description, page }) => (
            <Link className="home-card" href={page.url} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
