# 09 — Language Tiers, Editor Workflow, and Extensibility

Decisions taken on 2026-12-11 that resolve the open questions in `REVIEW.md`. The ADRs are in `08-architecture-decisions.md`; the budgets that decide tier changes are in `10-performance-budgets.md`.

## 1. Three language tiers

| Tier | Language | Goes here when | Examples |
|---|---|---|---|
| Hot | C++20 (GDExtension) | Per-entity work every tick at 1k+ entities, or any computation expected to dominate the tick: grid/navigation queries, pathfinding, flow fields, spatial indexing, crowd/steering, batched movement, grid vision | grid and flow-field queries, A*/Dijkstra, spatial hash, steering/crowd, batched movement integration, grid vision |
| Medium | C# (.NET) | Per-tick work over aggregates, or per-event work with real logic, or gameplay rules that benefit from static typing; not known to be a heavy computation | AI decisions, ability and damage resolution, targeting rules, production and build queues, squad logic, command validation, resource economy, formations |
| Light | GDScript | Per-user-action or per-event glue, editor-facing code, and configuration | controllers, input, selection UI, camera, editor plugins, demos, signal wiring, simple components |

### How to classify a system

Estimate its cost as **calls per second × work per call** at the target scale, then:

1. **Hot:** it is a known heavy computation (grid, pathfinding, flow field, spatial index, crowd, batch update, grid vision), or profiling against `10-performance-budgets.md` shows it dominates the tick. Known heavy systems are C++ targets; an interim C# or GDScript implementation is allowed only to validate the data model and public API, not as the final tier.
2. **Medium:** it runs every tick over groups or aggregates, or per entity at a moderate scale, or holds complex gameplay rules that benefit from static typing.
3. **Light:** it runs on user actions or rare events, or it is editor and tooling code.

C# is also the right tier when a module benefits from .NET libraries or static typing, but its external dependencies must work on every target platform, including consoles. Validate them in M0 rather than assuming they are portable.

Promotion to a more expensive tier requires a measured budget miss. For systems that are not known
heavy kernels, demotion is allowed whenever a cheaper tier meets the budget, even if native code is
faster; known heavy systems stay C++ targets and their interim implementation is not a demotion.
Every migration needs an equivalence test.

### Rules for crossing tiers

- Every crossing between tiers goes through Variant marshalling. Cross in batches (packed arrays or buffers), never once per entity per frame.
- The C++ core has no Godot types in its domain layer, including math types. It uses its own `Vec2`/`Vec3` and containers; the GDExtension adapter converts at the boundary.
- The GDExtension adapter exposes the core as Godot classes, so C# and GDScript call it the same way.
- C# and GDScript talk through Nodes, Resources, and signals, never through each other's types. That keeps every public API usable from both.

### Consequences to accept

- **The framework requires the .NET build of Godot.** Users on the standard build can't use it.
- **Browser and mobile are out of scope.** The targets are desktop (Windows, Linux, macOS) and consoles.
- **Console support is a gating risk.** Godot's console export path and per-console .NET/GDExtension support must be validated before committing to a console target (ADR-022).
- **Three toolchains in CI:** the Godot export, `dotnet build`, and CMake with godot-cpp for each supported platform.
- **Mitigation:** keep the C# tier in separate assemblies per module, so a game only pulls in the modules it uses. Validate the multi-assembly build and export path in M0.

## 2. Editor-first, visual workflow

The framework should be usable mostly from the editor. Code is for extending it, not for wiring it up.

- **Custom nodes with icons and inspector exports** for entities, components, managers, and modules (the pattern already exists in `addons/rts_framework/`).
- **Data as Resources:** `UnitDefinition`, `NavigationProfile`, `FormationLayout`, `AbilityDefinition`, `FactionDefinition`, editable in the inspector.
- **Signals as the main in/out ports.** Every module emits documented signals and exposes callable inputs.
- **Event channels:** `EventChannel` Resources (assets) that any node can emit to or listen on, connected in the inspector, so modules don't need to know about each other.
- **Custom events:** users subclass `EventChannel` or `GameEvent` to add their own, with no framework change.
- **Editor extensions:** a debug dock, navigation and grid gizmos, flow-field and vision overlays, inspector plugins for definitions, and validation warnings (`_get_configuration_warnings`).
- **Visual graph editing** (behaviour or ability graphs) is optional and later. Godot no longer ships VisualScript, so any graph editor would be our own `GraphEdit` tool, scoped by real demand.

## 3. Modules and reactive in/outs

Each module (navigation, movement, formation, combat, vision, economy, production, abilities, squads, and so on) declares:

- **Inputs:** commands and events it consumes.
- **Outputs:** signals and events it emits.
- **Dependencies:** other modules it requires, checked by the editor plugin.
- **Backends:** swappable implementations (for example Godot navmesh, grid, or native).

Modules are enabled per project, and a game uses only what it needs. A new module plugs in through the same registry, so third parties can ship modules as separate addons.

## 4. Genre coverage as the extensibility test

The extension points are judged by whether these game styles can be built as modules on the same core:

| Reference style | What it needs beyond the core |
|---|---|
| Company of Heroes | squads, cover, suppression, directional armour, territory control |
| Command & Conquer | base building, harvesting economy, production queues, large armies |
| League of Legends | a single hero per player, abilities with cooldowns, lanes and creep waves, few but detailed units |
| Dawn of War | squads with leaders, morale, melee sync, mixed scale |

These are design references for mechanics only. The framework ships no assets, names, or content from them.

## 5. 2D and 3D from day 0

- The simulation is dimension-agnostic: positions on a 2D navigation plane (x, y), plus an optional height for 3D.
- Navigation and vision grids are 2D in both modes.
- Presentation adapters map simulation state to `Node2D` or `Node3D`, with MultiMesh available for both.
- Godot has no common base class for `Node2D` and `Node3D`, so components must not assume either. They talk to their entity through a small spatial adapter (`get_sim_position()`, `set_sim_position()`, and so on).
- Both adapters and both demos are part of M0/M1. The existing 3D code becomes the 3D adapter; the 2D adapter is built alongside it. Parity is a requirement, not a later add-on.

## 6. Multiplayer: out of scope, kept open

Not built now. Cheap rules keep the option open:

- every state change goes through serialisable commands in the command queue;
- the simulation tick is separate from rendering, and the simulation never reads the SceneTree;
- RNG is seedable and owned by the simulation;
- entity IDs are stable (`EntityId` with index and generation).

Full determinism (fixed-point maths, strict update order) is **not** a requirement now.
