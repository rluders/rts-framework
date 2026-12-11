# 09 — Language Tiers, Editor Workflow, and Extensibility

Decisions taken on 2026-12-11 that resolve the open questions in `REVIEW.md`. The ADRs are in `08-architecture-decisions.md`.

## 1. Three language tiers

| Tier | Language | Goes here when | Examples |
|---|---|---|---|
| Hot | C++20 (GDExtension) | Per-entity work every tick, at 1k+ entities, that is proven hot by profiling | grid and flow-field queries, A*/Dijkstra, spatial hash, steering/crowd, batched movement integration, grid vision |
| Medium | C# (.NET) | Per-tick work over aggregates, or per-event work with real logic, that is not proven hot | AI decisions, ability and damage resolution, targeting rules, production and build queues, squad logic, command validation, resource economy |
| Light | GDScript | Per-user-action or per-event glue, editor-facing code, and configuration | controllers, input, selection UI, camera, editor plugins, demos, signal wiring, simple components |

### How to classify a system

Estimate its cost as **calls per second × work per call** at the target scale. Then:

1. **Light:** it runs on user actions or rare events, or it is editor and tooling code.
2. **Medium:** it runs every tick but over groups or aggregates, or per entity at under about 500 entities, or it holds complex rules that benefit from static typing.
3. **Hot:** it runs per entity every tick and the profiler shows it costs more than about 10% of the tick budget at the reference scale.

Promotion between tiers needs a benchmark (light to medium, or medium to hot). Demotion is allowed whenever a simpler tier is fast enough.

### Rules for crossing tiers

- Every crossing between tiers goes through Variant marshalling. Cross in batches (packed arrays or buffers), never once per entity per frame.
- The C++ core has no Godot types in its domain layer. The GDExtension adapter exposes it as Godot classes, so C# and GDScript call it the same way.
- C# and GDScript talk through Nodes, Resources, and signals, never through each other's types. That keeps every public API usable from both.

### Consequences to accept

- **The framework requires the .NET (mono) build of Godot.** Users on the standard build can't use it.
- **Web export is limited with C#.** Verify 4.8 support before promising web as a target.
- **Three toolchains in CI:** the Godot export, `dotnet build`, and CMake with godot-cpp for each platform.
- **Mitigation:** keep the C# tier in separate assemblies per module, so a game only pulls in the modules it uses.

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

## 5. 2D and 3D

- The simulation is dimension-agnostic: positions on a 2D navigation plane (x, y), plus an optional height for 3D.
- Navigation and vision grids are 2D in both modes.
- Presentation adapters map simulation state to `Node2D` or `Node3D`, with MultiMesh available for both.
- Godot has no common base class for `Node2D` and `Node3D`, so components must not assume either. They talk to their entity through a small spatial adapter (`get_sim_position()`, `set_sim_position()`, and so on).
- The existing 3D code stays as the 3D adapter. The 2D adapter and a 2D demo are added later.

## 6. Multiplayer: out of scope, kept open

Not built now. Cheap rules keep the option open:

- every state change goes through serialisable commands in the command queue;
- the simulation tick is separate from rendering, and the simulation never reads the SceneTree;
- RNG is seedable and owned by the simulation;
- entity IDs are stable (`EntityId` with index and generation).

Full determinism (fixed-point maths, strict update order) is **not** a requirement now.
