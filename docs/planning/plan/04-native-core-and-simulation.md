# 04 — Native Core and Large-Scale Simulation

## Native strategy

Reference stack:
- C++20;
- CMake;
- godot-cpp;
- GDExtension;
- Catch2;
- GdUnit4 for GDScript and C# integration tests;
- CI for supported platforms.

Prefer GDExtension over a custom engine module for distribution. Consider a custom module only when a concrete requirement cannot be met by GDExtension.

## Separation

```text
native/
├── rts_core/          # C++ domain library
└── godot_extension/   # GDExtension adapter
```

The core should avoid dependencies on Node, SceneTree, Resource, and Object. It also uses its own math and container types (`Vec2`, `Vec3`, and so on); godot-cpp headers stay in the adapter. The adapter converts types and exposes a safe API to Godot.

## Migration candidates

Definite C++ targets (09 §1). These are heavy computations and are expected to dominate the tick:
- NavigationGrid;
- Dijkstra;
- A*;
- Flow Field;
- Spatial Hash;
- Steering/Crowd;
- mass unit updates and batched movement.

Medium tier, in C#:
- AI, ability and damage resolution, targeting, production queues, squad logic, command validation, and the first `SimulationWorld` facade and gameplay orchestration.

Light tier, kept in GDScript:
- RTSController;
- Selection;
- Command Manager;
- gameplay entities;
- high-level API;
- scene/editor integration.

The `SimulationWorld` tick loop and storage move to C++ if the budgets in `10-performance-budgets.md` require it. For systems outside the required C++ list, profiling against the approved budgets determines the final tier (ADR-026).

## Data-oriented simulation

Conceptual SoA model:

```cpp
struct Vec3 { float x, y, z; };

struct UnitStorage {
    std::vector<Vec3> positions;
    std::vector<Vec3> velocities;
    std::vector<Vec3> desired_velocities;
    std::vector<float> speeds;
    std::vector<float> accelerations;
    std::vector<uint32_t> flags;
    std::vector<uint32_t> teams;
    std::vector<uint32_t> archetypes;
};
```

IDs should tolerate slot reuse:

```cpp
struct EntityId {
    uint32_t index;
    uint32_t generation;
};
```

Do not adopt SoA blindly: compare layouts with representative benchmarks.

## Fixed timestep and snapshots

A fixed 30 Hz tick (dt = 1/30 s) is an initial hypothesis to evaluate, not a requirement. Rendering can interpolate snapshots where appropriate.

A fixed timestep alone does not guarantee determinism. Update order, concurrency, floating-point operations, and random number generation must be controlled if determinism is a requirement.

## Scheduler and jobs

Conceptual stages:
1. Command Processing;
2. Navigation Updates;
3. Spatial Index Update;
4. Movement;
5. Collision Resolution;
6. Combat;
7. Vision;
8. Resource Updates;
9. Snapshot Generation.

Parallelize only when data ownership is clear, tasks are independent, and synchronization is defined.

Workers must not access SceneTree directly. Godot integration should happen at safe boundaries.

## Rendering

Simulation and presentation are separate systems.

For large populations, evaluate:
- MultiMeshInstance2D/3D;
- instancing;
- LOD;
- culling;
- simplified animation;
- reduced visual update frequency;
- different visual representations by distance/visibility.

Simulation should not depend on every unit having a `Node2D`/`Node3D` and full animation.

## Benchmark before migration

Compare GDScript, C#, and C++ using the same workload and without mixing rendering cost with simulation cost. Record p50/p95/p99 against the approved budgets in `10-performance-budgets.md`; do not decide a migration from averages alone.
