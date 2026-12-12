<div align="center">
  <img src="https://raw.githubusercontent.com/rluders/cohors/main/.github/hero.png" alt="COHORS — Real-Time Strategy Framework" width="100%">
  <h1>Cohors</h1>
  <p>A modular, open-source Real-Time Strategy Framework for Godot 4.</p>
  <p>
    <a href="https://godotengine.org/"><img src="https://img.shields.io/badge/Godot-4.4-478CBF?logo=godotengine&logoColor=white" alt="Godot 4.4"></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-2ea44f.svg" alt="MIT License"></a>
    <a href="https://github.com/rluders/cohors/actions/workflows/website-pages.yml"><img src="https://github.com/rluders/cohors/actions/workflows/website-pages.yml/badge.svg" alt="Website deployment"></a>
    <a href="https://github.com/rluders/cohors/issues"><img src="https://img.shields.io/github/issues/rluders/cohors?label=issues" alt="GitHub issues"></a>
    <a href="https://github.com/rluders/cohors"><img src="https://img.shields.io/github/stars/rluders/cohors?style=social" alt="GitHub stars"></a>
  </p>
  <p>
    <a href="https://rluders.github.io/cohors/"><strong>Explore the documentation →</strong></a>
    &nbsp;·&nbsp;
    <a href="#installation-and-guides">Get started</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/rluders/cohors/issues">Report an issue</a>
  </p>
</div>

> [!CAUTION]
> This project is a **Work in Progress (WIP)** and is not intended for production use.
> Features may be incomplete, and unexpected bugs or performance issues are likely.
> Check the [open issues](https://github.com/rluders/cohors/issues) for known limitations.
> Use this framework for experimentation, learning, and fun—not as a fully polished or optimized product.

## Repository layout

Cohors is maintained as a monorepo with three workspaces:

- **Framework:** the reusable Godot addon in [addons/rts_framework](addons/rts_framework).
- **Demo:** the runnable consumer project and showcase content in [demo](demo).
- **Website:** the Next.js/Fumadocs documentation site in [website](website), published at [rluders.github.io/cohors](https://rluders.github.io/cohors/).

Internal engineering plans and contributor documentation live in [docs](docs); customer-facing documentation lives in [website/content/docs](website/content/docs). See [the repository structure guide](docs/STRUCTURE.md) for workspace boundaries and validation commands.

## Introduction

**Cohors** is a modular, open-source Real-Time Strategy Framework for Godot 4. It is built for flexibility, using reusable components, a state system, and clear separation of responsibilities to support efficient game development.

## Overview

This framework is organized into several key systems and modules, each designed to handle a specific aspect of RTS game functionality. The main systems include:

### Core Systems

Core systems provide the foundational logic and structure for the game. These systems interact with each other to coordinate high-level gameplay.

[Read more](https://rluders.github.io/cohors/en/docs/core)

### Entities

Entities are the primary building blocks of the game world. They represent units, buildings, resources, and other in-game objects. Each entity can be enhanced by attaching modular components.

[Read more](https://rluders.github.io/cohors/en/docs/entities)

### Components

Components are modular pieces of functionality that can be attached to entities. They allow for extending entity behavior without creating tightly coupled, monolithic systems.

[Read more](https://rluders.github.io/cohors/en/docs/components)

### State System

The State System provides a flexible and reusable way to manage entity behavior. It uses a `StateMachine` to coordinate transitions between individual `State` instances.

[Read more](https://rluders.github.io/cohors/en/docs/states)

### Managers

Managers are specialized systems that handle specific gameplay mechanics. They are responsible for coordinating interactions, such as unit selection and command issuance.

[Read more](https://rluders.github.io/cohors/en/docs/managers)

## Key Features

1. **Modular Architecture**: Systems and components are designed to be independent and reusable.
2. **Entity-Component Design**: Entities are extended through attachable components, avoiding monolithic logic.
3. **Flexible State System**: Behavior-driven states allow dynamic entity functionality.
4. **Event-Driven Communication**: Systems interact using signals, reducing tight coupling and enhancing scalability.
5. **Customizable Gameplay**: The framework supports Command & Conquer or Age of Empires-style gameplay, with options for queue-driven or worker-driven construction.

## The Principles of the Framework

The framework is built on two foundational principles: **decoupling** and **signal-driven architecture**. These principles keep Cohors modular, maintainable, and extensible, allowing developers to build complex systems with minimal friction.

By combining decoupling with signal-driven architecture, Cohors enables:

- **Independent Systems**: Each manager or component handles its logic without assuming the internals of others.
- **Event-Driven Logic**: Signals ensure clean and non-intrusive communication between systems.
- **Customizability**: Developers can add, replace, or extend features without disrupting the framework.

### Decoupling

Decoupling refers to the practice of designing systems so that components and modules are independent and only interact through well-defined interfaces or abstractions.

**Why Decoupling Matters in RTS Games:**

1. **Modularity:**
    - Each subsystem (e.g., selection, commands, state management) is designed to function independently. This modularity allows for easy replacement, enhancement, or debugging of individual components without affecting the rest of the system.
    - Example: The `SelectionManager` focuses solely on handling unit selection, while the `CommandManager` handles issuing commands. They don’t directly depend on each other.
2. **Reusability:**
    - Decoupled systems are inherently reusable. For instance, components like `SelectableComponent` or `DamageableComponent` can be used across different types of entities (`UnitEntity`, `BuildingEntity`, etc.) without modification.
3. **Scalability:**
    - As RTS games grow in complexity, decoupled systems make it easier to add new features without introducing breaking changes. New components or managers can integrate seamlessly into the existing architecture.
4. **Ease of Maintenance:**
    - Bugs or changes in one subsystem don’t propagate to others. This isolation makes debugging and testing more efficient.

### Signal-Driven Architecture

Signals are event-based mechanisms in Godot that allow nodes to communicate with each other without direct references. A node emits a signal, and any other node can connect to and respond to it.

**Why Signals Matter in Strategy Games:**

1. **Loose Coupling:**
    - Signals eliminate the need for nodes to know about each other’s existence. This keeps the system loosely coupled and ensures that changes in one part don’t ripple through the entire framework.
    - Example: The `RTSController` emits `focus_on_position` when units are selected, and the `CameraController` listens for this event to move the camera. Neither needs a direct reference to the other.
2. **Flexibility:**
    - Signals make it easy to plug in or remove functionality dynamically. For instance, a building could emit a `construction_completed` signal, and multiple systems (e.g., resource tracking, UI updates) could listen to it without modifying the building’s logic.
3. **Scalability:**
    - Signals simplify managing many interconnected systems. Instead of hardcoding interactions, you can connect nodes dynamically or configure them in the editor.
4. **Clarity:**
    - By using signals, event-driven flows are explicit and centralized, making the system easier to understand and debug.

**Examples in Cohors:**

- **Unit Selection:**

    The `SelectionManager` emits `units_selected`, which the `RTSController` uses to trigger further actions like issuing commands or focusing the camera.

- **State Transitions:**

    The `StateMachine` emits `state_changed`, allowing other systems (e.g., animation controllers) to react without direct dependency on the state machine.

## System Interaction

The framework leverages clean communication between its systems to streamline gameplay logic. For example:

- The **RTSController** processes player input and delegates selection tasks to the **SelectionManager**.
- Once units are selected, commands issued through the **CommandManager** propagate to the appropriate entities, triggering state changes like moving or attacking.
- The **CameraController** works independently but listens for focus requests from the **RTSController** to align player navigation with game events.

## Sample Workflows

Here some examples how you can use the system together.

### Building Construction

This diagram details how a building construction process flows between the **ConstructionManager**, worker units, and the **QueueComponent** of the building.

```mermaid
sequenceDiagram
    participant Player
    participant RTSController
    participant ConstructionManager
    participant Worker
    participant BuildingEntity
    participant QueueComponent

    Player->>RTSController: Build Command
    RTSController->>ConstructionManager: start_construction(building_scene, position, worker)
    ConstructionManager->>Worker: Transition to BuildState
    Worker->>ConstructionManager: Construction Complete
    ConstructionManager->>BuildingEntity: Instantiate Building
    BuildingEntity->>QueueComponent: Initialize Queue

```

### Unit Command

This diagram explains how a command flows from the **RTSController** to the **CommandManager** and then to selected units.

```mermaid
sequenceDiagram
    participant Player
    participant RTSController
    participant SelectionManager
    participant CommandManager
    participant UnitEntity
    participant StateMachine

    Player->>RTSController: Issue Command
    RTSController->>SelectionManager: Get Selected Units
    SelectionManager->>CommandManager: Selected Units List
    CommandManager->>UnitEntity: Execute Command
    UnitEntity->>StateMachine: Transition to Relevant State
    StateMachine->>UnitEntity: Perform Behavior

```

## One step back before you start

To dive into the framework:

1. Review the **Core Systems** section to understand the overarching structure.
2. Explore the **Entities** and **Components** sections to learn how game objects are built and extended.
3. Check the **State System** section to see how behaviors are implemented and managed.
4. Refer to **Managers** for details on handling gameplay-specific tasks like selection and commands.

## Installation and guides

The [getting started guide](https://rluders.github.io/cohors/en/docs/getting-started)
covers the current addon setup and runnable demo. Browse the
[customer documentation](https://rluders.github.io/cohors/en/docs) for system
references. The repository's `docs/` folder is reserved for development notes.

## Contribution

We welcome contributions to Cohors! Whether you’re fixing bugs, adding new features, or improving the documentation, your input is highly appreciated. Follow these steps to contribute:

### How to Contribute

1. **Fork the Repository**:
    - Start by forking the repository to your GitHub account.
2. **Clone Your Fork**:

    ```bash
    git clone https://github.com/<your-username>/cohors.git
    cd cohors
    ```

3. **Create a New Branch**:
    - Use a descriptive name for your branch:

        ```bash
        git checkout -b feature/my-new-feature
        ```

4. **Make Changes**:
    - Implement your feature or fix, ensuring the code adheres to the project’s coding standards.
5. **Test Your Changes**:
    - Test thoroughly to ensure compatibility and stability.
6. **Submit a Pull Request (PR)**:
    - Push your changes to your fork:

        ```bash
        git push origin feature/my-new-feature
        ```

    - Open a pull request to the main repository. Provide a clear description of your changes, including the motivation and relevant details.

### **Ways to Contribute**

- **Report Bugs**: Use the GitHub Issues tab to report bugs or unexpected behavior.
- **Suggest Features**: Share ideas for new features or improvements.
- **Fix Issues**: Check the open issues for tasks you can help resolve.
- **Improve Documentation**: Help make the documentation clearer and more comprehensive.

## **Code of Conduct**

Please adhere to our [Code of Conduct](./CODE_OF_CONDUCT.md) to ensure a welcoming and inclusive environment for all contributors.

## **License**

This project is licensed under the MIT License. By contributing to this repository, you agree that your contributions will be licensed under the same MIT License.
