---
title: BuildingEntity
---

The `BuildingEntity` represents in-game structures such as barracks, factories, and resource depots. These buildings may produce units or provide other game functions. It builds on the `BaseEntity` functionality and integrates production-related components, like `QueueComponent`.

## **Class**

- **Base node/class**: `BaseEntity`
- **Class name**: `BuildingEntity`

## **Methods**

- `start_production(scene: PackedScene) -> void`: Adds the scene to the attached
  `QueueComponent` using `add_to_queue()`. It does not start production.

## **Properties**

- `@export var building_type: String = "default"`: Defines the type of the building (e.g., "Barracks", "Factory").
- `@export var production_time: float = 5.0`: The default time required to produce an item.

## **Events**

- None. The building interacts with the game through its components and does not emit events directly.

## **Dependencies**

- **QueueComponent**: The building must have a `QueueComponent` child under
  `Components`. The component stores items but does not process production.

## Example

```gdscript
@export var barracks: BuildingEntity
@export var unit_scene: PackedScene

func enqueue_unit() -> void:
    barracks.start_production(unit_scene)
```

[BuildingEntity source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/entities/building_entity.gd)