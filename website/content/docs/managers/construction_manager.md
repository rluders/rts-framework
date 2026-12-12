---
title: ConstructionManager
---

The `ConstructionManager` processes queued `PackedScene` resources using its
assigned `QueueComponent` and a production timer. It does not instantiate the
scene automatically.

## **Class**

- **Base node/class**: `Node`
- **Class name**: `ConstructionManager`

## **Methods**

- `request_construction(scene: PackedScene) -> void`: Adds a scene to the assigned
  queue and starts the timer when the manager is idle.
- `start_production() -> void`: Removes the next scene from the queue and starts
  its timer when the queue is non-empty and the manager is idle.
- `complete_construction() -> void`: Completes the current queue item and
  continues with the next item when present.

## **Properties**

- `@export var queue: QueueComponent`: Queue used by the manager.
- `@export var production_time: float = 5.0`: Duration used for each item.

## **Events**

- `construction_started(scene: PackedScene)`: Emitted when an item begins processing.
- `construction_completed(produced_entity: BaseEntity)`: Declared completion signal.
- `construction_progress_updated(progress: float)`: Emitted with the current
  progress value.

## **Dependencies**

- **QueueComponent**: Required and assigned through `queue`.

The current implementation emits the current `PackedScene` through
`construction_completed` despite the signal's declared `BaseEntity` argument,
and does not instantiate that scene. Treat completion payload handling as
unfinished.

[ConstructionManager source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/construction/construction_manager.gd)