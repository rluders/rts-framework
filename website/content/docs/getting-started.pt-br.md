---
title: Primeiros passos
description: Execute a demonstração do Cohors ou adicione o framework ao seu projeto Godot.
---

Cohors é um framework de estratégia em tempo real para Godot 4. Este guia
mostra como executar a demonstração incluída ou adicionar o framework a um
projeto existente.

> **Em desenvolvimento:** Use a demonstração e o código-fonte como referência
> executável e consulte as [issues abertas](https://github.com/rluders/cohors/issues)
> antes de depender de um recurso.

## Experimente a demonstração

1. Clone ou baixe o [repositório](https://github.com/rluders/cohors).
2. Abra o arquivo raiz `project.godot` no Godot 4.4 ou mais recente.
3. Execute o projeto. A cena principal é a demonstração jogável em `demo/game.tscn`.

A demonstração é a forma mais rápida de explorar seleção, comandos de
movimento, controles de câmera, visão e a configuração de unidades. Comece
pela [cena de demonstração](https://github.com/rluders/cohors/blob/main/demo/game.tscn).

## Adicione o addon a um projeto

1. Copie `addons/rts_framework/` para a raiz do projeto Godot.
2. Abra o projeto e aguarde o Godot carregar os scripts do addon, para que os
   tipos globais `class_name` fiquem disponíveis.
3. Ative o plugin em **Projeto > Configurações do Projeto > Plugins**. O plugin
   não registra tipos adicionais de nós no editor; os scripts do addon
   disponibilizam as classes do framework.
4. Se usar os gerenciadores de seleção ou comandos, adicione o script
   `Raycaster` como singleton automático com o nome `Raycaster`. Esses
   gerenciadores o chamam como singleton global. A configuração está no
   [`project.godot`](https://github.com/rluders/cohors/blob/main/project.godot)
   da demonstração.

## Conecte os nós principais da cena

A demonstração é um ponto de partida funcional. O `RTSController` possui o
`SelectionManager` e o `CommandManager`; as propriedades exportadas do
controlador devem apontar para esses nós. O gerenciador de seleção também
precisa de um `ColorRect` para a caixa de seleção, e o `Raycaster` deve receber
a câmera 3D ativa.

Para seleção e comandos funcionarem, configure as ações de entrada
correspondentes (`select` e `command`), adicione o grupo `units` às unidades e
coloque um `SelectableComponent` como filho de `Components`
(`Components/SelectableComponent`). Atribua a entidade da unidade à propriedade
`root_entity` do componente. Coloque os alvos de clique nos grupos `surface` ou
`entities`. A árvore de cenas e o mapa de entradas da demonstração mostram
esses requisitos em contexto.

Continue pelas referências de [sistemas principais](./core/index.md),
[entidades](./entities/index.md), [componentes](./components/index.md) e
[gerenciadores](./managers/index.md).
