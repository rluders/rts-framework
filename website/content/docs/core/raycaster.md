---
title: Raycaster
---

The `Raycaster` is a singleton responsible for handling raycast operations in the game world. It provides methods to detect entities under the mouse cursor, find ground positions, and interact with specific layers or collision masks. It abstracts raycasting functionality for use across different systems, like selection, command issuing, and interactions.

## **Class**

- **Base node/class**: `Node3D`
- **Class name**: `Raycaster`

## **Methods**

- `get_ground_target()`: Raycasts with collision mask `5`; returns the hit position only when the collider is in the `surface` group, otherwise `null`.
- `perform_raycast(collision_mask: int) -> Dictionary`: Returns the physics raycast result for the specified collision mask.
- `world_to_screen(world_pos: Vector3) -> Vector2`: Projects a world position to screen coordinates.

## **Properties**

- `camera: Camera3D` :  The current active camera in the game.

## Signals

- None. This component does not emit events directly.

## **Dependencies**

- **Camera3D**: It requires an active camera to calculate the ray’s origin and direction.
- **Collision layers**: It interacts with layers set for units, ground, and other objects.

## Source

[Raycaster source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/core/raycaster.gd)