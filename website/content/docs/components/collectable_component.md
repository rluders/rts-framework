---
title: CollectableComponent
---

The `CollectableComponent` manages its own resource amount and reports
collection and depletion through signals. Its amount is separate from
`ResourceEntity.resource_amount`; using this component does not update the
entity's value.

## **Class**

- **Base node/class**: `BaseComponent`
- **Class name**: `CollectableComponent`

## **Methods**

- `collect(amount: int) -> int`: Collects up to the requested amount and returns
  the amount collected. Non-positive requests return `0`.
- `deplete(amount: int) -> void`: Sets the component's resource amount to zero;
  the `amount` argument is not used.

## **Properties**

- `@export_range(0, 1000, 1, "or_greater") var resource_amount: int`: The
  component's resource amount (initially `1000`), clamped to at least zero.
- `@export_enum("gold", "wood") var resource_type`: The resource type.
- `var is_depleted: bool`: Read-only state derived from `resource_amount`.

## **Events**

- `on_collected(amount: int)`: Emitted with the amount collected.
- `on_depleted()`: Emitted when setting `resource_amount` reaches or falls below
  zero.

## **Dependencies**

- **BaseEntity**: The component must be owned by a `BaseEntity`; `_ready()`
  asserts this ownership.

[CollectableComponent source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/resource/collectable_component.gd)