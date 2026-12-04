---
title: Export a Cached Niagara Thumbnail
type: doc
slug: mcpniagara-niagara-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpniagara
documentKind: product-manual
websiteRoute: /en/works/mcpniagara/docs/niagara-preview/
lang: en
translationKey: doc:mcpniagara:niagara-preview
sourceHash: 95ec804e97ac56c1376ee2fe26b96c8936deed674d47449aca5fb1a3bf5536e6
translationStatus: translated
generatedBodyHash: 271df1de1ac6f781e8797d5198a73433e00744a7cdf3d385540afa23606da996
docPage:
  work: mcpniagara
  group: features
  slug: niagara-preview
  order: 3
---

## Thumbnail source and output limits

`CapturePreview` reads only a thumbnail already cached in memory or stored in a saved package; it neither renders a new view nor changes the thumbnail cache. The tool returns one PNG, limited to 1024×1024 pixels, 16 MiB of raw data, and 8 MiB of compressed data. Open the target system to inspect a recent edit, since the cached image cannot confirm that the edit is visible.
