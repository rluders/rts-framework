# M0 — Foundation and Guardrails — Execution Plan

Goal: a pinned, testable, CI-enforced baseline that still runs the current addon.

Exit criteria: the pinned .NET editor opens the project; `dotnet build` succeeds in CI; the project
imports headless; the test runner executes; Windows and Linux exports are produced; the existing 3D
demo still boots; a 2D demo boots.

This milestone is infrastructure and contracts only. No gameplay is rewritten here.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M0-01 | Pin the engine and align project configuration | config | S | — |
| M0-02 | Add the C# project and an interop probe | C# | M | M0-01 |
| M0-03 | Make CI build .NET, import headless, and export desktop | infra | M | M0-02 |
| M0-04 | Add GdUnit4 for GDScript and C# with smoke tests | infra | M | M0-03 |
| M0-05 | Add the benchmark harness skeleton | infra | M | M0-03 |
| M0-06 | Reconcile documentation with the real directory tree | docs | S | — |
| M0-07 | Restore plugin custom-type registration | GDScript | M | M0-06 |
| M0-08 | Add the spatial adapter contract with 2D and 3D implementations | GDScript | M | — |
| M0-09 | Add the 2D demo skeleton | GDScript | M | M0-08 |
| M0-10 | Add the dimension-aware input and raycast seam | GDScript | M | M0-08, M0-09 |

Ordering: M0-01 → M0-02 → M0-03 → M0-04/M0-05 in parallel. M0-06 → M0-07 can run any time after
M0-02. M0-08 → M0-09 → M0-10 can run in sequence alongside the CI track.

---

## M0-01 — Pin the engine and align project configuration

**Goal:** the project declares one explicit Godot .NET version, and all configuration files agree on it.

**In scope**
- Confirm the exact Godot `4.8` stable **.NET** editor build, its export templates, and
  `Godot.NET.Sdk/4.8.0` are published. Record the exact download names and checksums.
- Update `project.godot` `config/features` from `4.4` to the pinned version. Keep `Forward Plus`.
- Verify the 3D physics engine (`Jolt`) and the default 2D physics engine are supported by the pin.
- Review `export_presets.cfg` for Windows and Linux; keep the `dotnet/*` options; remove empty custom
  template paths only if they produce warnings.
- Record the pin in ADR-015. If the .NET build is not available, stop and amend ADR-015 to the latest
  available `4.x` .NET release before changing any toolchain file.

**Out of scope**
- Installing the editor on developer machines.
- CI changes (M0-03), macOS or console presets (M7-04), C# project creation (M0-02).
- Any script, scene, or input-map change.

**Part / tier:** build and configuration; no language tier.

**Feature slice:** the pinned .NET editor opens the project and runs the existing 3D demo.

**Contracts / events:** none.

**Touchpoints:** `project.godot`, `export_presets.cfg`, `docs/planning/plan/08-architecture-decisions.md`
(ADR-015 only), `docs/planning/plan/10-performance-budgets.md` (engine-build field only).

**Acceptance / tests**
- [ ] The pinned editor opens the project with no upgrade or missing-feature errors.
- [ ] `godot --headless --editor --quit` exits with code 0 on the pinned build.
- [ ] Windows and Linux presets validate once the matching export templates are installed.
- [ ] The existing 3D demo boots and can select and move a unit. Known pre-existing runtime warnings
      are recorded in the PR, not fixed here.
- [ ] ADR-015 states the exact editor build and SDK version.

**Depends on:** none.

**Size:** S.

**Agent notes:** edit `project.godot` through the editor where possible; the file is order-sensitive.
Do not commit `.godot/`. Do not silently downgrade: if the pin is unavailable, amend the ADR and say
so in the PR. The current project is `4.4` with a `dotnet` section but no C# project, so the editor
may offer to create one; decline here.

---

## M0-02 — Add the C# project and an interop probe

**Goal:** a minimal C# assembly builds with the pinned .NET SDK and is callable from GDScript.

**In scope**
- Add one root C# project using the `Godot.NET.Sdk` version recorded in ADR-015 (4.8.0 unless M0-01
  amended it), with the target framework required by that SDK (verify against the SDK documentation;
  do not guess).
- Align the project file name and `project/assembly_name`; prefer `RTSFramework` without a space.
- Add one `[GlobalClass]` C# node (for example `FrameworkInteropProbe`) with one pure method that
  returns a deterministic value.
- Add one GDScript test scene or script that instantiates the probe and asserts the value.
- Add C# build artifacts to `.gitignore`: `bin/`, `obj/`, `*.csproj.user`, and the Godot C# temp
  folders not already covered.
- Document the local build command in the root README.

**Out of scope**
- Moving gameplay scripts to C# (starts in M1 and M3).
- C# module assemblies, source generators, or NuGet dependencies.
- CI (M0-03).

**Part / tier:** build; C# medium tier.

**Feature slice:** a GDScript caller invokes a C# node and receives a value, proving the interop path.

**Contracts / events:** C# interop boundary only; no catalog ID.

**Touchpoints:** `RTSFramework.csproj`, `addons/rts_framework/dotnet/` (probe and assembly sources),
`tests/` (interop test), `.gitignore`, root `README.md`, `project.godot` (assembly name only).

**Acceptance / tests**
- [ ] `dotnet build` succeeds from a clean checkout with the pinned SDK.
- [ ] The editor imports the project and shows the C# node without script errors.
- [ ] Headless GDScript test calls the probe and asserts its return value.
- [ ] No generated `bin/`, `obj/`, or editor cache is staged.

**Depends on:** M0-01.

**Size:** M (four to five files).

**Agent notes:** Godot expects the C# project at the project root; source files may live under
`addons/rts_framework/dotnet/`. Keep the probe free of scene-tree dependencies so it can also run
under a plain `dotnet test` later. If the SDK requires a newer .NET runtime than the development
host, record the required runtime in the PR and M0-03.

---

## M0-03 — Make CI build .NET, import headless, and export desktop

**Goal:** CI proves that a clean checkout builds the C# assembly, imports the project, and exports
Windows and Linux desktop builds.

**In scope**
- Replace the `barichello/godot-ci:4.3` job with a pinned .NET-capable toolchain.
- Install the pinned Godot .NET editor, matching export templates, and the .NET SDK, with caching.
- Run `dotnet build` before import.
- Run a headless import (`--headless --editor --quit` or the pin's equivalent) and fail on errors.
- Export the Windows and Linux presets; upload artifacts.
- Keep the workflow running on pull requests and `main`.
- Document the CI layout and local reproduction commands in `docs/ci.md` or the root README.

**Out of scope**
- Tests (M0-04), benchmarks (M0-05), macOS, consoles, code signing, release tagging.
- Running the demo scenes; headless import is enough for M0.

**Part / tier:** build and infrastructure; no gameplay tier.

**Feature slice:** a red/green CI status that reflects real .NET builds and desktop exports.

**Contracts / events:** none.

**Touchpoints:** `.github/workflows/`, `docs/ci.md` or `README.md`, `export_presets.cfg` (only if the
preset needs a dotnet option), `.gitignore`.

**Acceptance / tests**
- [ ] CI fails when `dotnet build` fails.
- [ ] CI fails when the project cannot import headless.
- [ ] CI produces Windows and Linux artifacts on a passing run.
- [ ] A cold run and a cached run both succeed.
- [ ] Workflow pins every downloaded tool by version and checksum where the publisher provides one.

**Depends on:** M0-02.

**Size:** M.

**Agent notes:** the `barichello/godot-ci` image family does not provide the .NET build at the pinned
version; verify before choosing an image. If no image exists, download the editor and templates in a
setup script. The editor download names differ per platform; keep the setup script explicit instead
of guessing URLs. Cache keyed by engine version, template version, and SDK version.

---

## M0-04 — Add GdUnit4 for GDScript and C# with smoke tests

**Goal:** one test command runs GDScript tests and C# tests locally and in CI.

**In scope**
- Add the test framework addon at a pinned version that supports the pinned Godot .NET release.
- Add one GDScript smoke test that loads an existing script or scene.
- Add one C# smoke test covering pure logic (the interop probe or an `EntityId` placeholder).
- Add a CI job that runs both suites headless and publishes the result.
- Document the local command and the minimum test layout.

**Out of scope**
- Rewriting code to be testable; tests target what already exists or the M0 probe.
- Coverage gates, mutation testing, or performance tests.

**Part / tier:** test infrastructure; GDScript and C#.

**Feature slice:** a failing assertion in either language turns CI red.

**Contracts / events:** test runner only; no catalog ID.

**Touchpoints:** `addons/gdUnit4/` or the chosen runner, `tests/gdscript/`, `tests/csharp/`,
`.github/workflows/`, `README.md`.

**Acceptance / tests**
- [ ] The GDScript smoke test passes locally headless.
- [ ] The C# smoke test passes locally.
- [ ] CI runs both suites and fails on an assertion failure.
- [ ] The versions of the runner, engine, and SDK are recorded.

**Depends on:** M0-03.

**Size:** M.

**Agent notes:** verify the runner's Godot 4.8 and C# support before committing to it. GdUnit4 is
distributed as an addon; NuGet IDs for its C# package are not guaranteed. If C# support is missing,
use the runner for GDScript and a separate `dotnet test` project for pure C# logic, and record the
split. Do not add a test dependency that cannot run on Windows, Linux, and macOS.

---

## M0-05 — Add the benchmark harness skeleton

**Goal:** a headless runner can execute a scenario and write a machine-readable report with separate
frame and simulation timings.

**In scope**
- Add `benchmarks/` with a runner entry point callable from the command line.
- Define the report schema (versioned JSON): engine build, git commit, scenario ID, dimension, unit
  count, seed, warm-up, measured runs, frame p50/p95/p99, tick p50/p95/p99, per-system timings,
  memory, and notes.
- Add one trivial smoke scenario (for example fixed-step empty ticks) to prove the pipeline.
- Add a Markdown renderer for the same data.
- Document how to run it headless and where reports are written.
- Declare the `IBenchmarkScenario` shape as C-20 in the planning docs; the full contract can be
  implemented in GDScript first and mirrored later.

**Out of scope**
- The reference workloads and unit counts (M0.5-01).
- Baseline measurement (M0.5-02), thresholds (M0.5-03), CI gating (M0.5-04).
- Profiler integrations beyond `Performance` and explicit timers.

**Part / tier:** performance infrastructure; GDScript now, C# and C++ adapters later.

**Feature slice:** `godot --headless` runs a scenario and emits `report.json` plus `report.md`.

**Contracts / events:** C-20 (`IBenchmarkScenario`, `BenchmarkReport`).

**Touchpoints:** `benchmarks/`, `tests/` (schema test), `.github/workflows/` only if a smoke run is
added, `docs/planning/plan/10-performance-budgets.md` (schema reference only).

**Acceptance / tests**
- [ ] A clean checkout can run the smoke scenario headless.
- [ ] The JSON validates against the documented schema.
- [ ] Frame and tick timings are separate fields and never summed.
- [ ] A failing scenario exits non-zero.
- [ ] The Markdown report renders without external tooling.

**Depends on:** M0-03.

**Size:** M.

**Agent notes:** use monotonic time and discard warm-up samples. Record the Godot build string and
the git commit, because a report without them is not reproducible. Do not make the runner depend on
the editor UI. Keep the schema additive so M0.5 can add fields without breaking consumers.

---

## M0-06 — Reconcile documentation with the real directory tree

**Goal:** documentation and plugin comments no longer point at directories that do not exist.

**In scope**
- Rewrite `docs/STRUCTURE.md` from the actual `addons/rts_framework/{core,entities,features}` tree.
- Fix the root `README.md` and documentation indexes so links resolve.
- Add a deprecation banner to the stale `docs/components/`, `docs/managers/`, and `docs/states/`
  areas, pointing to the real `features/<module>` locations. Do not delete them in this task.
- Record the current runtime warnings and dead signal connections observed in the demo, so later
  tasks have a baseline.
- List which documentation pages are canonical and which are historical.

**Out of scope**
- Moving code or scenes; renaming features.
- Rewriting tutorials; API reference and tutorials are M7-03.
- Fixing the runtime warnings; M1 owns them.

**Part / tier:** documentation; no language tier.

**Feature slice:** a new contributor can follow the structure document without hitting missing paths.

**Contracts / events:** none.

**Touchpoints:** `docs/STRUCTURE.md`, root `README.md`, `docs/components/`, `docs/managers/`,
`docs/states/`, `docs/core/`, `docs/entities/`, `docs/features/`.

**Acceptance / tests**
- [ ] Every path named in `STRUCTURE.md` exists in the repository.
- [ ] No documentation link in the touched files is broken.
- [ ] Stale areas carry a clear deprecation banner and a replacement link.
- [ ] The known runtime warnings are listed with the task that will fix each one.

**Depends on:** none.

**Size:** S to M (documentation only; if the diff exceeds about 300 lines, split the banners into a
second PR and keep the structure rewrite here).

**Agent notes:** do not “fix” code from a docs task. The code layout is `features/<module>`; the old
`components/`, `managers/`, and `states/` paths are historical. Record the dead
`units_selected`/`command_issued` connections in `rts_controller.gd`; M1-10 removes them.

---

## M0-07 — Restore plugin custom-type registration

**Goal:** the editor plugin registers the framework's current node types, and unregisters them
cleanly, with no references to removed directories.

**In scope**
- Replace the commented block in `plugin.gd` with `add_custom_type` calls for the node types that
  are stable and user-facing: entities, managers, components, state machine, camera, vision, and
  minimap. Use the real `features/<module>` paths.
- Mirror every registration in `_exit_tree` with `remove_custom_type`.
- Do not register abstract or internal helpers that are not meant to be added directly.
- Update `plugin.cfg` description and version to the `0.x` line if the version is not already there.
- Add a smoke check that the plugin script and every preloaded script parse.

**Out of scope**
- Icons for every type; inspector plugins; validation warnings; module UI (M7-01).
- New types or renamed classes.

**Part / tier:** editor; GDScript light tier.

**Feature slice:** the Add Node dialog lists the framework types and the editor reloads the plugin
without errors.

**Contracts / events:** C-21 (plugin registration portion only).

**Touchpoints:** `addons/rts_framework/plugin.gd`, `addons/rts_framework/plugin.cfg`,
`tests/gdscript/` (parse smoke test).

**Acceptance / tests**
- [ ] `godot --headless --editor --quit` exits 0 with the plugin enabled.
- [ ] Disabling and re-enabling the plugin produces no duplicate-type errors.
- [ ] Each registered type can be added in the editor and appears under its base class.
- [ ] No path in `plugin.gd` points outside the current tree.

**Depends on:** M0-06.

**Size:** M.

**Agent notes:** registration order does not matter, but removal must mirror it. Godot reports a
duplicate custom type as an error; reload the plugin twice in the manual check. Keep the type list
small enough to review; editor modules arrive in M7-01.

---

## M0-08 — Add the spatial adapter contract with 2D and 3D implementations

**Goal:** components and managers can read and write an entity's simulation transform without
assuming `Node2D` or `Node3D`.

**In scope**
- Define `ISpatialAdapter` (C-03) as a small documented method set: get and set simulation position,
  get forward direction, get dimension, and apply a transform back to the host node.
- Add a `Node2D` adapter and a `Node3D` adapter.
- Keep the contract free of gameplay logic and of the scene tree beyond the host node.
- Add unit tests for round-trip position, forward direction, and dimension reporting on both adapters.
- Document which systems must use the adapter instead of reading `position` or `global_position`.

**Out of scope**
- Replacing `Raycaster` or input (M0-10), selection (M1-09), movement (M3-02).
- MultiMesh or presentation adapters (M4-04).
- Height/elevation semantics beyond forwarding the host transform.

**Part / tier:** core; GDScript light tier.

**Feature slice:** one unit-like node can move through the adapter in a 2D scene and a 3D scene with
identical calling code.

**Contracts / events:** C-03 (`ISpatialAdapter`).

**Touchpoints:** `addons/rts_framework/core/spatial/`, `tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] Both adapters pass the same contract test.
- [ ] Setting a position updates the host node and reading it round-trips within tolerance.
- [ ] Forward is normalized and zero-safe.
- [ ] The dimension value is explicit, not inferred from a node cast at each call.
- [ ] No existing script is forced to adopt the adapter yet.

**Depends on:** none.

**Size:** M.

**Agent notes:** the simulation is dimension-agnostic (2D plane plus optional height); do not bake
`Vector3` into the contract. Avoid a class hierarchy that C# cannot consume: the contract is a
method set verified by a conformance test, and implementations may be GDScript or C#. `Node2D` and
`Node3D` have no common transform base, which is the reason for this task.

---

## M0-09 — Add the 2D demo skeleton

**Goal:** a minimal 2D scene boots headless and uses the same core scripts as the 3D demo.

**In scope**
- Add a 2D demo under `demo/2d/` with a `Node2D` world, a `Camera2D`, one simple unit node, and a
  visible ground or grid.
- Use the spatial adapter from M0-08 for the unit's position.
- Reuse the same input actions (`select`, `command`, camera actions) but do not implement selection
  or commands yet.
- Add a boot check that loads the scene headless and quits after a few frames.
- Document how to run the 2D demo and how it relates to the existing 3D demo at `demo/`.

**Out of scope**
- Selection, commands, vision, navigation, and UI (M1 and later).
- Moving the existing 3D demo; that rename is deferred to avoid churn.
- MultiMesh or large unit counts (M4).

**Part / tier:** demo; GDScript light tier.

**Feature slice:** the 2D demo boots and shows one unit with a working 2D camera.

**Contracts / events:** C-03.

**Touchpoints:** `demo/2d/`, `project.godot` (main scene stays 3D; add a run command note),
`tests/gdscript/`, `README.md`.

**Acceptance / tests**
- [ ] The 2D scene loads headless without errors.
- [ ] The unit is visible and its position is set through the adapter.
- [ ] The camera pans and zooms with the shared input actions.
- [ ] The existing 3D demo is unchanged and still boots.
- [ ] No script assumes `Camera3D` or `Node3D`.

**Depends on:** M0-08.

**Size:** M.

**Agent notes:** keep the scene minimal; this is a boot proof, not a gameplay demo. The current
`demo/` folder is the 3D demo; do not move it in this PR. Set the 2D camera limits so edge scrolling
is testable without a large map.

---

## M0-10 — Add the dimension-aware input and raycast seam

**Goal:** input code can pick a world position and project a world position to screen in either 2D or
3D without calling 3D-only globals.

**In scope**
- Introduce an input/spatial service behind C-03 that provides screen-to-world picking and
  world-to-screen projection for the active dimension.
- Provide a 2D implementation (`Camera2D` + physics point query or a defined picking rule) and a 3D
  implementation that preserves the current raycast behavior.
- Keep the `Raycaster` autoload as a deprecated shim that delegates to the 3D implementation, so
  `SelectionManager` and `CommandManager` keep working.
- Move collision-mask choices into an exported or profile value instead of hardcoded `3`, `5`, `255`.
- Add tests for projection round-trip with a fixed camera, and an integration check that 3D picking
  still hits the ground and units.

**Out of scope**
- Rewriting selection or commands to use the seam (M1-07, M1-08, M1-09).
- Removing the `Raycaster` autoload (M1-10).
- Input remapping UI.

**Part / tier:** core and input; GDScript light tier.

**Feature slice:** the same caller obtains a world point and a screen point in the 2D demo and the
3D demo.

**Contracts / events:** C-03.

**Touchpoints:** `addons/rts_framework/core/raycaster.gd`, `addons/rts_framework/core/input/` or
`core/spatial/`, `addons/rts_framework/features/selection/selection_manager.gd` (shim use only),
`addons/rts_framework/features/command/command_manager.gd` (shim use only), `tests/gdscript/`.

**Acceptance / tests**
- [ ] The 3D demo selects units and issues move commands exactly as before.
- [ ] The 2D demo can convert a screen point to a world point.
- [ ] No new hardcoded collision masks remain in the input seam.
- [ ] The `Raycaster` shim emits a deprecation warning once per session.
- [ ] Tests do not depend on the editor being open.

**Depends on:** M0-08, M0-09.

**Size:** M.

**Agent notes:** this is a seam, not a rewrite. Keep the existing method names on the shim so the
current selection and command code compiles unchanged. Screen projection differs between 2D and 3D;
test with a fixed camera transform rather than the live viewport.

---

## M0 completion checklist

- [ ] The pinned .NET editor opens the project.
- [ ] `dotnet build` is green in CI.
- [ ] Headless import is green in CI.
- [ ] The test runner executes both languages.
- [ ] Windows and Linux exports are produced.
- [ ] The benchmark smoke scenario writes JSON and Markdown.
- [ ] The plugin registers types without stale paths.
- [ ] The 3D demo and the 2D demo both boot headless.
- [ ] ADR-015 names the exact engine and SDK versions.
- [ ] No public API was deleted; new seams are additive.

## Deferred to later milestones

- Real workloads, baselines, and budgets: M0.5.
- Entity identity, events, modules, typed components: M1.
- Navigation and movement: M2 and M3.
- Simulation and presentation: M4.
- Vision, gameplay, editor UI, release: M5, M6, M7.
