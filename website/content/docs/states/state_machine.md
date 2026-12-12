---
title: StateMachine
---

The `StateMachine` is a generic system for managing the state of an entity. It transitions between states, executes their behaviors, and coordinates lifecycle events like entering, updating, and exiting a state. This is used extensively for units and buildings to handle actions like moving, attacking, and collecting resources.

## **Class**

- **Base node/class**: `Node`
- **Class name**: `StateMachine`

## **Methods**

- `transition_to(state_name: String, data: StateData = null) -> void`:
  Transitions to the named state, passing `data` to both the outgoing state's
  `exit(data)` and the incoming state's `enter(data)`.
- `get_state(state_name: String) -> State`: Returns the named state or `null`.
- `get_root_node()`: Returns the node that owns this state machine.

## **Properties**

- `@export var initial_state: State`: The state to activate when the `StateMachine` initializes.
- `var current_state: State`: The currently active state.
- `var states: Dictionary`: A collection of available states, mapped by name.

## **Events**

- `state_changed(new_state_name: String)`: Emitted with the target state name.

## **Dependencies**

- **States (children)**: The `StateMachine` expects its child nodes to be instances of the `State` class, representing the different states it can manage.

Transitions are not skipped when the requested state is already current: the
machine still calls `exit(data)` and `enter(data)`.

[StateMachine source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/state_machine/state_machine.gd)