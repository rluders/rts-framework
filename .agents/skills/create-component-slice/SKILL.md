---
name: create-component-slice
description: 'Use when adding or changing a reusable RTS entity component in entities or feature folders.'
argument-hint: 'Component name and entity behavior'
---

# Create component slice

## Procedure
1. Inspect existing components and entity attachment patterns under `addons/rts_framework/features/`, `addons/rts_framework/entities/`, and `docs/components/`.
2. Define lifecycle ownership, exported configuration, required sibling components, emitted signals, and safe defaults.
3. Implement the component with no direct dependency on a specific entity subclass where possible.
4. Add a scene or attachment example and update entity/component documentation.
5. Test attachment, normal behavior, missing prerequisite, and cleanup/exit behavior.

## Checklist
- Reusable across unit/building/resource contexts where applicable
- Signals describe behavior, not implementation details
- No duplicate state owned by a parent entity or sibling component
- Node-freezing/removal is handled safely
