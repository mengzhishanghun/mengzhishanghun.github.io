---
title: Create and Modify Blueprint Functions
type: doc
slug: mcpblueprint-members-and-types
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpblueprint
documentKind: product-manual
websiteRoute: /en/works/mcpblueprint/docs/members-and-types/
lang: en
translationKey: doc:mcpblueprint:members-and-types
sourceHash: 51c8f76bd68e88b91f932b554cb5c8d8846ad6c5939b0527dd8dda11c7ca9120
translationStatus: translated
generatedBodyHash: a6a1cff172447d2e9f0ef9b4f0927e1d0b2d9fd460ffa0bb834b5e4e2ad43a77
docPage:
  work: mcpblueprint
  group: features
  slug: members-and-types
  order: 5
---

## Create, rename, or remove functions

| Tool | Purpose | Notes |
| --- | --- | --- |
| `ListBlueprintMembers` | Lists functions, events, dispatchers, and local variables by page. | Use pagination for large Blueprints. |
| `CreateFunction` | Creates a Blueprint function and its parameters. | Requires a Blueprint path, function name, and parameter definitions. |
| `RenameFunction` | Renames a user function and updates references that can be updated safely. | Start with dry-run; reference updates require explicit approval. |
| `RemoveFunction` | Removes a user function. | References or an inability to recover safely block removal. |

Find the existing function with `ListBlueprintMembers`. Before renaming it or editing its signature, review the impact reported by the tool. The tool rejects the edit if it cannot safely update overrides, Delegate bindings, derived classes, or references.

## Edit a function signature

Before calling `ModifyFunctionSignature`, use `GetGraphDetail` to find the function graph and its Entry/Result identifiers. Use these identifiers instead of display names. Choose one operation: `AddInput`, `AddOutput`, `RenamePin`, `RemovePin`, or `ChangePinType`. The default is `bDryRun=true`; reference updates require `bApproveReferenceUpdates=true`. Parameter removal or type changes also require `bAllowPotentialDataLoss=true`. The tool updates call sites that can be handled safely and attempts rollback on failure. It does not save automatically.

Parameters on function Entry and Result nodes belong to the signature. The purple box in the image contains the entry node on the left and the return node on the right. Use `SetPinDefaults` to change an input-pin literal on an ordinary graph node.

![Function signature and connected implementation](/media-occurrence/doc%3Amcpblueprint%3Amembers-and-types%3Amedia%3A1)

## Example: the renamed function and its caller

After the rename, the new name appears in the defining Blueprint’s function list and on the call node in the caller’s graph. Use dry-run before renaming and explicitly approve reference updates when required. Use `SaveAsset` to keep the change.

![Renamed function](/media-occurrence/doc%3Amcpblueprint%3Amembers-and-types%3Amedia%3A2)

![Updated function caller](/media-occurrence/doc%3Amcpblueprint%3Amembers-and-types%3Amedia%3A3)

MCPBlueprint does not provide a generic tool to invoke an arbitrary Blueprint function and return its runtime result.
