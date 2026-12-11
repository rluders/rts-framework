---
name: create-state-slice
description: 'Use when adding or changing State or StateMachine behavior, transitions, state data, or state scenes.'
argument-hint: 'State name, owner, and transition behavior'
---

# Create state slice

## Procedure
1. Inspect `addons/rts_framework/features/state_machine/` and feature states that consume it.
2. Define enter, process/physics, exit, transition conditions, state data, and signal effects.
3. Implement deterministic transitions and guard invalid or simultaneous requests.
4. Update state documentation and scene/resource references if a state owns presentation data.
5. Test entry, exit, transition, cancellation, and cleanup behavior.

## Checklist
- States do not retain stale node references
- Transitions are explicit and reversible when appropriate
- Shared behavior remains in the state machine or components, not a huge state script
- Runtime state is reproducible and debuggable
