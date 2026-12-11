# 05 — Gameplay and Developer Experience

## Optional gameplay systems

- Selection;
- Command;
- Combat;
- Health;
- Vision/Fog of War;
- Formation;
- Resource;
- Logistics;
- Construction;
- Production;
- Diplomacy;
- Group/Squad.

The framework should allow a game to use Navigation and Movement without requiring it to adopt every gameplay system.

## Commands

Examples:
- Move;
- Attack;
- Patrol;
- Hold;
- Follow;
- Gather;
- Build.

Conceptual flow:

```text
Player Input
  -> Command Manager
  -> Command Queue
  -> Validation
  -> Execution
  -> Simulation World
```

Separate input from validation and execution. This supports AI, replay, future multiplayer, and testing without assuming all of them will be implemented immediately.

Selection, commands, and the camera support both `Node2D` and `Node3D` from day 0 (ADR-014). Units are still addressed by `EntityId` (ADR-016), so the same command path works for Node-based and data-oriented units.

## Events

Distinguish:
- Gameplay Events: UnitCreated, UnitDestroyed, OrderCompleted, etc.
- Simulation Events: compact/batched updates.

Avoid emitting a position signal for every unit every frame across thousands of units.

## Extensibility

Desired extension points:
- NavigationProfile;
- NavigationBackend;
- MovementBackend;
- custom commands;
- entity types;
- movement behaviors;
- formations;
- combat systems;
- scheduler systems.

Conceptual backends:
- GodotNavigationBackend;
- GridNavigationBackend;
- NativeNavigationBackend.

Introduce interfaces when there is more than one real implementation or a clear extension requirement.

Each module declares its inputs, outputs, dependencies, and backends. Modules are wired in the editor through signals and `EventChannel` Resources, and users add custom events by subclassing (see 09 §2–3). Selection and commands address units by `EntityId` (ADR-016). Each system is assigned a tier under 09 §1: gameplay rules in C#, heavy computation in C++, and only low-impact glue in GDScript.

## Developer Experience

Debugging tools are part of the product:
- grid visualization;
- cost/integration/direction fields;
- A* paths;
- chunks, obstacles, and regions;
- navigation profiles;
- desired/current velocity;
- neighbors and avoidance;
- formation slots;
- stuck units;
- per-system/job profiler;
- memory;
- active/visible units;
- spatial queries;
- path recalculations;
- Flow Field cache hit ratio;
- scenario recording/replay;
- the same tools on desktop and, where the platform permits, on console.

## Documentation and demos

Progressive demos:
- Basic RTS;
- Individual Pathfinding;
- Flow Field;
- Formations;
- Large Army;
- Massive Simulation.

Each demo should demonstrate a use case and include reproducible instructions. Demos that can run in both dimensions ship a 2D and a 3D variant; parity is part of the acceptance criteria (ADR-014).
