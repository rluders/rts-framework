---
title: UnitEntity
---

The `UnitEntity` represents a movable unit and provides navigation commands. It
inherits from `BaseEntity` and uses a `NavigationAgent3D` for movement.

## **Class**

- **Base node/class**: `BaseEntity`
- **Class name**: `UnitEntity`

## **Methods**

- `move(movement_target: Vector3) -> void`: Sets the navigation agent's target position.
- `stop() -> void`: Clears the navigation target by setting it to `Vector3.INF`.

## **Properties**

- `@onready var state_machine: StateMachine = $StateMachine`: The state machine that manages the unit’s behaviors.
- `@onready var navigation_agent: NavigationAgent3D = $NavigationAgent3D`: The navigation agent used for pathfinding and movement.

## **Events**

- `movement_finished()`: Emitted when navigation finishes.
- `passive_movement_started()`: Emitted when passive movement is detected.
- `passive_movement_finished()`: Emitted when passive movement ends.

## **Dependencies**

- **StateMachine**: Required to handle transitions between states such as moving, attacking, or collecting.
- **NavigationAgent3D**: Required for movement and pathfinding.
- **Components**: Optional components such as `SelectableComponent` or `DamageableComponent`.

## Example

```gdscript
@onready var unit: UnitEntity = $Unit
var target_position: Vector3 = Vector3.ZERO

func move_unit() -> void:
    unit.move(target_position)

func stop_unit() -> void:
    unit.stop()
```

[UnitEntity source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/entities/unit_entity.gd)