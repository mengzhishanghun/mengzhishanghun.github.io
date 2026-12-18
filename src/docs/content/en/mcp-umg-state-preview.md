---
title: Preview Multiple States
type: doc
slug: mcp-umg-state-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:state-preview
sourceHash: a62027be2c53ed54d968f0e22869f33a448be0e5475420cae452eeb0c058641d
translationStatus: translated
generatedBodyHash: 0e6cbdd55381f0e339f0ba85bf1c60ad3027ab066826a27d1c51783a3375c92d
docPage:
  work: mcp-umg
  group: features
  slug: state-preview
  order: 17
---

Supports UE 5.6–5.9. Prepare a WBP that has compiled successfully and is UpToDate, tell the AI which states and sizes to compare, then view the PNGs by the returned state and size names.

> For /Game/UI/WBP_Inventory, compare two states, an empty list and one filled with an existing sample, each at 390×844 and 1280×720. I will provide the sample path. Do not modify the source asset or any existing runtime instance.

`CaptureWidgetPreviewMatrix` generates a set of design preview PNGs from `States × Sizes`. Each cell creates a brand-new temporary widget instance, so different states do not contaminate each other. Results are sorted by state name, then size name, and `Cells[].PngIndex` corresponds to the index in the returned image array.

`States` and `Sizes` are required and non-empty. The Cartesian product has at most 16 cells and at most 32 MP of total pixels. Each image is still subject to the `CaptureWidgetPreview` limits of 4096 per side and 8 MP. Each state can contain the same `InstanceProperties`, `WidgetOverrides`, and `ListSamples` as the tool of the same name.

`ListSamples.items` supports safe top-level asset path strings, or dynamic samples of the form `{ "class": "...", "properties": { ... } }`. A dynamic class must be a non-abstract, non-deprecated, `Within=UObject` class derived from `UDataAsset` or `UCurveBase`. Actor, ActorComponent, World, GameInstance, Subsystem, and similar types are always rejected. `UDataAsset` itself is abstract, so you must provide a concrete subclass from the project; you can also use `/Script/Engine.CurveFloat`. Properties are validated before the temporary sample is created. The tool does not call arbitrary functions, save samples, or write business assets. Existing samples use an independent temporary copy for each cell, which avoids modifying the source asset directly or sharing one instance across states.

This is not recursive isolation: the tool cannot prevent external references of an asset, or side effects that Widget Construct or list entry code has on external systems.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "States": [
    { "name": "empty", "ListSamples": [{ "name": "ItemList", "items": [] }] },
    { "name": "populated", "ListSamples": [{ "name": "ItemList", "items": ["/Game/Items/DA_Sword.DA_Sword"] }] },
    { "name": "curve", "ListSamples": [{ "name": "ItemList", "items": [{ "class": "/Script/Engine.CurveFloat" }] }] },
    { "name": "disabled", "WidgetOverrides": [{ "name": "BuyButton", "properties": { "bIsEnabled": "False" } }] }
  ],
  "Sizes": [
    { "name": "phone", "width": 390, "height": 844 },
    { "name": "desktop", "width": 1280, "height": 720 }
  ]
}
```

The following example uses the `StartButton` of the same main menu to preview the enabled and disabled states. When disabled, the button and its text are grayed out.

Enabled state:

![StartButton enabled state](/media-occurrence/doc%3Amcp-umg%3Astate-preview%3Amedia%3A1)

Disabled state:

![StartButton disabled state](/media-occurrence/doc%3Amcp-umg%3Astate-preview%3Amedia%3A2)

This is still a `TemporaryNewInstance` design-time preview and does not represent the PIE/Game runtime state. The current stage does not accept animation time parameters, to avoid reporting animation frames that were not actually evaluated as screenshot results across UE versions.
