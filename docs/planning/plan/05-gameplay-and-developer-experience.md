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

Each module declares its inputs, outputs, dependencies, and backends. Modules are wired in the editor through signals and `EventChannel` Resources, and users add custom events by subclassing (see 09 §2–3). Selection and commands address units by `EntityId` (ADR-016).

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
- scenario recording/replay.

## Documentation and demos

Progressive demos:
- Basic RTS;
- Individual Pathfinding;
- Flow Field;
- Formations;
- Large Army;
- Massive Simulation.

Each demo should demonstrate a use case and include reproducible instructions.
