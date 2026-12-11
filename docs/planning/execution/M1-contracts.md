# M1 — Contracts: Identity, Events, Modules — Execution Plan

Goal: stable seams that let gameplay, simulation, editor tooling, and native code coexist without
reaching into each other's internals.

Exit criteria: every Node entity has an `EntityId`; entities can be looked up; modules declare their
inputs, outputs, dependencies, and backends; gameplay events travel through typed channels;
selection and commands speak in IDs; the current 3D demo still behaves as before.

This milestone is still mostly GDScript. It adds contracts and fixes contract-level bugs. C# and C++
implementations arrive in M2 and M4.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M1-01 | Add `EntityId` with GDScript and C# equivalence tests | GDScript + C# | M | — |
| M1-02 | Add the `EntityRegistry` service | GDScript | M | M1-01 |
| M1-03 | Integrate `EntityId` into `BaseEntity` | GDScript | M | M1-02 |
| M1-04 | Add `GameEvent`, `EventChannel`, and the first domain events | GDScript | M | — |
| M1-05 | Add `ModuleSpec` and `ModuleRegistry` with validation | GDScript | M | M1-04 |
| M1-06 | Add typed component access to `BaseEntity` | GDScript | S | M1-03 |
| M1-07 | Fix combat and selection component call sites and attack range | GDScript | M | M1-06 |
| M1-08 | Move selection to `EntityId` and emit selection events | GDScript | M | M1-02, M1-04, M1-07 |
| M1-09 | Add the command queue, command resource, and validator seam | GDScript | M | M1-04, M1-08 |
| M1-10 | Add 2D camera and 2D/3D selection integration | GDScript | M | M0-10, M1-08 |
| M1-11 | Retire the empty `Signals` autoload and legacy selection groups | GDScript | M | M1-04, M1-08, M1-09 |

Ordering: M1-01 → M1-02 → M1-03 is the identity spine. M1-04 and M1-05 form the event/module spine
in parallel. M1-06 → M1-07 must precede M1-08. M1-09 follows M1-08. M1-11 is last.

---

## M1-01 — Add `EntityId` with GDScript and C# equivalence tests

**Goal:** one identity value is defined identically in GDScript and C# and survives spawn, despawn,
and reuse.

**In scope**
- Define `EntityId` (C-01) as an index plus a generation, packed into a 64-bit value.
- Reserve index `0xFFFFFFFF` as the invalid sentinel and generation `0` as invalid; the first live
  generation is `1`.
- Expose pack, unpack, validity, equality, and formatting helpers in both languages.
- Add shared test vectors (JSON) and run them from GDScript and C#.
- Document the signed-integer caveat: GDScript integers are signed 64-bit, so the packed value may
  print as negative; masking rules must be explicit and tested.
- Define the generation-wrap policy: skip `0` on wrap and document that a wrapped ID must not alias a
  live entity.

**Out of scope**
- Registry storage and free lists (M1-02).
- Serialization in commands or snapshots (M4).
- Native representation (M2-08 and later).

**Part / tier:** core; GDScript light tier plus C# medium tier for the shared struct.

**Feature slice:** both languages agree on every test vector and on the invalid sentinel.

**Contracts / events:** C-01.

**Touchpoints:** `addons/rts_framework/core/entity_id.gd`,
`addons/rts_framework/dotnet/Core/EntityId.cs`, `tests/data/entity_id_vectors.json`,
`tests/gdscript/`, `tests/csharp/`, `docs/`.

**Acceptance / tests**
- [ ] Pack/unpack round-trips at index 0, 1, max index, and max generation.
- [ ] The invalid sentinel is rejected by `is_valid`.
- [ ] Generation `0` is invalid.
- [ ] The same JSON vectors pass in GDScript and C#.
- [ ] Equality and hashing are stable for dictionary and set keys.

**Depends on:** none.

**Size:** M.

**Agent notes:** do not use Godot `ObjectID` or Node instance IDs; they are not stable across frames
or worlds. Keep the layout documented in one place so the C++ port can match it later. If the C#
test runner from M0-04 cannot run pure struct tests, use `dotnet test` for this project.

---

## M1-02 — Add the `EntityRegistry` service

**Goal:** a world owns one registry that assigns, reuses, and resolves entity IDs.

**In scope**
- Add an `EntityRegistry` Node (or equivalent scene service) with class registration and a group so a
  world can find it.
- API: register an entity and return an `EntityId`, unregister by ID, resolve ID to entity, test
  containment, iterate live IDs, and report the live count.
- Reuse free indices with a new generation; never return a live ID twice.
- Keep the registry free of Node-specific gameplay logic; it stores references only as the current
  Node-based phase requires.
- Add a `_get_configuration_warnings` check for more than one registry in a scene.
- Add the registry node to the 3D demo so existing units can register.

**Out of scope**
- Data-oriented storage (M4-02).
- Snapshot or network serialization.
- Entity destruction policy; despawn stays with the entity.

**Part / tier:** core; GDScript light tier.

**Feature slice:** two entities receive distinct IDs; despawning one and spawning another reuses the
index with a different generation.

**Contracts / events:** C-02; consumes C-01.

**Touchpoints:** `addons/rts_framework/core/entity_registry.gd`, `demo/game.tscn`,
`tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] Register and resolve round-trips.
- [ ] Unregister removes resolution and decrements the count.
- [ ] Index reuse bumps the generation.
- [ ] Lookup of a stale ID fails safely.
- [ ] Iteration order is deterministic for tests.
- [ ] A scene with two registries reports a configuration warning.

**Depends on:** M1-01.

**Size:** M.

**Agent notes:** one registry per world, not one autoload. Do not make the registry a gameplay
manager; it is identity infrastructure. If the registry is missing at runtime, log one clear warning
and leave the entity unregistered rather than crashing.

---

## M1-03 — Integrate `EntityId` into `BaseEntity`

**Goal:** every entity that enters the scene receives an ID and releases it on exit.

**In scope**
- Register on ready, after the entity joins its groups, and unregister when it leaves the tree.
- Expose the ID and validity through `BaseEntity`, and keep a small compatibility accessor for code
  that still speaks in Nodes.
- Ensure subclass `_ready` implementations call the base implementation (audit `UnitEntity`,
  `BuildingEntity`, `ResourceEntity`).
- Update the 3D demo and the 2D demo unit to register correctly.
- Emit no domain event yet; E-01 is wired in M1-04 and M1-11.

**Out of scope**
- Moving entities to a data-oriented store.
- Changing movement, selection, or combat.
- Persisting IDs across runs.

**Part / tier:** entities; GDScript light tier.

**Feature slice:** the demo prints or exposes a stable ID per unit for its lifetime, and a new unit
after despawn gets a new generation.

**Contracts / events:** consumes C-01 and C-02.

**Touchpoints:** `addons/rts_framework/entities/base_entity.gd`,
`addons/rts_framework/entities/unit_entity.gd`, other entity subclasses, `demo/game.tscn`,
`demo/2d/`, `tests/gdscript/`.

**Acceptance / tests**
- [ ] A unit registers exactly once.
- [ ] Removing the unit unregisters exactly once.
- [ ] Calling the accessor after removal returns an invalid ID.
- [ ] Subclasses that override `_ready` still register.
- [ ] No existing scene needs a manual ID assignment.

**Depends on:** M1-02.

**Size:** M.

**Agent notes:** use the tree-exiting notification rather than assuming `_exit_tree` ordering. Avoid
storing the registry as a hard singleton; resolve it once per entity and cache it. The demo must not
crash if the registry is absent.

---

## M1-04 — Add `GameEvent`, `EventChannel`, and the first domain events

**Goal:** modules emit and consume typed events through an editor-wireable channel instead of reaching
for each other.

**In scope**
- Add a `GameEvent` Resource envelope with an event name, subject entity ID, secondary entity ID,
  world position or target variant, and a payload dictionary. Subclasses are allowed later but not
  required for the first events.
- Add an `EventChannel` Resource with subscribe, unsubscribe, and emit methods, plus a signal that
  editor-wired listeners can connect to.
- Define and document the first events: `EntitySpawned`, `EntityDespawned`, `EntitySelected`,
  `EntityDeselected`, `SelectionChanged`, `OrderIssued`, `OrderCompleted`, `OrderFailed`.
- Add validation warnings for duplicate subscriptions and for emitting with no subscribers.
- Add a headless test that subscribes, emits, receives, and unsubscribes.

**Out of scope**
- Rewiring existing signals (M1-11).
- Network replication, event ordering guarantees across threads, or persistence.
- Simulation-batched events (M4).

**Part / tier:** events; GDScript light tier.

**Feature slice:** a listener on a channel receives an event emitted by an unrelated node, with no
direct reference between them.

**Contracts / events:** C-04; E-01, E-02, E-03 (definitions).

**Touchpoints:** `addons/rts_framework/core/events/`, `tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] Subscribe and unsubscribe are idempotent and safe.
- [ ] A channel can be saved and loaded as a Resource.
- [ ] Emitting a malformed event is rejected with a clear error.
- [ ] Event names are constants, not raw strings at call sites.
- [ ] No global autoload is required to use a channel.

**Depends on:** none.

**Size:** M.

**Agent notes:** one channel per domain is enough for now; do not build a global bus. Keep the
envelope small; typed subclasses can be added without breaking the base. The channel must not retain
freed Nodes: validate the callable target before emitting. Event delivery is synchronous for now.

---

## M1-05 — Add `ModuleSpec` and `ModuleRegistry` with validation

**Goal:** a module declares what it consumes, produces, requires, and which backend it uses, and the
registry rejects invalid configurations.

**In scope**
- Add a `ModuleSpec` Resource: stable ID, display name, inputs, outputs, dependencies, backends,
  enabled flag, and an optional configuration Resource.
- Add a `ModuleRegistry` service that registers specs, reports duplicates, missing dependencies, and
  dependency cycles.
- Emit `ModuleRegistered` and `ModuleWarning` (E-10).
- Surface configuration warnings in the editor and in a headless validation run.
- Seed the registry with the modules that exist today (selection, command, vision, construction,
  combat, resource) as *descriptions only*; do not change their behavior.

**Out of scope**
- Auto-enabling or disabling modules at runtime.
- Backend instantiation and lifecycle.
- Editor dock UI (M7-01).
- Third-party module packaging.

**Part / tier:** core; GDScript light tier.

**Feature slice:** adding a valid spec raises `ModuleRegistered`; a cycle or missing dependency raises
a precise warning with both module IDs.

**Contracts / events:** C-05; E-10.

**Touchpoints:** `addons/rts_framework/core/modules/`, `addons/rts_framework/core/rts_controller.gd`
(optional registry reference), `tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] Duplicate IDs are rejected.
- [ ] A missing dependency is reported by ID.
- [ ] A dependency cycle is reported once, not per node.
- [ ] Enable/disable changes the reported active set.
- [ ] Validation runs headless and returns a non-zero result on error.

**Depends on:** M1-04.

**Size:** M.

**Agent notes:** keep the registry declarative. It must not become a service locator. Backends are
named, not instantiated, until M2 and M3. Do not encode module order as registration order; use the
dependency graph.

---

## M1-06 — Add typed component access to `BaseEntity`

**Goal:** components are resolved by type, not by guessing a node name.

**In scope**
- Add a type-based lookup that matches a component script or class and supports subclass matching
  (for example a melee attack component satisfies an attack query).
- Keep the existing string-based lookup as a deprecated shim that resolves through the new path and
  emits one warning per call site or session.
- Make `has_component` consistent with the typed lookup.
- Add tests with components renamed in the scene to prove the lookup is name-independent.
- Document the access pattern for framework and user code.

**Out of scope**
- Migrating every call site (M1-07).
- Caching or component dependency injection.
- Replacing the component Node model with ECS.

**Part / tier:** entities; GDScript light tier.

**Feature slice:** a component still resolves after its node is renamed, and a subclass resolves as
its base type.

**Contracts / events:** C-22.

**Touchpoints:** `addons/rts_framework/core/base_component.gd`,
`addons/rts_framework/entities/base_entity.gd`, `tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] Typed lookup finds a component by class and by base class.
- [ ] Renaming the node does not change the result.
- [ ] The deprecated string lookup still works but warns.
- [ ] Missing components return null without an error.
- [ ] `has_component` agrees with the lookup.

**Depends on:** M1-03.

**Size:** S.

**Agent notes:** avoid `get_node("Components/" + name + "Component")`; that is the bug being fixed.
GDScript needs care when comparing scripts; cover inheritance in a test. Do not change component
priority when more than one component matches; return the first in deterministic scene order.

---

## M1-07 — Fix combat and selection component call sites and attack range

**Goal:** the existing combat and selection components use the typed lookup and the attack range check
is mathematically valid.

**In scope**
- Replace string lookups in `MeleeAttackComponent`, `Projectile`, and `SelectionManager` with the
  typed lookup from M1-06.
- Fix `AttackComponent.in_range`: it currently calls `distance_squared_to` on a `Node3D` with a 2D
  vector. Compare a 2D projection of the owner position with the target position instead.
- Fix the projectile lookup typo (`damageable_comonent`) so damage is actually applied.
- Fix the attack-range export declaration so its minimum, maximum, and step are sensible.
- Add regression tests for range pass/fail, damage application, and renamed component nodes.
- Record any behavior that remains intentionally broken until the M6 reimplementation.

**Out of scope**
- Rewriting combat, targeting, projectiles, or damage (M6).
- Changing balance values or adding new combat features.
- 2D projectile presentation.

**Part / tier:** combat and selection; GDScript light tier.

**Feature slice:** a melee attack applies damage to a target in range and does nothing out of range.

**Contracts / events:** consumes C-22; existing node-local signals remain.

**Touchpoints:** `addons/rts_framework/features/combat/attack_component.gd`,
`addons/rts_framework/features/combat/melee_attack_component.gd`,
`addons/rts_framework/features/combat/projectile.gd`,
`addons/rts_framework/features/selection/selection_manager.gd`, `tests/gdscript/`.

**Acceptance / tests**
- [ ] In-range damage equals the expected amount.
- [ ] Out-of-range damage is zero.
- [ ] Overkill returns the remaining health, not the requested amount.
- [ ] Renamed `DamageableComponent` still receives damage.
- [ ] No `distance_squared_to` is called on a Node.
- [ ] The 3D demo still boots.

**Depends on:** M1-06.

**Size:** M.

**Agent notes:** this PR fixes bugs in the current design; it does not endorse the design. Keep the
damage math exactly as documented, including the overkill clamp. `MeleeAttackComponent` currently
types its target as `UnitEntity`; do not broaden it in this PR unless a test requires it.

---

## M1-08 — Move selection to `EntityId` and emit selection events

**Goal:** selection returns stable IDs, resolves visuals through the registry, and publishes selection
events.

**In scope**
- Store the selection as a set of `EntityId` values and expose a deprecated Node-array accessor for
  existing callers.
- Resolve clicked and box-selected entities through the registry and the input seam, not the `units`
  group scan.
- Filter by team through the entity data, not group membership.
- Emit `EntitySelected`, `EntityDeselected`, and `SelectionChanged` on the selection channel.
- Keep the legacy team-selected group updated until M1-11 so current commands still work.
- Add tests with a fixed camera for click selection, box selection, team filtering, and deselection.

**Out of scope**
- Removing the team groups (M1-11).
- 2D camera controls (M1-10).
- Drag-box visuals or HUD changes.

**Part / tier:** selection; GDScript light tier.

**Feature slice:** selecting a unit yields its ID, and subscribing to the channel reports the same
selection without touching the selection manager.

**Contracts / events:** consumes C-01, C-02, C-03, C-04; E-02.

**Touchpoints:** `addons/rts_framework/features/selection/selection_manager.gd`,
`addons/rts_framework/features/selection/selectable_component.gd` (only if signals need forwarding),
`tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] Click and box selection produce the same IDs as before, for the same scene.
- [ ] A stale ID in the selection is dropped safely after despawn.
- [ ] Team filtering excludes other teams.
- [ ] Selection events fire once per actual change, not once per frame.
- [ ] The legacy group membership still reflects the selection.
- [ ] The 3D demo selects and deselects as before.

**Depends on:** M1-02, M1-04, M1-07.

**Size:** M.

**Agent notes:** do not rebuild the whole selection list every frame. Compare sets and emit only on
change. Selection order matters for command targeting; preserve insertion order for legacy behavior.
The empty `units` group scan is the performance issue that M3 and M4 address.

---

## M1-09 — Add the command queue, command resource, and validator seam

**Goal:** input creates a command, the validator accepts or rejects it, and execution consumes an
ordered queue instead of a direct group call.

**In scope**
- Add a `Command` Resource: type, issuing team, recipient entity IDs, target entity ID or target
  position, payload, and issuer metadata. A selection-wide order captures every selected ID; an
  order with no recipients is invalid.
- Add a per-team `CommandQueue` with enqueue, peek, drain-valid, and clear; preserve order.
- Add a validator contract with built-in checks: team ownership, recipients exist and are alive and
  owned by the issuing team, target exists and is alive, target kind is valid for the command, and
  the target is within map bounds.
- Change `CommandManager` to build commands and enqueue them; validate before dispatch.
- Replace the every-frame hover raycast with an event-driven or throttled target update.
- At dispatch, resolve the recorded recipient IDs through the registry and invoke the existing unit
  handler only for those recipients that still pass validation.
- Emit `OrderIssued` for accepted commands and `OrderFailed` with a reason for rejected ones.
- Add tests for ordering, validation reasons, and idle raycast suppression.

**Out of scope**
- Executing commands in C# (M4).
- Removing the legacy selection groups (M1-11).
- New command types beyond the ones the demo uses.

**Part / tier:** command; GDScript light tier, with the contract shaped for a C# executor later.

**Feature slice:** right-clicking issues one validated move or attack command, and an invalid target
produces an `OrderFailed` event instead of a silent no-op.

**Contracts / events:** C-06; E-03.

**Touchpoints:** `addons/rts_framework/features/command/`, `addons/rts_framework/core/events/`,
`tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] Commands execute in enqueue order.
- [ ] Dispatch delivers each order only to its recipient IDs; a single-recipient order does not fan
      out, and a selection-wide order reaches captured IDs even if selection changes before dispatch.
- [ ] An invalid command is rejected with a specific reason and never dispatched.
- [ ] No raycast occurs while the mouse is still.
- [ ] A full queue is reported, not silently dropped.
- [ ] The 3D demo still moves and attacks.
- [ ] The queue is clearable on deselect or team change.

**Depends on:** M1-04, M1-08.

**Size:** M.

**Agent notes:** validation must not mutate the world. Keep the validator pure and pass a read-only
view of the registry. The current command manager emits no `command_issued` signal even though
`RTSController` connects one; do not add a second dead signal, use the event channel.

---

## M1-10 — Add 2D camera and 2D/3D selection integration

**Goal:** the 2D demo can select with the same selection logic as the 3D demo, and both cameras share
input.

**In scope**
- Add a 2D camera controller with pan, zoom, edge scroll, and map bounds using the existing input
  actions.
- Point the 2D demo at the input seam from M0-10 and the selection manager from M1-08.
- Verify box selection and click selection in 2D with the adapter positions.
- Keep the 3D camera behavior unchanged.
- Add a headless integration test that selects the 2D demo unit.
- Document the camera settings that differ between 2D and 3D.

**Out of scope**
- Rotating a 2D camera (not meaningful).
- Camera shake, follow, or cinematic modes.
- Console input glyphs.

**Part / tier:** selection and camera; GDScript light tier.

**Feature slice:** the 2D demo selects a unit and moves the camera with the same actions as the 3D
demo.

**Contracts / events:** C-03; E-02.

**Touchpoints:** `addons/rts_framework/features/camera/`, `demo/2d/`, `tests/gdscript/`,
`docs/`.

**Acceptance / tests**
- [ ] 2D click selection returns the correct ID.
- [ ] 2D box selection respects the rectangle and team filter.
- [ ] The 2D camera clamps to bounds and zooms within limits.
- [ ] The 3D camera behavior is unchanged.
- [ ] No script calls `get_viewport().get_camera_3d()` outside the 3D adapter.

**Depends on:** M0-10, M1-08.

**Size:** M.

**Agent notes:** projection in 2D is a direct canvas transform; do not fake a 3D ray. Use the same
input actions so demo documentation stays shared. Edge scrolling needs a window size; clamp the
margin so a tiny test window still works.

---

## M1-11 — Retire the empty `Signals` autoload and legacy selection groups

**Goal:** cross-module wiring goes through channels and IDs; the placeholder autoload and group-name
dispatch are gone.

**In scope**
- Replace `get_tree().call_group("team_%d_selected", "_on_command_issued", ...)` with dispatch to the
  command's recipient entity IDs (or a command executor that resolves them). A selection-wide order
  captures every selected ID once, at issue time.
- Remove the dead `units_selected` and `command_issued` connections in `RTSController`; subscribe to
  the selection and command channels instead.
- Stop depending on `team_<n>_selected` groups; remove the groups when no caller remains.
- Keep `Signals` as an empty, deprecated shim for one milestone, or remove it from `project.godot`
  if nothing references it; document the decision.
- Keep node-local signals (state machine, damage, queue) local; E-08 is explicitly not global.
- Add a CI grep gate that rejects new `call_group` dispatch and new `Signals` usage outside the shim.
- Add regression tests that a move and an attack order reach the intended entity.

**Out of scope**
- Removing the `units`, `entities`, or `surface` groups used by other systems.
- The C# command executor (M4).
- Changing command semantics.

**Part / tier:** events and command; GDScript light tier.

**Feature slice:** commands reach entities by ID with no group-name string, and the demo still moves
and attacks.

**Contracts / events:** C-04, C-06; E-02, E-03, E-08 (local only).

**Touchpoints:** `addons/rts_framework/features/command/command_manager.gd`,
`addons/rts_framework/core/rts_controller.gd`, `addons/rts_framework/core/signals.gd`,
`project.godot`, `demo/`, `tests/gdscript/`, `docs/`.

**Acceptance / tests**
- [ ] No `call_group("team_%d_selected", ...)` remains.
- [ ] A move order reaches exactly the command's recipient IDs, including per-slot formation orders.
- [ ] An attack order reaches the selected entities with the correct target ID.
- [ ] Selection events and command events are delivered through channels.
- [ ] State-machine signals remain node-local.
- [ ] The `Signals` autoload is either absent or a documented no-op shim.
- [ ] The 3D demo still moves and attacks.

**Depends on:** M1-04, M1-08, M1-09.

**Size:** M.

**Agent notes:** this is the first removal task; follow the deprecation rule and keep one release
window for the shim if external users could depend on it. The current codebase has no users outside
the repo, so a clean removal is acceptable if the migration note is in the PR. Do not remove groups
that other systems still scan.

---

## M1 completion checklist

- [ ] Every entity has a stable ID with generation.
- [ ] The registry resolves and recycles IDs safely.
- [ ] Components are resolved by type.
- [ ] Combat range and damage lookups are correct.
- [ ] Selection and commands use IDs.
- [ ] Events travel through channels, not global placeholder state.
- [ ] Modules declare inputs, outputs, dependencies, and backends.
- [ ] The 2D and 3D demos both select and issue commands.
- [ ] No task in this milestone added per-entity per-frame cross-tier work.
