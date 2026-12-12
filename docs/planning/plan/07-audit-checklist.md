# 07 — Repository Audit Checklist

Audit snapshot: **2026-12-12**, against main at commit 350109e6c3b18dc4d59e04b95e6ea9f716b2b468.

This checklist separates source/configuration inspection from executable validation. A checked item records inspection or verification; it does not mean a future milestone acceptance criterion has passed.

Legend:
- [x] Inspected or verified from current repository / GitHub evidence.
- [~] Partially inspected; remaining work is called out.
- [ ] Not yet verified or requires implementation / runtime evidence.

## 1. Monorepo, repository, and build

- [x] Confirmed monorepo workspaces: website, Godot framework/extension, and demo project.
- [x] Inventoried top-level directories and workspace boundaries.
- [x] Framework addon is under addons/rts_framework/.
- [x] Demo is under demo/, including game.tscn, scenes, scripts, assets, and materials.
- [x] Website is under website/, using Next.js/Fumadocs, localized docs content, and npm lockfile.
- [x] Root project.godot loads the addon and demo and enables the editor plugin.
- [x] Root project declares Godot 4.4.
- [x] Godot export workflow uses barichello/godot-ci:4.3; this does not match the project declaration and must be aligned in M0.
- [x] Project has a [dotnet] section but no .csproj or C# source project.
- [x] No native/ directory, CMake project, or godot-cpp integration exists yet.
- [x] Windows and Linux export presets exist.
- [~] Latest observed legacy Godot export workflow succeeded, but it does not validate the planned Godot 4.8 .NET toolchain.
- [x] Website workflow runs Node 22.15.0, npm ci, typecheck, static build, and GitHub Pages deployment.
- [x] Latest observed website deployment and Godot export workflows completed successfully on the audited main commit.
- [x] No automated test or benchmark suite is present in the current tree.
- [ ] Validate Godot 4.8 .NET editor, export templates, SDK, and CMake in the actual development/CI environment.
- [ ] Add CI coverage for .NET build, headless editor import, tests, native build/tests, and required demo boot checks as tooling is introduced.
- [ ] Run pinned engine, .NET build, tests, native tests, and both demo boot checks in a matching environment.
- [ ] Confirm console export paths and per-console .NET/GDExtension support; no console validation evidence is present.

## 2. Monorepo boundaries and ownership

- [x] Website is independently built from website/; published content lives in website/content/docs/.
- [x] Framework code is a Godot addon under addons/rts_framework/.
- [x] Demo game content lives in demo/ and consumes the addon from the root Godot project.
- [x] Root docs/ contains internal development documentation, planning, tutorials, and structure notes; it is distinct from published website content.
- [x] Replaced the stale hypothetical addon-only structure guide with the actual monorepo layout.
- [~] Workspace boundaries are now documented, but root contributor guidance and automation must remain synchronized.
- [ ] Decide and document cross-workspace change rules, ownership, and release/versioning policy.
- [ ] Add path-aware CI so website-only changes do not needlessly run engine exports, while framework/demo changes run relevant Godot checks.
- [ ] Define how website documentation is versioned against framework releases and how examples stay in sync.

## 3. Framework architecture

- [x] Mapped core scripts: BaseComponent, BaseManager, Raycaster, RTSController, and Signals.
- [x] Mapped entities: BaseEntity, UnitEntity, BuildingEntity, and ResourceEntity.
- [x] Mapped feature areas: camera, combat, command, construction, resource, selection, state_machine, and vision.
- [x] Identified editor plugin entry point and configuration.
- [x] Confirmed plugin custom-type registration is commented out; plugin entry point is effectively a no-op.
- [x] Inspected selection, command, movement, and vision runtime paths from source.
- [~] Identified early-form combat, economy, production/construction, and minimap features; behavioral review and regression coverage remain for implementation tasks.
- [x] Identified public-facing scripts, signals, exported properties, scenes, resources, and autoloads as compatibility-sensitive surfaces.
- [ ] Complete formal public API inventory and compatibility/deprecation map before replacing those surfaces.
- [ ] Validate module registration, third-party extension points, and editor UX against the accepted architecture.
- [ ] Run dependency/cycle analysis after M1 contracts exist.

## 4. Runtime paths and performance hypotheses

- [x] Movement: UnitEntity owns a NavigationAgent3D, drives it from _physics_process, and receives avoidance velocity callbacks.
- [x] Commands: CommandManager raycasts in _process and dispatches string commands through selected-unit groups.
- [x] Selection: box selection iterates the units group and projects unit positions to screen coordinates.
- [x] Vision: VisionManager creates per-revealing-unit visual/physics nodes and synchronizes them during physics processing.
- [x] Identified per-unit callbacks, node/group scans, repeated raycasts, and per-unit vision nodes as source-level cost candidates.
- [ ] Profile allocations, nested loops, physics, animation, rendering, memory, and managed allocations/GC.
- [ ] Record p50/p95/p99 against approved budgets in plan/10-performance-budgets.md.
- [ ] Do not call source-level candidates measured bottlenecks until profiling supports it.

## 5. Navigation and movement

- [x] Current runtime navigation is Godot NavigationServer/NavigationAgent3D based; current demo is 3D.
- [x] No implemented chunked navigation grid, A*/Dijkstra implementation, flow-field backend, or native spatial index exists in the current tree.
- [x] Existing movement includes stuck prevention, rotation smoothing, and passive movement tracking.
- [ ] Inspect and benchmark current navmesh behavior, costs, invalidation, and shared-destination behavior under M0.5.
- [ ] Validate grid baking from collision/navmesh and dynamic obstacle revision behavior in M2.
- [ ] Validate 2D and 3D navigation parity with actual demo scenes.
- [ ] Validate target reach/tolerance, obstacle tunneling, exactly-once completion, and stuck recovery in tests.

## 6. C# and native readiness

- [x] ADRs define GDScript, C#, and C++20/GDExtension tiers and required heavy-kernel targets.
- [x] Repository currently has no C# project, native core, GDExtension adapter, or CMake build.
- [x] Repository currently has no test suite; planned frameworks are GdUnit4 and Catch2.
- [ ] Validate Godot 4.8 .NET, multi-assembly build/export, and GdUnit4 compatibility in M0.
- [ ] Validate godot-cpp/GDExtension build against the pinned Godot minor version.
- [ ] Validate no-Godot-types native domain boundary, ownership, batch marshalling, and equivalence tests.
- [ ] Validate desktop cross-platform native builds before promising binary coverage.
- [ ] Validate console-specific toolchains and dependencies before committing to console support.

## 7. Website and documentation

- [x] Website is a Next.js 16 / React 19 / Fumadocs workspace under website/.
- [x] Website scripts include dev, build, start, and typecheck.
- [x] Published documentation is under website/content/docs/; internal planning is under docs/planning/.
- [x] GitHub Pages workflow builds and deploys the website; latest observed run succeeded.
- [x] Root README still describes the project primarily as a Godot addon and advertises Godot 4.4; it needs a monorepo/product-structure refresh.
- [x] Updated docs/STRUCTURE.md to describe the actual three-workspace repository.
- [ ] Review public website docs against current framework behavior and release/version policy.
- [ ] Add cross-links between root README, website documentation, framework addon, and demo setup.
- [ ] Establish documentation checks for broken internal links and stale API examples.

## 8. Product scope, compatibility, and release

- [x] ADR-014 sets 2D and 3D as day-one requirements.
- [x] ADR-022 targets desktop and consoles; browser and mobile are out of scope.
- [x] ADR-023 defines SemVer and a 0.x pre-1.0 public API policy.
- [x] ADR-024 defines the framework/native/C# layout; monorepo workspace directories are now documented.
- [x] Legacy issues #14, #21, #46, and #48 remain separately tracked as unresolved or intentionally outside current scope.
- [ ] Define independent version/release policy for framework addon, website, and demo, or explicitly state that they ship together.
- [ ] Validate install/upgrade experience from a clean Godot project and a consumer project, not only the in-repository demo.
- [ ] Complete desktop release packaging and console feasibility evidence before making platform support claims.

## 9. GitHub execution governance

- [x] Nine milestones (M0, M0.5, M1–M7) exist.
- [x] All 71 execution task issues exist and are assigned to intended milestones.
- [x] Current label taxonomy includes type:feature, tier:gdscript, tier:csharp, tier:cpp, area labels, and supporting labels.
- [x] Old standalone language labels (GDScript, C#, C++) are no longer in the current repository label list.
- [x] Milestone grouping uses GitHub milestones, not milestone:* labels.
- [~] Task descriptions contain declared task-ID dependencies, but native GitHub issue dependency relationships have not been verified/created.
- [~] Some issue bodies are shorter summaries than canonical task files; reconcile them before autonomous execution.
- [ ] Link every issue dependency using GitHub native blocked-by/blocking relationships where supported, and verify the graph.
- [ ] Reconcile issue bodies against source tasks, preserving scope, exclusions, touchpoints, agent notes, and all acceptance criteria.
- [ ] Add issue/PR templates enforcing linked issue, tier, contracts/events, tests, benchmark evidence, demo proof, compatibility, and rollback.
- [ ] Add path/workspace labels or ownership only if they materially improve triage; avoid overlapping taxonomies.

## 10. Audit conclusion and next gates

The source-level audit is sufficient to begin M0 planning, but it is **not a completed runtime/performance audit**. Cohors is a monorepo with a website, framework addon, and demo project. Website CI is currently validated; the Godot pipeline is not aligned with the target Godot 4.8 .NET toolchain and only performs legacy exports.

Before M0 is considered complete:
1. Pin and validate Godot 4.8 .NET and its export templates.
2. Add .NET build, headless import, tests, and demo boot checks to CI.
3. Create the 2D demo and require both demo boot checks.
4. Verify plugin and framework installation flow.
5. Keep website CI independent but run it for website changes.
6. Record the baseline and performance budgets in M0.5; do not claim performance targets before measurement.

This checklist records repository evidence as of the audit snapshot. Re-run it after monorepo build/CI foundation changes and at release gates.
