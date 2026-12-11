# 06 — Preliminary Roadmap

This roadmap is an initial planning hypothesis, not a contractual estimate. Claude must revise it after auditing the repository.

Reference estimate: approximately 30 weeks for one lead developer, subject to revision.

## M0 — Foundation & Architecture (2 weeks)
- initial ADRs;
- module boundaries;
- minimal world/system registry/command queue/clock, if needed;
- basic tests;
- benchmark harness;
- plugin and minimal demo.

Acceptance: the project starts, registers systems, and executes a demonstrable command flow.

## M1 — Navigation Foundation (5 weeks)
- NavigationWorld;
- Grid/Chunk/Profile;
- cost field;
- Dijkstra;
- A*;
- Flow Field;
- cache;
- path following;
- debugger;
- benchmarks.

Acceptance: individual units and groups navigate obstacles and terrain costs in reproducible scenarios.

## M2 — Movement & Crowd (4 weeks)
- MovementSystem;
- Steering;
- Spatial Hash;
- Separation/Alignment/Cohesion;
- obstacle avoidance;
- collision resolution;
- Formation;
- experimental ORCA, if justified;
- debugger.

Acceptance: groups navigate and behave robustly in congested scenarios.

## M3 — Native Core (5 weeks)
- CMake;
- godot-cpp;
- GDExtension;
- batch API;
- migrate selected navigation/crowd components;
- equivalence tests;
- GDScript vs C++ benchmarks.

Acceptance: backends are equivalent within defined tolerances and measured gains exist for the selected workload.

## M4 — Massive Simulation (5 weeks)
- SimulationWorld;
- EntityId;
- UnitStorage;
- data-oriented updates;
- fixed timestep;
- snapshots;
- worker pool, if justified;
- scheduler;
- batch commands;
- UnitRenderer/MultiMesh;
- stress tests.

Acceptance: reproducible report at 2k/5k/10k units, with hardware and workload documented.

## M5 — Gameplay Systems (5 weeks)
- combat;
- health;
- targeting;
- vision/Fog of War;
- resources/logistics;
- construction/production;
- squad management;
- commands.

Acceptance: a small RTS works using public framework modules.

## M6 — Release & Ecosystem (4 weeks)
- documentation;
- API reference;
- tutorials;
- demos;
- binaries;
- CI/platform matrix;
- regression;
- SemVer;
- compatibility;
- licensing.

Acceptance: an external developer can install the framework and build a prototype without understanding its internals.

## Recommended priority

The first practical deliverable should be a small vertical slice:
1. RTSWorld or an equivalent minimal foundation, if needed;
2. NavigationWorld;
3. A* and Dijkstra;
4. Flow Field;
5. basic Steering;
6. Spatial Hash;
7. benchmark scenes for 100/500/1,000/2,000 units.

Do not start C++ implementation before validating the design and identifying hot paths. Do not create the entire future directory structure in advance.

## Cross-cutting criteria

- unit and integration tests;
- compatibility with existing code;
- API documentation;
- reproducible benchmarks;
- profiling;
- explicit completion criteria;
- migration plan without unnecessary breaking changes.
