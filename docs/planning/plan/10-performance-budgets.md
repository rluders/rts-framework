# 10 — Performance Budgets and Metrics

Acceptable performance is defined here, not inferred. The values are provisional until M0.5 records the baseline on the reference hardware; after that, changes require owner approval. ADR-026 governs promotion and demotion between language tiers.

## Reference workload

- Reference unit: move, separation, simple targeting, no skeletal animation. M0.5 records the exact workload.
- Scales: 100, 500, 1,000, 2,000, 5,000, and 10,000 units.
- Reference hardware, OS, driver, and Godot build: recorded at M0.5.
- Targets: desktop (Windows, Linux, macOS) and consoles. No browser or mobile.

## Metrics to record

- Frame time and FPS: p50, p95, p99.
- Simulation tick time: p50, p95, p99.
- Per-system split: navigation, movement, vision, combat, selection, physics, animation, rendering, managed allocations/GC, memory.
- CPU and GPU memory high-water marks.
- Load time and steady-state memory.
- Simulation and rendering are always reported separately.

## Provisional budgets

These are initial planning targets. M0.5 confirms or revises them and records the approved values.

| Scale | Frame p95 | Simulation tick p95 | Memory high-water | Notes |
|---|---|---|---|---|
| 1k | 16.6 ms (60 FPS) | 8 ms | 512 MB | comfortable target |
| 2k | 16.6 ms (60 FPS) | 16.6 ms | 1 GB | first vertical slice |
| 5k | 33.3 ms (30 FPS) | 33.3 ms | 2 GB | scale target |
| 10k | 50 ms (20 FPS) | 33.3 ms | 2 GB | experimental; report only |

- The target simulation runs at a fixed 30 Hz, so the tick interval is 33.3 ms. The baseline in M0.5 measures the current frame-driven addon; the fixed tick is introduced in M4.
- Frame budgets are for the reference scene, not an empty scene.
- p95 should be no more than 1.5× p50, and p99 no more than 2× p50, for frame and tick times.
- No Gen2 GC collections during a steady-state benchmark run. Gen0 collections should not dominate the p95 spike.
- Console budgets are set per platform during the console validation in M7-05 and should meet or beat the desktop 5k target where the hardware allows. M0.5 measures desktop only.

## Benchmark method

- Fixed camera, fixed seed, fixed unit workload, warm-up run, then three measured runs.
- Report median, p95, and p99, plus the hardware and engine build.
- Publish the report with the milestone. Later milestones compare against the same scene and workload.
- Do not mix rendering cost with simulation cost.

## Tier promotion

- A system moves to C++ when it misses its budget and profiling shows it dominates the tick.
- A system may move to C# when a C# implementation meets the budget faster than native code.
- Every migration needs an equivalence test and a before/after benchmark.
- Known heavy systems (grid/navigation, pathfinding, flow fields, spatial hash, steering/crowd, batch movement, grid vision) are C++ targets regardless of any interim implementation.
