---
title: Create Data Tables and Edit Rows
type: doc
slug: mcpdevtools-data-tables
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpdevtools
documentKind: product-manual
websiteRoute: /en/works/mcpdevtools/docs/data-tables/
lang: en
translationKey: doc:mcpdevtools:data-tables
sourceHash: 01d5387a291e76e2174c4f22d7bb7f29d351923c7c7a5c1bd791e4c7244971bd
translationStatus: translated
generatedBodyHash: a7c04903398ce4c305a71060bcdf03709f0655374ce6cf804267efbe989ad019
docPage:
  work: mcpdevtools
  group: features
  slug: data-tables
  order: 5
---

## Read and write

| Type | Tools | Purpose and main parameters |
|---|---|---|
| DataTable | `GetDataTable`, `CreateDataTable`, `PatchDataTableRows` | Read complete rows by page; specify an existing `RowStructPath` when creating; edit with the current `RowStructPath`, `Changes`, and complete old rows in `ExpectedValues`. Supports Add, Update, and Remove. Does not generate or convert row structures. |

To change one column in an existing row, read the target row first. Put the entire old row in `ExpectedValues` and specify an Update in `Changes`. Keep the full old row even when changing a single column. If the row is not on the current page, check `bHasMore` and continue at `NextOffset`. Lists and paged reads return 20 items by default, up to 100 per page.

Preview changes before applying them, then save separately. See the [preview and save workflow](/en/works/mcpdevtools/docs/connect/).
