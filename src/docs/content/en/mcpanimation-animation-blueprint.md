---
title: Edit Animation Blueprints and State Machines
type: doc
slug: mcpanimation-animation-blueprint
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpanimation
documentKind: product-manual
websiteRoute: /en/works/mcpanimation/docs/animation-blueprint/
lang: en
translationKey: doc:mcpanimation:animation-blueprint
sourceHash: 2fbc527cdbe8fac9bfdcc74bae18dec2807cb5baecc45e16b37473dafdc36527
translationStatus: translated
generatedBodyHash: 9cd4d9ac1980d292992255d6cd367ce85d54cc891ae77a793c49364235004158
docPage:
  work: mcpanimation
  group: features
  slug: animation-blueprint
  order: 2
---

## Find and inspect state machines

| Tool | Purpose |
|---|---|
| `ListAnimBlueprints` | List Animation Blueprints with stable pagination. |
| `GetAnimBPOverview` | Read Animation Blueprint, AnimGraph, and state machine summaries. |
| `GetStateMachineDetail` | Read bounded state, transition, and conduit summaries. |

## Edit and compile animation blueprints

| Tool | Purpose |
|---|---|
| `CreateAnimBlueprint` | Create an Animation Blueprint for a Skeleton. |
| `AddState` / `RemoveState` | Add or remove a state. |
| `SetStateAnimation` | Set an animation only when a unique Sequence Player directly driving the state result can be confirmed. |
| `AddTransition` | Create a transition between two states. |
| `SetTransitionRule` | Set a supported transition rule. |
| `CompileAnimBlueprint` | Compile and return diagnostics from AnimGraphs, state graphs, and transition graphs. |

To replace the animation in an existing state, find the Animation Blueprint, identify the state machine in the overview, and locate the state in the machine details. Use `SetStateAnimation` only if one Sequence Player directly drives the state result. If the graph is ambiguous, edit it in Unreal Editor or simplify it to a single direct driver first. Run `CompileAnimBlueprint` after editing, address any graph diagnostics, and call `SaveAsset` to keep the change.

For paths, transactions, and saving, see how to [open and save animation assets](/en/works/mcpanimation/docs/find-assets/).
