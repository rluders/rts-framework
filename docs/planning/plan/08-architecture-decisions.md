# 08 — Architectural Decisions (ADRs)

Status key: **Accepted** means decided; **Provisional** means decided now but to be re-checked against a named benchmark.
Decisions from 2026-12-11 come from the project owner. Where the owner delegated a choice, the reasoning is given. Details are in `09-language-tiers-and-extensibility.md`.

## ADR-001 — Three-tier language architecture (Accepted, revised)
GDScript for low-impact logic and editor glue, C# for medium-cost gameplay logic, C++20 for high-cost systems and mass computation. The classification rules are in 09 §1, and the budgets that govern tier changes are in `10-performance-budgets.md`.
*Why:* it matches workload cost to the tier rules in ADR-026. C# gives static typing and good performance for gameplay rules without the C++ build chain; C++ is reserved for work expected to dominate the tick.
*Consequence:* the framework requires the .NET build of Godot. Browser and mobile are out of scope; consoles require the engine's console export path and per-console .NET/GDExtension validation. Known heavy systems (grid/flow-field navigation, A*/Dijkstra, spatial hash, steering/crowd, batch movement) are C++ targets; an interim C# implementation is only for validating the data model and API.

## ADR-002 — GDExtension for native code (Accepted)
Use GDExtension with godot-cpp. Use a custom engine module only with a concrete requirement that GDExtension can't meet.

## ADR-003 — Independent native core (Accepted)
The C++ domain library has no Godot types, including math types. It uses its own `Vec2`/`Vec3` and containers; godot-cpp headers stay in the GDExtension adapter. The adapter converts types, exposed as Godot classes so C# and GDScript use the same API.

## ADR-004 — Node-based and data-oriented entities (Accepted)
Nodes for heroes, buildings, and special units; data-oriented storage for large homogeneous populations. Both are addressed by `EntityId` (ADR-016).

## ADR-005 — Hybrid navigation (Accepted)
Individual paths (A*) and group navigation (flow fields), with the algorithm chosen per workload.

## ADR-006 — Flow fields for groups (Accepted)
Used when agents share a compatible destination and navigation profile.

## ADR-007 — Spatial hash for neighbour queries (Provisional)
Uniform grid hash by default. Compare against a loose quadtree with clustered distributions in the M2 benchmarks.

## ADR-008 — Fixed simulation tick (Provisional)
30 Hz by default, configurable, with interpolated rendering. A fixed tick does not imply determinism (see ADR-020).

## ADR-009 — Batch API across tiers (Accepted)
Cross C++, C#, and GDScript boundaries with packed arrays or buffers, never once per entity per frame.

## ADR-010 — Multithreading (Provisional)
Start with a single-threaded, staged tick pipeline. Add a C++ job system only after profiling M4, with data ownership defined per stage. Workers never touch the SceneTree.
*Why:* threading before the data model is fixed causes races and rework.

## ADR-011 — Simulation and rendering separation (Accepted)
The simulation produces snapshots, and presentation adapters render them (Nodes, or MultiMesh for crowds).

## ADR-012 — Modules with reactive in/outs (Accepted, revised)
Each module declares its inputs (commands and events), outputs (signals and events), dependencies, and backends. Modules are optional and can ship as third-party addons (09 §3). Extensibility is tested against the genre references in 09 §4.

## ADR-013 — Editor-first workflow (Accepted)
Configure through custom nodes, inspector exports, Resource definitions, signals, and `EventChannel` resources. Debug overlays and gizmos are part of the product. A custom graph editor is optional and comes later (09 §2).

## ADR-014 — 2D and 3D support (Accepted, revised)
2D and 3D are supported from day 0. The simulation runs on a 2D navigation plane with optional height. Presentation and spatial adapters exist for both `Node2D` and `Node3D` (09 §5). The existing 3D code becomes the 3D adapter; the 2D adapter and demo are built alongside it in M0/M1, not later.

## ADR-015 — Godot version policy (Accepted)
Pin **Godot 4.8-stable .NET (4.8.0)**, released 2026-12-10. The matching MSBuild SDK is
`Godot.NET.Sdk 4.8.0`; Godot 4.8 requires the **.NET 10 SDK or later**. Use the .NET editor build
and the matching .NET export templates, not the standard editor/templates.

Verified official release artifacts (SHA-256 from the `godotengine/godot-builds` 4.8-stable release):

| Artifact | SHA-256 |
|---|---|
| `Godot_v4.8-stable_mono_linux_x86_64.zip` | `f470bda737ca82c46049b8a94886f56242652b3d65e3dae40606a34a53d60324` |
| `Godot_v4.8-stable_mono_win64.zip` | `b541d52f0da14d4e568d1bea2a60f3d3d35fd3598d9ccf18c831ba5b276dadf6` |
| `Godot_v4.8-stable_mono_macos.arm64.zip` | `71418f020fb7e90fdf87c8ff5c2dc9c260b650bde52fada4ba55d191cb9e6f22` |
| `Godot_v4.8-stable_mono_macos.x86_64.zip` | `f3f4ef15a630ca09ab8fb10d33aa962e157e7a0db3b4ee4ed3131322905ea635` |
| `Godot_v4.8-stable_mono_export_templates.tpz` | `f2c760514f465d963bd50a213e3f13c8eac1dd225cd2ed1985f854e80ff79cfd` |

Sources: [Godot 4.8 stable release](https://github.com/godotengine/godot-builds/releases/tag/4.8-stable),
[Godot.NET.Sdk 4.8.0](https://www.nuget.org/packages/Godot.NET.Sdk/4.8.0), and
[Godot C# requirements](https://docs.godotengine.org/en/4.8/tutorials/scripting/c_sharp/c_sharp_basics.html).

Upgrade `project.godot` in M0-01. Upgrade the CI image/toolchain in M0-03 after the C# project
exists in M0-02. Support one Godot minor version at a time and move deliberately, because
godot-cpp is tied to the minor version.

## ADR-016 — Entity identity (Accepted)
Every entity, whether Node-based or data-oriented, has an `EntityId` (index plus generation). Selection, commands, vision, and the minimap use IDs and spatial queries, not group scans or `call_group`.
*Why:* this is the only way both entity kinds can share gameplay systems (the gap identified in `REVIEW.md`).

## ADR-017 — Primary navigation representation (Accepted, delegated)
A **grid** (chunked) is the primary representation for mass and group navigation and for vision. **Godot navmesh** stays as a backend for Node units and small populations. The grid is baked in the editor from collision and navmesh geometry, and updated per chunk when obstacles such as buildings change.
*Why:* flow fields and grid vision need a grid. The navmesh already works for the current units and is cheap to keep.

## ADR-018 — Data layout (Provisional, delegated)
Structure-of-arrays in the C++ core. Re-check against array-of-structures-of-arrays only if the M4 profiling shows cache misses.

## ADR-019 — Snapshot format (Accepted, delegated)
Double-buffered packed arrays per field (positions, rotations, states, and so on) plus a dirty-ID list. Presentation reads the previous buffer while the simulation writes the next one.

## ADR-020 — Multiplayer (Accepted)
**Out of scope for now, kept open.** Serialisable commands, a simulation independent of the SceneTree, seedable RNG, and stable IDs are required anyway. Lockstep determinism (fixed-point, strict ordering) is not.

## ADR-021 — Testing (Accepted, delegated)
**GdUnit4** for GDScript and C#. It supports both languages and runs headless in CI. **Catch2** for the C++ core. Check that GdUnit4 supports 4.8 in M0.

## ADR-022 — Platforms and distribution (Accepted, revised)
Targets are desktop (Windows, Linux, macOS) and consoles. Browser and mobile are explicitly out of scope. Desktop is the primary development and CI target; console support depends on Godot's console export path and on per-console .NET/GDExtension support, which must be validated before a console is committed. Prebuilt GDExtension binaries ship per supported platform; console packaging follows the engine and vendor path.

## ADR-023 — Versioning and public API (Accepted, delegated)
SemVer, with `0.x` until 1.0, where breaking changes are allowed in minor versions but listed in the changelog. Public surface: documented nodes, Resources, signals, `EventChannel`s, and module registry APIs. Everything else is internal.

## ADR-024 — Repository layout (Accepted, delegated)
Extend the existing `addons/rts_framework/features/<module>/` layout rather than adding the parallel `components/` and `systems/` trees. Native code goes in `native/` (core and extension), C# modules in `addons/rts_framework/dotnet/<module>/`, and tests and benchmarks at the top level. Validate the multi-assembly C# build and export path in M0.

## ADR-025 — License (Accepted, delegated)
Keep MIT, as in the existing `LICENSE` files. Third-party code must be MIT-compatible.

## ADR-026 — Performance budgets and tier promotion (Accepted)
Acceptable metrics are explicit and versioned in `10-performance-budgets.md`. Known heavy systems (grid/navigation, pathfinding, flow fields, spatial hash, steering/crowd, batch movement, grid vision) are required C++ targets. Their C# or GDScript implementation is an interim that validates the data model and API, not a demotion candidate. For other systems, tier assignment is provisional until measured: promotion requires a measured budget miss attributable to the system, and demotion is allowed when a cheaper tier meets the budget.
*Why:* profiling decides where code lives, and every migration has a before/after benchmark and an equivalence test.
*Consequence:* M0.5 records the approved values; every later milestone reports against them.

## Open decisions
None blocking. ADRs marked Provisional are re-checked at the benchmark named in each, and the values in `10-performance-budgets.md` are confirmed at M0.5.
