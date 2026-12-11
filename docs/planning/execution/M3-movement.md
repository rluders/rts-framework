# M3 — Movement, Steering, Crowd, Formations — Execution Plan

Goal: one movement source of truth, a batched spatial index, native steering and avoidance, and
formations that work in 2D and 3D.

Exit criteria: groups move robustly through a choke point at 1,000 units in 2D and 3D within the
approved budgets; the duplicate movement path is gone; formations are authored as Resources and
assigned to selected groups; the native kernels are measured against the C# interim.

Dependency on M2: navigation answers where to go; this milestone answers how to move. Entity
movement may not assume `NavigationAgent2D` or `NavigationAgent3D`.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M3-01 | Add the movement backend and steering stages | C# | M | — |
| M3-02 | Integrate C# movement into `UnitEntity` | C# + GDScript | M | M3-01, M2-02, M1-03 |
| M3-03 | Add the spatial hash with batch queries, C# interim | C# | M | — |
| M3-04 | Port the spatial hash to C++ with equivalence tests | C++ | M | M2-08, M3-03 |
| M3-05 | Add native steering and avoidance kernels | C++ | M | M3-01, M3-04, M2-10 |
| M3-06 | Add `FormationLayout` as an authorable Resource | C# + GDScript | M | — |
| M3-07 | Add group formation slot assignment | C# | M | M3-06, M3-02, M1-09 |
| M3-08 | Remove the duplicate movement path | GDScript + C# | M | M3-02 |
| M3-09 | Add the 1,000-unit crowd stress demo for 2D and 3D | mixed | M | M3-05, M3-07, M3-08, M0.5 |

Ordering: M3-01 → M3-02 feeds the initial M4 simulation. M3-03 provides its C# spatial index.
After M4-08 and M4-09, M2-08 unlocks M3-04, and M3-05 follows M3-04 and M2-10.
M3-06 → M3-07 needs M3-02 for movement and M1-09 for orders. M3-08 follows M3-02. M3-09 is last.

---

## M3-01 — Add the movement backend and steering stages

**Goal:** movement is a small pipeline of desired-velocity stages plus an integration step, testable
without a scene tree.

**In scope**
- Define the movement contract (C-09): given a path or target, a current transform, and neighbor
  data, produce a desired velocity; a separate step integrates position and facing.
- Implement stages in C#: seek, arrive, separation, and obstacle avoidance. Each stage is independent
  and ordered.
- Define stage configuration (weights, radii, max speed, acceleration, arrival tolerance) as data.
- Keep the stage functions pure: no Node, no SceneTree, no physics calls.
- Add unit tests for each stage on fixed inputs, including zero-length and normalized-vector safety.
- Provide a GDScript-facing Node wrapper that accepts and returns packed data, so the current entities
  can call it without per-entity object marshalling.

**Out of scope**
- Entity integration (M3-02).
- Spatial queries (M3-03); the separation stage accepts neighbor input for now.
- Formation offsets (M3-06, M3-07).
- ORCA or full local avoidance; this milestone uses the documented steering and avoidance stages.

**Part / tier:** movement; C# medium tier.

**Feature slice:** a caller can compute a desired velocity for a fixed path and neighbor set and get a
deterministic result.

**Contracts / events:** C-09.

**Touchpoints:** `addons/rts_framework/dotnet/Movement/`,
`addons/rts_framework/features/movement/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Seek points at the target and is capped at max speed.
- [ ] Arrive slows within the arrival radius and stops at the target.
- [ ] Separation pushes away from neighbors symmetrically.
- [ ] Avoidance produces a defined side-step for a blocking obstacle.
- [ ] Stage order is documented and applied deterministically.
- [ ] The wrapper accepts packed input for many agents.

**Depends on:** none.

**Size:** M.

**Agent notes:** do not integrate position in a stage; that belongs to M3-02. Keep the stages free of
Godot math types so the C++ port can share the formulas. Deterministic iteration order matters later;
do not rely on hash-map order.

---

## M3-02 — Integrate C# movement into `UnitEntity`

**Goal:** one unit moves through the backend, using the navigation path and the steering stages.

**In scope**
- Replace the `NavigationAgent3D`-driven `_physics_process` loop with: request a path from the
  navigation backend, advance a path cursor, run the steering stages, integrate, and rotate.
- Reimplement stuck prevention and rotation smoothing as documented stages or timers with the same
  observable behavior.
- Preserve the existing signals: `movement_finished`, `passive_movement_started`,
  `passive_movement_finished`.
- Keep the exported tuning values for one release, mapping them to the new configuration where they
  still make sense.
- Add a feature flag to fall back to the legacy agent for one milestone.
- Add a 2D unit variant using the same movement code and the 2D adapter.
- Add regression tests: reach a target, stop within tolerance, do not tunnel through an obstacle, emit
  movement finished once, recover from a stuck state.

**Out of scope**
- Removing the legacy agent code (follow-up after M3-09 passes).
- Formation offsets (M3-07).
- Native steering selection (M3-09).
- Animation.

**Part / tier:** movement and entities; C# medium tier plus GDScript integration.

**Feature slice:** the 3D demo unit moves to a clicked point without a `NavigationAgent3D` node, and
the 2D demo unit does the same with the 2D backend.

**Contracts / events:** C-03, C-09; consumes C-07.

**Touchpoints:** `addons/rts_framework/entities/unit_entity.gd`,
`addons/rts_framework/features/movement/`, `addons/rts_framework/features/navigation/`,
`demo/`, `demo/2d/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] A unit reaches a reachable target and stops.
- [ ] An unreachable target ends the order with a clear failure, not a spin.
- [ ] The unit does not cross a blocked obstacle in the test fixture.
- [ ] `movement_finished` fires exactly once per completed order.
- [ ] Stuck prevention still frees a unit from a corner.
- [ ] The legacy flag restores the old behavior for comparison.
- [ ] 2D and 3D use the same movement logic.

**Depends on:** M3-01, M2-02, M1-03.

**Size:** M.

**Agent notes:** this is the riskiest task in the milestone. Keep the legacy path behind the flag
until M3-08 and the crowd demo pass. Do not change the demo's movement speed or rotation feel without
a note. The current `UnitEntity` also lets the demo `MoveState` drive movement; do not fix that here,
but ensure this task does not make the duplication worse.

---

## M3-03 — Add the spatial hash with batch queries, C# interim

**Goal:** neighbor queries are one batched operation, not a scan over all units.

**In scope**
- Implement a spatial hash or uniform grid (C-10) with insert, update, remove, and clear.
- Support radius queries returning packed IDs, and a batch form that resolves many queries in one
  call.
- Make cell size and query limits configurable; enforce a maximum result count with a documented
  policy.
- Add tests for overlapping cells, boundary points, duplicate suppression, removal, and empty results.
- Add a micro-benchmark at 100, 500, 1,000, and 2,000 units.
- Expose a GDScript-facing wrapper that accepts packed arrays.

**Out of scope**
- C++ port (M3-04).
- Steering integration (M3-05).
- Dynamic cell resizing and multithreading.

**Part / tier:** movement and spatial indexing; C# medium tier (interim).

**Feature slice:** separation for 1,000 agents gets neighbors from one batch query.

**Contracts / events:** C-10; C-20 for the benchmark.

**Touchpoints:** `addons/rts_framework/dotnet/Movement/` or `.../Spatial/`,
`addons/rts_framework/features/movement/`, `tests/`, `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] A radius query returns every ID inside the radius and no ID outside it.
- [ ] Points on a cell boundary are neither lost nor duplicated.
- [ ] Removal and re-insertion do not leave stale entries.
- [ ] The batch form matches single-query results.
- [ ] The benchmark reports query time and memory.
- [ ] Result ordering is deterministic.

**Depends on:** none.

**Size:** M.

**Agent notes:** do not use physics bodies as the index; this is a simulation structure. Keep the
hash deterministic for replays. Document the cell-size trade-off and the result cap; silently dropping
neighbors changes crowd behavior.

---

## M3-04 — Port the spatial hash to C++ with equivalence tests

**Goal:** the spatial index runs natively and returns the same neighbors for the same inputs.

**In scope**
- Port the index to the C++ core with the core's own containers and vector types.
- Expose insert/update/remove and batch radius queries through the GDExtension adapter.
- Add equivalence tests against the C# index on generated point sets, including boundary cases.
- Benchmark build, update, and query at 1,000 and 2,000 agents.
- Document the backend switch and the deterministic ordering rule.

**Out of scope**
- Steering and avoidance (M3-05).
- Multithreaded queries.
- Persistent serialization of the index.

**Part / tier:** native; C++ high tier.

**Feature slice:** a 1,000-agent query batch runs through the native index with identical results.

**Contracts / events:** C-10; C-20.

**Touchpoints:** `native/rts_core/`, `native/godot_extension/`, `benchmarks/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Neighbor sets match the C# backend on at least 100 generated cases.
- [ ] Query results are deterministic.
- [ ] Batch calls cross the boundary once per batch.
- [ ] The benchmark reports update and query costs separately.
- [ ] Memory stays within the approved budget.
- [ ] The C# backend remains selectable.

**Depends on:** M2-08, M3-03.

**Size:** M.

**Agent notes:** keep the core independent of Godot. Use index-based storage, not pointers into Godot
objects. The C++ and C# implementations may differ in internal layout; only the observable neighbor
set and ordering must match.

---

## M3-05 — Add native steering and avoidance kernels

**Goal:** separation, obstacle avoidance, and crowd movement run in the native tier while the entity
still owns integration.

**In scope**
- Implement the native versions of the steering stages that depend on neighbor data: separation,
  obstacle avoidance, and the combined desired velocity.
- Accept packed positions, velocities, radii, and obstacle data; return packed desired velocities.
- Keep seek and arrive available in C# for comparison; document which stages are native.
- Add equivalence tests against the C# stages within a stated tolerance.
- Benchmark 1,000 agents with and without the native path.
- Add a backend switch in the movement configuration.

**Out of scope**
- Position integration in C++ (unless M4-08 decides to move the tick).
- Flow-field construction (M2-10).
- ORCA and full local avoidance.

**Part / tier:** native; C++ high tier.

**Feature slice:** a crowd of 1,000 agents computes steering through the native kernels in one batch.

**Contracts / events:** C-09, C-10; C-20.

**Touchpoints:** `native/rts_core/`, `native/godot_extension/`,
`addons/rts_framework/dotnet/Movement/`, `benchmarks/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Desired velocities match the C# stages within tolerance on fixed inputs.
- [ ] The batch API handles 1,000 agents in one call.
- [ ] No per-agent allocation occurs at the boundary.
- [ ] The benchmark shows the native gain on the reference workload.
- [ ] The C# path remains selectable for comparison.
- [ ] Results are deterministic for identical input order.

**Depends on:** M3-01, M3-04, M2-10.

**Size:** M.

**Agent notes:** share the stage order with M3-01; a different order changes behavior. Keep the math
in the core's own types. This task does not replace entity movement; it replaces the expensive
neighbor-dependent stage calculation.

---

## M3-06 — Add `FormationLayout` as an authorable Resource

**Goal:** a designer can author a formation shape and spacing in the inspector, for 2D and 3D.

**In scope**
- Add a `FormationLayout` Resource (C-11) with layout kind (line, grid, wedge, circle), spacing,
  ranks, orientation, anchor policy, and per-slot offsets.
- Provide a 2D and a 3D preview or gizmo-friendly description without requiring a scene.
- Add validation warnings for impossible spacing, zero ranks, or slot counts that exceed the limit.
- Add tests for slot generation: count, symmetry, spacing, and stable order.
- Document the layouts and how to add a custom one.

**Out of scope**
- Assigning units to slots (M3-07).
- Collision-aware slot adjustment.
- Formation movement or rotation during travel.

**Part / tier:** formation; C# medium tier with a GDScript Resource facade.

**Feature slice:** a formation resource produces a deterministic list of local slot offsets in 2D and
3D.

**Contracts / events:** C-11.

**Touchpoints:** `addons/rts_framework/features/formation/`,
`addons/rts_framework/dotnet/Formation/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Each layout produces the documented slot count and order.
- [ ] Spacing is measured center-to-center and tested.
- [ ] 2D offsets have no accidental height.
- [ ] Invalid parameters produce warnings, not crashes.
- [ ] The resource saves and loads without loss.

**Depends on:** none.

**Size:** M.

**Agent notes:** do not bake world positions into the resource; slots are local offsets. Keep the slot
order stable so assignment and replay are deterministic. The editor preview is a gizmo or simple draw,
not a full tool.

---

## M3-07 — Add group formation slot assignment

**Goal:** a group order places selected entities into formation slots around an anchor and issues move
orders to those positions.

**In scope**
- Add an assignment step that takes selected `EntityId`s, a `FormationLayout`, an anchor, and a facing
  direction, and returns a mapping from ID to world slot position.
- Use a deterministic assignment that minimizes travel (greedy by distance) and handles invalid or
  dead entities.
- Emit the move orders through the command queue; do not move entities directly. Issue one order per
  assigned slot with exactly one recipient ID, so a five-slot wedge produces five commands rather
  than broadcasting two slot orders to the whole selection.
- Add tests for count mismatch, duplicate IDs, occupied slots, and rotated formation.
- Add a 2D and a 3D integration check with a small group.

**Out of scope**
- Formation rotation while moving.
- Collision-aware slot displacement and local avoidance tuning (uses M3-05).
- Squad persistence (M6).

**Part / tier:** formation and command; C# medium tier.

**Feature slice:** selecting five units and ordering a wedge produces five distinct move targets in a
wedge around the clicked point.

**Contracts / events:** consumes C-11, C-06, C-09; E-03.

**Touchpoints:** `addons/rts_framework/features/formation/`,
`addons/rts_framework/dotnet/Formation/`, `addons/rts_framework/features/command/`, `tests/`,
`demo/`, `docs/`.

**Acceptance / tests**
- [ ] The number of assigned slots equals the number of live selected entities.
- [ ] Each slot order names exactly one recipient; no order is broadcast to the whole selection.
- [ ] Assignment order is deterministic for the same input set.
- [ ] The formation rotates with the requested facing.
- [ ] Dead or stale IDs are skipped with a warning.
- [ ] The queue validates each order and dispatches each slot target only to its assigned entity.
- [ ] 2D and 3D produce the same relative layout.

**Depends on:** M3-06, M3-02, M1-09.

**Size:** M.

**Agent notes:** assignment is a planning step, not a movement loop. Avoid an O(n²) assignment for
huge groups unless the benchmark shows it is inside budget; document the cutoff. Keep the anchor on
the navigation grid and let movement resolve the final approach.

---

## M3-08 — Remove the duplicate movement path

**Goal:** exactly one system integrates entity movement; the demo state machine no longer competes with
it.

**In scope**
- Audit `UnitEntity._physics_process` and the demo `MoveState`; choose the single movement owner
  (the movement backend and entity integration from M3-02).
- Reduce `MoveState` to state, animation, or order bookkeeping; it must not set position or velocity.
- Deprecate the legacy `NavigationAgent` flag in this task, but keep its fallback path until M3-09's
  crowd check passes; remove the flag only after that check succeeds.
- Add a regression test that a unit ordered twice does not accumulate double speed.
- Add a test that the state machine still transitions on movement start and finish.
- Update the demo documentation and any tutorial that describes the old behavior.

**Out of scope**
- Rewriting the state machine.
- Changing animation content.
- Removing the `NavigationAgent3D` node from the unit scene if a component still needs it for map
  queries; remove it only when unused.

**Part / tier:** movement and demo; GDScript and C#.

**Feature slice:** a unit has one speed and one position update source; ordering it twice does not
double its velocity.

**Contracts / events:** C-09; E-08 remains local.

**Touchpoints:** `addons/rts_framework/entities/unit_entity.gd`,
`demo/scenes/entities/units/states/move.gd`, `demo/scenes/entities/units/soldier.gd`,
`demo/scenes/entities/units/base_unit.tscn`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] No demo state writes `position` or `global_position` for movement.
- [ ] Two commands in a row do not double the speed.
- [ ] The state machine still transitions to move and back to idle.
- [ ] The legacy flag is marked deprecated with M3-09 as the removal gate; it is not removed until
      M3-09 passes.
- [ ] The 3D and 2D demos both pass the movement regression suite.

**Depends on:** M3-02.

**Size:** M.

**Agent notes:** this is a cleanup with behavioral risk; land it only after M3-02 is stable. Keep the
change mechanical: remove one owner, not both. If a state needs to interrupt movement, it should issue
a stop through the movement API. Do not remove the legacy fallback in M3-08; M3-09 compares the native
and C# steering paths and is the removal gate.

---

## M3-09 — Add the 1,000-unit crowd stress demo for 2D and 3D

**Goal:** 1,000 units traverse a choke point in 2D and 3D, within the approved budgets, using the
native steering and formation paths.

**In scope**
- Add a deterministic stress scene for each dimension: a choke point, a group order, and a fixed
  camera.
- Use the native spatial index and steering; use a formation layout for the initial order.
- Record frame and tick p50/p95/p99, crowd update cost, and memory; compare against the baseline and
  the approved budgets.
- Keep a fallback switch to the C# steering path for comparison.
- Remove the deprecated legacy `NavigationAgent` fallback only after the native and C# paths pass the
  crowd comparison.
- Document the result and any budget miss with the follow-up task that addresses it.
- Add a short CI smoke variant at a small unit count.

**Out of scope**
- 5,000 units (M4-09).
- Combat or vision in the crowd scene.
- New art.

**Part / tier:** demo and performance; mixed tiers.

**Feature slice:** a reviewer can run the 2D and 3D crowd scenes and see the measured result.

**Contracts / events:** C-20; consumes C-09, C-10, C-11.

**Touchpoints:** `benchmarks/scenarios/`, `demo/2d/`, `demo/`, `docs/performance/`, `tests/`.

**Acceptance / tests**
- [ ] 1,000 units complete the choke-point route without deadlock in both dimensions.
- [ ] p95 frame and tick are reported against the budget.
- [ ] The native and C# steering paths are both measured.
- [ ] The legacy `NavigationAgent` fallback is removed after the crowd check passes.
- [ ] The result is reproducible with the recorded seed and commit.
- [ ] A missed budget is documented, not hidden.
- [ ] The CI smoke variant stays within its time limit.

**Depends on:** M3-05, M3-07, M3-08, M0.5.

**Size:** M.

**Agent notes:** deadlock at a choke point is a correctness failure even if the frame time is good.
Record the number of units that complete the route. Do not tune the reference workload to make the
numbers pass; tune the system.

---

## M3 completion checklist

- [ ] Movement has one owner and one integration step.
- [ ] Steering stages are deterministic and tested.
- [ ] The spatial hash is batched in C# and C++.
- [ ] Native steering matches the C# reference within tolerance.
- [ ] Formations are authorable and assign slots deterministically.
- [ ] The duplicate movement path is removed.
- [ ] 1,000 units traverse a choke point in 2D and 3D.
- [ ] The crowd report compares against the baseline and budgets.
- [ ] No per-entity-per-frame cross-tier call was introduced.
