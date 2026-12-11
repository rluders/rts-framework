---
name: diagnose-ci-failure
description: 'Use when investigating GitHub Actions or local CI failures in Godot exports, checkout setup, resources, or Windows/Linux builds.'
argument-hint: 'Workflow, job, run, or failure text'
---

# Diagnose CI failure

## Procedure
1. Read the workflow and failed job context. Compare checkout, container, preset, and output paths.
2. Determine whether the failure is setup, import, compile/script parse, export preset, resource, or artifact upload.
3. Reproduce locally or with the same Godot container command when possible.
4. Make the smallest workflow or repository fix; do not weaken validation broadly.
5. Verify the relevant export target and artifact path.

## Current CI
- `.github/workflows/godot-ci.yml`
- Godot CI container `barichello/godot-ci:4.3`
- Targets `Windows` and `Linux`
- Export presets in `export_presets.cfg`
