# 07 — Audit Checklist

## Repository and build
- [ ] Confirm the Godot version, the .NET build, and project configuration.
- [ ] Inventory scripts, scenes, resources, addons, and dependencies.
- [ ] Identify how the plugin is installed and initialized.
- [ ] Identify the C# project/assembly layout and the `dotnet build` path.
- [ ] Identify tests, demos, CI, and documentation.
- [ ] Confirm the desktop and console export paths; note browser and mobile as out of scope.
- [ ] Run existing tests/builds, if safe.
- [ ] Inspect Git state without modifying files.

## Architecture
- [ ] Map entities and components.
- [ ] Map managers, registries, and services.
- [ ] Map commands, selection, and vision/minimap.
- [ ] Map movement flow.
- [ ] Map navigation and pathfinding.
- [ ] Map formations and grouping.
- [ ] Map rendering and animation in 2D and 3D.
- [ ] Identify circular dependencies and coupling.
- [ ] Classify each system with the tier rules in 09 §1.

## Performance
- [ ] Identify per-unit callbacks every frame.
- [ ] Identify allocations in hot paths.
- [ ] Identify nested loops and neighbor searches.
- [ ] Identify repeated raycasts and queries.
- [ ] Identify GDScript-to-engine API call patterns.
- [ ] Separate simulation and presentation costs.
- [ ] Measure physics, animation, memory, and managed allocations/GC.
- [ ] Record p50/p95/p99 against the budgets in `10-performance-budgets.md`.
- [ ] Do not claim bottlenecks without profiling.

## Navigation
- [ ] Identify current algorithms.
- [ ] Identify map representation.
- [ ] Identify costs and obstacles.
- [ ] Identify recalculation frequency.
- [ ] Identify caching/invalidation.
- [ ] Identify shared-destination support.
- [ ] Identify congestion behavior.
- [ ] Identify support for different unit profiles.
- [ ] Compare 2D/3D navmesh behavior with the grid/flow-field options.

## C# and native readiness
- [ ] Identify systems that need static typing or medium-tier logic.
- [ ] Identify known heavy systems that are C++ targets.
- [ ] Evaluate batch API boundaries and marshalling.
- [ ] Identify external .NET dependencies and their console compatibility.
- [ ] Evaluate data types, ownership, and the no-Godot-types rule.
- [ ] Evaluate the multi-assembly C# build and export path.
- [ ] Evaluate console constraints for .NET and GDExtension.
- [ ] Evaluate the cross-platform build strategy.
- [ ] Define equivalence tests.
- [ ] Justify every migration with benchmarks.

## Product and developer experience
- [ ] Identify the public API and existing contracts.
- [ ] Evaluate actual extensibility.
- [ ] Evaluate installation and configuration.
- [ ] Evaluate documentation and examples.
- [ ] Evaluate 2D and 3D parity.
- [ ] Identify potential breaking changes.
- [ ] Recommend a versioning strategy.
- [ ] Confirm the desktop and console targets; no browser or mobile.
