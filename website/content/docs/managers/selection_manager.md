---
title: SelectionManager
---

The `SelectionManager` handles click and drag selection for its configured
team. It places selected entities in the `team_<team>_selected` group used by
the `CommandManager`.

## **Class**

- **Base node/class**: `BaseManager`
- **Class name**: `SelectionManager`

## **Methods**

- `get_team_group_name() -> String`: Returns the selected group name for the
  configured team.

## **Properties**

- `var selected_units: Array`: Stores the list of currently selected units.
- `@export var team: int = 0`: Team whose units can be selected.
- `@export var selection_box: ColorRect`: A UI element (typically a transparent rectangle) used to visually display the selection rectangle.

## **Events**

- None. Selection updates the team's scene group directly.

## **Dependencies**

- **Raycaster**: Used for click detection and world-to-screen projection.

[SelectionManager source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/selection/selection_manager.gd)