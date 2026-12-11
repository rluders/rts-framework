# M5 — Vision and Minimap — Execution Plan

Goal: vision and fog are computed on the grid backend, presentation no longer creates vision nodes per
unit, and the minimap reads IDs and visibility instead of spawning a circle per unit.

Exit criteria: fog and vision reach 2D/3D parity; the new vision backend creates no per-unit circle
or shape nodes; the minimap renders from the backend and respects team visibility; the native
visibility kernel is measured against the C# interim.

Current baseline: `VisionManager` creates two `DynamicCircle2D` nodes and one `VisibilityShape3D` per
unit, but it processes the `revealed_units` group. Membership is scene-defined: `demo/game.tscn`
puts `Soldier3` in that group, so that unit exercises the per-unit node path, while the other units
do not join it. The feature is therefore only partly exercised today. This milestone must record the
actual behavior before replacing it.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M5-01 | Add the vision backend with grid visibility, C# interim | C# | M | M2-03, M1-03 |
| M5-02 | Port grid visibility to C++ with equivalence tests | C++ | M | M2-08, M5-01 |
| M5-03 | Move `VisionManager` onto the backend and remove per-unit nodes | GDScript | M | M5-01, M4-06 |
| M5-04 | Move the minimap to IDs and the vision backend | GDScript | M | M5-03 |
| M5-05 | Add 2D/3D vision parity tests and an overlay | GDScript | M | M5-03, M5-04 |

Ordering: M5-01 → M5-02 is the kernel track. M5-01 → M5-03 → M5-04 → M5-05 is the integration
track. Keep the legacy path behind a flag until M5-05 passes.

---

## M5-01 — Add the vision backend with grid visibility, C# interim

**Goal:** a batched backend computes what each team can see on the grid and reports reveal and hide
changes.

**In scope**
- Define `IVisionBackend` (C-15): configure a grid and team set, update viewer positions and sight
  radii, compute visibility for a tick, query cell visibility, and return changed cells or entities.
- Reuse the `NavigationWorld` geometry (origin, cell size, chunk size) without mutating navigation
  cost or obstacle data. Keep a separate visibility state.
- Support line-of-sight blocking by blocked cells and an optional facing cone.
- Emit batched `VisionChanged`, `EntityRevealed`, and `EntityHidden` events (E-07); never one event per
  cell per viewer.
- Add tests for radius, wall occlusion, team separation, reveal persistence (explored vs visible), and
  batch change reporting.
- Add a headless benchmark at 100, 500, and 1,000 viewers.

**Out of scope**
- C++ port (M5-02).
- Fog rendering and minimap (M5-03, M5-04).
- Per-unit Area3D visibility shapes.
- Height-aware visibility beyond the 2D grid and a documented height rule.

**Part / tier:** vision; C# medium tier (interim).

**Feature slice:** two teams see different cells, and a wall hides the cells behind it.

**Contracts / events:** C-15; E-07; consumes C-08.

**Touchpoints:** `addons/rts_framework/features/vision/`,
`addons/rts_framework/dotnet/Vision/`, `tests/`, `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] A viewer sees every unobstructed cell within its radius.
- [ ] A wall blocks the cells behind it.
- [ ] Explored cells remain explored while no longer currently visible.
- [ ] Teams do not share visibility state.
- [ ] Updates are batched by tick.
- [ ] The benchmark reports viewer count and grid size.

**Depends on:** M2-03, M1-03.

**Size:** M.

**Agent notes:** keep vision separate from navigation revisions even if they share geometry. The
visibility grid is 2D in both modes (09 §5). Do not use physics overlap shapes; the point is to remove
the per-unit nodes. Define the facing cone rule now, because the parity tests depend on it.

---

## M5-02 — Port grid visibility to C++ with equivalence tests

**Goal:** grid visibility runs natively and matches the C# reference within a documented tolerance.

**In scope**
- Port the visibility computation to the C++ core using the core's own types and containers.
- Expose batched viewer updates and batched changed-cell results through the GDExtension adapter.
- Add equivalence tests on generated maps, including walls, corners, and multiple teams.
- Benchmark 100 to 1,000 viewers and compare with the C# backend.
- Document the backend switch and the rounding rule at cell boundaries.

**Out of scope**
- Fog rendering.
- Minimap.
- Multithreaded visibility.

**Part / tier:** native; C++ high tier.

**Feature slice:** a 1,000-viewer update runs through the native backend and produces the same
visibility set as C#.

**Contracts / events:** C-15; C-20.

**Touchpoints:** `native/rts_core/`, `native/godot_extension/`,
`addons/rts_framework/dotnet/Vision/` (switch only), `benchmarks/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Visible cell sets match the C# backend on at least 100 generated maps.
- [ ] Boundary rounding is documented and tested.
- [ ] The batch API crosses the boundary once per update.
- [ ] The benchmark shows the native gain.
- [ ] Memory stays within the approved budget.
- [ ] The C# backend remains selectable.

**Depends on:** M2-08, M5-01.

**Size:** M.

**Agent notes:** visibility is a shadowcast or line-of-sight problem; keep the algorithm deterministic
and document tie cells. Do not include Godot types in the core. If C# and C++ disagree only on
tie cells, define the tie rule rather than accepting a mismatch.

---

## M5-03 — Move `VisionManager` onto the backend and remove per-unit nodes

**Goal:** one manager drives fog and visibility from the backend, with no circle or shape node per
unit when the new backend is active.

**In scope**
- Replace the per-unit `DynamicCircle2D` and `VisibilityShape3D` creation with backend updates.
- Keep the existing 2D fog texture pipeline and the 3D visual look; update the texture from the
  visibility grid instead of from circle nodes.
- Feed the backend from `EntityId` viewers, including Node-based units and simulation entities.
- Remove the dependency on the `revealed_units` group; use the registry and team data.
- Keep a `legacy_vision` feature flag for one milestone so parity can be compared.
- Emit E-07 events and preserve the existing public methods used by the demo.
- Add tests: with the new backend active and `legacy_vision` off, no per-unit vision nodes are
  created; the fog texture changes when a viewer moves; a hidden unit becomes visible when a viewer
  approaches.

**Out of scope**
- Minimap (M5-04).
- Native backend selection (M5-02 provides it; selection can be configured).
- New fog art or shaders.

**Part / tier:** vision; GDScript light tier with the C# backend.

**Feature slice:** moving a unit updates fog and visibility without creating a node per unit.

**Contracts / events:** C-15; E-07; consumes C-01, C-14.

**Touchpoints:** `addons/rts_framework/features/vision/vision_manager.gd`,
`addons/rts_framework/features/vision/fog_of_war.gd`,
`addons/rts_framework/features/vision/*.tscn`, `demo/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] With the new backend active and `legacy_vision` off, no `DynamicCircle2D` or
      `VisibilityShape3D` is instantiated at runtime.
- [ ] The fog texture matches the backend visibility state.
- [ ] A unit is hidden and revealed at the correct distance and behind walls.
- [ ] The legacy flag still shows the old behavior for comparison.
- [ ] The public API used by the demo is unchanged.
- [ ] Memory and node count drop measurably at 1,000 units.

**Depends on:** M5-01, M4-06.

**Size:** M.

**Agent notes:** this is a rendering integration, not a second visibility algorithm. Keep the fog
texture resolution and the `texture_units_per_world_unit` semantics. The `revealed_units` group is
scene-defined and incomplete; document how the demo uses it, then remove the group scan. Do not
delete the old scene assets until the flag is removed in M5-05 or later.

---

## M5-04 — Move the minimap to IDs and the vision backend

**Goal:** the minimap draws entities and fog from the backend and registry, not from a circle per unit.

**In scope**
- Remove per-unit minimap circle creation.
- Draw entity markers by `EntityId` and team color from the registry or snapshot, filtered by the
  observing team's visibility; draw explored and visible fog from the vision backend.
- Exclude units hidden from the observing team, including live enemies outside vision.
- Show selection markers from the selection state.
- Support 2D and 3D demos with the same minimap logic.
- Add tests for marker count, despawn removal, and fog parity with the main view.
- Keep the minimap resolution configurable.

**Out of scope**
- Minimap camera controls, pings, or alert icons.
- New art.
- Fog influence outside the minimap.

**Part / tier:** UI; GDScript light tier.

**Feature slice:** the minimap shows every unit visible to the observing team and the correct fog,
without one node per unit.

**Contracts / events:** C-15; consumes C-01, C-02, E-02.

**Touchpoints:** `addons/rts_framework/features/vision/minimap.gd`,
`addons/rts_framework/features/vision/minimap.tscn`, `demo/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] The marker count equals the number of entities visible to the observing team.
- [ ] A hidden enemy is not drawn, even while it is alive, and appears when revealed.
- [ ] Despawn removes the marker.
- [ ] Team colors and selection markers are correct.
- [ ] Fog matches the main view for the same tick.
- [ ] No per-unit minimap node is created.
- [ ] 2D and 3D demos both render the minimap.

**Depends on:** M5-03.

**Size:** M.

**Agent notes:** draw in one canvas pass or a bounded MultiMesh; do not create a `Node2D` per marker.
The minimap is presentation-only and must not own visibility state. Clamp marker positions to the map
bounds.

---

## M5-05 — Add 2D/3D vision parity tests and an overlay

**Goal:** vision behaves the same in both dimensions and a developer can see why a cell is visible.

**In scope**
- Add parity tests that run the same grid, viewers, and walls in 2D and 3D and compare visibility.
- Add an overlay that shows explored, visible, hidden, and blocked cells, plus viewer radii and facing
  cones.
- Verify the 3D visual reveal matches the grid result.
- Remove the `legacy_vision` flag once parity passes, or document a short extension with a removal
  date. Removing the flag also deletes the legacy `DynamicCircle2D`/`VisibilityShape3D` code path, so
  the zero-node requirement in M5-03 becomes unconditional.
- Add a short performance check at 1,000 viewers in both dimensions.
- Document the visibility rules and the overlay toggles.

**Out of scope**
- New fog algorithms.
- The debug dock UI (M7-02).
- Console rendering differences.

**Part / tier:** vision and debug; GDScript light tier.

**Feature slice:** a developer can toggle the overlay and see the exact visible and explored cells in
2D and 3D.

**Contracts / events:** C-15; E-07.

**Touchpoints:** `addons/rts_framework/debug/`, `addons/rts_framework/features/vision/`, `demo/`,
`tests/`, `docs/`.

**Acceptance / tests**
- [ ] 2D and 3D visibility sets match for the same logical scene.
- [ ] The 3D visual reveal matches the grid result.
- [ ] The overlay toggles without leaking nodes.
- [ ] The legacy flag is removed or has a documented removal issue; when removed, no legacy vision
      node path remains.
- [ ] The 1,000-viewer check stays within the budget or reports the miss.

**Depends on:** M5-03, M5-04.

**Size:** M.

**Agent notes:** parity means the same grid rules, not identical screen output. Camera and height
differences must be explained in the test fixture. Keep the overlay out of the gameplay path when
disabled.

---

## M5 completion checklist

- [ ] Visibility is computed on the grid backend, not by per-unit Area nodes.
- [ ] The C# and C++ backends agree on visibility within tolerance.
- [ ] `VisionManager` creates no per-unit vision nodes on the new backend.
- [ ] The minimap reads IDs and backend visibility, filtered by the observing team.
- [ ] Fog, reveal, and hide events are batched.
- [ ] 2D and 3D parity tests pass.
- [ ] The old `revealed_units` group dependency is gone.
- [ ] Memory and node count are measured before and after.
