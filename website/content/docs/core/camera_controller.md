---
title: CameraController
---

The `CameraController` manages the movement, zoom, and rotation of the game camera. It allows players to navigate the map using the mouse and keyboard and adjust the camera’s zoom level for better visibility.

## **Class**

- **Base node/class**: `Node3D`
- **Class name**: `CameraController`

## **Methods**

- `handle_movement(delta: float) -> void`: Handles camera movement based on keyboard input or mouse position near the screen edges.
- `clamp_to_map_bounds() -> void`: Clamps this node's position to `map_bounds`.
- `handle_zoom(delta: float) -> void`: Reads the `zoom_in` and `zoom_out` input actions.
- `zoom_to(target_zoom: float) -> void`: Clamps and tweens the camera field of view.
- `handle_mouse_rotation(mouse_delta: Vector2) -> void`: Rotates this node around its Y axis.
- `move_to_position(target_position: Vector3) -> void`: Tweens this node to a position.

## **Properties**

- `@export var camera: Camera3D`: Camera whose field of view is controlled.
- `@export var move_speed: float = 7.0`: Movement speed.
- `@export var zoom_speed: float = 1.5`: Change applied by each zoom action.
- `@export var min_zoom: float = 5.0`: Closest field of view.
- `@export var max_zoom: float = 20.0`: Farthest field of view.
- `@export var rotation_sensitivity: float = 0.1`: Mouse rotation sensitivity.
- `@export var edge_scroll_margin: int = 20`: Viewport edge scrolling margin.
- `@export var tween_duration: float = 0.5`: Duration for zoom and position tweens.
- `@export var map_bounds: Rect2`: World-space movement limits.

## Signals

- None. The `CameraController` operates independently.

## **Dependencies**

- **Camera3D**: The component directly manipulates a `Camera3D` node for movement and zoom.

## Example

```gdscript
@export var map_bounds: Rect2 = Rect2(-100, -100, 200, 200)

func _process(delta: float) -> void:
    handle_zoom(delta)

func handle_zoom(delta: float) -> void:
    if Input.is_action_just_pressed("zoom_in"):
        zoom_to(current_zoom - zoom_speed)
    elif Input.is_action_just_pressed("zoom_out"):
        zoom_to(current_zoom + zoom_speed)
```

[CameraController source](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/camera/camera_controller.gd)