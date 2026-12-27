---
title: Capture a Material Preview
type: doc
slug: mcp-material-material-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-material
lang: en
translationKey: doc:mcp-material:material-preview
sourceHash: 91f14239ae6f146552fad1fef3bde84eda4365e255e18917199fc4c2c8ac4368
translationStatus: translated
generatedBodyHash: 8e44fb6ecb438ef11e104dacc0311bb0156f1c30bc9640cf7e79afd486772d10
docPage:
  work: mcp-material
  group: features
  slug: material-preview
  order: 2
---

## Preview dimensions and output

Find the material or material instance in the asset list, then call `MZSH_CaptureThumbnail` to get a material-sphere preview. `Width` and `Height` default to 256 and accept 64–1024; a PNG returned as image content can be at most 8 MiB. If you pass `FileName`, the image is written to `Saved/MZSHMCP/Captures` instead. It takes a plain file name only and does not overwrite existing files.

Previews need a working graphics renderer; under NullRHI the tool returns `RenderUnavailable`. Use the image to inspect the appearance, and check the compilation result before saving the edit.
