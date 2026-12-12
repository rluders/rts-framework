# Cohors Agent Guidelines

## Repository map

Cohors is a monorepo with three workspaces:

- addons/rts_framework/: reusable Godot framework addon/extension.
- demo/: runnable Godot consumer project and showcase content.
- website/: Next.js/Fumadocs documentation website.
- docs/: internal engineering documentation, architecture, tutorials, and planning.

The root project.godot currently loads the framework addon and demo. The website is an independent Node workspace. See docs/STRUCTURE.md.

## Workspace boundaries

- Keep reusable framework behavior in addons/rts_framework/.
- Keep sample-game-specific behavior, maps, and assets in demo/.
- Keep customer-facing published documentation in website/content/docs/.
- Keep internal architecture, planning, contributor notes, and engineering decisions in root docs/.
- Cross-workspace changes should update all affected consumers and docs; do not duplicate framework behavior in the demo.
- Preserve the feature-oriented addon layout. Planned C# and native directories follow ADR-024; do not create parallel architecture trees without an approved task.

## Godot / GDScript changes

- Follow .editorconfig: tabs for indentation, UTF-8, LF endings.
- Target the pinned engine version once M0 establishes it (target: Godot 4.8 .NET); do not silently use another minor version.
- Add types for public methods and exported values when practical; use @export, @onready, and @warning_ignore deliberately.
- Match existing naming: classes/resources PascalCase; methods/signals/variables snake_case; constants UPPER_SNAKE_CASE.
- Initialize and release nodes/resources explicitly. Disconnect dynamically attached signal handlers and avoid unnecessary autoload coupling.
- Reuse icons, UID, import, scene, resource, and shader assets already present. Do not delete or regenerate .uid/.import files without checking the diff.
- Avoid breaking public scripts, signals, export properties, scene inheritance, or resource schemas. Add compatibility aliases or migration notes when a public API must change.

## C# and native changes

- Follow ADR-001 through ADR-026 and the task's declared tier.
- Keep the C++ domain core free of Godot types; Godot integration belongs in the GDExtension adapter.
- Cross language boundaries in batches, never once per entity per frame.
- Every tier migration needs equivalence tests and before/after benchmarks.
- Validate native builds against the pinned Godot minor version and supported platform toolchains.

## Validation

Run relevant workspace checks and report checks that could not run:

- Website: from website/, run npm ci, npm run typecheck, and npm run build.
- Godot framework/demo: run pinned editor headless import, relevant tests, and boot affected demo scenes.
- .NET: run the pinned Godot .NET build and managed tests once M0 creates the project.
- Native: run CMake/godot-cpp build, Catch2 tests, and equivalence tests once the scaffold exists.
- Export: validate named presets in export_presets.cfg using the pinned editor/templates.

The current CI workflows are not yet the complete target gates. Do not treat a successful legacy export as proof of the planned .NET/native/test matrix.

## Documentation

- Update docs/ for internal architecture, contributor guidance, and engineering decisions.
- Update website/content/docs/ for customer-facing setup, API, tutorials, and release documentation.
- Keep docs/STRUCTURE.md, root README, website README, and task plans synchronized with actual repository structure.
- Add concise examples and link to repository files rather than copying large code blocks.

## Workflow rules

- Search for existing patterns before inventing abstractions.
- Make surgical changes; do not rename or reorganize unrelated files.
- Follow task scope, dependencies, and acceptance criteria in the canonical execution plan.
- Use repeatable procedures under .agents/skills/ where applicable.
- Do not commit generated imports, local caches, build outputs, or website build output unless explicitly required.
