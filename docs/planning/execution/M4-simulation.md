# M4 — Simulation World and Presentation — Execution Plan

Goal: a fixed-tick simulation owns state and commands, emits batched snapshots, and drives 2D and 3D
presentation, including MultiMesh crowds.

Exit criteria: the 5,000-unit demo runs from snapshots in 2D and 3D and reports against the
approved budgets; selection and commands use IDs; the simulation never reads the SceneTree; the
tick tier decision is measured and recorded. The approved budgets remain the target for the
post-port run of the same demo.

This milestone is where the Node-based demo and the data-oriented world coexist. The Node entities
remain for special units and buildings; large homogeneous populations live in the simulation.
Measure the C# world in M4-08 and M4-09 before the native scaffold and ports start.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M4-01 | Add the `SimulationWorld` facade with a fixed tick | C# | M | M1-01, M1-09, M3-02, M2-07 |
| M4-02 | Add SoA entity storage and the ID allocator | C# | M | M4-01, M1-02 |
| M4-03 | Add the double-buffered `SnapshotBuffer` with dirty IDs | C# | M | M4-02 |
| M4-04 | Add presentation adapters by `EntityId` | GDScript | M | M4-03, M1-03 |
| M4-05 | Add the MultiMesh presentation backend for 2D and 3D | GDScript + C# | M | M4-04 |
| M4-06 | Move selection and commands onto snapshots and the spatial index | mixed | M | M4-04, M1-08, M1-09, M3-03 |
| M4-07 | Add determinism-friendly rules and replay tests | C# | M | M4-01, M4-02 |
| M4-08 | Decide the tick tier from measurement, and record it | C# / docs | S | M4-03, M4-05, M0.5 |
| M4-09 | Add the 5,000-unit demo and performance report for 2D and 3D | mixed | M | M4-05, M4-06, M4-07, M4-08 |

Ordering: M4-01 → M4-02 → M4-03 → M4-04 → M4-05. M4-06 follows M4-04. M4-07 can run after M4-02.
M4-08 after M4-03 and M4-05. M4-09 last.

---

## M4-01 — Add the `SimulationWorld` facade with a fixed tick

**Goal:** one facade creates units, accepts batched commands, advances a fixed tick, and exposes a
snapshot, without touching the SceneTree.

**In scope**
- Add a `SimulationWorld` class (C-12) with `create_units`, `submit_commands`, `step`, and
  `get_snapshot`.
- Implement a fixed 30 Hz accumulator outside the world, in a Node driver, so the world only sees
  fixed `dt`.
- Define a staged pipeline: commands, navigation intent, steering, movement integration, and
  post-step bookkeeping. Use the C# navigation and movement backends for the initial simulation.
  Combat and vision plug in later.
- Cap catch-up steps per frame and document the spiral-of-death guard.
- Add a GDScript facade that submits packed arrays and reads a snapshot handle.
- Add tests: create N units, step, inspect positions; submit a batch and observe one tick of latency at
  most; verify the world has no SceneTree access.

**Out of scope**
- SoA storage (M4-02); reuse the simplest storage that satisfies the API for this task.
- Snapshots (M4-03); return a temporary read-only view.
- Presentation and rendering.
- Determinism guarantees beyond stable ordering (M4-07).

**Part / tier:** simulation; C# medium tier.

**Feature slice:** a headless test creates units, orders them, steps the world, and reads new
positions without a scene.

**Contracts / events:** C-12; consumes C-06, C-09.

**Touchpoints:** `addons/rts_framework/dotnet/Simulation/`,
`addons/rts_framework/features/simulation/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] The world advances only by the fixed step.
- [ ] A batch of commands is visible in the next step, not mid-step.
- [ ] Catch-up is capped and reported.
- [ ] The world compiles without a reference to `SceneTree` or `Node`.
- [ ] A headless test can run 1,000 steps without leaking.
- [ ] Step time is measurable per stage.

**Depends on:** M1-01, M1-09, M3-02, M2-07.

**Size:** M.

**Agent notes:** this is the seam for everything that follows. Keep the facade small; do not let
presentation concerns leak into it. The Node driver is the only place that knows about frame time.
If the world needs a service, inject it; do not look it up globally.

---

## M4-02 — Add SoA entity storage and the ID allocator

**Goal:** large populations are stored in packed arrays indexed by `EntityId`, with stable indices and
safe reuse.

**In scope**
- Add structure-of-arrays storage for the components the simulation needs first: transform, velocity,
  team, radius, speed, path state, and a generic component mask.
- Implement an allocator that matches C-01: stable index, generation bump on free, invalid sentinel,
  and a free list.
- Add typed accessors and batch iteration that avoid per-entity object allocation.
- Add tests for allocation, reuse, generation mismatch, removal during iteration, and capacity growth.
- Publish the storage capacity and memory estimate to the benchmark report.

**Out of scope**
- Snapshot double buffering (M4-03).
- Archetype or ECS framework adoption.
- Serialization.

**Part / tier:** simulation; C# medium tier (C++ if the storage budget requires it in M4-08).

**Feature slice:** 10,000 units can be created and iterated without one object per unit.

**Contracts / events:** C-12, C-01; prepares C-13.

**Touchpoints:** `addons/rts_framework/dotnet/Simulation/`, `tests/`, `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] Indices are stable for the lifetime of an entity.
- [ ] A freed index is reused with a new generation.
- [ ] A stale ID cannot access the new occupant.
- [ ] Iteration does not allocate per entity.
- [ ] Capacity growth preserves indices.
- [ ] The memory estimate is within the approved budget at 10,000 units.

**Depends on:** M4-01, M1-02.

**Size:** M.

**Agent notes:** avoid a generic ECS library unless a measured need appears. Keep arrays packed and
`EntityId`-indexed. Never expose raw arrays to presentation; snapshots are the boundary. Document the
maximum component count and the mask width.

---

## M4-03 — Add the double-buffered `SnapshotBuffer` with dirty IDs

**Goal:** presentation reads a consistent snapshot while the simulation writes the next one, and only
changed entities are reported.

**In scope**
- Add a snapshot buffer (C-13) with two packed buffers, a current and a next index, and a dirty-ID
  list.
- Include the fields presentation needs first: position, facing, team, radius, and a visual state
  flag. Extend by versioned schema.
- Provide a batch read API and an interpolation alpha so renderers can smooth between ticks.
- Emit `SimulationTicked` and `SnapshotReady` once per tick (E-09), never per entity.
- Add tests for buffer swap, consistency during a simulated read, dirty-ID correctness, and despawn
  reporting.
- Add a simulation-only benchmark that reports tick time, memory, and snapshot copy cost.

**Out of scope**
- Presentation adapters (M4-04).
- Network serialization.
- Compressed snapshots.

**Part / tier:** simulation; C# medium tier with any native follow-up decided in M4-08.

**Feature slice:** a renderer can read one snapshot while the world advances, and it receives only the
IDs that changed.

**Contracts / events:** C-13; E-09.

**Touchpoints:** `addons/rts_framework/dotnet/Simulation/`, `tests/`, `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] Reads never observe a half-written tick.
- [ ] The dirty list contains exactly the changed IDs.
- [ ] Spawns and despawns are distinguishable.
- [ ] Two events per tick at most are emitted.
- [ ] The copy cost is measured at 1,000 and 5,000 units.
- [ ] The snapshot schema is versioned.

**Depends on:** M4-02.

**Size:** M.

**Agent notes:** copy only what presentation needs. Do not emit a signal per entity per frame. If the
dirty list is most of the buffer, send a full flag instead of thousands of IDs. Keep the buffer
layout documented for the native port.

---

## M4-04 — Add presentation adapters by `EntityId`

**Goal:** a visual node binds to an entity ID, updates from a snapshot, and unbinds on despawn.

**In scope**
- Define `IPresentationAdapter` (C-14): bind, unbind, update from a snapshot, set interpolation alpha,
  and report the bound ID.
- Add a `Node3D` adapter and a `Node2D` adapter for special units and buildings.
- Pool bindings to avoid per-spawn allocation churn.
- Handle missing IDs, duplicate binds, and despawn gracefully.
- Add tests with a fake snapshot: bind, update, interpolate, unbind, and rebind.
- Add a small scene that shows one node-based unit driven by a snapshot.

**Out of scope**
- MultiMesh crowds (M4-05).
- Selection or commands (M4-06).
- Animation blending.

**Part / tier:** presentation; GDScript light tier.

**Feature slice:** a node visual follows a simulated entity without owning simulation state.

**Contracts / events:** C-14; consumes C-13.

**Touchpoints:** `addons/rts_framework/features/presentation/2d/`,
`addons/rts_framework/features/presentation/3d/`, `tests/`, `demo/`, `docs/`.

**Acceptance / tests**
- [ ] Binding twice for the same ID is rejected or returns the existing binding.
- [ ] Updating with an unknown ID is ignored with one warning.
- [ ] Despawn unbinds and returns the visual to the pool.
- [ ] Interpolation uses the provided alpha and does not read frame time.
- [ ] 2D and 3D adapters pass the same contract tests.
- [ ] No adapter mutates simulation data.

**Depends on:** M4-03, M1-03.

**Size:** M.

**Agent notes:** presentation may read the snapshot; it may not write to the world. Keep one binding
per ID. Do not let the visual node’s transform feed back into the simulation. For Node-based special
units, the entity ID remains the join key.

---

## M4-05 — Add the MultiMesh presentation backend for 2D and 3D

**Goal:** thousands of units render from snapshots using MultiMesh in both dimensions.

**In scope**
- Add a 3D `MultiMeshInstance3D` backend and a 2D `MultiMeshInstance2D` backend.
- Write instance transforms from the snapshot in one batch per tick, with interpolation.
- Support per-instance team color or a material parameter, and a visibility/state flag.
- Handle capacity growth, despawn compaction, and a documented maximum instance count.
- Add a scene with 1,000 instanced units and a test that the instance count matches the live count.
- Benchmark the update cost separately from navigation and simulation.

**Out of scope**
- Per-instance animation, skinning, or LOD.
- Selection highlights (M4-06).
- Shadows and material quality tuning.

**Part / tier:** presentation; GDScript light tier with a C# data path.

**Feature slice:** 1,000 units render in 2D and 3D from snapshots without 1,000 visual nodes.

**Contracts / events:** C-14; consumes C-13.

**Touchpoints:** `addons/rts_framework/features/presentation/2d/`,
`addons/rts_framework/features/presentation/3d/`, `tests/`, `demo/`, `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] Instance count equals live entity count.
- [ ] Transforms match the snapshot within tolerance.
- [ ] Despawn compacts instances without leaving ghosts.
- [ ] 2D and 3D both render at the target count.
- [ ] Update cost is reported separately.
- [ ] Memory stays within the approved budget.

**Depends on:** M4-04.

**Size:** M.

**Agent notes:** use a fixed instance buffer and a dirty range where possible. Do not create one
MultiMesh per unit. Document the material contract for team colors so games can override it.

---

## M4-06 — Move selection and commands onto snapshots and the spatial index

**Goal:** selection picks IDs from the spatial index, commands target IDs, and neither scans Node
groups or owns movement state.

**In scope**
- Selection queries the simulation’s spatial index for the cursor or box, using presentation
  positions for screen projection.
- Commands carry recipient entity IDs plus target IDs or positions; validation uses the world’s read
  view. A selection-wide order carries all selected IDs in one command; per-slot formation orders
  carry one recipient each.
- Command submission goes to `SimulationWorld.submit_commands` in a batch.
- Keep special Node entities working through an adapter that maps their IDs into the same command
  path.
- Emit selection and order events as before (E-02, E-03); simulation tick events stay batched (E-09).
- Add end-to-end tests at 2,000 and 5,000 units: select 100, order a move, verify positions after N
  ticks.

**Out of scope**
- Vision from snapshots (M5-03).
- Squads and abilities (M6).
- Command UI.

**Part / tier:** selection, command, simulation; mixed.

**Feature slice:** selecting and ordering 5,000 units does not scan every Node, and a selection-wide
order is submitted as one command with all recipient IDs rather than one command per entity.

**Contracts / events:** C-12, C-14; E-02, E-03, E-09.

**Touchpoints:** `addons/rts_framework/features/selection/`,
`addons/rts_framework/features/command/`, `addons/rts_framework/dotnet/Simulation/`, `tests/`,
`demo/`, `docs/`.

**Acceptance / tests**
- [ ] Box selection returns the correct IDs at 5,000 units.
- [ ] A group order is one batched submission.
- [ ] Stale IDs are rejected without affecting the batch.
- [ ] Special Node entities remain selectable and commandable.
- [ ] Event counts scale with changes, not with entity count.
- [ ] No `get_nodes_in_group("units")` remains in the selection path.

**Depends on:** M4-04, M1-08, M1-09, M3-03.

**Size:** M.

**Agent notes:** keep the presentation-to-simulation boundary one-way for commands. Selection visuals
still use the presentation adapters. Do not let the Node demo bypass validation; route it through the
same facade. If selection migration and command migration together exceed the size cap, split them
into two PRs against the same snapshot contract; selection can land first because commands already use
IDs after M1-09.

---

## M4-07 — Add determinism-friendly rules and replay tests

**Goal:** the simulation is reproducible from a seed and a command log, without promising full
network determinism.

**In scope**
- Add a seedable RNG owned by the world; no global `randf` in simulation code.
- Make iteration order stable for command application and snapshot writing.
- Add a serializable command log with tick numbers and batch boundaries.
- Add a replay test: run a scenario twice with the same seed and log, compare a state hash per tick.
- Add a test that a different seed changes behavior where randomness is used.
- Document the determinism limits (floating point, platform differences) and what is guaranteed.

**Out of scope**
- Fixed-point math, lockstep networking, rollback, or cross-platform bitwise guarantees.
- Replay UI.

**Part / tier:** simulation; C# medium tier.

**Feature slice:** the same seed and command log produce the same state hash on the same build.

**Contracts / events:** C-12; E-09.

**Touchpoints:** `addons/rts_framework/dotnet/Simulation/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] No simulation code calls global random functions.
- [ ] Replay of the same log produces the same per-tick hash.
- [ ] Changing the seed changes a scenario that uses randomness.
- [ ] Command batches are order-stable.
- [ ] The hash covers position, facing, and live IDs.
- [ ] The limits are documented.

**Depends on:** M4-01, M4-02.

**Size:** M.

**Agent notes:** determinism is a debugging and replay aid now, not a multiplayer promise (ADR-020).
Do not add fixed-point math. Keep the hash cheap and deterministic; do not include presentation state.

---

## M4-08 — Decide the tick tier from measurement, and record it

**Goal:** the tick and storage tier is chosen from measured data, not assumption, and the decision is
recorded.

**In scope**
- Run the simulation-only benchmark from M4-03 at 1,000, 2,000, and 5,000 units. Compare it
  with the presentation benchmark from M4-05, reporting the costs separately.
- Compare against the approved budgets in `plan/10`.
- Record where the time goes: commands, navigation intent, steering, integration, snapshots, and
  presentation copy.
- Decide: keep C#, move a specific stage to C++, or defer. Record the decision as an ADR amendment or
  a short decision note.
- If a move is required, create the follow-up issue with the measured target and scope; do not
  implement it in this PR.
- Record the rollback or fallback path.

**Out of scope**
- Implementing the C++ tick loop.
- Reworking the benchmark harness.

**Part / tier:** simulation and performance; decision task.

**Feature slice:** the project has a numbered, evidence-based tier decision for the tick loop.

**Contracts / events:** C-12, C-13; C-20.

**Touchpoints:** `docs/planning/plan/08-architecture-decisions.md`,
`docs/planning/plan/10-performance-budgets.md`, `docs/performance/`, `benchmarks/`.

**Acceptance / tests**
- [ ] The report covers 1,000, 2,000, and 5,000 units.
- [ ] The decision names the stage and the measured budget miss or margin.
- [ ] The decision cites the exact report and commit.
- [ ] A follow-up issue exists when the decision requires code.
- [ ] The fallback path is documented.

**Depends on:** M4-03, M4-05, M0.5.

**Size:** S (docs and benchmark run; no feature code).

**Agent notes:** “C# is fast enough” is a valid decision if the numbers show it. Known heavy kernels
stay C++ regardless (ADR-026); this task is about the tick loop and storage, not about re-litigating
A* or steering. Do not hide a miss behind an average.

---

## M4-09 — Add the 5,000-unit demo and performance report for 2D and 3D

**Goal:** a public demo runs 5,000 units from snapshots in both dimensions and reports against the
reference baseline.

**In scope**
- Add a demo scene in 2D and 3D that uses `SimulationWorld`, the MultiMesh backend, selection, and
  batched commands.
- Include a deterministic scenario: spawn, group move, choke point or obstacle, and a stable camera.
- Record frame and tick p50/p95/p99, simulation stages, snapshot copy, presentation update, memory,
  and instance count.
- Compare against the M0.5 baseline and the approved budgets.
- Document how to run the demo and how to read the report.
- Add a CI smoke variant at a small count.

**Out of scope**
- Combat, vision, economy, and production (M5, M6).
- 10,000 units (M7-05).
- Final art and UI.

**Part / tier:** demo, simulation, presentation; mixed.

**Feature slice:** a reviewer runs the 2D and 3D demos at 5,000 units and sees the measured result.

**Contracts / events:** C-12, C-13, C-14; E-09.

**Touchpoints:** `demo/2d/`, `demo/`, `benchmarks/scenarios/`, `docs/performance/`, `tests/`.

**Acceptance / tests**
- [ ] 5,000 units spawn, move, and remain selectable in 2D and 3D.
- [ ] The demo has no per-unit visual nodes.
- [ ] The report separates simulation, snapshot, and rendering cost.
- [ ] p95 frame and tick are compared to the budget.
- [ ] The result is reproducible from the commit and seed.
- [ ] A budget miss is documented with the next action.
- [ ] The CI smoke variant stays within its time limit.

**Depends on:** M4-05, M4-06, M4-07, M4-08.

**Size:** M.

**Agent notes:** do not put fog, combat, or economy in this demo; those arrive in M5 and M6. If the
demo misses the budget, report it and point at M4-08 or the relevant follow-up. Keep the 3D demo’s
Node path available for special units.

---

## M4 completion checklist

- [ ] `SimulationWorld` runs a fixed tick without SceneTree access.
- [ ] SoA storage holds 10,000 entities without an object per unit.
- [ ] Snapshots are double-buffered and dirty-ID based.
- [ ] Node and MultiMesh presentation adapters work in 2D and 3D.
- [ ] Selection and commands use IDs and the spatial index.
- [ ] Replays are reproducible from seed and command log.
- [ ] The tick tier decision is measured and recorded.
- [ ] The 5,000-unit demo meets or reports against the budgets.
- [ ] No per-entity-per-frame cross-tier calls exist in the demo paths.
