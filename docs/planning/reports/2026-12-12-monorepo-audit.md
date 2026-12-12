# Cohors Monorepo Audit — 2026-12-12

## Scope and method

Reviewed the current main branch at commit 350109e6c3b18dc4d59e04b95e6ea9f716b2b468 using the repository tree, project configuration, workflow definitions, current runtime scripts, planning documents, GitHub milestones/issues/labels, and recent Actions runs.

This is a **source/configuration and GitHub governance audit**, not a runtime, performance, native-build, or console audit. No Godot editor, .NET build, CMake build, test suite, benchmark, or console export was executed as part of this review.

## Repository shape

Cohors is a monorepo with three product workspaces:

1. Framework/extension: addons/rts_framework/
2. Demo project: demo/
3. Documentation website: website/

Root docs/ contains internal planning and engineering documentation. Published customer-facing documentation is in website/content/docs/. The root project.godot currently hosts the Godot addon and demo.

## Verified current facts

- Root project declares Godot 4.4.
- .github/workflows/godot-ci.yml uses barichello/godot-ci:4.3 and runs Windows/Linux exports.
- export_presets.cfg contains Windows and Linux presets.
- project.godot contains a [dotnet] section, but there is no .csproj/C# project in the repository tree.
- No native C++/GDExtension/CMake scaffold, automated test suite, or benchmark suite is present.
- Website is a Next.js 16 / React 19 / Fumadocs workspace with Node 22.15.0 specified in CI.
- Website CI runs npm ci, typecheck, static build, and Pages deployment.
- Latest observed Actions runs on the audited main commit completed successfully for both legacy Godot export and website deployment. This does not establish Godot 4.8 .NET, test, native, or demo-boot readiness.
- Current addon code uses NavigationAgent3D movement in UnitEntity, per-frame raycast/selected-group dispatch in CommandManager, group iteration in SelectionManager, and per-revealing-unit vision nodes synchronized by VisionManager.
- Plugin custom-type registration in addons/rts_framework/plugin.gd is commented out; the current plugin entry point is effectively a no-op.
- Nine milestones and 71 execution issues are published and assigned. Task issue labels use tier:gdscript, tier:csharp, and tier:cpp where applicable. Current labels include type:feature and the area/supporting taxonomy; old standalone language labels are absent.
- Issue bodies include task-ID dependency text, but native GitHub blocked-by/blocking relationships were not verified. Some issue bodies summarize rather than fully reproduce the canonical task scope and acceptance criteria.

## Key gaps and recommendations

### Immediate planning / governance

1. Reconcile all 71 issue bodies against the canonical task files. Preserve complete acceptance criteria, scope exclusions, touchpoints, agent notes, and exact dependencies.
2. Create and verify native GitHub issue dependency relationships; task-ID text alone does not enforce ordering.
3. Keep the current label taxonomy documented in execution/README.md. GitHub milestones, not milestone labels, represent milestone grouping.
4. Define workspace ownership and change rules, path-aware CI, and whether framework, demo, and website versions/releases move together.
5. Update remaining contributor-facing documentation to describe the monorepo rather than an addon-only repository.

### M0 toolchain and CI

1. Pin and validate Godot 4.8 .NET and export templates as specified by ADR-015.
2. Align project.godot, CI container/toolchain, export templates, and build commands. The current 4.4 project / 4.3 CI mismatch is an immediate inconsistency.
3. Add .NET build, headless editor import, GdUnit4, and demo boot checks.
4. Add the 2D demo and require both 2D and 3D demo boots.
5. Keep website CI independent but path-aware; include relevant checks for cross-workspace changes.
6. Add native build/test gates when M0/M2 create the CMake/godot-cpp scaffold.

### Technical audit still required

- Run the pinned engine and inspect actual editor/runtime errors.
- Validate addon installation from a clean consumer project.
- Profile navigation, movement, selection, commands, vision, physics, rendering, allocations, memory, and GC.
- Record p50/p95/p99 against approved budgets in plan/10.
- Validate 2D/3D parity, navigation baking, dynamic obstacle invalidation, and movement lifecycle regressions.
- Validate .NET multi-assembly export, native desktop toolchains, and console feasibility.
- Complete public API inventory and compatibility/deprecation mapping.

## Product issues intentionally kept separate

- #14 construction placement/UI/worker assignment remains outside M6-05 backend production queue scope.
- #21 generic StateMachine transition payloads are not included in the current state-machine contract.
- #46 Path3D authoring tool is not committed to current editor scope.
- #48 new-unit movement regression remains open until reproduced or covered by an equivalent passing regression test.

## Overall assessment

The M0–M7 architecture and 71-task backlog cover the major planned framework capabilities. No new large milestone is recommended based on this audit. The immediate work is to make the monorepo toolchain and CI coherent, finish GitHub traceability, and complete runtime/performance validation as milestone work produces the required infrastructure.

See [the live audit checklist](../plan/07-audit-checklist.md), [execution backlog](../execution/README.md), and [monorepo structure](../../STRUCTURE.md).
