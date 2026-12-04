---
title: Edit Landscape Splines
type: doc
slug: mcpworldeditor-landscape-splines
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpworldeditor
documentKind: product-manual
websiteRoute: /en/works/mcpworldeditor/docs/landscape-splines/
lang: en
translationKey: doc:mcpworldeditor:landscape-splines
sourceHash: 49c4c53ed12ff93b01bbbe96c7c47bea2d7d306ba9afef1e679b09cfb9ef026f
translationStatus: translated
generatedBodyHash: b8e5caf4f0ed2edbae060c2a38ff8f45ae3889ad8350861cd69414930b1baa96
docPage:
  work: mcpworldeditor
  group: features
  slug: landscape-splines
  order: 18
---

## Inspect and patch spline topology

For Landscape-specific splines, inspect `GetLandscapeSplineTopology`, then use `PatchLandscapeSplineTopology` for `AddPoint`, `UpdatePoint`, `DeletePoint`, `AddSegment`, `UpdateSegment`, or `DeleteSegment`, with exact point/segment paths and local coordinates or tangents as appropriate. Preview first and apply with `ExpectedTopologyHash` and `ExpectedPlanHash`. This bounded topology editor requires a loaded non-partitioned Landscape without a reserved spline Edit Layer. `ApplyLandscapeSplines` separately previews terrain application to an explicit `EditLayerGuid` and applies with `ExpectedPlanHash`; when a reserved spline layer exists, use its GUID. The target must be available and unlocked. Neither operation saves the level or assets.

Decide whether you need to change the points and segments or apply the existing spline to the target layer. Read the topology back after editing it to check the connections. After terrain application, inspect the result on the target layer before saving separately.
