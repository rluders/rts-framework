# 06 — Roadmap

> **Status:** this page is the grouped roadmap. The authoritative milestone and task breakdown is
> [`11-execution-plan.md`](11-execution-plan.md) and [`../execution/`](../execution/README.md). The
> headings below group work differently; use the mapping in `11` when creating issues. In particular,
> the execution plan separates contracts (M1), navigation (M2), movement (M3), simulation (M4), vision
> (M5), gameplay (M6), and editor/release (M7).

Milestones are defined by deliverables, tests, and acceptance criteria, not calendar estimates. The project is developed incrementally and autonomously with AI assistance; sequencing and dependencies matter, dates do not. Each milestone ends with a demonstrable vertical slice and a comparison against the budgets in `10-performance-budgets.md` (ADR-026).

## M0 — Foundation
- Upgrade to Godot 4.8 .NET: update `project.godot` and align the CI image (ADR-015).
- Add the C# project (`.csproj`) and `dotnet build` in CI.
- Set up GdUnit4 for GDScript and C# (ADR-021).
- Declare the public API and adopt `0.x` versioning (ADR-023).
- Add a module registry with in/out declarations and an `EventChannel` Resource (ADR-012, ADR-013).
- Add `EntityId` and a registry that covers the existing Node units (ADR-016).
- Add a 2D demo and a 3D demo that exercise the same simulation and gameplay API (ADR-014).
- Add a benchmark harness that splits simulation and render timings.
- Add the provisional performance budgets from `10-performance-budgets.md` (ADR-026).

Acceptance: the project opens on 4.8 .NET, CI runs GDScript and C# tests, the existing demo still works, a module can be declared and validated, and the 2D and 3D demos run from the same framework code. Inspector wiring is completed later (execution M1-05 and M7-01).

## M0.5 — Baseline and budgets
- Separate workloads at 100, 500, 1k, and 2k: legacy 3D units with `NavigationAgent3D` and synthetic
  2D benchmark units with `NavigationAgent2D` and workload-only movement.
- Timings measured separately for navigation, vision, selection, physics, animation, rendering, memory, and managed allocations.
- p50/p95/p99 for frame time and simulation tick.
- A reference unit workload, reference hardware, and reference OS/driver recorded.
- Confirm or revise the performance budgets and freeze the attribution rule in `10-performance-budgets.md`.

Acceptance: a reproducible report exists and the approved metric values are recorded. Every later milestone is compared against it.

## M1 — Navigation
- A chunked `NavigationWorld` grid, baked in the editor from collision and navmesh, with per-chunk obstacle updates (ADR-017).
- Navigation profiles, a cost field, Dijkstra, A*, flow fields, and a cache.
- The existing navmesh path wrapped as `GodotNavigationBackend`, with 2D and 3D adapters from day 0 (ADR-014).
- Grid, flow-field, and path overlays in the editor.
- Initial implementation in C# so the data model and public API can be validated quickly. The known heavy kernels (grid queries, A*/Dijkstra, flow fields, spatial hash, steering, batch updates) are C++ targets; they migrate within the milestone that introduces them after the C# interim and equivalence tests (execution M2-09/M2-10, M3-04/M3-05, M5-02), not in a separate phase (ADR-001, ADR-026). C# is the interim phase, not the final tier.
- Batch APIs for path and grid queries (ADR-009).

Acceptance: individual units and groups cross obstacles and terrain costs in reproducible 2D and 3D scenes, and are measured against the baseline and the approved budgets.

## M2 — Movement and crowds
- A movement module with a steering pipeline, spatial hash, separation, and obstacle avoidance.
- A formation module (slots and assignment) kept independent of navigation; formation logic is a C# medium-tier candidate.
- 2D and 3D presentation adapters and debug overlays for steering and formations.
- Profiling that confirms or changes the provisional tier choices (ADR-026).

Acceptance: groups move robustly through choke points in 2D and 3D with the initial C# backend.
The 1k native crowd check follows the roadmap M4 ports (execution M3-09).

## M3 — Simulation world
*Was M4; it follows navigation and movement. Each of those milestones ports its known heavy kernels
after the C# interim, so the simulation starts from measured interfaces rather than waiting for a
separate native phase.*
- `SimulationWorld` in C#: `EntityId` storage, fixed tick, staged pipeline, double-buffered snapshots (ADR-008, ADR-019).
- Batch commands, with selection, commands, vision, and the minimap reading from IDs.
- 2D and 3D presentation adapters (MultiMesh for both) (ADR-014).
- Define the integration point for grid vision; the vision backend lands in execution M5.
- Measure the C# tick and storage (execution M4-08) and report the C# demo results (M4-09) before
  starting the native scaffold and ports. Use the budget results to schedule any tick or storage port.

Acceptance: 2k and 5k units in 2D and 3D demos, with a report against the reference hardware and the approved budgets.

## M4 — Native core
*Was M3. The scaffold and the first ports are scheduled with the milestones that need them:
execution M2-08 to M2-10 (grid, A*/Dijkstra, flow fields), M3-04 and M3-05 (spatial hash,
steering/crowd), and M5-02 (grid vision). This group covers the shared native build and the
equivalence/benchmark discipline; it is not a separate phase after simulation.*
- CMake, godot-cpp, and GDExtension, with a Catch2 suite (ADR-002, ADR-003).
- Migrate the known heavy kernels after their C# interim and equivalence tests: grid queries,
  A*/Dijkstra, flow fields, spatial hash, steering/crowd, and batch movement.
- Migrate any additional hot paths identified by profiling in M1–M3.
- Equivalence tests between the C# and C++ backends.
- Per-platform native builds; release packaging for Windows, Linux, and macOS, plus console packaging through the engine's supported path (ADR-022), is completed in execution M7-04.

Acceptance: the backends are equivalent within tolerance and show measured gains on the reference workload.

## M5 — Gameplay modules
- Port the existing combat, damage, vision, resources, construction, and minimap code to modules with in/outs and `EntityId`.
- Add squads and abilities (needed for the genre references in 09 §4).
- Assign each system a tier using 09 §1; record any migrations.
- C# gameplay rules with C++ hot paths behind the same public API.
- 2D and 3D demos for each adaptation.

Acceptance: small genre demos, for example a base builder and a squad-based skirmish, built only from public modules and running in 2D and 3D.

## M6 — Editor experience and release
- A debug dock, inspector plugins for definitions, validation warnings, and gizmos.
- Documentation, tutorials, and an API reference.
- A release pipeline and changelog, and a first `0.x` release on the Asset Library.
- Desktop builds (Windows, Linux, macOS) and the console targets validated with the engine's console export path (ADR-022).
- A performance report at 5k and 10k units on the reference workload.

Acceptance: an external developer installs the addon and builds a prototype without reading its internals, on desktop and at least one console target where engine support allows.

## Cross-cutting
Every milestone needs: tests, a benchmark compared with the baseline and the budgets in `10-performance-budgets.md`, editor support for what it adds, documentation, no undocumented breaking changes, and the existing demo passing as a regression.

## Later, optional
- A graph editor for abilities and behaviours.
- HPA* for large maps.
- ORCA avoidance, if M2 shows a need.
- Multiplayer (ADR-020).
