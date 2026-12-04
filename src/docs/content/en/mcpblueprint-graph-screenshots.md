---
title: Capture Blueprint Graph Screenshots
type: doc
slug: mcpblueprint-graph-screenshots
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpblueprint
documentKind: product-manual
websiteRoute: /en/works/mcpblueprint/docs/graph-screenshots/
lang: en
translationKey: doc:mcpblueprint:graph-screenshots
sourceHash: aae25fcd637eff82fc9eeec224d8720038d6444bf68bbf0a8a55b79e916544b3
translationStatus: translated
generatedBodyHash: c747c5fa1852ae91ffb5c71314115c006b09c2c4e12680dfd5a9a30061092a5d
docPage:
  work: mcpblueprint
  group: features
  slug: graph-screenshots
  order: 3
---

## Open and capture the graph

Open the Blueprint with `OpenAsset`. Open the graph you want, then call `CaptureGraphScreenshot`. Capture the full graph to show its structure, focus on a node to show its connections, or reuse a specified viewport. Check that titles, pins, and links are readable before sharing.

The screenshot tool requires an initialized Blueprint graph editor widget. It rejects requests when the graph editor is closed or its widget has zero size.

## Calculation function screenshot

Read `CalculateScore` from left to right: Add combines `BaseScore` and `Bonus`, Multiply scales the sum by `Multiplier`, and the return node is at the far right.

![CalculateScore graph](/media-occurrence/doc%3Amcpblueprint%3Agraph-screenshots%3Amedia%3A1)

## Complete order settlement graph screenshot

`EvaluateOrderBatchV2` keeps order totals, discounts, shipping, tax, points, risk scoring, and the final result in one graph. Use the colored comment boxes to find each part of the calculation before zooming in on nodes and connections.

![Order settlement graph](/media-occurrence/doc%3Amcpblueprint%3Agraph-screenshots%3Amedia%3A2)
