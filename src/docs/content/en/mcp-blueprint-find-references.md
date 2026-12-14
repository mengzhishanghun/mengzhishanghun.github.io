---
title: Find References in a Blueprint
type: doc
slug: mcp-blueprint-find-references
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
lang: en
translationKey: doc:mcp-blueprint:find-references
sourceHash: 6e074dfb0e30f5cc96e2d5d57c71596044bced4d85209404a80da0d459038a7e
translationStatus: translated
generatedBodyHash: dc7602485fe1a712ffcb9cf43bcf68bf98f1b5a746f9fcd4b02e74160c6f39d2
docPage:
  work: mcp-blueprint
  group: features
  slug: find-references
  order: 15
---

## Find references in a Blueprint

You can tell the AI: "Find all nodes in the current character Blueprint that use the Health variable, and list the graph names and node GUIDs."

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","MemberKind":"Variable","MemberName":"Health","MaxResults":50,"Offset":0}
```

`MemberKind` can be `Variable`, `Function`, `Macro`, `CustomEvent`, or `EventDispatcher`. `MemberName` must match a declaration in this Blueprint itself. The result contains `DeclarationGuid`, `TotalReferences`, `References`, and `HasMore` plus an optional `NextOffset`. Each usage site provides `GraphName`, `GraphGuid`, `NodeGuid`, and `NodeClass`. `MaxResults` ranges from 1 to 100 and defaults to 50.

The query includes recursive calls inside a function, excludes the declaration node, and does not treat a local variable of the same name or a same-named member of another Blueprint as the target. It only locates node references inside this Blueprint. It does not search inherited or native members, local variables, pin literals, or arbitrary text, and it does not provide a cross-asset reference audit. The query does not compile, edit graphs, or save assets.
