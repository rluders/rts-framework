---
title: CommandManager
---

The `CommandManager` resolves the current click target and routes commands to
the selected team's group. Entity targets are classified as `follow` or
`attack`; surface targets receive a `move` command.

## **Class**

- **Base node/class**: `BaseManager`
- **Class name**: `CommandManager`

## **Methods**

- `issue_surface_command(units: Array, target: Dictionary) -> void`: Dispatches
  a `move` command for a surface hit.
- `issue_entity_command(units: Array, target: Dictionary) -> void`: Dispatches
  `follow` for a same-team entity or `attack` for an entity on another team.
- `emit_command_issued(command: String, target: Variant, context: Dictionary) -> void`:
  Calls `_on_command_issued(command, target, context)` on the selected team's
  group.
- `get_target_group(target: Node) -> String`: Returns `surface`, `entities`, or
  an empty string according to the target's groups.
- `get_selected_units() -> Array`: Returns nodes in the current team's selected
  group.

## **Properties**

- `@export var team: int = 0`: Team whose selected group receives commands.

## **Events**

- None. Commands are dispatched with `SceneTree.call_group()`, not a signal.

## **Dependencies**

- **Selected units**: Nodes in `team_<team>_selected` must implement
  `_on_command_issued(command, target, context)`.

[CommandManager source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/command/command_manager.gd)