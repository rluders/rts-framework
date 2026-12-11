---
applyTo: '{README.md,docs/**/*.md}'
description: 'Documentation conventions for the RTS framework architecture and public API.'
---

# Documentation rules

- Update documentation that describes behavior changed by the implementation.
- Keep overview documents in `docs/` and user-facing quick starts in `README.md`.
- Match existing headings and terminology. Reuse names for core systems, entities, components, managers, states, and features.
- Link to source files and existing docs instead of copying implementation blocks.
- Document signals, exported properties, expected node ownership, and migration impact for public APIs.
- Mark work-in-progress or unstable behavior honestly.
- Keep examples executable or clearly scoped to Godot 4 syntax.
- Do not include generated build artifacts, machine paths, secrets, or temporary benchmark logs.
