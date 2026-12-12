---
title: SelectableComponent
---

The `SelectableComponent` adds selection functionality to entities, allowing them to be highlighted when selected and deselected when no longer part of the player’s active selection. This component uses a `Sprite3D` node for visual feedback and integrates with systems like `SelectionManager`.

## **Class**

- **Base node/class**: `BaseComponent`
- **Class name**: `SelectableComponent`

## **Methods**

- `select() -> void`: Highlights the entity, marking it as selected.
- `deselect() -> void`: Removes the selection highlight from the entity.
- `toggle_selection() -> void`: Selects or deselects according to its current state.
- `set_selection_color(color: Color) -> void`: Updates the selection highlight to use a specific color.

## **Properties**

- `@export var root_entity: BaseEntity`: Required reference to the owning entity;
  the component asserts that this is assigned when it enters the scene tree.
- `@export var selection_sprite: Sprite3D`: A reference to the `Sprite3D` used to visually indicate selection.
- `@export var highlight_color: Color = Color(1, 1, 0, 1)`: The color used to highlight the entity when selected.

## **Events**

- `selected`: Emitted when the entity is selected.
- `deselected`: Emitted when the entity is deselected.

## **Dependencies**

- **Owning entity**: Assign the entity to `root_entity`.
- **Sprite3D**: Optional visual feedback through `selection_sprite`.

Add the component as `UnitEntity/Components/SelectableComponent` (or under the
equivalent entity's `Components` node), then assign `root_entity` to that entity
in the Inspector.

[SelectableComponent source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/selection/selectable_component.gd)