# Initial Review of the Planning Package

> **Status (2026-12-11):** the owner answered the open questions. The decisions are recorded in `plan/08-architecture-decisions.md` (ADR-001 to ADR-025) and `plan/09-language-tiers-and-extensibility.md`, and the roadmap in `plan/06` is revised. The review below is kept as written.

Scope: a review of the plan documents, checked against the current repository (`main` @ `b366628`). This is not the full audit that `PROMPT_CLAUDE.md` asks for. Godot was not run.

## Verdict

The direction is sound: measure first, keep Nodes for gameplay, use batch APIs, and grow step by step. The main weaknesses are a few unresolved facts about the engine and language, a roadmap order that migrates to C++ before the data model exists, and no plan for how selection, commands and vision work with units that are not Nodes.

## What the repo actually is (facts that matter for the plan)

- About 1.9k lines of GDScript in `addons/rts_framework/`, organized as `core/`, `entities/` and `features/<feature>/`. No C#, no C++, no tests.
- Movement: one `NavigationAgent3D` per unit, driven from `UnitEntity._physics_process` (`entities/unit_entity.gd`). Godot avoidance goes through `velocity_computed`, plus custom stuck prevention and rotation smoothing. Navigation is a navmesh, not a grid.
- Commands: `CommandManager` raycasts every frame and broadcasts string commands with `call_group("team_N_selected", ...)`.
- Selection: `SelectionManager._get_units_in_rect` loops over `get_nodes_in_group("units")` and projects each unit to the screen.
- Vision: `VisionManager` creates, per revealing unit, two `DynamicCircle2D` nodes (fog `SubViewport` and its container) plus one cylinder shape in a shared `Area3D`, all synced every physics frame.
- Combat, damage, resources, construction queue, minimap and state machine already exist in early form.

## Inconsistencies

1. **Engine version is not pinned.** The plan says "Godot 4". `project.godot` declares `4.4`, CI uses the `barichello/godot-ci:4.3` image, and the local editor is 4.8 mono. Pick one minimum version and align CI before anything else.
2. **C# is never considered.** `project.godot` has a `[dotnet]` section and the editor is the mono build, yet the plan only weighs GDScript against C++. C# is a cheaper middle tier for hot paths (no CMake, no godot-cpp, no per-platform binaries), but it adds the .NET runtime and has historically had limited web export support (verify for 4.8). Either add an ADR that compares C# with C++ GDExtension, or drop the `[dotnet]` section and use the standard editor.
3. **The target structure conflicts with the repo layout.** The plan proposes `components/` and `systems/<x>/`. The repo groups code by feature (`features/<x>/`), which `docs/STRUCTURE.md` documents. Extend `features/` rather than adding a parallel tree.
4. **"2D vs 3D" is listed as open, but it is already decided.** Everything is 3D (Jolt, `NavigationAgent3D`, `Vector3` in the SoA sketch). Close it as "3D world, 2D grid for navigation and vision".
5. **M5 "Gameplay Systems" reads like new work.** Combat, health, vision, resources and construction already exist. M5 should be about adapting and hardening them, which affects its estimate.
6. **The roadmap contradicts its own principle.** "Benchmark before optimizing" is a principle, yet benchmark scenes come last in the recommended vertical slice. M3 (Native) comes before M4 (data-oriented simulation), so the batch API would be designed before the data model it serves.
7. **The prompt forbids commits** while the deliverables are files. That is fine for the audit phase, but say explicitly where the reports go (for example `docs/planning/reports/`).

## Gaps

- **Units without Nodes have no interface to the rest of the game.** Selection (group scans and raycasts against colliders), commands (`call_group`), vision (one circle node per unit) and the minimap all assume each unit is a Node. The plan needs a section on how these address `EntityId`-based units: picking through the spatial index, commands carrying ID lists, and vision computed on a grid.
- **There is no baseline for the current navigation backend.** The existing `NavigationAgent3D` path should become `GodotNavigationBackend` and be benchmarked first (100 to 2k units), so that every later decision is compared against it.
- **Navmesh and grid authoring.** Flow fields need a grid, but the maps are navmesh-based. The plan does not say who builds the grid (baked from collision, or from the navmesh), how dynamic obstacles such as buildings update it, or what editor tooling is needed.
- **The 10k target has no reference unit or hardware.** Define a reference workload (for example: move, separation, simple targeting, no skeletal animation) and a reference machine before M4, otherwise the acceptance criterion cannot be tested.
- **The determinism and multiplayer decision is deferred too long.** If lockstep is ever in scope, it constrains float use, update order and the threading model in M1 to M4. Decide "yes", "no" or "not before v1" early.
- **Test framework.** There are no tests today. Choose GUT or GdUnit4 in M0 and check that it supports the pinned Godot version.
- **API compatibility.** There is no stated public API or version yet. Declare what is public (entities, components, signals, command strings) before refactoring, and treat everything before 1.0 as `0.x` under SemVer.

## Risks

1. **Scope.** About 30 weeks for one developer, covering navigation, crowds, a native core, mass simulation, gameplay and release, is optimistic. Expect 1.5 to 2 times that, or cut M5 and M6.
2. **Two worlds.** Running Node-based and data-oriented units side by side doubles the integration surface (selection, combat, vision). Without a single ID and query layer, features will fork.
3. **Native build cost.** godot-cpp versions are tied to Godot minor versions, and the CI build matrix needs maintenance. That cost is real even before any measured performance gain.
4. **Premature data model.** Designing SoA and the batch API before profiling the real bottlenecks, which may be rendering or physics rather than navigation, risks optimizing the wrong layer.
5. **Vision may be the first scaling wall** (hypothesis). It does per-unit node work every frame (three nodes per unit). The baseline should measure vision and navigation cost separately before reprioritizing.

## Suggested changes to the plan

- Add **M0.5, a baseline**: a stress scene with the current units at 100, 500, 1k and 2k, with simulation and render timings split. It needs no new architecture.
- Reorder to **M1 Navigation, then M2 Movement, then M4 SimulationWorld in GDScript, then M3 Native**. Migrate only the hot paths the GDScript world proves slow.
- Add an **ADR for C# vs C++** and an **ADR for the Node-free entity interface** (selection, commands, vision).
- Change M5 to **"Adapt existing gameplay systems"**, scoped by what exists today.
- Pin the Godot version and fix the CI image as part of M0.
- Cut `PROMPT_CLAUDE.md`'s six deliverables to three for the first pass (audit with gap matrix, evolution plan, benchmark strategy). Fold the ADRs and target structure into the plan.
