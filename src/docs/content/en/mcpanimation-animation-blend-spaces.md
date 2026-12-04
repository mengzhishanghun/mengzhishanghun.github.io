---
title: Create Blend Spaces and Edit Samples
type: doc
slug: mcpanimation-animation-blend-spaces
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpanimation
documentKind: product-manual
websiteRoute: /en/works/mcpanimation/docs/animation-blend-spaces/
lang: en
translationKey: doc:mcpanimation:animation-blend-spaces
sourceHash: d8f8103d53a9cd830223faedc6d2126a6a2faafbe9e023095e173a63aea8f56e
translationStatus: translated
generatedBodyHash: ca5b0eeb5788eef3b329a4d8b9e72446fdf6722b0098a4e6d889f752d4e28855
docPage:
  work: mcpanimation
  group: features
  slug: animation-blend-spaces
  order: 5
---

## Find, create, and edit blend spaces

| Tool | Purpose |
|---|---|
| `ListBlendSpaces` / `GetBlendSpaceDetail` | Discover BlendSpaces and read axes and samples. |

| Tool | Purpose |
|---|---|
| `CreateBlendSpace` | Create a BlendSpace when its axis ranges are valid. |
| `SetBlendSpaceSamples` | Transactionally replace up to 256 validated samples and roll back on failure. |

For an existing asset, read the axis ranges and current samples first. `SetBlendSpaceSamples` replaces the entire set. Even if you change only one point, include every point you want to keep. Read the details again to check the axes and samples after the edit.

For paths, transactions, and saving, see how to [open and save animation assets](/en/works/mcpanimation/docs/find-assets/).
