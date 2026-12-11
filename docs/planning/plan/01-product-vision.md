# 01 — Product Vision

## Product

A modular RTS simulation and gameplay framework for Godot 4.8 (.NET), targeting desktop and consoles, with 2D and 3D support from day 0. It is intended for the community and designed to provide reusable foundations for real-time strategy games.

This is not a framework exclusively for Crimson Paradox. Other developers should be able to select the modules and backends that fit their games.

## Scale objective

Experimental target: scenarios with 5,000–10,000+ units.

This is not a performance guarantee. Feasibility depends on per-unit workload, hardware, map size, simulation frequency, physics, animation, visibility, combat, navigation, and rendering.

Plan progressive tests at 100, 500, 1,000, 2,000, 5,000, and 10,000 units.

## Product decisions

- Generic framework for the Godot community.
- Three language tiers: GDScript for low-impact logic and editor glue, C# for medium-cost gameplay logic, C++20 for high-cost systems and mass computation. For systems that are not known heavy kernels, tier assignment is provisional and governed by profiling against the budgets in `10-performance-budgets.md`; a cheaper tier that meets its budget is acceptable even if native code is faster (ADR-001, ADR-026).
- Known heavy systems (grid/flow-field navigation, A*/Dijkstra, spatial hash, steering/crowd, batch simulation) are C++ targets (09 §1).
- Editor-first, visual workflow: nodes, Resources, signals, and event channels (ADR-013).
- Modules with reactive in/outs, broad enough for styles from Company of Heroes to MOBAs (ADR-012).
- Multiplayer out of scope for now, kept open (ADR-020).
- Desktop (Windows, Linux, macOS) and consoles. No browser or mobile targets (ADR-022).
- 2D and 3D from day 0 (ADR-014).
- Both individual and group navigation.
- Hybrid architecture: Nodes for integration and special entities; data-oriented simulation for large populations.
- Explicit extensibility through interfaces, profiles, backends, and systems.
- Incremental evolution that preserves existing working code.

## Principles

1. Godot remains responsible for SceneTree, rendering, resources, input, audio, and engine integration.
2. The framework implements RTS-specific systems.
3. Native Core executes only intensive, well-defined computations.
4. Native Core domain logic should depend on Godot as little as possible.
5. Keep the public API simple; internal implementation can evolve.
6. Benchmark before optimizing and before migrating between language tiers.
7. Do not require every game to use every module.
8. Do not sacrifice developer experience for an abstract scale target.
9. Plan by deliverables and measurable acceptance criteria, not calendar estimates.

## Pillars

- Navigation: individual, group, and hierarchical pathfinding.
- Mass Simulation: efficient updates for large unit populations.
- Crowd & Movement: steering, avoidance, groups, and formations.
- RTS Gameplay: commands, combat, vision, resources, construction, and production as optional modules.
- Developer Experience: debugging, profiling, documentation, demos, and an extensible API.
