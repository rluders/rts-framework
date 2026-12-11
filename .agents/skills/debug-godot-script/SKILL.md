---
name: debug-godot-script
description: 'Use when diagnosing GDScript runtime errors, Godot scene/resource loading failures, signal issues, lifecycle bugs, or headless startup problems.'
argument-hint: 'Error, affected script/scene, or observed behavior'
---

# Debug Godot script

## Procedure
1. Capture the exact error, script/line, scene path, and reproduction path.
2. Confirm Godot version and whether the issue occurs in editor, project runtime, headless mode, or export.
3. Search the affected script and scene/resource references; inspect signal connections and node ownership.
4. Reproduce with the smallest scene or headless command before changing code.
5. Form one likely root-cause hypothesis, make a surgical fix, and rerun the same reproduction.
6. Add a regression test or document the edge case if automation is practical.

## Common areas
- Missing node paths and `@onready` timing
- Incorrect signal argument counts or duplicate connections
- Incorrect scene inheritance or resource UID references
- Null nodes, freed nodes, and missing tree ownership
- Autoload initialization order
- Godot 4 API or type mismatch
