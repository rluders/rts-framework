# RTS Framework — Claude Code Planning Package

This package provides architectural context and instructions for a technical audit of the `rluders/rts-framework` repository.

## How to use

1. Open the `rts-framework` repository in Claude Code.
2. Open `docs/planning/PROMPT_CLAUDE.md` (the package lives in `docs/planning/`).
3. Send its full contents as the initial instruction.

**Important:** The first task is analysis and planning. Do not implement features, restructure code, or perform refactoring during this phase.

## Contents

- `PROMPT_CLAUDE.md`: Main instructions for Claude Code.
- `plan/01-product-vision.md`: Product vision and principles.
- `plan/02-target-architecture.md`: Target architecture.
- `plan/03-navigation-and-movement.md`: Navigation, flow fields, steering, and crowd movement.
- `plan/04-native-core-and-simulation.md`: C++20, GDExtension, and large-scale simulation.
- `plan/05-gameplay-and-developer-experience.md`: Gameplay systems and extensibility.
- `plan/06-roadmap-and-milestones.md`: Preliminary roadmap and acceptance criteria.
- `plan/07-audit-checklist.md`: Audit checklist for the existing codebase.
- `plan/08-architecture-decisions.md`: Architectural decisions (ADR-001 to ADR-025).
- `plan/09-language-tiers-and-extensibility.md`: Language tiers, editor workflow, modules, 2D/3D, multiplayer stance.
- `REVIEW.md`: Initial review of the plan; its open questions are resolved in 08 and 09.

## Project context

Target repository: https://github.com/rluders/rts-framework

The goal is to evolve the project into a generic RTS framework for the Godot community, using a three-tier C++ / C# / GDScript architecture on Godot 4.8 .NET, supporting 2D and 3D, and targeting experimental simulations with thousands of units. The 5,000–10,000+ unit target must be validated through representative benchmarks; it is not a performance guarantee.
