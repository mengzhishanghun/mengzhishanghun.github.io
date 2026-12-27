---
title: Configure and Capture the Viewport
type: doc
slug: mcp-world-editor-editor-viewport
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-world-editor
lang: en
translationKey: doc:mcp-world-editor:editor-viewport
sourceHash: 41ea07297d898f61edc817408982f2819bcdf842bd607bc33f1296da727851af
translationStatus: translated
generatedBodyHash: a9d6851872c0199f1c76976ee7ceebf12c14eaf1efbf43b5d808d0e3b175a145
docPage:
  work: mcp-world-editor
  group: features
  slug: editor-viewport
  order: 19
---

## Level editor viewport and render modes

Viewport type and render-mode tools work only with recognized level editor viewports. Asset editor previews are outside their scope. If you supply both ViewMode and ShowFlag, the tool validates both and applies neither if validation fails.

Switch to the level editor viewport you want to capture, then set the render mode and display options. Check the image in that viewport before requesting a screenshot.

## Screenshot output

Screenshots use `MZSH_CaptureViewport`, which the plugins in the series share (no `WE_` prefix) and which replaces the former `CaptureViewport`. If you pass a plain file name in `FileName`, the image is saved to `Saved/MZSHMCP/Captures` in the project without overwriting existing files; otherwise the PNG is returned as image content. Alpha is made fully opaque before PNG encoding.

The capture limit is 16,777,216 pixels (4096×4096) and an embedded image can be at most 8 MiB; embedded data also counts against `MaxResponseBodyBytes`. Save larger images with `FileName`. Without a renderer the tool returns `RenderUnavailable`.
