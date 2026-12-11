# M7 — Editor, Documentation, and Release — Execution Plan

Goal: the framework is usable from the editor, documented as a public product, released as `0.x`, and
measured at 5,000 and 10,000 units.

Exit criteria: an external developer installs the addon and builds a prototype without reading its
internals; a debug dock and validation warnings exist; the public API is documented; a versioned
desktop release is available; the 5k/10k report and the console gating decision are recorded.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M7-01 | Add editor module registration, inspectors, and validation | GDScript + editor | M | M0-07, M1-05, M2-01, M3-06 |
| M7-02 | Add the debug dock and profiler overlays | GDScript + editor | M | M2-11, M3-05, M5-05 |
| M7-03 | Write the API reference, tutorials, and changelog | docs | M | M6-07 |
| M7-04 | Add the release pipeline and the `0.x` Asset Library package | infra | M | M7-03 |
| M7-05 | Publish the 5k/10k report and the console validation decision | docs + perf | S | M4-09, M7-04 |

Ordering: M7-01 and M7-02 can run in parallel after their dependencies. M7-03 follows the gameplay
demos. M7-04 follows the docs and versioning. M7-05 is last.

---

## M7-01 — Add editor module registration, inspectors, and validation

**Goal:** modules, profiles, formations, and definitions are configured in the inspector with clear
warnings, and the module graph is visible.

**In scope**
- Add the `IEditorModule` registration path (C-21) so editor features can be enabled per project.
- Add inspector plugins or `_get_configuration_warnings` coverage for `ModuleSpec`,
  `NavigationProfile`, `FormationLayout`, and the main entity components.
- Show module inputs, outputs, dependencies, and backends in a read-only view; warn on missing
  dependencies, cycles, and disabled required backends.
- Add a validation command that can run headless and reports the same warnings as the editor.
- Register the editor-facing types and icons where they exist.
- Add tests for validation results and a manual check for each inspector.

**Out of scope**
- The debug dock (M7-02).
- A visual graph editor.
- Auto-fixing invalid configurations.

**Part / tier:** editor; GDScript light tier.

**Feature slice:** a user adds a module, sees its wiring, and gets a precise warning for a missing
dependency.

**Contracts / events:** C-21; consumes C-05, C-07, C-11, C-22.

**Touchpoints:** `addons/rts_framework/plugin.gd`, `addons/rts_framework/editor/`,
`addons/rts_framework/core/modules/`, `addons/rts_framework/features/navigation/`,
`addons/rts_framework/features/formation/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] The module graph shows inputs, outputs, dependencies, and backends.
- [ ] A missing dependency or cycle produces the same warning in the editor and headless validation.
- [ ] Each supported Resource has a usable inspector.
- [ ] Disabling a required backend is reported.
- [ ] Plugin reload does not duplicate registrations.
- [ ] Headless validation returns a non-zero code on error.

**Depends on:** M0-07, M1-05, M2-01, M3-06.

**Size:** M.

**Agent notes:** do not build a second configuration system; read the same Resources the runtime uses.
Keep the headless validation deterministic for CI. Editor UI must not instantiate gameplay scenes to
validate them.

---

## M7-02 — Add the debug dock and profiler overlays

**Goal:** a developer can inspect navigation, movement, vision, and simulation state from one dock
without custom scripts.

**In scope**
- Add an editor dock with panels for grid and chunk state, flow field and path, vision visibility,
  movement and steering counts, simulation tick stages, snapshot sizes, and entity counts.
- Include enable toggles for the overlays from M2-11 and M5-05.
- Show a rolling frame and tick graph with p50/p95 and the last budget comparison.
- Make the dock read-only; it must not mutate the running game.
- Add a headless check that the dock script and its panels load without errors.
- Document the dock and the meaning of each panel.

**Out of scope**
- A full profiler replacement.
- Remote debugging.
- Editing simulation state from the dock.

**Part / tier:** editor and debug; GDScript light tier.

**Feature slice:** a developer opens the dock and sees the current navigation, vision, and tick state
without writing code.

**Contracts / events:** consumes C-08, C-09, C-13, C-15, C-20.

**Touchpoints:** `addons/rts_framework/editor/`, `addons/rts_framework/debug/`,
`tests/`, `docs/`.

**Acceptance / tests**
- [ ] The dock opens and closes without errors.
- [ ] Each panel shows live data and an explicit “no data” state.
- [ ] Overlay toggles from the dock work.
- [ ] The dock does not change simulation state.
- [ ] The graph updates at a bounded rate, not every frame if unnecessary.
- [ ] The dock is absent in exported games.

**Depends on:** M2-11, M3-05, M5-05.

**Size:** M.

**Agent notes:** keep the dock optional and editor-only. Do not put gameplay logic in the dock. Use
the existing overlays rather than duplicating draw code. Guard against a missing backend and show a
clear message.

---

## M7-03 — Write the API reference, tutorials, and changelog

**Goal:** the public surface is documented well enough for an external developer to build without
reading the source.

**In scope**
- Generate or write an API reference for the public classes, Resources, signals, and events, including
  the contract catalog IDs.
- Write tutorials for: installing the addon, creating a 2D and a 3D scene, adding a unit, selecting and
  ordering, configuring navigation, configuring vision, and building a small economy or production
  loop.
- Write the migration notes from the old `components/`, `managers/`, and `states/` paths.
- Add a changelog with the `0.x` versioning policy and the deprecation windows.
- Update `docs/STRUCTURE.md` and the root README to the final layout.
- Link every document from the planning and project indexes.

**Out of scope**
- Code changes beyond documentation comments if a missing doc comment blocks the reference.
- Video tutorials.
- Marketing copy.

**Part / tier:** documentation; no language tier.

**Feature slice:** a new developer follows the install and tutorial pages and reaches a running
prototype.

**Contracts / events:** documents C-01 to C-22 and E-01 to E-10.

**Touchpoints:** `docs/`, root `README.md`, `docs/tutorials/`, `CHANGELOG.md`, doc comments in public
scripts.

**Acceptance / tests**
- [ ] Every public class and Resource appears in the reference.
- [ ] Every tutorial is copy-paste runnable against the current release.
- [ ] The changelog states the versioning and deprecation policy.
- [ ] The old path migration is documented.
- [ ] No broken links in the touched docs.
- [ ] The 2D and 3D paths are both covered.

**Depends on:** M6-07.

**Size:** M.

**Agent notes:** write from the user's perspective, not the framework's internal history. Do not
document private helpers. If a tutorial needs a feature that does not exist, file an issue instead of
describing a workaround. Keep examples generic and original. This is the largest documentation task:
if the reference plus tutorials would exceed the size cap, split it before starting into an API
reference PR, a core-tutorials PR, a systems-tutorials PR, and a migration/changelog PR; the release
task then depends on all four.

---

## M7-04 — Add the release pipeline and the `0.x` Asset Library package

**Goal:** a tagged commit produces a versioned desktop release and an installable addon package.

**In scope**
- Add versioning to `plugin.cfg` and the project metadata, with a documented `0.x` policy.
- Add a release workflow that builds the C# assembly and the native extension, runs the tests, and
  exports Windows, Linux, and macOS desktop builds.
- Package the addon as a zip or Asset Library-compatible archive with a license and README.
- Publish the changelog with the release.
- Add a clean-install check: a fresh project imports the package and boots the demo.
- Document the release steps and the rollback path.

**Out of scope**
- Console builds and console store packaging.
- Code signing and notarization, unless the platform requires it to boot; document the gap.
- Steam or other store integration.

**Part / tier:** release and infrastructure; no gameplay tier.

**Feature slice:** a tagged release contains the addon package and the three desktop builds, and a
clean project can install it.

**Contracts / events:** none.

**Touchpoints:** `.github/workflows/`, `plugin.cfg`, `README.md`, `CHANGELOG.md`, `export_presets.cfg`,
packaging scripts under `tools/` or `scripts/`.

**Acceptance / tests**
- [ ] A tag produces a draft release with the addon package and desktop artifacts.
- [ ] The C# assembly and native extension are included where required.
- [ ] A clean project installs the package and boots the demo.
- [ ] The version in the package and the tag match.
- [ ] The release notes link the changelog.
- [ ] The workflow is reproducible from a clean checkout.

**Depends on:** M7-03.

**Size:** M.

**Agent notes:** Asset Library packaging has size and structure limits; check them before building the
archive. Do not commit binaries. Keep the native extension per-platform and document how it is
selected. macOS notarization is a known gap; state it plainly.

---

## M7-05 — Publish the 5k/10k report and the console validation decision

**Goal:** the scale target is reported honestly, and the console target has an evidence-based decision.

**In scope**
- Run the reference workload at 5,000 and 10,000 units in 2D and 3D on the reference hardware and on a
  representative mid-range desktop.
- Report frame and tick p50/p95/p99, per-system cost, memory, GC, and load time.
- Compare against the approved budgets and the M0.5 baseline.
- Validate the engine's console export path for at least one console target where access is available;
  if access is unavailable, record the blocker and the exact requirements.
- Record the console decision: supported, experimental, or deferred, with the reasons.
- Update the roadmap and the budgets if the measurements require it.
- Add the report to the release notes.

**Out of scope**
- Shipping a console build.
- Optimizing to reach 10,000 units if the measured result is report-only.
- Purchasing hardware or licenses.

**Part / tier:** performance and release; no gameplay tier.

**Feature slice:** a public report states what the framework does at 5k and 10k units and what console
support means today.

**Contracts / events:** C-20.

**Touchpoints:** `docs/performance/`, `docs/planning/plan/10-performance-budgets.md`,
`docs/planning/plan/08-architecture-decisions.md` (ADR-022), `CHANGELOG.md`, release notes.

**Acceptance / tests**
- [ ] 5k and 10k results exist for 2D and 3D.
- [ ] Frame, tick, memory, and GC are reported separately.
- [ ] The report names the hardware, OS, driver, and engine build.
- [ ] The console decision cites what was actually validated.
- [ ] Any budget miss has a follow-up issue.
- [ ] The report is linked from the release.

**Depends on:** M4-09, M7-04.

**Size:** S.

**Agent notes:** “report only” is a valid outcome for 10k. Do not promise console support without a
validated export. Keep the reference workload identical to M0.5 and M4-09; a changed workload
invalidates the comparison.

---

## M7 completion checklist

- [ ] Editor registration, inspectors, and validation are usable.
- [ ] The debug dock exposes navigation, vision, movement, and tick data.
- [ ] The public API, tutorials, migration notes, and changelog are published.
- [ ] A versioned desktop release and an installable addon package exist.
- [ ] The 5k/10k report is public and compared against the budgets.
- [ ] The console support decision is evidence-based.
- [ ] An external developer can build a prototype without reading internals.
