---
title: Create and Modify User-Defined Enums
type: doc
slug: mcpblueprint-user-defined-enums
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpblueprint
documentKind: product-manual
websiteRoute: /en/works/mcpblueprint/docs/user-defined-enums/
lang: en
translationKey: doc:mcpblueprint:user-defined-enums
sourceHash: 3e32586fb88769f5bf7911d0e26e5f13c359be917a76f9926b215b73f77b48cb
translationStatus: translated
generatedBodyHash: 106a3c0175fa4fc66d93d265cd27336db7648ee529e0b3305f5b572c3ead24cf
docPage:
  work: mcpblueprint
  group: features
  slug: user-defined-enums
  order: 9
---

## Create, read, and edit entries

| Tool | Purpose | Notes |
| --- | --- | --- |
| `CreateUserDefinedEnum` | Creates a User Defined Enum under `/Game`. | Does not save automatically. |
| `GetUserDefinedEnum` | Shows Enum entries, values, and display names. | Read large Enums with pagination. |
| `ModifyUserDefinedEnum` | Adds, edits, or removes Enum entries. | Start with `bDryRun`; changing serialized meaning requires explicit approval. |

Read the entries, values, and display names first. Select the entry by its identifier and use `bDryRun` to check the impact on references. Give separate explicit approval for any edit that may change the meaning of existing serialized values. After creating or editing the Enum, save any changes you want to keep separately.
