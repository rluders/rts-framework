---
name: create-manager-slice
description: 'Use when adding or changing an RTS coordinator or manager while preserving decoupled signal-driven integration.'
argument-hint: 'Manager name and responsibilities'
---

# Create manager slice

## Procedure
1. Inspect neighboring managers and their docs. Identify the one responsibility the manager owns.
2. Define public methods, exports, signals, lifecycle state, and one-way dependencies.
3. Implement through signals and narrow contracts. Avoid reaching into entity internals or UI scenes.
4. Add scene/autoload/editor integration only if existing architecture requires it.
5. Update `docs/managers/` and add focused tests or a headless smoke path.

## Checklist
- One clear coordination role
- Reverse dependencies are avoided
- Signal listeners and dynamically connected handlers are cleaned up
- Public behavior is documented
