---
title: Create String Tables and Edit Entries
type: doc
slug: mcpdevtools-string-tables
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpdevtools
documentKind: product-manual
websiteRoute: /en/works/mcpdevtools/docs/string-tables/
lang: en
translationKey: doc:mcpdevtools:string-tables
sourceHash: c2936cfd92a2535400d3ae73b5b1667dbf82facaac1a09e57fb10e1546ed46c2
translationStatus: translated
generatedBodyHash: c57f7ba5caa9ad34afed1e00a8bafc56c607f1330a87979d36a5a514ba5ad71d
docPage:
  work: mcpdevtools
  group: features
  slug: string-tables
  order: 8
---

## Read and write

| Type | Tools | Purpose and main parameters |
|---|---|---|
| StringTable | `GetStringTable`, `CreateStringTable`, `PatchStringTable` | Read keys, source text, and metadata by page; specify a fixed `Namespace` when creating; edit with `Namespace`, `TableId`, `Changes`, and complete old entries in `ExpectedValues`. Supports Add, Update, and Remove. |

To change the source text for one key, find the entry by key first. Use the full entry as the old value. Keep the table’s current `Namespace` and `TableId`. Lists and paged reads return 20 items by default, up to 100 per page. Use `bHasMore` and `NextOffset` to continue when another page is available.

Preview changes before applying them, then save separately. See the [preview and save workflow](/en/works/mcpdevtools/docs/connect/).
