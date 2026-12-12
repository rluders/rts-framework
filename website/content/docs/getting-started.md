---
title: Getting started
---

Cohors is a Real-Time Strategy Framework addon for Godot 4. This guide helps
you run the included demo or add the framework to an existing project.

> **Work in progress:** Treat the demo and source code as the
> executable reference, and review the [open issues](https://github.com/rluders/cohors/issues)
> before relying on a feature.

## Try the demo

1. Clone or download the [repository](https://github.com/rluders/cohors).
2. Open the root `project.godot` file in Godot 4.4 or newer.
3. Run the project. Its main scene is the playable demo at `demo/game.tscn`.

The demo is the fastest way to explore selection, movement commands, camera
controls, vision, and the sample unit setup. Start with the
[demo scene source](https://github.com/rluders/cohors/blob/main/demo/game.tscn).

## Add the addon to a project

1. Copy `addons/rts_framework/` into the root of your Godot project.
2. Open the project and let Godot scan the addon scripts so their global
   `class_name` types become available.
3. The addon plugin can be enabled from **Project > Project Settings > Plugins**.
   The plugin currently does not register extra editor node types; the addon
   scripts provide the framework classes.
4. Add the `Raycaster` script as an autoload named `Raycaster` if you use the
   selection or command managers. Those managers call it as a global singleton.
   The demo project shows this setup in its
   [`project.godot`](https://github.com/rluders/cohors/blob/main/project.godot).

## Connect the core scene nodes

The demo scene is a working starting point. Its `RTSController` owns the
`SelectionManager` and `CommandManager`; the controller's exported manager
properties should reference those nodes. The selection manager also needs a
`ColorRect` selection box, and the `Raycaster` must receive the active 3D camera.

For selection and commands to work, configure the corresponding input actions
(`select` and `command`), give selectable units the `units` group, and add a
`SelectableComponent` under the unit's `Components` node. Assign the component's
`root_entity` property to the unit entity. Put click targets in the `surface` or
`entities` group. The demo's scene tree and project input map show these
requirements in context.

Continue with the [core systems](./core/index.md), [entities](./entities/index.md),
[components](./components/index.md), and [managers](./managers/index.md) references.
