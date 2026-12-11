# 02 — Target Architecture

> Updated 2026-12-11: three language tiers (09 §1), 2D and 3D from day 0 (ADR-014), and the directory layout from ADR-024. The tree below is the reference layout.

## Conceptual layers

### 1. Game Integration — GDScript (light tier) and C# (medium tier)
Integration with the game and Godot; gameplay rules live in C#:
- controllers;
- selection and input;
- commands;
- Node-based entities;
- gameplay components;
- system registration and configuration;
- high-level public API.

### 2. RTS Systems
Domain systems:
- Navigation;
- Movement;
- Formation;
- Combat;
- Vision;
- Resource/Logistics;
- Construction/Production;
- Simulation.

Modules should be independent wherever practical and selectable according to each game's needs.

### 3. Native Core — C++20
Performance-critical paths and batch processing. Known heavy kernels are C++ targets (09 §1). A* and
Dijkstra start as the C# interim in M2-06 and port to C++ in M2-09; flow fields follow the same
pattern (M2-07 → M2-10). The remaining kernels start in C++ once the native scaffold exists (M2-08):
- grid and navigation queries;
- A* and Dijkstra (C# interim M2-06 → C++ M2-09);
- flow fields (C# interim M2-07 → C++ M2-10);
- spatial index;
- steering/crowd;
- batch unit updates;
- scheduler/jobs, where justified.

The core should be a C++ library independent of Godot wherever feasible. GDExtension is an adapter, not the entire domain layer.

### 4. Godot Engine Services
- SceneTree and Nodes;
- rendering;
- physics;
- audio;
- animation;
- resources;
- input and editor.

## Node-based and data-oriented coexistence

Do not convert every object into a data-oriented entity.

- Nodes: special units, heroes, interactive buildings, complex-behavior entities, and scene integration.
- Data-oriented: large homogeneous populations with frequent updates.
- Presentation: visual representation decoupled from simulation, with adapters for `Node2D` and `Node3D` from day 0 (ADR-014).

Choose by entity profile/backend rather than enforcing one global rule.

## API boundary

Prefer batch operations between tiers (GDScript, C#, C++):
- create a batch of units;
- submit a batch of commands;
- advance the simulation;
- retrieve a snapshot.

Avoid one cross-tier call per unit per frame.

Conceptual example, not a final contract:

```gdscript
var world = RTSNative.SimulationWorld.new()
world.create_units(unit_batch)
world.submit_commands(command_batch)
world.step(1.0 / 30.0)
var snapshot = world.get_snapshot()
```

## Separation of responsibilities

Navigation answers “where to go.”
Steering calculates desired velocity/direction.
Movement integrates motion.
Avoidance resolves local conflicts.
Formation determines relative positions/slots.
Simulation updates state.
Presentation turns snapshots into Godot visuals.

## Conceptual target structure

This is a reference, not an instruction to create directories immediately:

```text
rts-framework/
├── addons/rts_framework/
│   ├── plugin.cfg
│   ├── core/
│   ├── entities/
│   ├── features/
│   │   ├── navigation/
│   │   ├── movement/
│   │   ├── formation/
│   │   ├── combat/
│   │   │   └── presentation/
│   │   ├── vision/
│   │   ├── resource/
│   │   ├── construction/
│   │   ├── simulation/
│   │   └── presentation/
│   │       ├── 2d/
│   │       └── 3d/
│   ├── dotnet/
│   │   └── <module>/
│   ├── debug/
│   └── editor/
├── native/
│   ├── rts_core/
│   │   ├── include/
│   │   ├── src/
│   │   └── tests/
│   └── godot_extension/
├── tests/
├── benchmarks/
├── demo/
│   ├── 2d/
│   └── 3d/
└── docs/
```

The audit maps this reference onto the existing `features/<module>/` tree; it does not create the directories.
