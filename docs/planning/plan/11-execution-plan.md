# 11 — Execution, Migration, and Reimplementation Plan (Index)

Status: **proposed** on 2026-12-11. This is the short index. The detailed, per-milestone backlog is in
[`../execution/`](../execution/README.md); that folder is the single source of truth for task IDs,
scope, dependencies, and acceptance criteria.

This plan operationalizes `06-roadmap-and-milestones.md` under the decisions in
`08-architecture-decisions.md` (ADR-001 to ADR-026), the tier rules in
`09-language-tiers-and-extensibility.md`, and the budgets in `10-performance-budgets.md`.

It is planning material only. It contains no code and does not change the addon.

## The rule that governs every task

**One task equals one GitHub issue equals one pull request.** A task has one observable behavior, adds
or updates its tests, and stays small enough for one agent session: roughly one to five files and at
most about 300 changed lines excluding generated files. If a task grows past that, it is split before
work starts.

Each issue is shaped so an autonomous workflow such as **Amaru Light** can claim it, run one
coding-agent session (Claude Code, Codex, OpenCode, IBM Bob, or similar), run the project checks, open
a pull request, and keep fixing it from review and CI until a human merges it. Amaru Light is an
agentic workflow, not a coding agent.

The full issue template, labels, contract catalog, event catalog, and Definition of Done are in
[`../execution/README.md`](../execution/README.md).

## Milestones

| Milestone | Detailed plan | Tasks | Goal | Exit criteria |
|---|---|---|---|---|
| M0 | [M0-foundation.md](../execution/M0-foundation.md) | 10 | Foundation and guardrails | Pinned .NET editor opens; CI builds .NET, imports, tests, exports; 2D demo boots |
| M0.5 | [M0.5-baseline.md](../execution/M0.5-baseline.md) | 4 | Baseline and budgets | Reproducible baseline and approved metric values recorded |
| M1 | [M1-contracts.md](../execution/M1-contracts.md) | 11 | Identity, events, modules | Entities have IDs; typed components; modules register; selection and commands use IDs |
| M2 | [M2-navigation.md](../execution/M2-navigation.md) | 11 | Navigation | Grid and navmesh backends, A*, Dijkstra, flow fields, native kernels, overlays |
| M3 | [M3-movement.md](../execution/M3-movement.md) | 9 | Movement, steering, crowd, formations | One movement source; native spatial index and steering; 1k crowd in budget |
| M4 | [M4-simulation.md](../execution/M4-simulation.md) | 9 | Simulation world and presentation | Fixed tick, snapshots, 2D/3D plus MultiMesh; 5k demo |
| M5 | [M5-vision.md](../execution/M5-vision.md) | 5 | Vision and minimap | Grid visibility backend; no per-unit vision nodes on the new backend; 2D/3D parity |
| M6 | [M6-gameplay.md](../execution/M6-gameplay.md) | 7 | Gameplay modules | Combat, economy, production, squads, abilities; genre demo |
| M7 | [M7-editor-release.md](../execution/M7-editor-release.md) | 5 | Editor, docs, release | Documented API, debug dock, `0.x` release, 5k/10k report |

Total: **71 tasks**, each one pull request. Milestone numbering in this document and the execution
folder supersedes the numbering in `06` (see the mapping below).

## Current-state feature inventory

The repository is Godot 4.4 with no `.csproj`, no C#, no C++, no tests, and no benchmarks. CI exports
Windows and Linux with `barichello/godot-ci:4.3`. The addon is 38 GDScript files, all 3D. The detailed
inventory is in [`../execution/README.md`](../execution/README.md) and in the per-milestone files; it is
not duplicated here.

Structural reimplementation drivers: no stable entity identity (Node groups and `call_group`), no
simulation/presentation split, per-unit navigation and vision nodes, no typed components, and no
tests or benchmarks. The current combat path is partly broken (component-name mismatch, invalid range
math), and vision processes revealing members of a scene-defined group, including Soldier3 in the demo.

## Sequencing

1. Complete M0, the M0.5 baseline, and the M1 contracts.
2. Build the C# navigation and movement backends (M2 and M3), then the C# simulation (M4).
   M4-08 and M4-09 record the simulation measurements before native work begins.
3. Start the native scaffold (M2-08), then the scheduled ports (M2-09, M2-10, M3-04, M3-05)
   and the native crowd check (M3-09). M5 and M6 reuse the earlier contracts and simulation;
   M7 completes the editor and release work. Task IDs retain their feature grouping.

The known heavy kernels listed in ADR-026 are required C++ targets. For other systems, use
the simulation measurements and the attribution rule in [plan/10](10-performance-budgets.md) to choose the final tier.
Start a native port only after its C# interim is available. Equivalence tests may be added
with the port and must pass before it merges. Docs, demos, and editor work can run in parallel
once their prerequisites are available.

## Mapping to the existing roadmap and ADRs

| This plan | `06-roadmap-and-milestones.md` | Governing decisions |
|---|---|---|
| M0 | M0 | ADR-001, ADR-015, ADR-021, ADR-023, ADR-024 |
| M0.5 | M0.5 | ADR-026 |
| M1 | contracts extracted from M0 and M3 | ADR-012, ADR-013, ADR-016 |
| M2 | M1 plus navigation ports from M4 | ADR-005, ADR-006, ADR-007, ADR-017, ADR-018 |
| M3 | M2 plus movement ports from M4 | ADR-007, ADR-009, ADR-010, ADR-014 |
| M4 | M3 | ADR-008, ADR-011, ADR-019 |
| M5 | M3 (grid vision) and M5 (vision/minimap modules), plus the M4 native core for the C++ vision kernel | ADR-014, ADR-017 |
| M6 | M5 | ADR-012, ADR-016 |
| M7 | M6 | ADR-013, ADR-022, ADR-023 |

## Open decisions before execution

1. **Engine pin.** Confirm the Godot 4.8 .NET editor and export templates are available. The matching
   `Godot.NET.Sdk` **4.8.0** is published on NuGet as of 2026-12-11. If the editor is not available,
   stop and amend ADR-015 to the latest available 4.x .NET release before writing toolchain files.
2. **Issue publication.** Create the GitHub milestones and issues from the per-milestone files. Every
   issue is one PR and carries the labels defined in `../execution/README.md`.

Milestone numbering is settled: M0 to M7 in this document and in `../execution/` are authoritative,
and `06-roadmap-and-milestones.md` is retained as the grouped roadmap with the mapping above.
