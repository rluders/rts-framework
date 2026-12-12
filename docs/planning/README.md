# Cohors — Planning and Engineering Documentation

This directory contains internal architecture, audit, and execution material for the Cohors monorepo.

## Repository workspaces

Cohors is a monorepo with three product workspaces:

- addons/rts_framework/: reusable Godot framework/extension, organized by core, entities, and feature modules.
- demo/: runnable Godot consumer/demo project, scenes, scripts, assets, and materials.
- website/: Next.js/Fumadocs customer-facing documentation website and localized content.

The root project.godot currently hosts the addon and demo. The website is an independent Node workspace. Internal plans and contributor docs live under root docs/; published product documentation lives under website/content/docs/.

## Contents

- PROMPT_CLAUDE.md: historical filename; agent-agnostic instructions for the audit/planning workflow.
- plan/01-product-vision.md through plan/06-roadmap-and-milestones.md: product, architecture, and roadmap.
- plan/07-audit-checklist.md: evidence-based repository audit checklist.
- plan/08-architecture-decisions.md: ADR-001 to ADR-026.
- plan/09-language-tiers-and-extensibility.md: GDScript/C#/C++ tiers, editor workflow, modules, and 2D/3D support.
- plan/10-performance-budgets.md: workloads, metrics, and budgets for tier decisions.
- plan/11-execution-plan.md: execution-plan index and current implementation gates.
- execution/: per-milestone task definitions; each task maps to one GitHub issue and one pull request.
- REVIEW.md: historical initial review of the planning package. Its recommendations were resolved in the ADRs; it is not the current repository audit.
- ../STRUCTURE.md: current monorepo structure.
- reports/: dated audit evidence and follow-up findings.

## Audit and execution status

The 2026-12-12 source-level audit snapshot is recorded in plan/07-audit-checklist.md. It distinguishes source inspection and GitHub configuration checks from runtime, performance, and platform checks that remain unverified. Do not mark a runtime/performance item complete without executable evidence.

The execution backlog contains 71 tasks across M0, M0.5, and M1–M7. GitHub milestones and issues are published. Issue-body/source reconciliation and native GitHub dependency links remain governance follow-ups before autonomous task execution.

## Product direction

The target is a generic RTS framework for Godot using a three-tier architecture: GDScript for light/editor-facing logic, C# for medium-tier gameplay logic, and C++20/GDExtension for known high-cost kernels. The target engine is Godot 4.8 .NET, subject to the M0 toolchain validation gate.

The framework targets desktop (Windows, Linux, macOS) and consoles; browser and mobile are out of scope. Both 2D and 3D are day-one requirements. Experimental simulations with thousands of units are a scale target, not a performance guarantee; 5k–10k behavior must be demonstrated through representative benchmarks.

Milestones are deliverable-based, not calendar-based. Heavy kernels listed in ADR-026 remain required C++ targets. For other systems, tier changes require measured attribution against the approved budgets in plan/10.
