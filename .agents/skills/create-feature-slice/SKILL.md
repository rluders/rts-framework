---
name: create-feature-slice
description: 'Use when adding or extending an RTS framework feature slice across GDScript, scenes/resources, public APIs, signals, documentation, and focused tests.'
argument-hint: 'Feature name and requested behavior'
---

# Create feature slice

## Procedure
1. Inspect `addons/rts_framework/features/<feature>/`, matching `docs/features/` or `docs/managers/`, and nearby demo usage.
2. Write down public exports, signals, node ownership, resource inputs, and compatibility constraints before editing.
3. Implement the smallest reusable addon feature. Keep demo wiring in `demo/`.
4. Add or update `.tscn`/`.tres` resources using Godot tooling. Preserve generated `.uid` and `.import` files where relevant.
5. Add or update the directly related documentation and examples.
6. Add the narrowest tests possible and validate headlessly or in the editor.

## Checklist
- Uses signals or narrow interfaces for cross-system communication.
- No direct coupling to UI or demo-only nodes.
- Public changes are documented and backward compatible where practical.
- Generated/cache/build files are excluded.
