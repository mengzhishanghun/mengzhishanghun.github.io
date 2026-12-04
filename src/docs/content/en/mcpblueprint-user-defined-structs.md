---
title: Create and Modify User-Defined Structs
type: doc
slug: mcpblueprint-user-defined-structs
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpblueprint
documentKind: product-manual
websiteRoute: /en/works/mcpblueprint/docs/user-defined-structs/
lang: en
translationKey: doc:mcpblueprint:user-defined-structs
sourceHash: 3b9e90d0a841c084373a5048cc422d4120f30e21b329aba57284beaa7b54d4e9
translationStatus: translated
generatedBodyHash: b8ba3197a4d362b4ae5e882d036d8329b533405a768bde0655b83e21a70f840b
docPage:
  work: mcpblueprint
  group: features
  slug: user-defined-structs
  order: 8
---

## Create, read, and edit fields

| Tool | Purpose | Notes |
| --- | --- | --- |
| `CreateUserDefinedStruct` | Creates a User Defined Struct under `/Game`. | Does not save automatically. |
| `GetUserDefinedStruct` | Shows Struct field definitions. | Read large Structs with pagination. |
| `ModifyUserDefinedStruct` | Adds, edits, or removes Struct fields. | Start with `bDryRun`; potential data loss requires explicit approval. |

For an existing Struct, read its fields first. Select the target by its field identifier, then use `bDryRun` to see which references may be affected. Give separate explicit approval for any edit that may lose data, then apply it. After creating or editing the Struct, save any changes you want to keep separately.
