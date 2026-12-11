# Mission: Audit and Plan the Evolution of the RTS Framework

You are working in the `rluders/rts-framework` repository.

Your task in this phase is to **deeply analyze the existing codebase and produce a technical evolution plan**, using the documents in `docs/planning/plan/` as the architectural context that has already been developed.

## 1. Primary rule: do not implement anything yet

This is a discovery, audit, and planning phase.

**Do not do any of the following:**
- Do not implement features.
- Do not rewrite classes or systems.
- Do not move, rename, or delete files.
- Do not create the proposed future directory structure in the project.
- Do not add dependencies.
- Do not modify project or build configuration.
- Do not create commits.
- Do not use the target architecture as an excuse for a complete rewrite.

You may run read-only commands, inspect Git history, and run existing tests or benchmarks when safe. You may create planning reports in a separate `planning/` directory only if doing so does not modify source code or project configuration. If an action might change the project, do not perform it.

At the end, present the plan and wait for explicit approval before implementing anything.

## 2. Context and decisions already made

Read every document in `docs/planning/plan/` before analyzing the repository.

The product direction has already been established:

- A generic RTS framework for the Godot community, not a framework exclusively for Crimson Paradox.
- Three language tiers: C++20 for proven hot paths, C# for medium-cost logic, GDScript for light logic and editor glue (see `docs/planning/plan/09-language-tiers-and-extensibility.md`).
- Godot 4.8 .NET; 2D and 3D; editor-first workflow; modules with reactive in/outs; multiplayer out of scope but kept open.
- Both individual and group navigation.
- Experimental scale target of 5,000–10,000+ units.
- Hybrid Node-based and data-oriented architecture.
- GDExtension as the preferred native integration mechanism.
- Native Core should remain independent of Godot wherever practical.
- Incremental evolution that preserves working code.

The `docs/planning/plan/` documents contain the target architecture, desired systems, preliminary roadmap, and audit criteria. Do not replace them with a generic proposal.

## 3. What you need to discover in the actual codebase

Perform an evidence-based audit. Do not assume that the repository already matches the target architecture.

### 3.1 Repository inventory
Identify:
- Godot version and language(s);
- actual directory organization;
- addons, plugins, and dependencies;
- relevant scenes, scripts, resources, and configuration;
- naming conventions and architectural patterns;
- tests, demos, examples, CI, and documentation;
- repository state, branches, and relevant Git history, if available.

### 3.2 Current architecture map
Describe the main modules and their responsibilities:
- entities and components;
- managers and registries;
- commands and selection;
- movement;
- navigation/pathfinding;
- formations;
- combat and gameplay;
- rendering and presentation;
- editor integration and public API.

For each relevant module, provide concrete file paths and dependency relationships. Build a textual dependency map; use Mermaid if helpful.

### 3.3 Code audit
Inspect actual execution paths, not just filenames.

Look for:
- coupling between Nodes, SceneTree, and simulation logic;
- use of `_process` and `_physics_process`;
- per-unit calls every frame;
- allocations and data structures in hot paths;
- linear searches or potentially O(N²) operations;
- excessive signals/events;
- circular dependencies or mixed responsibilities;
- repeated navigation queries;
- missing caching, invalidation, or batching;
- thread-safety risks;
- public API and extensibility issues;
- constraints that could complicate a future GDExtension.

Do not claim a bottleneck exists merely because a pattern looks inefficient. Classify each finding as:
1. confirmed by the code;
2. plausible risk requiring profiling;
3. hypothesis without sufficient evidence.

### 3.4 Navigation and movement
Specifically analyze:
- current movement and pathfinding algorithms;
- whether movement relies on Nodes, NavigationAgent, grids, raycasts, or custom logic;
- how obstacles and terrain are represented;
- how destinations are assigned and updated;
- how units avoid one another;
- how groups and formations are handled;
- approximate per-unit and per-update costs, where inferable;
- limitations for group navigation.

Compare the current implementation with the proposed options:
- A* for individual paths;
- Dijkstra/integration fields;
- Flow Fields for groups;
- Steering and Spatial Hashing for local movement;
- selective avoidance (RVO/ORCA where justified);
- a formation system decoupled from navigation.

Do not force the adoption of every algorithm. Recommend only those that address identified use cases.

### 3.5 Readiness for C++ and large-scale simulation
Determine:
- which systems are candidates for migration;
- which should remain in GDScript;
- suitable boundaries between the GDScript API and Native Core;
- which data should be processed in batches;
- Godot dependencies that would prevent an independent C++ core;
- missing platform/build requirements;
- whether existing benchmarks justify migration.

Do not recommend moving code to C++ simply as a preference. The rule is: measure first, migrate hot paths afterward.

## 4. Compare the current code with the target architecture

For each area, use a matrix:

| Area | Current state | Evidence (files/classes) | Gap | Risk | Recommendation |
|---|---|---|---|---|---|

Use these status values:
- **Aligned**: already meets the proposed direction.
- **Partial**: exists but needs evolution.
- **Missing**: does not exist.
- **Conflicting**: the current approach makes the target architecture harder to achieve.
- **Unknown**: insufficient evidence.

Do not mark something as missing until you have searched the entire repository.

## 5. Required evolution plan

Produce an incremental plan based on verifiable vertical deliverables.

The plan must:
- preserve existing functionality wherever possible;
- avoid a big-bang rewrite;
- prioritize a minimal architecture and working navigation;
- introduce benchmarks before premature optimization;
- keep GDScript as the initial implementation where that reduces risk;
- introduce C++ only after boundaries and tests are clear;
- define public API compatibility and migration strategy;
- identify task dependencies;
- distinguish required, optional, and experimental work.

Use the preliminary roadmap in `docs/planning/plan/06-roadmap-and-milestones.md` as a starting point, but revise the order and estimates based on the actual codebase. Explain every significant change.

For each milestone, provide:
- objective;
- included scope;
- existing files/modules affected;
- new conceptual modules required;
- dependencies;
- risks;
- tests;
- benchmarks, where applicable;
- demonstrable acceptance criteria;
- estimate as a range (optimistic/realistic), including assumptions.

## 6. Required deliverables

Produce the following documents:

### A. `AUDIT_REPORT.md`
- executive summary;
- repository inventory;
- current architecture;
- dependency map;
- technical findings with evidence;
- navigation/movement analysis;
- C++ readiness analysis;
- risks and technical debt.

### B. `ARCHITECTURE_GAP_ANALYSIS.md`
A complete matrix comparing the current architecture with the target architecture. Every conclusion must point to concrete files and symbols.

### C. `EVOLUTION_PLAN.md`
Incremental roadmap, milestones, dependencies, estimates, and acceptance criteria.

### D. `PROPOSED_TARGET_STRUCTURE.md`
Recommended directory structure, adjusted to what makes sense after the audit. Mark each part as:
- keep;
- adapt;
- create;
- potentially deprecate.

Do not create these directories in the project.

### E. `BENCHMARK_STRATEGY.md`
A benchmark plan for 100, 500, 1,000, 2,000, 5,000, and 10,000 units, where applicable:
- scenarios;
- metrics;
- required reference hardware;
- reproducible methodology;
- p50/p95/p99;
- tick time;
- memory;
- navigation cost;
- movement cost;
- rendering cost measured separately from simulation cost.

Do not invent benchmark results. If no executable benchmark exists, specify how to create one.

### F. `OPEN_QUESTIONS_AND_ADRS.md`
- decisions that can be made now;
- decisions that depend on benchmarks;
- decisions that depend on unknown requirements;
- suggested ADRs, including context, options, trade-offs, and recommendation.

## 7. Quality bar

- Be specific: cite paths, classes, methods, and relevant code.
- Do not invent files, classes, metrics, or behavior.
- Distinguish facts, inferences, and recommendations.
- If tests cannot be run, explain why.
- If the repository lacks enough information, record the gap.
- Avoid abstractions and layers without a use case.
- Do not turn the framework into a full ECS without justification.
- Do not assume 10,000 units are feasible before defining what each unit does and the reference hardware.
- Consider CPU, GPU, draw calls, animation, physics, navigation, and memory separately.
- Do not recommend multithreading before defining data ownership, synchronization, and safe boundaries.
- Do not confuse a fixed timestep with determinism.
- Do not treat GDExtension as an automatic solution to every performance problem.

## 8. Final response format

When finished, present:
1. diagnosis in no more than 15 points;
2. the five most important risks;
3. what should be preserved from the current codebase;
4. the first three recommended deliverables;
5. revised overall estimate;
6. list of generated documents;
7. genuinely blocking questions, if any.

**Do not implement anything.** End by requesting approval to begin only the first milestone of the plan.
