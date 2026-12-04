---
title: Create Blackboards and Manage Keys
type: doc
slug: mcpbehaviortree-blackboard-keys
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpbehaviortree
documentKind: product-manual
websiteRoute: /en/works/mcpbehaviortree/docs/blackboard-keys/
lang: en
translationKey: doc:mcpbehaviortree:blackboard-keys
sourceHash: 0518ffdb7de057c2e715706fa74ae04c79647988a67f43c9f741b411ae3c6280
translationStatus: translated
generatedBodyHash: 81cff7d7d44177b735d3e7b92eafded20b2f13b023a3138e3c3c2d0d892fe430
docPage:
  work: mcpbehaviortree
  group: features
  slug: blackboard-keys
  order: 2
---

## Create and link a Blackboard

Create a Blackboard with `CreateBlackboard`. Pass its path when creating the tree, or use `SetBehaviorTreeBlackboard` to link it to an existing tree.

## Blackboard key rules

Supported key types are `Bool`, `Int`, `Float`, `Vector`, `Rotator`, `Name`, `String`, `Object`, `Class`, and `Enum`.

- `Object` and `Class` keys may specify `BaseClass`.
- `Enum` keys require `Enum`; `BaseClass` and `Enum` are rejected for unrelated key types.
- `KeyName` cannot be empty or `None`.
- A key selector is checked with Unreal's native filter semantics, including Object/Class base-class restrictions and Enum identity. A same-named key of the wrong type is invalid.
- `RemoveBlackboardKey` scans the project’s Behavior Trees. If it finds a reference or cannot finish scanning, it refuses to delete the key unless you explicitly accept the risk with `bForce=true`. For routine cleanup, update the nodes that use the key before trying to remove it.

| Area | Tools |
|---|---|
| Blackboard | `AddBlackboardKey`, `RemoveBlackboardKey` |

If you changed a key that a tree uses, validate the associated tree first, then call `SaveAsset` for the Blackboard. See [behavior tree validation and saving](/en/works/mcpbehaviortree/docs/edit-tree/).
