---
title: Create Blend Spaces and Edit Samples
type: doc
slug: mcp-animation-animation-blend-spaces
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-animation
lang: en
translationKey: doc:mcp-animation:animation-blend-spaces
sourceHash: 7607b7996cfdd75aa3b6567ad5b32ede509a55b86558d869cd930973e39d2d64
translationStatus: translated
generatedBodyHash: df6bec22370c0258351ed9ed3855c879526209ee1a17c016ad7842fc55b16b83
docPage:
  work: mcp-animation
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

For paths, transactions, and saving, see how to [open and save animation assets](/en/works/mcp-animation/docs/find-assets/).
