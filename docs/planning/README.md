# RTS Framework — AI Planning Package

This package provides architectural context and instructions for a technical audit of the `rluders/rts-framework` repository.

## How to use

1. Open the `rts-framework` repository in a coding agent (Claude Code, Codex, OpenCode, IBM Bob, or similar). Amaru Light is not a coding agent: it is a personal agentic workflow that claims a GitHub or Jira issue, runs one coding-agent session, runs the project checks, and opens and iterates a pull request until you merge it. It never merges.
2. Open `docs/planning/PROMPT_CLAUDE.md` (the package lives in `docs/planning/`; the filename is historical, the prompt is agent-agnostic).
3. Send its full contents as the initial instruction.

**Important:** The first task is analysis and planning. Do not implement features, restructure code, or perform refactoring during this phase.

## Contents

- `PROMPT_CLAUDE.md`: Main instructions for the audit agent.
- `plan/01-product-vision.md`: Product vision and principles.
- `plan/02-target-architecture.md`: Target architecture.
- `plan/03-navigation-and-movement.md`: Navigation, flow fields, steering, and crowd movement.
- `plan/04-native-core-and-simulation.md`: C++20, GDExtension, and large-scale simulation.
- `plan/05-gameplay-and-developer-experience.md`: Gameplay systems and extensibility.
- `plan/06-roadmap-and-milestones.md`: Preliminary roadmap and acceptance criteria.
- `plan/07-audit-checklist.md`: Audit checklist for the existing codebase.
- `plan/08-architecture-decisions.md`: Architectural decisions (ADR-001 to ADR-026).
- `plan/09-language-tiers-and-extensibility.md`: Language tiers, editor workflow, modules, 2D/3D, multiplayer stance.
- `plan/10-performance-budgets.md`: Reference workloads, metrics, and the budgets that decide tier migrations.
- `plan/11-execution-plan.md`: Execution-plan index; links the detailed backlog in `execution/`.
- `execution/`: Per-milestone, per-task execution plans. Each task is one GitHub issue and one pull request.
- `REVIEW.md`: Initial review of the plan; its open questions are resolved in 08, 09, and 10.

## Project context

Target repository: https://github.com/rluders/rts-framework

The goal is to evolve the project into a generic RTS framework for the Godot community, using a three-tier C++ / C# / GDScript architecture on Godot 4.8 .NET. The framework targets desktop (Windows, Linux, macOS) and consoles only; browser and mobile are out of scope. 2D and 3D are supported from day 0, and experimental simulations with thousands of units are the scale target. The 5,000–10,000+ unit target must be validated through representative benchmarks; it is not a performance guarantee.

Milestones are defined by deliverables, tests, and acceptance criteria, not by calendar estimates. The heavy kernels listed in ADR-026 are required C++ targets. For other systems, promote after an attributable budget miss and allow a cheaper tier when it meets the budgets in `plan/10`.
