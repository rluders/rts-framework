# M2 — Navigation — Execution Plan

Goal: dimension-agnostic navigation with a swappable backend, a chunked grid world, individual
pathfinding, group flow fields, native kernels, and editor overlays.

Exit criteria: individual units and groups cross obstacles and terrain costs in reproducible 2D and
3D scenes; C# and C++ backends agree within tolerance; the native kernels show a measured gain; the
editor can show the grid, costs, flow, and paths.

Tier rule for this milestone (ADR-001, ADR-026): the C# implementations exist to validate the data
model and public API and measure the first simulation. A*, Dijkstra, flow fields, and grid queries
are required C++ targets under ADR-026. For other systems, profiling against the approved budgets
decides the final tier.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M2-01 | Add the navigation backend contract and `NavigationProfile` | C# + GDScript | M | — |
| M2-02 | Add the Godot navmesh backends for 2D and 3D | C# | M | M2-01 |
| M2-03 | Add the chunked `NavigationWorld` grid data model | C# | M | — |
| M2-04 | Add the editor grid bake from collision and navmesh | GDScript + editor | M | M2-03 |
| M2-05 | Add runtime per-chunk obstacle updates | C# + GDScript | M | M2-03 |
| M2-06 | Add A* and Dijkstra over the grid, C# interim | C# | M | M2-01, M2-03 |
| M2-07 | Add the flow field and cache, C# interim | C# | M | M2-06 |
| M2-08 | Add the native scaffold: CMake, godot-cpp, GDExtension, Catch2 | C++ | M | M0-03, M2-03, M4-08, M4-09 |
| M2-09 | Port A* and Dijkstra to C++ with equivalence tests | C++ | M | M2-06, M2-08 |
| M2-10 | Port the flow field to C++ with batch queries and a benchmark | C++ | M | M2-07, M2-09 |
| M2-11 | Add navigation debug overlays for 2D and 3D | GDScript + editor | M | M2-04, M2-07 |

Ordering: M2-01 → M2-02 is the backend track. M2-03 → M2-04 → M2-05 is the grid track. M2-06 depends
on M2-01 and M2-03; M2-07 follows M2-06. Use those C# backends to measure the simulation in M4-08
and M4-09 before starting M2-08. Then run M2-09 followed by the M2-10 flow-field port. M2-11 can
start after M2-04 and M2-07.

---

## M2-01 — Add the navigation backend contract and `NavigationProfile`

**Goal:** every navigation implementation exposes the same small method set, and a profile describes
its map assumptions.

**In scope**
- Define the `INavigationBackend` contract (C-07) as a documented, GDScript-visible method set:
  prepare or bind a map, find a path, return the next path position, report reachability, and report
  a map or grid revision.
- Add a C# `NavigationBackend : Node` base for C# implementations; GDScript implementations match the
  same method names and pass the same conformance tests.
- Add a `NavigationProfile` Resource: dimension, agent radius, agent height, max slope, cell size,
  chunk size, cost multipliers, diagonal policy, maximum path points, query budget, and cache TTL.
- Add validation warnings for impossible profiles (for example a radius larger than the cell size).
- Add conformance tests that run against a fake backend and assert method behavior, including an
  empty path and an unreachable target.

**Out of scope**
- A concrete map backend (M2-02).
- Grid storage (M2-03).
- Path smoothing and local avoidance.

**Part / tier:** navigation; C# medium tier for the contract base, GDScript for the profile and tests.

**Feature slice:** swapping a fake backend for the Godot backend requires no caller change.

**Contracts / events:** C-07.

**Touchpoints:** `addons/rts_framework/features/navigation/`,
`addons/rts_framework/dotnet/Navigation/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] The conformance suite passes for the fake backend.
- [ ] A profile round-trips through save and load.
- [ ] Invalid profiles produce configuration warnings, not crashes.
- [ ] Backend methods never return null where an empty result is defined.
- [ ] The contract has no per-entity-per-frame requirement.

**Depends on:** none.

**Size:** M.

**Agent notes:** do not make the contract inherit from a GDScript script if C# must implement it; use
a method-level contract plus a C# base Node. Document which methods are synchronous and which may be
batched. Revisions are opaque values; callers compare equality, not order.

---

## M2-02 — Add the Godot navmesh backends for 2D and 3D

**Goal:** the existing Godot navigation maps are available through the backend contract, without a
`NavigationAgent` node per unit.

**In scope**
- Implement a 3D backend that binds a `NavigationServer3D` map and answers path and next-position
  queries.
- Implement a 2D backend with the same behavior through `NavigationServer2D`.
- Return packed path arrays in the dimension's native type and keep endpoint behavior identical to
  the current agent path for the same map.
- Report the map revision and support explicit rebinding when the map changes.
- Add test scenes with a navmesh and an obstacle; assert that a path avoids the obstacle and that an
  unreachable target returns an empty path.
- Keep the existing `NavigationAgent` scenes untouched; integration is M3.

**Out of scope**
- Entity movement integration (M3-02).
- Path following, avoidance, and steering (M3).
- Runtime navmesh baking or grid baking (M2-04).

**Part / tier:** navigation; C# medium tier.

**Feature slice:** a caller gets a 2D and a 3D path from the backend without creating an agent node.

**Contracts / events:** C-07.

**Touchpoints:** `addons/rts_framework/dotnet/Navigation/`, `addons/rts_framework/features/navigation/`,
`tests/`, test scenes under `tests/fixtures/` or `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] 2D and 3D paths start and end at the requested points within tolerance.
- [ ] A wall between start and target produces a path that does not cross it.
- [ ] An isolated target returns an empty path and a clear reachability result.
- [ ] Rebinding after a map change is reflected by a new revision.
- [ ] No per-unit agent node is created by the backend.

**Depends on:** M2-01.

**Size:** M.

**Agent notes:** a `NavigationServer` map must be active before querying; the test must wait for the
map synchronization frame. Do not use `NavigationAgent3D` internally to “reuse” avoidance; that would
reintroduce the per-unit cost this milestone removes.

---

## M2-03 — Add the chunked `NavigationWorld` grid data model

**Goal:** a deterministic, serializable grid stores cost, elevation, obstacle state, and revision per
chunk.

**In scope**
- Add a grid world with configurable cell size, chunk size, and origin.
- Store per chunk: traversal cost, elevation or height, obstacle/blocked flag, and a revision value.
- Provide world-to-cell, cell-to-world, chunk lookup, bounds checks, and neighbor iteration.
- Provide setters that bump only the affected chunk's revision.
- Serialize with a version header, dimensions, cell size, and packed arrays; reject mismatched
  versions with a clear error.
- Add tests for negative coordinates, chunk boundaries, revision isolation, and round-trip
  serialization.

**Out of scope**
- Pathfinding (M2-06).
- Baking from a scene (M2-04).
- Runtime updates from gameplay (M2-05).
- Multi-layer or 3D volumetric grids; the navigation grid is 2D in both modes.

**Part / tier:** navigation; C# medium tier.

**Feature slice:** a grid can be created, edited, saved, loaded, and compared by hash.

**Contracts / events:** C-08.

**Touchpoints:** `addons/rts_framework/dotnet/Navigation/`, `tests/csharp/`, `docs/`.

**Acceptance / tests**
- [ ] Round-trip serialization preserves every cell and revision.
- [ ] Negative world coordinates map to the correct cell.
- [ ] Editing one chunk does not change another chunk's revision.
- [ ] Out-of-bounds reads return a defined blocked value, not an exception.
- [ ] Two identical grids produce the same hash.

**Depends on:** none.

**Size:** M.

**Agent notes:** keep the domain free of Godot types so the C++ port can share the model. Decide and
document the elevation convention (a float height above the plane, or an integer level) now; changing
it later breaks baked maps. The grid is 2D even in 3D; height is an attribute.

---

## M2-04 — Add the editor grid bake from collision and navmesh

**Goal:** an editor tool produces a `NavigationWorld` from the level geometry deterministically.

**In scope**
- Add a `@tool` bake node or tool-menu action with exported source root, collision mask, cell size,
  agent radius, agent height, and output path.
- Rasterize collision shapes and navmesh triangles into blocked and cost cells, using the profile's
  radius and height.
- Mark the map border and unreachable islands consistently.
- Write a versioned grid resource and report a summary: dimensions, blocked cells, bake time, and
  hash.
- Add a deterministic test scene; baking twice produces the same hash.
- Document the bake workflow and the supported geometry types.

**Out of scope**
- Runtime obstacle updates (M2-05).
- Pathfinding and flow fields (M2-06, M2-07).
- Automatic re-bake on scene save; it is an explicit action.
- Import plugins.

**Part / tier:** navigation and editor; GDScript light tier.

**Feature slice:** a level with a box obstacle produces a grid where the obstacle footprint is blocked
and the surrounding cells are walkable.

**Contracts / events:** C-08.

**Touchpoints:** `addons/rts_framework/features/navigation/editor/`, test fixture scene,
`tests/`, `docs/`.

**Acceptance / tests**
- [ ] Baking the fixture twice yields the same hash.
- [ ] The obstacle footprint is blocked in both 2D and 3D fixtures.
- [ ] Cell size and agent radius changes are reflected in the summary.
- [ ] The bake does not modify the source scene.
- [ ] An unsupported geometry type produces a warning, not a silent hole.

**Depends on:** M2-03.

**Size:** M.

**Agent notes:** use physics or collider polygons, not rendered meshes. Do not run a full bake on
every editor frame; the bake is an explicit user action. Clamp the maximum grid size and report the
memory estimate before baking a huge level.

---

## M2-05 — Add runtime per-chunk obstacle updates

**Goal:** gameplay can block or unblock an area at runtime and invalidate only the affected chunks.

**In scope**
- Add a runtime wrapper or manager that owns a baked grid and exposes `set_area_blocked`,
  `clear_area`, and `get_revision`.
- Update every overlapped cell, bump only the affected chunks, and emit a signal with the changed
  chunk coordinates.
- Provide a batch form for many updates in one call.
- Add tests for a single cell, a circle overlapping several chunks, clearing, and revision changes.
- Document the threading rule: updates happen on the main thread in this milestone.

**Out of scope**
- Path or flow-field recomputation (M2-06, M2-07 consume the revision).
- Multi-threaded updates.
- Dynamic navmesh rebaking.

**Part / tier:** navigation; C# medium tier with a GDScript-facing Node wrapper.

**Feature slice:** placing a temporary wall invalidates exactly the chunks it touches.

**Contracts / events:** C-08.

**Touchpoints:** `addons/rts_framework/features/navigation/`,
`addons/rts_framework/dotnet/Navigation/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] A one-cell update bumps only that chunk.
- [ ] A circular update bumps every overlapped chunk once.
- [ ] Clearing restores the original traversal values.
- [ ] Repeated identical updates do not bump revisions.
- [ ] The batch form produces the same state as repeated single updates.

**Depends on:** M2-03.

**Size:** M.

**Agent notes:** keep the update path allocation-free in the common case; the city-builder demo will
place and remove buildings. Do not mark the whole grid dirty for one obstacle.

---

## M2-06 — Add A* and Dijkstra over the grid, C# interim

**Goal:** individual paths work on the grid backend, with costs and obstacles, behind C-07.

**In scope**
- Implement Dijkstra and A* over `NavigationWorld`, with configurable cardinal and diagonal movement
  and terrain cost multipliers.
- Return a path in world coordinates plus the expanded-node count for diagnostics.
- Use deterministic tie-breaking so repeated queries produce the same path.
- Respect a maximum expansion budget and return a defined failure result.
- Add tests on hand-built grids: straight line, obstacle detour, cost preference, unreachable target,
  and diagonal corner cutting.
- Compare path validity against the Godot navmesh backend on a simple map where both are applicable.
- Add a micro-benchmark using the C-20 scenario shape.

**Out of scope**
- Flow fields and group paths (M2-07).
- C++ port (M2-09).
- Path smoothing and string pulling.

**Part / tier:** navigation; C# medium tier (interim).

**Feature slice:** one unit can request a path across a costed grid with obstacles and receive a
deterministic result.

**Contracts / events:** C-07, C-08; C-20 for the micro-benchmark.

**Touchpoints:** `addons/rts_framework/dotnet/Navigation/`, `tests/csharp/`, `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] Dijkstra and A* return paths with the same cost on the same grid.
- [ ] A* expands no more nodes than Dijkstra on the same query.
- [ ] Diagonal corner cutting is controlled by the profile and tested both ways.
- [ ] Unreachable targets fail within the expansion budget.
- [ ] Repeated queries produce identical paths.
- [ ] The benchmark reports query time p50/p95.

**Depends on:** M2-01, M2-03.

**Size:** M.

**Agent notes:** this is a correctness and API validation step, not the final performance tier.
Keep the search allocation-light but do not micro-optimize before the C++ port. Document the
heuristic's admissibility assumptions when terrain costs are below 1.

---

## M2-07 — Add the flow field and cache, C# interim

**Goal:** many units sharing a destination use one integration field and one flow field, invalidated
by chunk revision.

**In scope**
- Compute an integration field from a goal cell using the grid cost and a chosen neighborhood.
- Derive a flow direction per cell and expose a batched query for many start cells.
- Cache fields by goal and the set of contributing (chunk ID, revision) pairs; invalidate when
  any dependency changes.
- Add an API to sample the field for many entities in one call.
- Add tests for a single goal, multiple goals, obstacle rerouting, cache reuse, and invalidation.
- Add a benchmark comparing one flow-field build plus N samples against N individual A* queries.

**Out of scope**
- C++ port (M2-10).
- Movement integration (M3).
- Multi-goal blending or dynamic crowd repulsion.

**Part / tier:** navigation; C# medium tier (interim).

**Feature slice:** a group ordered to the same point shares one field and samples directions cheaply.

**Contracts / events:** C-07, C-08.

**Touchpoints:** `addons/rts_framework/dotnet/Navigation/`, `tests/csharp/`, `benchmarks/`, `docs/`.

**Acceptance / tests**
- [ ] The field routes around blocked cells.
- [ ] A second query with the same goal and revisions hits the cache.
- [ ] Changing a dependency chunk invalidates the cache.
- [ ] Batch sampling produces the same directions as single sampling.
- [ ] The benchmark shows the crossover point versus individual A*.
- [ ] Cache memory is bounded by a documented limit.

**Depends on:** M2-06.

**Size:** M.

**Agent notes:** cache keys must include every chunk that contributed to the field, not just the goal
chunk. Keep an eviction policy; an unbounded cache is a leak. Do not build a field per entity.

---

## M2-08 — Add the native scaffold: CMake, godot-cpp, GDExtension, Catch2

**Goal:** a C++20 core library builds, runs unit tests, loads in Godot as a GDExtension, and answers
one query end to end.

**In scope**
- Add `native/rts_core/` with `include/`, `src/`, `tests/`, and a CMake build for a C++20 static
  library.
- Add `native/godot_extension/` with godot-cpp pinned to the engine version, a `.gdextension` file,
  and one adapter class that calls the core.
- Add one simple query through the adapter (for example a version or echo query) to prove marshalling.
- Add a Catch2 test suite for the core.
- Add a CI job that builds the core and extension and loads the extension headlessly.
- Document the local build and how the extension is discovered by Godot.
- Ignore native build outputs; do not commit binaries.

**Out of scope**
- Porting pathfinding or any other kernel (M2-09, M2-10).
- Prebuilt binaries for all platforms (M7-04).
- Console export.

**Part / tier:** native; C++ high tier.

**Feature slice:** a GDScript call reaches a C++ adapter, which calls the core library and returns a
value; Catch2 and the Godot load check are green.

**Contracts / events:** none beyond the C++ boundary; prepares C-07.

**Touchpoints:** `native/`, `.gdextension`, `.github/workflows/`, `.gitignore`, `docs/native/`.

**Acceptance / tests**
- [ ] CMake configures and builds from a clean checkout.
- [ ] Catch2 tests run and pass.
- [ ] Godot loads the extension headlessly without errors.
- [ ] GDScript calls the adapter and gets the expected value.
- [ ] No generated binaries or object files are committed.
- [ ] The godot-cpp revision and engine version are pinned and documented.

**Depends on:** M0-03, M2-03, M4-08, M4-09.

**Size:** M (scaffold, but several build files).

**Agent notes:** the core library must not include Godot headers; the extension is the only place that
converts types. Keep the adapter minimal and batch-oriented. If godot-cpp has no matching tag for the
pinned engine, stop and amend ADR-015 rather than mixing versions. Build time matters; cache the
godot-cpp build in CI.

---

## M2-09 — Port A* and Dijkstra to C++ with equivalence tests

**Goal:** the grid pathfinders run natively, produce equivalent results, and are measurably faster.

**In scope**
- Port the grid model and the A*/Dijkstra searches to the C++ core using the core's own vector and
  container types.
- Expose the searches through the GDExtension adapter with batched inputs and packed outputs.
- Keep the C# implementation as a switchable backend and a reference.
- Add equivalence tests: same path cost and endpoint on generated grids; tie-breaking differences are
  explicitly allowed and listed.
- Add a before/after benchmark on the reference grid sizes.
- Document the backend switch.

**Out of scope**
- Flow fields (M2-10).
- Movement integration.
- SIMD or multithreaded search.

**Part / tier:** native; C++ high tier.

**Feature slice:** a query can run through the C++ backend with the same result as the C# backend, at
a measured lower cost.

**Contracts / events:** C-07, C-08; C-20 for the benchmark.

**Touchpoints:** `native/rts_core/`, `native/godot_extension/`,
`addons/rts_framework/dotnet/Navigation/` (switch only), `benchmarks/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] C++ tests cover straight, detour, costed, and unreachable cases.
- [ ] Equivalence holds on at least 100 generated grids.
- [ ] The API is batched; no per-cell call crosses the boundary.
- [ ] The benchmark reports both backends on the same workload.
- [ ] The backend can be switched by configuration without code changes.

**Depends on:** M2-06, M2-08.

**Size:** M.

**Agent notes:** do not include Godot types in the core domain. Keep the C# backend for comparison and
fallback. If equivalence fails because of tie-breaking, document the rule rather than forcing one
implementation to copy the other's incidental order.

---

## M2-10 — Port the flow field to C++ with batch queries and a benchmark

**Goal:** group navigation runs on native flow fields and supports batched sampling.

**In scope**
- Port integration-field construction and flow derivation to the C++ core.
- Keep the cache semantics from M2-07, including each contributing chunk ID and revision.
- Expose a batched sample API that accepts many packed positions and returns many directions.
- Add equivalence tests against the C# field on the same grids.
- Benchmark build time and sampling throughput against the C# version.
- Document the cache key and the invalidation rules.

**Out of scope**
- Steering and local avoidance (M3).
- Movement integration (M3).
- Multi-threaded field construction.

**Part / tier:** native; C++ high tier.

**Feature slice:** a 1,000-unit group samples one native flow field in one batched call.

**Contracts / events:** C-07, C-08; C-20.

**Touchpoints:** `native/rts_core/`, `native/godot_extension/`, `benchmarks/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Directions match the C# backend within the documented tolerance.
- [ ] A blocked-chunk change invalidates the field.
- [ ] The batch API returns one result per input, not a dictionary per entity.
- [ ] The benchmark covers 100 to 2,000 units.
- [ ] Memory stays within the approved budget.
- [ ] The C# backend remains selectable.

**Depends on:** M2-07, M2-09.

**Size:** M.

**Agent notes:** avoid per-entity allocation at the boundary; use packed arrays. Field construction
and sampling are separate costs and must be reported separately. Keep the C# path for tests and
fallback until M3 proves the native path in the demo.

---

## M2-11 — Add navigation debug overlays for 2D and 3D

**Goal:** a developer can see the grid, costs, obstacles, flow arrows, revisions, and a path in the
editor and at runtime.

**In scope**
- Add overlay drawers for 2D and 3D that render cell bounds, blocked cells, cost shading, chunk
  boundaries, flow arrows, and a selected path.
- Add toggles for each layer and a maximum draw budget.
- Show the chunk revision of the hovered cell and the profile values in use.
- Make the overlay usable in the editor for a baked grid and at runtime for a loaded one.
- Add a test that the overlay enables and disables without errors.
- Document the shortcuts or exported toggles.

**Out of scope**
- The debug dock UI (M7-02).
- Profiler timelines.
- Editing the grid by painting (a later authoring tool).

**Part / tier:** editor and debug; GDScript light tier.

**Feature slice:** a developer can point at a cell and see its cost, blocked state, revision, and flow
direction in both dimensions.

**Contracts / events:** C-08.

**Touchpoints:** `addons/rts_framework/debug/`, `addons/rts_framework/features/navigation/editor/`,
`demo/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Overlays toggle on and off without leaking nodes.
- [ ] 2D and 3D overlays render at the correct scale.
- [ ] Large grids respect the draw budget.
- [ ] The path overlay follows the chosen backend.
- [ ] Editor overlays do not run during gameplay unless enabled.

**Depends on:** M2-04, M2-07.

**Size:** M.

**Agent notes:** use immediate-mode drawing or a bounded MultiMesh; do not create one node per cell.
Keep overlay code separate from navigation domain code. The editor overlay must not mark the scene
dirty.

---

## M2 completion checklist

- [ ] The backend contract and profile are used by both the navmesh and grid backends.
- [ ] The grid world is deterministic, serializable, and chunk-revisioned.
- [ ] A level can be baked in the editor and updated at runtime.
- [ ] A* and Dijkstra work in C# and C++ with equivalence tests.
- [ ] Flow fields work in C# and C++ with cache invalidation and batch sampling.
- [ ] The native extension builds and loads in CI.
- [ ] Debug overlays show grid, cost, flow, and path in 2D and 3D.
- [ ] No per-unit `NavigationAgent` is required by the backend.
- [ ] Benchmarks compare the baseline, the C# interim, and the C++ kernels.

## Deferred to later milestones

- Movement integration and steering: M3.
- Simulation-owned navigation and snapshots: M4.
- Vision on the grid: M5.
- Editor dock: M7.
