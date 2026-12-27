---
title: Capture Screenshots and Compare Images
type: doc
slug: mcp-umg-screenshots
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:screenshots
sourceHash: 7bf813627d1ffb0288c9a6b88ecaf39c4ba18b0346fd710cd928514d5fe7c68e
translationStatus: translated
generatedBodyHash: 7d6e434c29243543a3616b57cf094aa70b7e20213880d9ee760039a84d5c9198
docPage:
  work: mcp-umg
  group: features
  slug: screenshots
  order: 18
description: Capture PNG screenshots of UMG designs, temporary previews, and running UI, then compare two images with difference metrics and a heatmap.
---

Generate previews and multi-state screenshots, and compare images.

**Supported versions**: `MZSH_CaptureWidget`, `CaptureRuntimeWidgetScreenshot`, and `MZSH_CompareImages` support UE 5.2–5.9 (`MZSH_` tools are provided by the shared MCP framework and appear only once in the same editor; see the table below for parameters). `CaptureWidgetPreview` and `CaptureWidgetPreviewMatrix` require UE 5.6–5.9.

Blueprint screenshots on UE 5.2–5.5 are subject to [Version and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/) and do not bypass inheritance or dependency checks.

**Notes**: Temporary previews and screenshots of running UI are different paths. Runtime screenshots require an existing PIE/Game widget instance. Image comparison does not automatically scale, crop, or align. See [Temporary Preview](/en/works/mcp-umg/docs/preview-runtime/) and [Preview Matrix](/en/works/mcp-umg/docs/state-preview/) for details.

**Steps**

1. Tell the AI whether you want to see the design appearance, a temporary data state, or an instance that is already running, and provide the WBP path.
2. For a design preview, specify the width and height. For a matrix, list the states and sizes. For a runtime screenshot, first make the target page display in PIE/Game.
3. View the PNG. To compare images, provide two file paths on the computer running UE, and keep the sizes and sRGB color space consistent.

> Generate a 1280×720 design screenshot of /Game/UI/WBP_Menu. I only want to see how it looks; do not save the asset. Do not treat the design screenshot as an actual in-game runtime screenshot.

**Result**: Returns a design, temporary, or runtime PNG. Image comparison also returns difference metrics and a heatmap.

| Tool | Description | Parameters |
|------|------|------|
| `MZSH_CaptureWidget` | Captures the widget design view as a PNG. Returns the image content, or saves to `Saved/MZSHMCP/Captures` when `FileName` is given | Required: `AssetPath`. Optional: `Width`, `Height`, `WidgetName`, `FileName`. |
| `CaptureRuntimeWidgetScreenshot` | Captures an existing widget instance in PIE/Game as a PNG, using the actual Slate window geometry. Does not create a widget or inject preview state | Required: `BlueprintPath`. Optional: `WidgetName`, `InstanceIndex`. |
| `MZSH_CompareImages` | Compares two UI images without automatic scaling, cropping, or alignment, and returns a heatmap | Required: `ReferencePath`, `CandidatePath`. Optional: `ReferenceColorSpace`, `CandidateColorSpace`, `BackgroundColor`, `IgnoreRects`, `PixelThreshold`, `MaxPixels`. |
| `CaptureWidgetPreviewMatrix` | Renders a matrix of temporary previews by named state and size | Required: `BlueprintPath`, `States`, `Sizes`. |
| `CaptureWidgetPreview` | Renders a temporary widget instance and returns an offscreen PNG | Required: `BlueprintPath`, `Width`, `Height`. Optional: `InstanceProperties`, `WidgetOverrides`, `ListSamples`, `AnimationName`, `TimeSeconds`. |

MZSH_CaptureWidget defaults to 1280×720 and compiles automatically when needed. On UE 5.2–5.5, before compiling it runs an editing-support check on the Widget Blueprint (it must be fully loaded, its parent class must be a stable native class, and it must have no inheritance or reference relationship with other loaded Blueprints). If the check fails, the call is rejected directly without compiling. CaptureWidgetPreview/Matrix instead require the Blueprint to be compiled to UpToDate beforehand. A single temporary preview is limited to 4096 pixels per side and 8 MP, and a matrix to 16 cells and 32 MP in total. Construct and list callbacks of the temporary instance can still run project code, and the preview provides no script sandbox.

MZSH_CompareImages accepts only sRGB images of the same size. You can explicitly specify a shared #RRGGBB background and ignore rectangles. PixelThreshold defaults to 16, in the range 0–255. MaxPixels defaults to 8,388,608, with a hard limit of 16,777,216. Offset detection only reports differences and does not automatically align the input images.

## Capturing the Full UI

To get the whole design image, omit `WidgetName` and set `Width` and `Height` to the design size of the UI. Passing `WidgetName` captures only the specified child widget. Basic design screenshots are limited to 16–4096 pixels per side. The tool outputs a PNG that does not include the UMG editor toolbar, the hierarchy panel, or the Blueprint graph. To show that editor content, capture the full editor window separately in the editor.

A design screenshot creates a temporary instance and compiles the Blueprint when needed. The widget lifecycle can still run project code, so it is not a side-effect-free script sandbox. A runtime screenshot captures only the actual Slate geometry of an existing instance and does not substitute the design width and height for the real running picture.
