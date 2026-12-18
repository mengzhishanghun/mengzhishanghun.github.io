---
title: Preview Widgets Temporarily
type: doc
slug: mcp-umg-preview-runtime
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:preview-runtime
sourceHash: f00fb1afb9b076769864b8ccbddb88751bc18348e86cd0afe1626eda510e092e
translationStatus: translated
generatedBodyHash: a4fc6dd5f6d3067e02984fffe3f6c490ddd2e2fb28615825e724bd7c1f9b9c44
docPage:
  work: mcp-umg
  group: features
  slug: preview-runtime
  order: 16
---

Supports UE 5.6–5.9. Prepare a WBP that has compiled successfully and is UpToDate, then tell the AI the preview size, the temporary instance properties, and the widget overrides. These overrides apply only to the newly created temporary instance.

> Generate a 1280×720 temporary preview of /Game/UI/WBP_Inventory, temporarily set the RenderOpacity of TitleText to 0.8, do not modify or save the original asset, and do not touch any existing runtime instance.

List samples use temporary asset copies; the original asset is never handed to a list entry directly. External resources referenced by a copy may still be shared. Widget lifecycle and list callbacks can run project code, so this is not a script sandbox. Business logic used for previews should have no side effects.

`CaptureWidgetPreview` creates a brand-new temporary instance of a compiled Widget Blueprint, applies preview-only data, and returns an offscreen-rendered PNG. It is a design preview, not a screenshot of a widget in a running game.

The tool does not edit or save the Widget Blueprint, its WidgetTree, or any existing PIE/Game instance, and it does not modify assets passed in as list samples. It also does not compile the Blueprint; compile it explicitly first and make sure the Blueprint status is `UpToDate`.

## Parameters

| Parameter | Required | Description |
| --- | --- | --- |
| `BlueprintPath` | Yes | Widget Blueprint asset path. |
| `Width`, `Height` | Yes | Positive integer pixels. Each value is at most 4096, and the product is at most 8 MP. |
| `InstanceProperties` | No | Editable properties of the temporary `UUserWidget` instance, in the form `{ "Property": "UE text format" }`. |
| `WidgetOverrides` | No | Up to 64 entries of `{ "name": "WidgetName", "properties": { ... } }`. Properties apply only to the matching widget in the temporary tree. |
| `ListSamples` | No | Up to 64 entries of `{ "name": "ListWidgetName", "items": ["/Game/...Asset.Asset"] }`. The data is bound only to the temporary ListView/TileView/TreeView. Each list takes at most 100 items, and a single call takes at most 200 in total. Empty lists are allowed. |
| `AnimationName`, `TimeSeconds` | No | Must be provided together. The time is a non-negative absolute timeline time within the MovieScene playback range, not an offset from the start of the animation. |

Every `WidgetOverrides` entry must provide a non-empty `properties`. Widget names in `WidgetOverrides` and list names in `ListSamples` must each be unique. Duplicate asset paths in the same list are rejected. The values in every `properties` map use the Unreal text format, with the same rules as `SetWidgetProperties`.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "Width": 1280,
  "Height": 720,
  "InstanceProperties": { "Title": "预览背包" },
  "WidgetOverrides": [
    { "name": "TitleText", "properties": { "RenderOpacity": "0.8" } }
  ],
  "ListSamples": [
    { "name": "ItemList", "items": ["/Game/Items/DA_Sword.DA_Sword"] },
    { "name": "EmptyStateList", "items": [] }
  ]
}
```

The response explicitly states `PreviewState: TemporaryNewInstance`, `RuntimeState: NotRuntime`, `ProductionState: Unchanged`, and `SaveStatus: NotSaved`, and attaches the PNG. It also returns the actual RenderTarget size, the pixel count, the two layout and render passes, and the counts of widget overrides and list samples that were actually applied.

When an animation is specified, the tool samples the visual tracks on a temporary animation copy with a silent MovieScene evaluator, removes event tracks, and returns the quantized `ActualTimeSeconds`. Supported visual tracks include Float, Double, Integer, Float Vector, Double Vector, Bool, Byte, Enum, Color, 2D Transform, Margin, and Widget Material. Other tracks cannot be run as general scripts. This mechanism does not block project code in Widget Construct or list callbacks.

Widget Material animation creates a separate dynamic material instance (MID) for each material slot the track actually uses, copies the parameter overrides of the original instance, and replaces only the corresponding brush of the temporary widget. Sampling does not modify the shared source MID or any other widget. The brush must use a valid MID whose parent material is valid and is not itself a MID. A MID with runtime virtual texture, sparse volume texture, texture collection, or parameter collection overrides cannot be copied completely, and the tool rejects such previews.

Creating any `UUserWidget` enters its Blueprint construction lifecycle. The tool does not call project-specific initialization methods or arbitrary Blueprint functions, but user-written Construct code can itself have side effects, so it cannot promise that every Blueprint is a pure function.
