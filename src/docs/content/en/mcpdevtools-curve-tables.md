---
title: Create Curve Tables and Edit Rows
type: doc
slug: mcpdevtools-curve-tables
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpdevtools
documentKind: product-manual
websiteRoute: /en/works/mcpdevtools/docs/curve-tables/
lang: en
translationKey: doc:mcpdevtools:curve-tables
sourceHash: c876f35e354b55e756715ba16df13cedcc7369bd3eb5bd95194d3b2bee458297
translationStatus: translated
generatedBodyHash: c0f9419c7c56ec09eae066c552221e58fef7d10086c8f0cf9ec314e03bf708fa
docPage:
  work: mcpdevtools
  group: features
  slug: curve-tables
  order: 7
---

## Read and write

| Type | Tools | Purpose and main parameters |
|---|---|---|
| CurveTable | `GetCurveTable`, `CreateCurveTable`, `PatchCurveTableRows` | Read Simple or Rich rows by page; specify `Mode` when creating; use `Mode`, `Changes`, and complete old rows in `ExpectedValues` for Add, Replace, and Remove. Does not convert between Simple and Rich modes. |

Before replacing an existing row, read the table to check its mode and find the row. Keep that mode in the request and submit the complete old row and its replacement. Lists and paged reads return 20 items by default, up to 100 per page. If the row is not on the current page, check `bHasMore` and continue at `NextOffset`.

Preview changes before applying them, then save separately. See the [preview and save workflow](/en/works/mcpdevtools/docs/connect/).
