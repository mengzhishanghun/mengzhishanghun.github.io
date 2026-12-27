---
title: Set Widget Properties and Layout
type: doc
slug: mcp-umg-properties-layout
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:properties-layout
sourceHash: 509d34d6a1ed46c9bb6e614eeed259cc01cf8eb5fd65cfc9b16c7c01abd10046
translationStatus: translated
generatedBodyHash: 6fbebaf355f7e5d1183111d95e7835b903c6a2c1a1f1a95ed927c89218afb684
docPage:
  work: mcp-umg
  group: features
  slug: properties-layout
  order: 2
description: Read and edit UMG widget properties, slot layout, and navigation rules, including position, size, padding, and alignment. Layout and navigation edits run a preflight check first.
---

Edit widget properties, slot layout, and navigation.

**Supported versions**: UE 5.2–5.9.

UE 5.2–5.5 supports only standalone Widget Blueprints with a native parent class that pass the safety checks. See [Versions and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/) for limits such as inheritance and Blueprint dependencies.

**Notes**: Navigation settings are not saved automatically. For actual layout and hit test checks, see [Layout Inspection](/en/works/mcp-umg/docs/layout-inspection/). For navigation rules, see [Navigation](/en/works/mcp-umg/docs/navigation/).

**Steps**

1. Provide the WBP and the widget name, and have the AI read the properties and SlotType.
2. Describe the position, size, margins, alignment, or navigation targets. Run a preflight check for structured layout and navigation first. Modify other properties directly with the matching tool.
3. Check the design result. Real clipping and focus must be checked in the running page. After confirming, save the target WBP.

> Please read the layout of StartButton in /Game/UI/WBP_Menu and run a preflight check for setting it to a Canvas top-left offset of 40, 80 with size 240×64, without changing the parent container. Show the preflight result before executing.

**Result**: The specified properties, Slot layout, or navigation directions are updated, and fields that were not submitted keep their original values.

| Tool | Description | Parameters |
|------|------|------|
| `GetWidgetProperties` | Get widget properties | Required: `BlueprintPath`, `WidgetName`. Optional: `PropertyNames`, `Offset`, `MaxItems`. |
| `SetWidgetProperties` | Set widget properties | Required: `BlueprintPath`, `WidgetName`, `Properties`. Optional: `ResetToClassDefault`. |
| `SetSlotProperties` | Set slot properties (layout parameters) | Required: `BlueprintPath`, `WidgetName`, `Properties`. Optional: `ResetToClassDefault`. |
| `SetWidgetLayout` | Set SizeBox, Canvas, Box, and generic Slot in a structured way, with dryRun support | Required: `BlueprintPath`, `WidgetName`, `Layout`. Optional: `dryRun`. |

Properties must be non-empty, and ResetToClassDefault defaults to false. SetWidgetLayout modifies only the current widget or its existing Slot and does not change the parent. Navigation Rules update only the directions provided. For the full value formats, rule enums, and preflight defaults, see the corresponding topic pages.

## Structured Layout

`SetWidgetLayout` accepts BlueprintPath, WidgetName, Layout, and an optional dryRun. It modifies only the specified widget or its existing Slot, and does not automatically wrap, change the parent, modify the parent widget, or save. dryRun defaults to false. Set it to true explicitly when you need a preflight check.

| Layout area | Target | Parameters |
|---|---|---|
| sizeBox | The target itself is a SizeBox | widthOverride, heightOverride: non-negative numbers; null clears that override |
| canvas | CanvasPanelSlot | anchors.min/max (x/y), four offsets, alignment (x/y), autoSize, zOrder |
| box | HorizontalBoxSlot / VerticalBoxSlot | size.rule is Auto/Fill, and Fill can carry a positive weight; padding, hAlign, vAlign |
| slot | Button/Border/Overlay/SizeBox/ScrollBox/HorizontalBox/VerticalBox Slot | padding, hAlign, vAlign |

hAlign is Left/Center/Right/Fill, and vAlign is Top/Center/Bottom/Fill. padding and offsets both use four JSON numbers: left/top/right/bottom. The same field cannot be specified in both box and slot.

```json
{
  "BlueprintPath":"/Game/UI/WBP_Menu",
  "WidgetName":"StartButton",
  "dryRun":true,
  "Layout":{"canvas":{
    "anchors":{"min":{"x":0,"y":0},"max":{"x":0,"y":0}},
    "offsets":{"left":20,"top":30,"right":170,"bottom":60},
    "alignment":{"x":0,"y":0},"autoSize":false,"zOrder":2
  }}
}
```

On an axis that Canvas does not stretch, right/bottom are the width and height. On a stretched axis, right/bottom are the native UMG right/bottom margins. Coordinates are relative to the direct parent container, not the whole screen. Clearing an override with sizeBox null is not the same as a width or height of 0. Omitted fields keep their current values.

dryRun validates parameters, types, and applicable targets, and does not perform actual layout. A success does not prove there is no overlap. To execute for real, change dryRun to false, read back with GetWidgetProperties, and after verifying, save precisely with MZSH_SaveAssets.
