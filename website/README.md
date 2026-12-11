# RTS Framework Documentation Website

This Next.js site uses Fumadocs to present the Markdown documentation already
maintained in the repository's [`../docs/`](../docs/) directory. The content is
loaded in place; do not copy documentation pages into `website/`.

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
available under `/docs`, and the built-in search is available from the docs
navigation (or with `Ctrl+K` / `Cmd+K`).

## Validation and production

```sh
npm run typecheck
npm run build
npm run start
```

Fumadocs reads `../docs/` directly from `lib/source.ts`; edits to existing
Markdown are reflected on the site without maintaining duplicate pages.
Relative links between Markdown pages are rewritten to their corresponding
documentation routes.
