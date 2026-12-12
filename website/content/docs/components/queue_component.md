---
title: QueueComponent
---

The `QueueComponent` stores a bounded list of items. It does not process
production, instantiate queued scenes, or emit a production-complete signal.
Production timing is not part of this component.

## Class

- **Base node/class**: `Node`
- **Class name**: `QueueComponent`

## Methods

- `add_to_queue(item: Variant) -> void`: Adds an item unless the queue is full.
- `dequeue() -> Variant`: Removes and returns the first item, or `null` when empty.
- `peek() -> Variant`: Returns the first item without removing it, or `null` when empty.
- `clear_queue() -> void`: Removes all queued items.
- `is_full() -> bool`: Reports whether the queue has reached its configured limit.
- `is_empty() -> bool`: Reports whether the queue contains any items.

## Properties

- **`@export var max_queue_size: int = 5`**  
  The maximum number of items that can be added to the queue.  

- `var queue: Array = []`: The stored items.

## Signals

- **`queue_updated(queue: Array)`**  
  Emitted whenever the queue is updated (e.g., an item is added or removed).  
  - **Parameters**:  
    - `queue`: The updated list of items in the queue.  

## Dependencies

- None directly.  
- This component can function independently but is typically attached to a `BuildingEntity` or similar system that requires queue management for production.

## Source

[QueueComponent source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/construction/queue_component.gd)
