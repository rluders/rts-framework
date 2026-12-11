# M6 — Gameplay Modules — Execution Plan

Goal: combat, economy, production, squads, and abilities are rebuilt as modules on the shared core,
with C# gameplay rules and C++ hot paths behind the same public API.

Exit criteria: a base-builder and a squad-skirmish demo are built only from public modules and run in
2D and 3D; damage, collection, production, and squad orders use events and IDs; the current combat bugs
are gone; each system's tier is recorded.

This milestone replaces the current combat, resource, and construction implementations. They are
small and partly broken; do not preserve incidental behavior, but do preserve documented signals
where a shim is cheap.

## Task map

| ID | Task (GitHub issue title) | Tier | Size | Depends on |
|---|---|---|---|---|
| M6-01 | Add the damage model and damageable component in C# | C# | M | M1-04, M1-06, M4-01 |
| M6-02 | Add attack, targeting, and range rules in C# | C# | M | M6-01, M3-03 |
| M6-03 | Split projectiles into simulation and presentation in 2D and 3D | C# + GDScript | M | M6-02, M4-04 |
| M6-04 | Add the resource economy and collectable module | C# | M | M1-04, M1-06 |
| M6-05 | Add construction and production queues as a module | C# | M | M6-04, M1-04, M4-01 |
| M6-06 | Add minimal squads and abilities | C# | M | M6-02, M6-04, M3-07 |
| M6-07 | Build the base-builder and squad-skirmish demo in 2D and 3D | mixed | M | M6-01 to M6-06 |

Ordering: M6-01 → M6-02 → M6-03. M6-05 follows M6-04 and uses the tick from M4-01.
M6-06 follows M6-02, M6-04, and M3-07. M6-07 is last.

---

## M6-01 — Add the damage model and damageable component in C#

**Goal:** health, damage application, overkill, death, and damage events are defined in one place and
usable by Node entities and simulation entities.

**In scope**
- Add a C# damage model (C-16) with maximum health, current health, damage application, overkill
  reporting, death, and optional repair.
- Provide a GDScript `DamageableComponent` facade that delegates to the model and preserves the
  existing `on_damage` and `on_destroyed` signals for one milestone.
- Emit `DamageApplied` and `EntityDestroyed` (E-04) through the event channel.
- Define how damage reaches a simulation entity versus a Node entity.
- Add tests: exact damage, overkill clamp, zero and negative damage, repair limits, death once, and
  event payloads.
- Remove the duplicated health arithmetic from GDScript.

**Out of scope**
- Attack targeting and range (M6-02).
- Projectiles (M6-03).
- Armor, resistances, or damage types; leave extension points but do not implement them.

**Part / tier:** combat; C# medium tier.

**Feature slice:** a component takes damage and dies, and an event listener receives the applied amount
and the destruction, for both entity kinds.

**Contracts / events:** C-16; E-04.

**Touchpoints:** `addons/rts_framework/features/combat/damageable_component.gd`,
`addons/rts_framework/dotnet/Combat/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] Applying more damage than health returns the remaining health and destroys once.
- [ ] Dead entities ignore further damage.
- [ ] Repair never exceeds maximum health.
- [ ] Events fire once per application or death.
- [ ] The Node and simulation paths share the same model.
- [ ] The old signals still work during the shim window.

**Depends on:** M1-04, M1-06, M4-01.

**Size:** M.

**Agent notes:** the current component clamps in a setter and emits destruction from the setter; that
can emit twice. Centralize the rule. Do not add damage types in this PR. Keep the model free of Node
references so the C++ port can share it if the budget requires.

---

## M6-02 — Add attack, targeting, and range rules in C#

**Goal:** an attacker selects a valid target, checks range and cooldown, and applies damage through the
damage model.

**In scope**
- Add a C# attack and targeting module (C-16): target validation, range check from simulation
  positions, cooldown, damage amount, and attack start or completion events.
- Replace the broken range arithmetic from the current component with a valid 2D distance check; keep
  the 3D height rule documented.
- Define `AttackTarget` so multiple projectiles or attackers can share one target reference without
  per-projectile target duplication.
- Provide GDScript facades for `AttackComponent`, `MeleeAttackComponent`, and ranged attack, preserving
  public signals for one milestone.
- Emit `DamageApplied` through M6-01; add `OrderFailed` reasons for invalid targets.
- Add tests: in range, out of range, dead target, friendly target, cooldown, and shared target.

**Out of scope**
- Projectile travel and visuals (M6-03).
- Cover, armor, morale, or suppression.
- Squad targeting (M6-06).

**Part / tier:** combat; C# medium tier.

**Feature slice:** a melee unit damages a target in range and refuses an out-of-range or friendly
target with a reason.

**Contracts / events:** C-16; E-03, E-04.

**Touchpoints:** `addons/rts_framework/features/combat/attack_component.gd`,
`melee_attack_component.gd`, `projectile_attack_component.gd`, `attack_target.gd`,
`addons/rts_framework/dotnet/Combat/`, `tests/`, `docs/`.

**Acceptance / tests**
- [ ] In-range attacks apply the expected damage once per cooldown.
- [ ] Out-of-range attacks apply nothing and report a reason.
- [ ] Friendly and dead targets are rejected.
- [ ] A shared target reference sees the target move or die.
- [ ] The 3D demo’s attack path still works.
- [ ] Range is tested at the exact boundary.

**Depends on:** M6-01, M3-03.

**Size:** M.

**Agent notes:** do not keep the `owner.distance_squared_to(Vector2)` bug; test the boundary case that
the current code would fail. Keep target acquisition out of this task unless a test needs a simple
nearest-target helper. Attack rules are medium-tier C#; do not move them to C++ without a budget miss.

---

## M6-03 — Split projectiles into simulation and presentation in 2D and 3D

**Goal:** hit resolution is simulation logic; the visible projectile is presentation and never applies
damage directly.

**In scope**
- Add a projectile simulation model: spawn, velocity or travel time, hit test against the target,
  timeout, and resolution through the damage model.
- Add a presentation adapter for a 2D projectile and a 3D projectile that follows the simulation
  state; the visual may be a sprite or mesh, but it does not own damage.
- Support instant, travelling, and arcing projectiles through data, not new classes per type.
- Emit hit or timeout effects for presentation.
- Add tests: hit, miss, target death in flight, timeout, 2D and 3D parity of resolution.
- Remove the `MeshInstance3D`-only assumption from the simulation path.

**Out of scope**
- Ballistics accuracy, splash damage, or interception.
- New art or audio.
- Network prediction.

**Part / tier:** combat and presentation; C# medium tier plus GDScript light tier.

**Feature slice:** a 2D and a 3D projectile visibly travel and resolve damage through the same combat
model.

**Contracts / events:** C-16; E-04.

**Touchpoints:** `addons/rts_framework/features/combat/projectile*.gd`,
`addons/rts_framework/features/combat/projectile*.tscn`,
`addons/rts_framework/dotnet/Combat/`, `addons/rts_framework/features/combat/presentation/2d/`,
`addons/rts_framework/features/combat/presentation/3d/`, `tests/`, `demo/`, `docs/`.

**Acceptance / tests**
- [ ] A travelling projectile applies damage only on hit.
- [ ] A projectile whose target dies is cleaned up without damage.
- [ ] A timeout cleans up and reports.
- [ ] 2D and 3D use the same resolution rules.
- [ ] The visual does not call `apply_damage` directly.
- [ ] Multiple projectiles can share one target reference.

**Depends on:** M6-02, M4-04.

**Size:** M.

**Agent notes:** the current `Projectile` extends `MeshInstance3D`, which blocks 2D. Move travel and
hit state to the simulation, and keep the scene as a view. Do not preserve the typo lookups. If the
visual needs a target position, read it from the snapshot or a target view, not from a Node reference
in simulation code.

---

## M6-04 — Add the resource economy and collectable module

**Goal:** resources have amounts, collection, depletion, and events, and can be used by a harvesting
loop.

**In scope**
- Add an economy module (C-17): resource types, amounts, capacity, collection, deposit, and depletion.
- Provide a `CollectableComponent` facade or replacement with the same signals for one milestone.
- Define resource nodes as entities with an ID and a resource amount.
- Emit `ResourceCollected` and `ResourceDepleted` (E-05).
- Add tests: partial collection, exact depletion, over-collection, negative and zero amounts, multiple
  collectors, and event payloads.
- Document the difference between a resource node and a stockpile or player wallet.

**Out of scope**
- Harvesting AI, worker states, and drop-off pathing.
- UI.
- Trading or market prices.

**Part / tier:** economy; C# medium tier.

**Feature slice:** a collector removes an amount from a resource node, receives the actual amount, and
the node depletes at zero.

**Contracts / events:** C-17; E-05.

**Touchpoints:** `addons/rts_framework/features/resource/`,
`addons/rts_framework/dotnet/Economy/`, `tests/`, `demo/`, `docs/`.

**Acceptance / tests**
- [ ] A partial collection returns the requested amount.
- [ ] Over-collection returns only what remains.
- [ ] Depletion emits once and further collection returns zero.
- [ ] Two collectors cannot collect the same unit twice.
- [ ] Events carry the entity ID and amount.
- [ ] The old component signals still work during the shim window.

**Depends on:** M1-04, M1-06.

**Size:** M.

**Agent notes:** the current `CollectableComponent` asserts a `BaseEntity` owner; decide whether the
new module keeps that restriction or works through the registry. Do not build a full worker AI here;
the genre demo in M6-07 exercises a simple loop. Keep resource amounts integer unless the design needs
fractions.

---

## M6-05 — Add construction and production queues as a module

**Goal:** a building can queue items, advance progress on the simulation tick, and emit started,
progress, and completed events.

**In scope**
- Add a production module (C-18): queue per building, per-item duration, progress, cancellation, and
  completion.
- Provide facades for the current `QueueComponent` and `ConstructionManager`, preserving their public
  signals for one milestone.
- Advance progress from the simulation tick, not from `_process` on a Node, when the producer is a
  simulation entity; keep a Node path for buildings.
- Emit `ProductionQueued`, `ProductionStarted`, `ProductionProgress`, and `ProductionCompleted` (E-06).
- Add tests: ordering, full queue, cancellation, progress at tick boundaries, completion, and empty
  queue.
- Document what is produced and who spawns the result; the module must not instantiate scenes by
  itself.

**Out of scope**
- Build placement, construction sites, and worker assignment.
- Tech trees and prerequisites.
- UI.

**Part / tier:** production; C# medium tier.

**Feature slice:** a building completes a queued item after the configured time and emits each event
once.

**Contracts / events:** C-18; E-06; consumes C-17.

**Touchpoints:** `addons/rts_framework/features/construction/`,
`addons/rts_framework/dotnet/Production/`, `tests/`, `demo/`, `docs/`.

**Acceptance / tests**
- [ ] Queue order is preserved.
- [ ] A full queue rejects with a warning.
- [ ] Progress is monotonic and does not exceed 1.
- [ ] Completion fires once and starts the next item.
- [ ] Cancellation refunds nothing unless a policy resource says so.
- [ ] The Node building and a simulation building use the same rules.

**Depends on:** M6-04, M1-04, M4-01.

**Size:** M.

**Agent notes:** the current manager emits completed with a `PackedScene` and leaves spawning to the
listener; keep that separation. Do not use `_process` deltas for simulation entities. Per-item duration
is a known gap in the current code; fix it here.

---

## M6-06 — Add minimal squads and abilities

**Goal:** units can belong to a squad that shares orders, and an ability can be triggered with a
cooldown and a target.

**In scope**
- Add an `ISquad` model (C-19): membership, leader or anchor, shared move and attack orders, and
  formation assignment reuse from M3-07.
- Add an `IAbility` model: definition Resource, cooldown, target rule, and effect hook.
- Provide a minimal ability example (for example a damage bolt or a heal) built only on public
  contracts.
- Emit squad and ability events through existing channels where they fit; add catalog events only if
  needed.
- Add tests: add and remove members, squad order fan-out, leader death, cooldown enforcement, invalid
  target, and effect application.
- Document the extension point for game-specific abilities.

**Out of scope**
- Full ability graphs, auras, buffs, or modifiers.
- Morale, suppression, cover, or veterancy.
- Squad UI.

**Part / tier:** gameplay; C# medium tier.

**Feature slice:** a squad receives one order and its members execute it, and an ability fires once per
cooldown.

**Contracts / events:** C-19; consumes C-11, C-16, C-17.

**Touchpoints:** `addons/rts_framework/dotnet/Gameplay/`,
`addons/rts_framework/features/`, `tests/`, `demo/`, `docs/`.

**Acceptance / tests**
- [ ] A squad order reaches every live member exactly once.
- [ ] Removing a member stops future orders to it.
- [ ] Leader death selects a new leader or reports no leader.
- [ ] An ability respects its cooldown and target rule.
- [ ] The example ability applies an effect through public contracts.
- [ ] No game-specific content leaks into the framework.

**Depends on:** M6-02, M6-04, M3-07.

**Size:** M.

**Agent notes:** keep squads as a grouping layer, not a second simulation. Abilities must be data plus
a small effect hook; do not build a scripting language. This is the extension point the genre
references in 09 §4 need; test it with one concrete example, not many. Squads and abilities are
independent behaviors; if the combined diff would exceed the size cap, split this task into a squads
PR and an abilities PR before starting, and keep the demo dependency on both.

---

## M6-07 — Build the base-builder and squad-skirmish demo in 2D and 3D

**Goal:** two small genre demos are built only from public modules and run in both dimensions.

**In scope**
- Base builder: place a building, queue a unit, harvest a resource, and produce the unit.
- Squad skirmish: create squads, order them into formation, attack, take damage, and destroy a target.
- Use only public modules, contracts, Resources, and events; no internal field access.
- Run both demos in 2D and 3D with shared gameplay scripts.
- Add automated smoke tests for the critical loop of each demo.
- Record any missing extension point as a follow-up issue, not a private workaround.
- Document how the demos map to the genre references.

**Out of scope**
- Final art, audio, menus, and save/load.
- Multiplayer.
- A content pipeline.

**Part / tier:** demo and gameplay; mixed.

**Feature slice:** a new developer can run both demos in both dimensions and see the modules cooperate.

**Contracts / events:** consumes C-06, C-11, C-16, C-17, C-18, C-19; E-03 to E-06.

**Touchpoints:** `demo/2d/`, `demo/`, `tests/`, `docs/tutorials/`.

**Acceptance / tests**
- [ ] The base-builder loop completes in 2D and 3D.
- [ ] The squad-skirmish loop completes in 2D and 3D.
- [ ] No demo script reaches into a private framework field.
- [ ] Smoke tests run headless.
- [ ] Missing extension points are filed as issues.
- [ ] The demos are documented as examples, not framework internals.

**Depends on:** M6-01 to M6-06.

**Size:** M (two small demos; if either loop grows, split it into its own task before starting).

**Agent notes:** this is the extensibility test, so do not add framework code that only the demo needs.
If a demo needs a private accessor, the module contract is wrong; fix the contract or file an issue.
Keep the content generic and original.

---

## M6 completion checklist

- [ ] Damage, attack, and projectiles use one combat model and emit events.
- [ ] Resources collect and deplete through the economy module.
- [ ] Production queues advance on the tick and emit progress.
- [ ] Squads share orders and abilities respect cooldowns.
- [ ] Both genre demos run in 2D and 3D from public modules.
- [ ] The old combat bugs and typo lookups are gone.
- [ ] Every system has a recorded language tier and a benchmark where required.
- [ ] Existing public shims are documented with removal milestones.
