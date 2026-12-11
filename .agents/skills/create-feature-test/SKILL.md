---
name: create-feature-test
description: 'Use when adding focused automated tests for GDScript components, managers, states, scenes, or feature behavior in the RTS framework.'
argument-hint: 'Feature or behavior to test'
---

# Create feature test

## Procedure
1. Search for an existing test runner, test folder, or CI test command. Do not assume GUT or a runner is installed.
2. If no runner exists, isolate a pure behavior or script API and add the repository's smallest appropriate test setup only when the task requires automation.
3. Cover normal behavior and one meaningful failure/edge case. Prefer deterministic input and scene setup.
4. Use the narrowest test command available, then headlessly open/quit the project for integration smoke validation.
5. Report test framework, command, pass/fail count, and any untested runtime path.

## Godot checks
- Instantiate scenes in a test-safe context.
- Free nodes and disconnect persistent signals.
- Avoid timing-dependent assertions unless the task specifically needs asynchronous behavior.
- Test public behavior, not private implementation details.
