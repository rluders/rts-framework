# RTS Framework Agent Guidelines

## Project map
- This is a Godot 4 GDScript addon in `addons/rts_framework/` with a runnable demo in `demo/`.
- Architecture areas: `core/`, `entities/`, `features/`, `features/state_machine/`, and framework documentation in `docs/`.
- Preserve the framework's decoupled, signal-driven design. Systems should communicate through exported properties, Godot signals, or narrow public APIs rather than direct node assumptions.
- Prefer composition and reusable components over subclassing or adding cross-feature dependencies.
- Keep addon code reusable; put demo-only behavior in `demo/` instead of the addon.

## GDScript changes
- Follow `.editorconfig`: tabs for indentation, four-column width, UTF-8, LF endings.
- Target Godot 4 syntax and APIs. Add types for public methods and exported values when practical, and use `@export`, `@onready`, and `@warning_ignore` deliberately.
- Match existing naming: classes and resources use PascalCase; methods/signals/variables use snake_case; constants use UPPER_SNAKE_CASE.
- Initialize and release nodes/resources explicitly. Disconnect dynamically attached signal handlers and avoid autoload coupling unless the existing singleton pattern requires it.
- Reuse icons, UID, import, `.tscn`, `.tres`, and shader assets already present. Do not delete or regenerate `.uid`/`.import` files without checking the diff.
- Avoid breaking public scripts, signals, export properties, scene inheritance, or resource schemas. Add compatibility aliases or migration notes when a public API must change.

## Validation
- Start with the narrowest relevant check. Discover and use existing test tooling before adding dependencies.
- For script or scene changes, launch the project headlessly with `godot --headless --editor --quit` or `godot --headless --path . --quit-after 1` when a local Godot executable is available.
- Validate release exports through the names in `export_presets.cfg` (`Windows` and `Linux`) and the CI workflow in `.github/workflows/godot-ci.yml`.
- Run relevant tests, open affected scenes, and inspect startup/runtime logs. Report checks that could not run.

## Documentation
- Update `docs/` for public behavior, public APIs, exports, signals, or architectural changes.
- Keep [docs/STRUCTURE.md](docs/STRUCTURE.md), feature READMEs, and component/entity/manager pages synchronized with implementation.
- Use concise examples and link to repository files instead of duplicating code.
- Add changelog or release notes only when the task is specifically a release change.

## Workflow rules
- Search for existing patterns before inventing a new abstraction.
- Make surgical changes; do not rename or reorganize unrelated files.
- Use skill procedures under `.agents/skills/` for repeatable feature, test, benchmark, review, debugging, and release work.
- Do not add generated build output or local cache directories to source control.
