---
title: Workflow and Concepts
type: doc
slug: mcp-blueprint-workflow
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/workflow/
lang: en
translationKey: doc:mcp-blueprint:workflow
sourceHash: 7e7bccda28e9cd11d1d96bad1a86165a90e74df29c4ffd892bd4b9ca4f086cf2
translationStatus: translated
generatedBodyHash: fa7d127a4eb92e3358299c613079395e81648a907f9177679cae403bf60e607d
docPage:
  work: mcp-blueprint
  group: getting-started
  slug: workflow
  order: 2
---

## Concepts: choose the right object to edit first

The following objects often appear next to each other in the UE editor, but they are not the same thing. If you pick the wrong tool, the call can succeed while the effect lands somewhere you did not intend.

| Object to change | Meaning and tool | Do not confuse with |
|---|---|---|
| Variable default | The declared default of a **member variable declared** in this Blueprint. Use `DefaultValue` of `ManageMemberVariable` (Action=Modify). | A node pin literal, or an override on an instance already in a level. |
| Function parameter / pin | The parameters of a function's Entry/Result are the function signature. Use `ManageFunction` (Action=Signature). To set the literal on an input pin of an existing node in a graph, use `SetPinDefaults`. | A member variable default. The default of a connected input pin does not take part at runtime. |
| Component template property | A component template added in this Blueprint's SCS, such as `RelativeLocation` or `StaticMesh`. Use `SetComponentProperties`. | Class Defaults, or a component override on an Actor instance in the scene. |
| Class Defaults | The CDO default properties of this Blueprint's generated class, including editable inherited properties. Use `SetClassDefaults`. | The variable declaration metadata of `ManageMemberVariable` (Action=Modify), or the current values of placed or spawned instances. |
| Blueprint parent class | The parent class that the Blueprint class inherits from. Use `ReparentBlueprint`. | The parent component relationship in the component tree. |
| Component parent/child | The SceneComponent attachment hierarchy within the same Actor Blueprint. Use `ManageComponent` (Action=Reparent). For a local root component, use `ManageComponent` (Action=SetRoot). | The Blueprint class inheritance. |

## Recommended workflow

A write that changes structure or data can follow this order:

1. **Locate** — identify the target asset, graph, pin, member, or component.
2. **Search** — get a valid `SpawnerId` through `SearchGraphNodes`.
3. **Preview** — when the tool supports it, use `bDryRun=true` and check the affected assets, normalized operations, limits, and blockers.
4. **Apply** — use the identifiers returned by the tool. Do not invent a `SpawnerId`.
5. **Save** — call `MZSH_SaveAssets` only when you need to keep the changes.

Dry-run cannot show every generated pin, type promotion, or the final layout. This is a limit of the preview. It does not mean the tool writes automatically. Before you write, still use the `SpawnerId` from the current search results.
