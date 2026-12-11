---
name: create-benchmark-report
description: 'Use when measuring RTS framework performance, profiling a feature, or documenting benchmark results and performance budgets.'
argument-hint: 'Subsystem, scenario, and baseline target'
---

# Create benchmark report

## Procedure
1. Define the workload, entity or object count, frame budget, warm-up, repetitions, and environment.
2. Use a reproducible Godot script or existing demo scenario. Keep benchmark code out of runtime hot paths unless explicitly requested.
3. Record baseline and candidate results using the same seed, viewport, settings, and hardware assumptions.
4. Compare mean and tail behavior; include memory or allocations only if the measurement is reliable.
5. Save the report only when requested or directly needed, outside `build/` and `.godot/`.

## Report fields
- Godot version and export/editor mode
- OS and hardware summary
- Scenario and scale
- Repetitions and warm-up
- Median, percentile where available, frame time, and result interpretation
- Code and scene changes, limitations, and follow-up work
