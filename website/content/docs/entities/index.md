---
title: Entities
description: The framework's base, unit, building, and resource entities.
---


Entities are the primary building blocks of the game world. They represent units, buildings, resources, and other in-game objects. Each entity can be enhanced by attaching modular components.

- [BaseEntity](./base_entity.md): A generic class for all game entities.
- [UnitEntity](./unit_entity.md): Represents movable units (e.g., soldiers, tanks).
- [BuildingEntity](./building_entity.md): Represents structures (e.g., barracks, resource depots).
- [ResourceEntity](./resource_entity.md): Represents resource nodes (e.g., gold, wood).

## Diagrams

```mermaid
classDiagram
    class BaseEntity {
        +int team
        +bool is_active
        +int sight_range
        +get_component(component_class: String) Node
        +has_component(component_class: String) bool
    }
    class SelectableComponent {
        +BaseEntity root_entity
        +select() void
        +deselect() void
        +toggle_selection() void
        +set_selection_color(color: Color) void
    }
    class DamageableComponent {
        +apply_damage(amount: int) void
        +heal(amount: int) void
    }
    class CollectableComponent {
        +collect(amount: int) int
        +deplete(amount: int) void
    }
    class QueueComponent {
        +add_to_queue(item: Variant) void
        +dequeue() Variant
        +peek() Variant
        +clear_queue() void
        +is_full() bool
        +is_empty() bool
    }
    BaseEntity o-- SelectableComponent
    BaseEntity o-- DamageableComponent
    BaseEntity o-- CollectableComponent
    BaseEntity o-- QueueComponent
```