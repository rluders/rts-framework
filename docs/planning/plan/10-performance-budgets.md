# 10 — Performance Budgets and Metrics

Acceptable performance is defined here, not inferred. The values are provisional until M0.5 records the baseline on the reference hardware; after that, changes require owner approval. ADR-026 governs promotion and demotion between language tiers.

## Reference workload

- Target reference unit: move, separation, simple targeting, no skeletal animation. M0.5 records
  separate legacy 3D and synthetic 2D workloads and reports which systems each exercises.
- Scales: 100, 500, 1,000, 2,000, 5,000, and 10,000 units.
- Engine build: Godot 4.8-stable .NET (4.8.0); reference hardware, OS, driver, and exact engine build string are recorded at M0.5.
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

- The target simulation runs at a fixed 30 Hz, so the tick interval is 33.3 ms. The baseline in M0.5 measures the current frame-driven addon in 3D and a benchmark-only 2D equivalent; the fixed tick is introduced in M4.
- Frame budgets are for the reference scene, not an empty scene.
- p95 should be no more than 1.5× p50, and p99 no more than 2× p50, for frame and tick times.
- No Gen2 GC collections during a steady-state benchmark run. Gen0 collections should not dominate the p95 spike.
- Console budgets are set per platform during the console validation in M7-05 and should meet or beat the desktop 5k target where the hardware allows. M0.5 measures desktop only.

## Per-system budgets and attribution

The aggregate table is the pass/fail gate. Each benchmark report also records a p95 for every stage
below; a stage's per-system budget is its frozen share of the same aggregate p95.

| Stage | Share of tick p95 | Share of frame p95 |
|---|---|---|
| navigation queries, pathfinding, and flow fields | 35% | — |
| movement, steering, and separation | 20% | — |
| vision update | 20% | — |
| commands, selection, and queues | 5% | — |
| snapshot copy and bookkeeping | 10% | — |
| other tick work | 10% | — |
| presentation update | — | 15% |
| physics, animation, and other frame work | — | 25% |
| render submission and GPU | — | 60% |

- A stage is over budget when its measured p95 exceeds its frozen share of the aggregate p95 at the
  same scale, even if the aggregate passes.
- An aggregate miss is attributed to every stage that exceeds its share. If no stage does, the report
  must record the miss as unattributed and propose a budget revision; it must not hide the miss in an
  average.
- Memory is attributed by owner category: simulation storage, snapshot buffers, presentation,
  navigation/vision grids, and engine/resources. M0.5-03 records an allowance per category; an owner
  over its allowance is a per-system miss even if aggregate memory is within budget.
- M0.5-02 records the measured split, and M0.5-03 freezes these shares with the aggregate values.
  Changing a share later requires an ADR-026 amendment and a new benchmark.

## Benchmark method

- Fixed camera, fixed seed, fixed unit workload, warm-up run, then three measured runs.
- Report median, p95, and p99, plus the hardware and engine build.
- Publish the report with the milestone. Later milestones compare against the same scene and workload.
- Do not mix rendering cost with simulation cost.

## Tier promotion and demotion

- The table sets aggregate limits and M0.5-03 freezes these limits and the attribution rule for the
  desktop reference workloads.
- A known heavy system in ADR-026 is a required C++ target; benchmark its port against the interim.
- For systems outside the required C++ list, promote only when profiling attributes a measured
  aggregate budget miss to that system.
- A cheaper tier may replace a more expensive one for those systems when all applicable aggregate
  budgets still pass, even if C# or GDScript runs slower.
- Attribute a miss to a system only when repeated runs at the same scale, hardware, seed, and inputs
  show a cost delta beyond run-to-run variation. Record aggregate and per-system deltas; never add
  isolated percentiles together.
- Every migration needs an equivalence test and a before/after benchmark.
