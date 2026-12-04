---
title: Create and Edit Primary Asset Labels
type: doc
slug: mcpdevtools-primary-asset-labels
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpdevtools
documentKind: product-manual
websiteRoute: /en/works/mcpdevtools/docs/primary-asset-labels/
lang: en
translationKey: doc:mcpdevtools:primary-asset-labels
sourceHash: 71fca5cee579ee7f28d17d68828f25a097123871ef05900d16441c62c2843a3b
translationStatus: translated
generatedBodyHash: 2d55c3085de8faf857eb114015b17161ae520e544dcc6331d3d34ef61733a76b
docPage:
  work: mcpdevtools
  group: features
  slug: primary-asset-labels
  order: 3
---

## Read and write

| Type | Tools | Purpose and main parameters |
|---|---|---|
| PrimaryAssetLabel | `GetPrimaryAssetLabel`, `CreatePrimaryAssetLabel`, `SetPrimaryAssetLabel` | Read native labels, create labels, or change editable fields with `Properties` and `ExpectedValues`. Derived bundle data is read-only. |

Before editing an existing label, read its fields. Put the values you want to change in `Properties` and supply the corresponding `ExpectedValues`. Apply after the preview passes, then read the label again. The rules you read back confirm the current asset settings only. Cook results, actual Chunk output, and behavior with non-empty ExplicitBlueprints remain unconfirmed.

Preview changes before applying them, then save separately. See the [preview and save workflow](/en/works/mcpdevtools/docs/connect/).
