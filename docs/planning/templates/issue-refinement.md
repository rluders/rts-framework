# Issue Refinement — Pre-work Template

> **Purpose:** turn an accepted/open issue into an implementation-ready task before coding starts.
> Refinement is research and design work, not implementation. It may produce measurements,
> contract definitions, diagrams, prototypes/spikes, decision records, and a sharper acceptance
> checklist. Do not silently expand the issue's agreed scope.

## 1. Refinement status

- **Issue:** #<number> — <title>
- **Refinement owner:** <person>
- **Status:** Not started | In progress | Needs decision | Ready for implementation
- **Date / revision:** <YYYY-MM-DD>
- **Canonical plan / contract references:** <paths and IDs>
- **Related issues / dependencies:** <issue IDs; distinguish blockers from context>

## 2. Problem and outcome

- **Observed problem / user need:** <what is known, with links or reproduction>
- **Desired observable outcome:** <what changes for a user or downstream module>
- **Non-goals and scope boundaries:** <what this refinement must not design or implement>
- **Assumptions:** <explicit assumptions, each marked unverified until evidenced>

## 3. Current-state research

Record evidence, not guesses.

| Question / area | Finding | Evidence (file, line, run, link) | Confidence |
|---|---|---|---|
| Existing implementation | | | High / Medium / Low |
| Existing public API / compatibility | | | |
| Existing tests and gaps | | | |
| Runtime / engine constraints | | | |
| Related modules / consumers | | | |

Include relevant repository paths, symbols, call flows, Godot/.NET/native version constraints,
known regressions, and external references. Separate verified facts from hypotheses.

## 4. Contract definition

For every new or changed contract, specify:

- **Name and responsibility:**
- **Owner and consumers:**
- **Inputs / outputs:** exact types, units, coordinate space, nullability, ownership and lifetime.
- **State and invariants:** valid/invalid states, transitions, ordering, idempotency and error behavior.
- **Events / signals:** names, payload, emission point, ordering, batching and exactly-once expectations.
- **Threading / tick boundary:** main-thread vs worker/native execution; fixed-tick semantics if relevant.
- **Compatibility:** existing API, shim/deprecation window, serialization/resource compatibility.
- **Versioning:** how future extension is handled without breaking callers.

If no public contract changes, state that explicitly.

## 5. Measurements and experiments

Define the question before running the experiment.

| Hypothesis / question | Workload and environment | Metric / unit | Baseline | Result | Decision threshold |
|---|---|---|---|---|---|
| | | | | | |

Record engine build, OS, hardware, driver, commit, seed, warm-up, sample count and raw report path.
Use p50/p95/p99 for latency distributions where appropriate. For correctness, include edge cases,
failure rates, determinism and reproducibility. Do not invent numbers or tune the workload to pass.

## 6. Approaches considered

| Approach | Benefits | Costs / risks | Compatibility impact | Evidence |
|---|---|---|---|---|
| A. | | | | |
| B. | | | | |

- **Recommended approach:** <choice>
- **Why it fits the contracts and architecture:** <reason>
- **Rejected alternatives:** <why not>
- **Decision still needed from maintainer:** <specific question, or None>

## 7. Diagrams and data flow

Add diagrams when they clarify ownership, sequencing, state, or cross-tier boundaries. Mermaid is
preferred in issue comments or linked design notes.

```mermaid
flowchart LR
  Input --> Contract --> Owner --> Consumer
```

Describe any important sequence, lifecycle/state machine, thread boundary, data ownership, or
GDScript/C#/C++ call batching that the diagram does not make obvious. Remove this example and
replace it with the actual design, or explicitly mark "diagram not useful for this change."

## 8. Proposed implementation slice

Break the work into reviewable steps without changing the one-issue / one-PR rule.

1. <small, ordered implementation step>
2. <integration step>
3. <tests / docs / compatibility step>

- **Likely files / workspaces:** <paths; framework, demo, website, docs>
- **Dependencies verified:** <what must already be merged>
- **Out-of-scope follow-ups:** <separate issue candidates; do not smuggle them into this task>

## 9. Verification plan

- [ ] Unit / contract tests:
- [ ] Integration / equivalence / regression tests:
- [ ] 2D and 3D parity, where applicable:
- [ ] Headless import / demo boot / export checks, where applicable:
- [ ] Performance benchmark and budget comparison, where applicable:
- [ ] Compatibility / migration tests:
- [ ] Documentation / diagrams / examples:
- [ ] Reproducible evidence attached or linked:

## 10. Risks and unresolved questions

| Risk / question | Impact | Likelihood / confidence | Mitigation or owner |
|---|---|---|---|
| | | | |

## 11. Refinement decision

- **Decision:** Ready for implementation | Needs maintainer decision | Split into separate issues | Blocked
- **Refined acceptance criteria:** <final measurable checklist, preserving original scope>
- **Artifacts:** <design note, diagram, benchmark report, prototype, research links>
- **Next action / owner:** <specific action>

---

### Refinement rules

1. Do not start implementation while a material contract, dependency, or acceptance ambiguity remains.
2. Do not turn an unverified assumption into a requirement; gather evidence or ask for a decision.
3. Keep one task = one issue = one PR. If refinement discovers multiple independently testable outcomes,
   propose separate issues and dependencies.
4. Keep compatibility shims and migration windows explicit.
5. Use measurements for performance decisions; never infer bottlenecks from code shape alone.
6. A refinement comment is not approval to change scope. The maintainer approves unresolved product
   or architecture decisions before implementation.
