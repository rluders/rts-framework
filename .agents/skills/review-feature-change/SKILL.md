---
name: review-feature-change
description: 'Use when reviewing an RTS framework feature diff or branch for correctness, compatibility, architecture, tests, docs, and performance risks.'
argument-hint: 'Files, branch, feature, or PR to review'
---

# Review feature change

## Procedure
1. Inspect `git diff`, changed public symbols, scenes/resources, and directly related docs.
2. Trace signal flow and node/resource ownership across the changed feature.
3. Check backward compatibility for exports, signals, scripts, scenes, UID references, and manager/component assumptions.
4. Identify correctness, lifecycle, determinism, and performance risks in descending severity.
5. Verify or suggest the smallest relevant tests and Godot validation.

## Output
- Findings first, ordered by severity and confidence
- Include file path and line or symbol
- State impact and a surgical remediation
- Separate explicit findings from assumptions or unexecuted validation
