---
name: update-plugin-release
description: 'Use when preparing addon metadata, plugin version, release notes, export verification, or release documentation.'
argument-hint: 'Release version or preparation task'
---

# Update plugin release

## Procedure
1. Inspect `addons/rts_framework/plugin.cfg`, `addons/rts_framework/plugin.gd`, README, license, export presets, and CI.
2. Confirm the requested version and public API changes against existing documentation.
3. Update only release-owned metadata and directly affected docs/release notes.
4. Verify addon enablement and demo startup headlessly or in the editor.
5. Verify Windows/Linux export configuration without committing generated binaries.

## Checklist
- Plugin metadata and README version references agree
- Public breaking changes have migration notes
- License and packaged resource paths remain valid
- No local caches or build outputs are included
