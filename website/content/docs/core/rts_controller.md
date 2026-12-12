---
title: RTSController
---

`RTSController` is a `Node` that owns references to the selection and command
managers for a team. It connects their public signals to its handlers and emits
configuration warnings when either reference is missing.

## Configuration

- `team`: non-negative team ID, defaulting to `0`.
- `selection_manager`: required `SelectionManager` reference.
- `command_manager`: required `CommandManager` reference.

Add the manager nodes to the scene and assign both exported references in the
Inspector. The controller does not create these nodes, handle camera focus, or
re-emit manager signals. Its current handlers log selected units and issued
commands for debugging.

## Source

[View RTSController source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/core/rts_controller.gd)