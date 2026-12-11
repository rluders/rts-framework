# 07 — Audit Checklist

## Repository and build
- [ ] Confirm Godot version and project configuration.
- [ ] Inventory scripts, scenes, resources, addons, and dependencies.
- [ ] Identify how the plugin is installed and initialized.
- [ ] Identify tests, demos, CI, and documentation.
- [ ] Run existing tests/builds, if safe.
- [ ] Inspect Git state without modifying files.

## Architecture
- [ ] Map entities and components.
- [ ] Map managers, registries, and services.
- [ ] Map commands and selection.
- [ ] Map movement flow.
- [ ] Map navigation and pathfinding.
- [ ] Map formations and grouping.
- [ ] Map rendering and animation.
- [ ] Identify circular dependencies and coupling.

## Performance
- [ ] Identify per-unit callbacks every frame.
- [ ] Identify allocations in hot paths.
- [ ] Identify nested loops and neighbor searches.
- [ ] Identify repeated raycasts and queries.
- [ ] Identify GDScript-to-engine API call patterns.
- [ ] Separate simulation and presentation costs.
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

## C++ readiness
- [ ] Identify candidate hot paths.
- [ ] Identify Godot dependencies in domain logic.
- [ ] Evaluate batch API boundaries.
- [ ] Evaluate data types and ownership.
- [ ] Evaluate cross-platform build strategy.
- [ ] Define equivalence tests.
- [ ] Justify every migration with benchmarks.

## Product and developer experience
- [ ] Identify public API and existing contracts.
- [ ] Evaluate actual extensibility.
- [ ] Evaluate installation and configuration.
- [ ] Evaluate documentation and examples.
- [ ] Identify potential breaking changes.
- [ ] Recommend a versioning strategy.
