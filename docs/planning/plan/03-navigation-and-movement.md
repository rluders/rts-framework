# 03 — Navigation, Movement, and Crowd

The known heavy navigation systems are C++ targets: grid and flow-field queries, A*/Dijkstra, spatial hash, steering/crowd, and batched updates (09 §1, ADR-026). C# and GDScript provide orchestration, configuration, and editor/backend adapters.

## Navigation is a set of strategies

There is no single algorithm suitable for every use case.

- A*: individual paths and one-off queries.
- Dijkstra: cost/integration fields and propagation from a destination.
- Flow Field: many agents sharing compatible destinations and navigation profiles.
- HPA*: hierarchical planning on large maps.
- Theta*: an alternative for paths less constrained by a grid, when the model supports it.
- JPS: a possible optimization for suitable uniform grids.
- Godot NavigationServer2D/3D: native navmesh integration when appropriate.

The audit must identify what the project already implements and select algorithms based on use cases.

## NavigationWorld

A logical model independent of the terrain's visual representation.

Concepts:
- NavigationMap;
- Grid or NavMesh;
- Chunk;
- NavigationLayer;
- Obstacle;
- NavigationProfile;
- revision/invalidation data.

A grid cell may contain:
- terrain_cost;
- elevation;
- slope;
- flags;
- region_id;
- walkability.

The concrete representation must fit the game; do not introduce it without a clear need.

## 2D and 3D

The grid is 2D in both modes; 3D adds elevation as cell data. The navmesh backend uses `NavigationServer2D` for 2D and `NavigationServer3D` for 3D. Both are supported from day 0 (ADR-014), and navigation profiles, costs, and debug overlays behave the same way in both.

## Navigation Profiles

Configurable profiles, for example:
- Infantry;
- HeavyInfantry;
- WheeledVehicle;
- TrackedVehicle;
- Aircraft;
- Naval;
- Worker.

A profile may define dimensions, terrain costs, maximum slope, speed, and restrictions. There is no need to implement every profile in the first release.

## Flow Field

Components:
1. Cost Field: traversal cost of each cell.
2. Integration Field: accumulated cost to the destination, computed using Dijkstra.
3. Direction Field: local direction that reduces integrated cost.
4. Cache: reuse by destination, profile, and relevant map revision.
5. Scheduler: batched/asynchronous computation where needed.

The cache should have a memory policy and localized invalidation. Avoid invalidating the entire map when only a small region changes.

Conceptual key:

```cpp
struct FlowFieldKey {
    uint64_t destination_id;
    uint32_t navigation_profile_id;
    uint32_t movement_layer_id;
    uint32_t map_revision;
    // Every chunk that contributed to the integration field, not only the goal chunk.
    // Store the dependency set directly, or a stable fingerprint of sorted (chunk_id, revision) pairs.
    uint64_t dependency_fingerprint;
};
```

`dependency_fingerprint` covers every chunk the field reads, so an edit to any contributing chunk
invalidates the field. A single `chunk_revision` is insufficient because a flow field can span
multiple chunks. `map_revision` changes only for global events such as a new map or a layout-wide
rebuild.

## Navigation levels

- Strategic: routes between regions/chunks, HPA* or graph.
- Tactical: A*, Dijkstra, or Flow Field.
- Local: steering and avoidance.

All three levels are not mandatory in the first version.

## Movement pipeline

```text
Navigation Result
    -> Desired Direction
    -> Formation Constraints
    -> Steering
    -> Collision Avoidance
    -> Movement Integration
    -> Simulation State
```

Keep responsibilities separate to make testing and backend replacement easier.

## Steering

Potential behaviors:
- Seek;
- Arrive;
- Separation;
- Alignment;
- Cohesion;
- Obstacle Avoidance;
- Formation Steering;
- Flow Following.

Implement only the behaviors needed by real scenarios.

## Spatial Hashing

Use a spatial index for local-neighbor queries and avoid comparing every unit with every other unit.

Naive pairwise searches grow quadratically. Evaluate the index with dense, sparse, and non-uniform distributions.

## Avoidance

RVO/ORCA can be useful, but should not automatically be applied to every unit. Evaluate cost, visual quality, and congestion scenarios.

Godot `NavigationAgent2D`/`NavigationAgent3D` may remain a backend for special units or smaller populations. Do not assume it is suitable for thousands of agents without benchmarking against the budgets in `10-performance-budgets.md`.

## Formations

Formation System independent of navigation:
- Line;
- Column;
- Wedge;
- Box;
- Circle;
- Custom.

Concepts:
- anchor;
- layout;
- slots;
- assignment;
- movement;
- integrity.

The formation defines slots and constraints; navigation moves the formation toward its destination.
