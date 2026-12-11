---
applyTo: '**/*.gd'
description: 'Godot 4 GDScript conventions for the RTS framework addon and demo.'
---

# GDScript rules

- Follow Godot 4 syntax and the repository's tab indentation.
- Prefer typed locals, parameters, return values, and exported properties where they improve API clarity.
- Match existing public names; change exports or signals only with compatibility analysis and docs updates.
- Use `@export`, `@onready`, and typed arrays/dictionaries consistently with nearby code.
- Use signals for cross-system communication. Avoid direct references to unrelated managers or nodes.
- Implement lifecycle behavior in the correct callbacks; do not perform expensive work in `_process` unless required and profile it.
- Avoid hidden autoload dependencies outside the established `RTSController`/singleton patterns.
- Disconnect dynamically connected signals in `_exit_tree()` or an equivalent ownership method.
- Use `push_warning()`/`push_error()` for actionable misuse; do not spam runtime logs in hot paths.
- Keep classes small and composable. Place shared contracts in `core/`, reusable entities in `entities/`, and domain behavior in `features/<name>/`.
- Preserve `.gd.uid` sidecars when renaming or moving scripts; update scene/resource references with Godot tooling when possible.
