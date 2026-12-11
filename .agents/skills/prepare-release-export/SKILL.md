---
name: prepare-release-export
description: 'Use when validating Godot exports, export presets, Windows/Linux builds, release assets, or CI export behavior.'
argument-hint: 'Release target, preset, or export issue'
---

# Prepare release export

## Procedure
1. Inspect `project.godot`, `export_presets.cfg`, `.github/workflows/godot-ci.yml`, and addon/plugin metadata.
2. Confirm preset names and output paths match CI. Current targets are `Windows` and `Linux`.
3. Run the narrowest local Godot export for the requested target if templates are available.
4. Launch or inspect output when possible. Check missing resources, startup errors, plugin enablement, and demo dependencies.
5. Report template/export gap explicitly rather than assuming a build passed.

## Release checklist
- No development-only paths or secrets
- Required plugin addons and resources included
- Export preset names and CI matrix aligned
- Generated binaries remain outside source control
- Release notes and version metadata updated only if requested
