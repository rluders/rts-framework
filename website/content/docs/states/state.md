---
title: State
---

The `State` class represents an individual state within the `StateMachine`. It encapsulates specific behavior, such as movement, attacking, or idle actions, and provides hooks for lifecycle events like entering, updating, and exiting the state.

## **Class**

- **Base node/class**: `Node`
- **Class name**: `State`

## **Methods**

- `enter(data: StateData = null) -> void`: Called when the `StateMachine`
  transitions into this state.
- `exit(data: StateData = null) -> void`: Called when the `StateMachine`
  transitions out of this state.
- `update(delta: float) -> void`: Called every frame while this state is active. Used for per-frame updates.
- `physics_update(delta: float) -> void`: Called during the physics process while this state is active. Used for physics-related logic.
- `get_state_machine() -> StateMachine`: Returns the parent state machine.
- `get_root_node()`: Returns the node that owns the state machine.
- `get_state_name() -> String`: Returns this state's lowercase node name.

## **Properties**

- None. States rely on the owning entity or state machine for context.

## **Events**

- `state_transitioned(state: State, new_state_name: String)`: Emitted to request
  a transition; the first argument is the emitting state and the second is the
  target state's name.

## **Dependencies**

- **StateMachine**: The `State` is managed by the `StateMachine` and must be a child of it.

[State source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/state_machine/state.gd)