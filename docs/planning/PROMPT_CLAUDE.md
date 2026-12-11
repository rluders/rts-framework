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

You may run read-only commands, inspect Git history, and run existing tests or benchmarks when safe. Create planning reports under `docs/planning/reports/` only; do not modify source code or project configuration. If an action might change the project, do not perform it.

At the end, present the plan and wait for explicit approval before implementing anything.

## 2. Context and decisions already made

Read every document in `docs/planning/plan/` before analyzing the repository.

The product direction has already been established:

- A generic RTS framework for the Godot community, not a framework exclusively for Crimson Paradox.
- Three language tiers: GDScript for low-impact logic and editor glue, C# for medium-cost gameplay logic, C++20 for high-cost systems and mass computation (see `docs/planning/plan/09-language-tiers-and-extensibility.md`). Known heavy systems are C++ targets; their C# or GDScript versions are interim only and never the final tier. For systems that are not known heavy kernels, tier assignment is provisional until profiling against the budgets in `docs/planning/plan/10-performance-budgets.md`; a cheaper tier that meets its budget is acceptable even if native code is faster.
- Godot 4.8 .NET; 2D and 3D from day 0; desktop and console targets only (no browser or mobile); editor-first workflow; modules with reactive in/outs; multiplayer out of scope but kept open.
- Milestones are deliverable-based. Do not produce calendar estimates; judge progress by completed features, tests, benchmarks, and acceptance criteria.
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
- Godot version, .NET build, and language(s);
- C# project/assembly layout and the `dotnet build` path;
- actual directory organization;
- addons, plugins, and dependencies;
- relevant scenes, scripts, resources, and configuration;
- naming conventions and architectural patterns;
- tests, demos, examples, CI, and documentation;
- desktop and console export paths, and any constraints on .NET or GDExtension;
- repository state, branches, and relevant Git history, if available.

### 3.2 Current architecture map
Describe the main modules and their responsibilities:
- entities and components;
- managers and registries;
- commands, selection, vision, and minimap;
- movement;
- navigation/pathfinding;
- formations;
- combat and gameplay;
- rendering and presentation in 2D and 3D;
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
- whether movement relies on Nodes, NavigationAgent, grids, raycasts, or custom logic, in 2D and 3D;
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

### 3.5 Readiness for C#, C++, and large-scale simulation
Determine:
- which systems are low-impact GDScript, medium-tier C#, or C++ targets;
- which systems are known heavy computations and therefore C++ targets regardless of an interim implementation;
- suitable boundaries between the GDScript, C#, and Native APIs;
- which data should be processed in batches and how marshalling works;
- Godot dependencies that would prevent an independent C++ core;
- missing platform/build requirements, including .NET and console support;
- whether existing benchmarks and the budgets in `docs/planning/plan/10-performance-budgets.md` justify migration.

Do not recommend moving code to a more expensive tier as a preference. The rule is: profile against the budgets, then migrate.

## 4. Compare the current code with the target architecture

For each area, use a matrix:

| Area | Current state | Evidence (files/classes) | Proposed tier | Gap | Risk | Recommendation |
|---|---|---|---|---|---|---|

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
- use the tier policy in 09 §1: GDScript for low-impact logic, C# for medium-tier logic, C++ for high-cost systems;
- treat known heavy systems as C++ targets even if an interim C# implementation validates the data model, and never demote them to the interim tier; for other systems, accept a cheaper tier that meets the budget even if native is faster;
- introduce C++ only after boundaries and tests are clear;
- define public API compatibility and migration strategy;
- identify task dependencies;
- distinguish required, optional, and experimental work.

Use the preliminary roadmap in `docs/planning/plan/06-roadmap-and-milestones.md` as a starting point, but revise the order and deliverables based on the actual codebase. Do not add calendar estimates; express the plan as deliverables, dependencies, tests, and acceptance criteria. Explain every significant change.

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
- required tests and benchmarks;
- dependencies and blockers (no calendar estimates).

## 6. Required deliverables

Create the reports under `docs/planning/reports/`. Produce the following documents:

### A. `AUDIT_REPORT.md`
- executive summary;
- repository inventory;
- current architecture;
- dependency map;
- technical findings with evidence;
- navigation/movement analysis;
- C#, C++, and large-scale simulation readiness analysis;
- 2D/3D parity and desktop/console constraints;
- risks and technical debt.

### B. `ARCHITECTURE_GAP_ANALYSIS.md`
A complete matrix comparing the current architecture with the target architecture. Every conclusion must point to concrete files and symbols, and each system gets a proposed tier (GDScript, C#, or C++).

### C. `EVOLUTION_PLAN.md`
Incremental roadmap, milestones, dependencies, tests, and acceptance criteria. No calendar estimates.

### D. `PROPOSED_TARGET_STRUCTURE.md`
Recommended directory structure, adjusted to what makes sense after the audit and aligned with ADR-024. Mark each part as:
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
- rendering cost measured separately from simulation cost;
- physics, animation, memory, and managed allocations/GC;
- desktop and console targets.

Use the budgets in `docs/planning/plan/10-performance-budgets.md`; propose explicit acceptable values where they are missing. Do not invent benchmark results. If no executable benchmark exists, specify how to create one.

### F. `OPEN_QUESTIONS_AND_ADRS.md`
- decisions that can be made now;
- decisions that depend on benchmarks;
- decisions that depend on unknown requirements;
- tier assignments and their expected migration path;
- console support constraints;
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
- Do not propose calendar estimates.
- Validate .NET and console support instead of assuming it.
- Compare GDScript, C#, and C++ when recommending a migration.

## 8. Final response format

When finished, present:
1. diagnosis in no more than 15 points;
2. the five most important risks;
3. what should be preserved from the current codebase;
4. the first three recommended deliverables;
5. revised milestone list and remaining tasks (no calendar estimates);
6. list of generated documents;
7. genuinely blocking questions, if any.

**Do not implement anything.** End by requesting approval to begin only the first milestone of the plan.
