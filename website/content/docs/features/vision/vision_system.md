---
title: Vision system
---

The vision example combines `VisionManager`, `FogOfWarManager`, and the
`Minimap` scene to track the visible area around revealing units and display
the resulting visibility texture.

## Scene setup

The runnable wiring is in the
[demo scene](https://github.com/rluders/cohors/blob/main/demo/game.tscn):

- Add a `VisionManager` under the gameplay controller and assign the map mesh
  when the map size should come from its mesh.
- Add the `FogOfWarManager` scene and assign its `vision_manager` property.
- Add `Minimap` where needed and assign its `vision_manager` property; it
  retrieves the fog texture and vision data during initialization.
- Add revealing entities to the `revealed_units` group. They must implement
  `is_revealing()`; `BaseEntity` provides this method.

The manager updates the visibility field and texture during gameplay. Its
`get_visible_units()` method returns visible `UnitEntity` instances as
`Node3D` references. The overlay and minimap are separate scenes, so projects
can use the vision data without adopting the demo's HUD.

## Current limitations

This feature is experimental. It is designed around the included scene
hierarchy and shaders; validate map dimensions, collision layers, and visibility
behavior in your own project before shipping.

## Source

- [VisionManager](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/vision/vision_manager.gd)
- [FogOfWarManager](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/vision/fog_of_war.gd)
- [Minimap](https://github.com/rluders/cohors/blob/main/addons/rts_framework/features/vision/minimap.gd)
