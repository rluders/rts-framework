# 08 — Architectural Decisions (ADRs)

These decisions represent the current direction. Claude should validate them against the code and requirements, but must not discard them without explaining the evidence, trade-offs, and impact.

## ADR-001 — Hybrid GDScript + C++ architecture
Direction: GDScript for integration, gameplay, and orchestration; C++ for measured hot paths.

## ADR-002 — GDExtension
Direction: prefer GDExtension for native integration and distribution. Use a custom engine module only with a concrete justification.

## ADR-003 — Independent Native Core
Direction: keep the C++ domain core independent of Godot wherever practical; use GDExtension as an adapter.

## ADR-004 — Node-based + data-oriented
Direction: Nodes for special entities and integration; arrays/data-oriented processing for large populations.

## ADR-005 — Hybrid navigation
Direction: support individual and group navigation; choose algorithms according to workload.

## ADR-006 — Flow Fields for groups
Direction: use shared fields when agents have compatible destinations and navigation profiles.

## ADR-007 — Spatial Hash
Direction: use a spatial index for local-neighbor queries; validate alternatives with benchmarks.

## ADR-008 — Fixed timestep
Direction: evaluate a fixed tick, initially 30 Hz as a hypothesis; do not assume determinism.

## ADR-009 — Batch API
Direction: use batch calls between GDScript and C++; avoid per-agent calls every frame.

## ADR-010 — Multithreading
Direction: parallelize inside Native Core after defining ownership, synchronization, and safe boundaries.

## ADR-011 — Simulation/rendering separation
Direction: simulation snapshots feed Godot presentation; use instancing/LOD where appropriate.

## ADR-012 — Modularity
Direction: optional systems and clear extension points; avoid speculative abstractions.

## Open decisions
- grid, navmesh, or hybrid backend as the primary strategy;
- 2D, 3D, or support for both;
- determinism/replay as a requirement;
- multiplayer and network synchronization;
- target platforms and binary distribution matrix;
- license and contribution model;
- compatibility policy across Godot versions;
- SoA versus alternative data layouts;
- need for and design of a parallel scheduler;
- snapshot format and public buffer API.
