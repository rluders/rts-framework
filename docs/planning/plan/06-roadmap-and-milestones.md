# 06 — Roadmap

Revised 2026-12-11 after `REVIEW.md` and the decisions in 08 and 09. Estimates are for one lead developer, given as optimistic to realistic ranges.

**Total: about 46–64 weeks** (originally 30). The increase comes from the C# tier, 2D support, editor tooling, and a baseline milestone. M5 shrinks because its systems already exist.

## M0 — Foundation (3–4 weeks)
- Upgrade to Godot 4.8 .NET: update `project.godot` and align the CI image (ADR-015).
- Add the C# project (`.csproj`) and `dotnet build` in CI.
- Set up GdUnit4 for GDScript and C# (ADR-021).
- Declare the public API and adopt `0.x` versioning (ADR-023).
- Add a module registry with in/out declarations and an `EventChannel` Resource (ADR-012, ADR-013).
- Add `EntityId` and a registry that covers the existing Node units (ADR-016).
- Add a benchmark harness that splits simulation and render timings.

Acceptance: the project opens on 4.8, CI runs GDScript and C# tests, the existing demo still works, and a module can be added and wired in the inspector.

## M0.5 — Baseline (1–2 weeks)
- A stress scene with current units (`NavigationAgent3D`) at 100, 500, 1k, and 2k.
- Timings measured separately for navigation, vision, selection, and rendering.
- A reference unit workload and reference hardware recorded.

Acceptance: a reproducible report exists, which every later milestone is compared against.

## M1 — Navigation (6–8 weeks)
- A chunked `NavigationWorld` grid, baked in the editor from collision and navmesh, with per-chunk obstacle updates (ADR-017).
- Navigation profiles, a cost field, Dijkstra, A*, flow fields, and a cache.
- The existing navmesh path wrapped as `GodotNavigationBackend`.
- Grid, flow-field, and path overlays in the editor.
- Initial implementation in C#, classified as medium tier until M0.5 and M1 benchmarks show otherwise.

Acceptance: individual units and groups cross obstacles and terrain costs in reproducible scenes, and are measured against the baseline.

## M2 — Movement and crowds (5–6 weeks)
- A movement module with a steering pipeline, spatial hash, separation, and obstacle avoidance.
- A formation module (slots and assignment) kept independent of navigation.
- Debug overlays for steering and formations.

Acceptance: groups move robustly through choke points at 1k units, measured against the baseline.

## M3 — Simulation world (6–8 weeks)
*Was M4; it moves ahead of native code so that native work targets measured hot paths.*
- `SimulationWorld` in C#: `EntityId` storage, fixed tick, staged pipeline, double-buffered snapshots (ADR-008, ADR-019).
- Batch commands, with selection, commands, vision, and the minimap reading from IDs.
- Presentation adapters for 3D (MultiMesh) and 2D (ADR-014).
- Vision computed on the grid.

Acceptance: 2k and 5k units in 3D and 2D demos, with a report against the reference hardware.

## M4 — Native core (6–8 weeks)
*Was M3.*
- CMake, godot-cpp, and GDExtension, with a Catch2 suite.
- Migrate only the hot paths identified by profiling in M1–M3, most likely flow fields, the spatial hash, steering, and movement integration.
- Equivalence tests between the C# and C++ backends.
- Prebuilt binaries for Windows and Linux (ADR-022).

Acceptance: the backends are equivalent within tolerance and show measured gains, with a 10k-unit report on the reference workload.

## M5 — Adapt gameplay modules (5–7 weeks)
- Port the existing combat, damage, vision, resources, construction, and minimap code to modules with in/outs and `EntityId`.
- Add squads and abilities (needed for the genre references in 09 §4).
- Assign each system a tier using 09 §1.

Acceptance: small genre demos, for example a base builder and a squad-based skirmish, built only from public modules.

## M6 — Editor experience and release (5–7 weeks)
- A debug dock, inspector plugins for definitions, validation warnings, and gizmos.
- Documentation, tutorials, and an API reference.
- A release pipeline and changelog, and a first `0.x` release on the Asset Library.

Acceptance: an external developer installs the addon and builds a prototype without reading its internals.

## Later, optional
- A graph editor for abilities and behaviours.
- macOS binaries.
- HPA* for large maps.
- ORCA avoidance, if M2 shows a need.
- Multiplayer (ADR-020).

## Cross-cutting
Every milestone needs: tests, a benchmark compared with the baseline, editor support for what it adds, documentation, and no undocumented breaking changes.
