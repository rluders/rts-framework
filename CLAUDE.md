# Claude Project Guidance

Use [AGENTS.md](AGENTS.md) as the canonical repository-wide guidance. These Claude-specific additions are intentionally small.

## Default behavior
- Work in the actual Godot architecture: `addons/rts_framework/core`, `addons/rts_framework/entities`, and `addons/rts_framework/features`.
- Prefer existing managers, components, states, signals, scenes, resources, and docs over parallel implementations.
- Keep addon code reusable and demo behavior in `demo/`.
- Before editing, identify public API and scene/resource compatibility impact; preserve or deprecate exports and signals deliberately.
- After editing, run the smallest relevant Godot validation available and inspect changed files for accidental generated or import artifacts.

## Trail context
- When Trail is initialized, consult its graft map and shared `.trail/` learnings before large or cross-feature changes.
- Record durable repository decisions as Trail learnings only when they are not better expressed as permanent rules in `AGENTS.md`, scoped instructions, or skill procedures.

## Reusable workflows
- Feature implementation: `.agents/skills/create-feature-slice/SKILL.md`
- Tests: `.agents/skills/create-feature-test/SKILL.md`
- Benchmarks: `.agents/skills/create-benchmark-report/SKILL.md`
- Reviews: `.agents/skills/review-feature-change/SKILL.md`
