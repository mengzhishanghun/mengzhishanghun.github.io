---
title: Niagara Thumbnails and Timed Previews
type: doc
slug: mcp-niagara-niagara-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-niagara
lang: en
translationKey: doc:mcp-niagara:niagara-preview
sourceHash: 889cd46d03a08d49406463a552f3582491b3f4082e0f536ee0d25196fb2fc974
translationStatus: translated
generatedBodyHash: d718c3dea43b23a35ac4ff96c655e56d5392c646ecdcf92b2c17c17b14cec2bb
docPage:
  work: mcp-niagara
  group: features
  slug: niagara-preview
  order: 3
---

## Thumbnail source and output limits

`CapturePreview` first returns a thumbnail already cached in memory or stored in a saved package and leaves it unchanged. If there is none, an editor with real rendering renders a 256×256 PNG on the spot without writing it to the package. Commandlets and NullRHI return `RenderUnavailable`. Limits are 1024×1024 pixels, 16 MiB of raw data, and 8 MiB of compressed PNG. A thumbnail does not prove that a recent edit is visible.

## Timed simulation preview

To see how a system behaves over time, pass `SimTimes` to `CapturePreview` (1–8 strictly increasing seconds, greater than 0 and at most 30), with an optional `Resolution` (an integer from 64 to 1024, default 256, only together with `SimTimes`). The system is simulated in a separate preview scene at 1/60-second steps, without modifying the level or assets. Each returned frame includes the actual simulation time, active particle counts (total and per emitter; GPU emitter counts are read back with a delay), and world-space bounds. When the system or an emitter uses fixed bounds, the fixed range is returned and used to frame the camera, so particles may look small. Compressed images total at most 8 MiB.
