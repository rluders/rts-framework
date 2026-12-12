---
title: BaseEntity
---

The `BaseEntity` is the foundational class for all game entities, including units, buildings, and resources. It provides a consistent interface and shared functionality, such as team ownership and component management.

## **Class**

- **Base node/class**: `Node3D`
- **Class name**: `BaseEntity`

## **Methods**

- `get_component(component_class: String) -> Node`: Finds a child of `Components`
  whose node name matches `component_class` followed by `Component`, or returns
  `null`.
- `has_component(component_class: String) -> bool`: Reports whether
  `get_component()` finds that component.

## **Properties**

- `@export var team: int = 0`: The team to which the entity belongs.
- `@export var is_active: bool = true`: Determines if the entity is active in the game.
- `@export var sight_range: int = 2`: The entity's sight range value.

## **Events**

- None. This class serves as a foundational structure without emitting events directly.

## **Dependencies**

- **Components**: The entity is expected to have a `Components` node as its child, which contains reusable components like `SelectableComponent`, `DamageableComponent`, etc.

For example, `get_component("Queue")` finds a child node named
`QueueComponent`; passing `"QueueComponent"` would look for a node named
`QueueComponentComponent`.

[BaseEntity source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/entities/base_entity.gd)