---
title: Inspect Layout, Clipping, and Hit Testing
type: doc
slug: mcp-umg-layout-inspection
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:layout-inspection
sourceHash: 7021432c7a00b6c8ab4a38299c35a6cf987288f100ec002f6980afdcae2d8f3b
translationStatus: translated
generatedBodyHash: 42e3839860761bcb8990f4a279a64aee76b0f2dd6c5765d8fb164caad215e27b
docPage:
  work: mcp-umg
  group: features
  slug: layout-inspection
  order: 4
description: Inspect UMG layout, clipping, hit-test paths, and widget tree complexity without changing assets, for example when a visible button cannot be clicked.
---

Inspect layout, hit paths, and widget tree complexity.

**Supported versions**: Basic reading by `InspectWidgetLayout` and `InspectWidgetHitTest` supports UE 5.2–5.9. `InspectWidgetPerformance` requires UE 5.6–5.9.

Blueprint reading on UE 5.2–5.5 is subject to [Versions and safety boundaries](/en/works/mcp-umg/docs/version-safety/). Runtime layout and hit checks always require an existing runtime instance.

**Notes**: The hit check only reads the cached path and does not inject input. Structural metrics cannot replace measured CPU or GPU cost or the final visual result. For structural statistics, see [Performance structure diagnostics](/en/works/mcp-umg/docs/widget-performance/).

**Steps**

1. Provide the asset and the problem widget. Without a runtime instance, only the design structure can be inspected. For actual sizes and hit checks, run the page first.
2. Ask the AI to inspect layout, hit path, and structure separately, and to distinguish confirmed findings, possible problems, and anything it cannot confirm.
3. Change the layout or properties based on the specific problem, then check the page again. The diagnostic tools do not modify the UI.

> The StartButton in /Game/UI/WBP_Menu is visible but cannot be clicked. Confirm the runtime instance, then check layout, enabled state, visibility, and the hit path. Diagnose only: do not click, modify, or save.

**Result**: Returns layout clues, the cached hit path, or structural statistics. When a count limit is reached, the result is marked as truncated.

| Tool | Description | Parameters |
|------|------|------|
| `InspectWidgetLayout` | Inspects design metadata or the actual PIE layout, clipping, text, and resource state, with paging | Required: `BlueprintPath`. Optional: `Mode`, `InstanceIndex`, `Offset`, `MaxItems`, `MaxPixels`. |
| `InspectWidgetHitTest` | Read-only check of the actual cached hit path at the target center or at local coordinates; does not inject input | Required: `BlueprintPath`, `WidgetName`. Optional: `InstanceIndex`, `LocalX`, `LocalY`. |
| `InspectWidgetPerformance` | Counts the design-time widget tree structure within a limited number of nodes | Required: `BlueprintPath`. Optional: `MaxWidgets`. |

## Interpret clipping and scaling

Use the PIE mode of InspectWidgetLayout to read actual size, layout scale, parent bounds, clipping ancestors, and text overflow clues. Design mode cannot give conclusions about real typesetting. Unverified does not mean passed. Rotated bounding boxes, conditional clipping, stale caches, and similar cases still need to be checked against a screenshot.

The Button style NormalPadding is added to the ButtonSlot Padding. A child widget cannot use the size of the outer SizeBox directly as its available space. Check the actual internal layout.

## Check why a button cannot be hit

`InspectWidgetHitTest` accepts BlueprintPath, WidgetName, and an optional InstanceIndex. By default it checks the target center. LocalX/LocalY (the target's own local coordinates) can be provided as a pair. It only queries the cached hit grid of the target window. It does not move the mouse, send clicks, or change focus.

The result contains bTargetOnHitPath, the target's enabled state and visibility, keyboard focus, and up to 64 Slate path nodes. TargetNotOnCachedHitPath can come from occlusion, being disabled, hit visibility, or cache state, and cannot be equated directly with any single fault. Other windows, mouse capture, and actual event execution are outside the scope of this diagnostic. Without a runtime instance or valid geometry, the call fails explicitly.

Order of use: confirm the connected project and session, read the layout and check the hit; after making changes, check the actual page and interaction, then save the target WBP.
