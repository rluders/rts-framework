# Cohors Documentation Website

This Next.js site uses Fumadocs to present customer-facing Markdown content from
[`content/docs/`](./content/docs/). The repository's [`../docs/`](../docs/) folder
is reserved for development notes, plans, and draft material.
The shared hero and logo assets in [`../.github/`](../.github/) are copied into
`public/` so they can be included in the static Pages export.

## Requirements

- Node.js `^22.15.0 || >=23.5.0`
- npm

## Development

From this directory, install dependencies and start the development server:

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Documentation pages are
available under `/en/docs` and `/pt-br/docs`, and the built-in search is available from the docs
navigation (or with `Ctrl+K` / `Cmd+K`).

## Validation and production

```sh
npm run typecheck
npm run build
npm run start
```

Pushes to `main` deploy the website to GitHub Pages through
`.github/workflows/website-pages.yml`. The workflow builds a static export for
the `/cohors` repository URL; local builds retain the standard Next.js
production server behavior.

Fumadocs reads `content/docs/` from `lib/source.ts`. Add or update published
guides there, and keep internal development material out of the website content
tree. Relative links between Markdown pages are rewritten to their corresponding
documentation routes.

Markdown `mermaid` code fences are rendered as diagrams in the documentation.
