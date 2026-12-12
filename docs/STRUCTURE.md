# Cohors Repository Structure

Cohors is a monorepo with three product workspaces: the Godot framework/extension, a runnable demo project, and the documentation website. Root-level planning and contributor material applies across the repository.

## Top-level layout

```text
cohors/
├── addons/
│   └── rts_framework/       # Reusable Godot addon / framework
├── demo/                    # Runnable example game using the addon
├── website/                 # Next.js + Fumadocs documentation website
├── docs/                    # Internal docs, architecture, planning, tutorials
├── .github/
│   └── workflows/           # Godot export and website deployment workflows
├── project.godot            # Root Godot project; includes addon and demo
├── export_presets.cfg       # Current Windows and Linux export presets
├── build/                   # Local/export output location (not source)
├── AGENTS.md                # Repository-wide agent/contributor guidance
└── README.md                # Monorepo entry point
```

## Workspace responsibilities

### Framework / extension — addons/rts_framework/

The reusable Godot addon lives in the root Godot project. Its current feature-oriented organization is:

```text
addons/rts_framework/
├── core/                    # Base component/manager, controller, raycaster, signals
├── entities/                # BaseEntity, UnitEntity, BuildingEntity, ResourceEntity
├── features/
│   ├── camera/
│   ├── combat/
│   ├── command/
│   ├── construction/
│   ├── resource/
│   ├── selection/
│   ├── state_machine/
│   └── vision/
├── plugin.cfg
└── plugin.gd
```

Keep reusable framework behavior here. Do not put demo-specific gameplay or website code in the addon. The accepted target architecture extends the feature-oriented layout; see planning/plan/08-architecture-decisions.md (ADR-024) for planned C# and native locations.

### Demo project — demo/

The demo is part of the root Godot project and demonstrates how a game consumes the addon. Current content includes game.tscn, scenes/entities for buildings and units, scripts for demo controllers, and demo-owned assets/materials. Keep showcase/game-specific behavior, maps, and sample assets here rather than in the reusable addon. The execution plan adds separate 2D and scale/stress demos as milestone deliverables.

### Documentation website — website/

The customer-facing documentation site is a separate Node workspace:

- Next.js application and routes under app/.
- Shared UI under components/.
- Published documentation under content/docs/.
- Source and i18n helpers under lib/.
- Static assets under public/.
- package.json and package-lock.json define the Node workspace.

Run website commands from website/ (npm ci, npm run typecheck, npm run build). GitHub Pages deployment is defined in .github/workflows/website-pages.yml.

### Internal documentation and planning — docs/

Root docs/ is for contributor/developer material: architecture notes, tutorials, repository structure, ADRs, audit checklists, and execution plans. It is not the website's published content source; published docs belong in website/content/docs/.

## Build and validation boundaries

| Change area | Primary validation |
|---|---|
| website/** | Node install, typecheck, static build, Pages deployment |
| addons/rts_framework/** | Godot editor import, addon/API tests, framework compatibility checks |
| demo/** | Godot import, scene boot, integration/regression tests |
| project.godot, root config, shared docs/workflows | Relevant Godot + website checks based on affected paths |
| Future dotnet/** / native/** | Pinned Godot .NET build, .NET tests, CMake/godot-cpp build, native tests and equivalence tests |

The current repository has website and legacy Godot export workflows. The planned Godot 4.8 .NET, test, native, and demo-boot gates are not yet implemented; see planning/plan/07-audit-checklist.md and M0.

## Monorepo change guidelines

- Keep the framework reusable and demo code illustrative.
- Keep published documentation in the website workspace and internal engineering plans in root docs/.
- For cross-workspace behavior changes, update the framework, demo proof, and published docs as appropriate.
- Prefer path-aware CI, but never skip a required workspace check when a shared root file or public contract changes.
- Do not commit generated Godot imports, local caches, build outputs, or website build output unless explicitly required.
