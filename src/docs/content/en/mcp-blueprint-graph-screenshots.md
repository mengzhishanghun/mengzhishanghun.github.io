---
title: Capture Graph Screenshots
type: doc
slug: mcp-blueprint-graph-screenshots
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/graph-screenshots/
lang: en
translationKey: doc:mcp-blueprint:graph-screenshots
sourceHash: 5fa8b8393ffdb0251b876447d2c2c1251e18f06f67d6be164ca0b1ea091f7b72
translationStatus: translated
generatedBodyHash: cf4b8ea94c607827998b06ccaf3aeb304aa4d1504be949c17108b31109bc04ee
docPage:
  work: mcp-blueprint
  group: features
  slug: graph-screenshots
  order: 3
---

## Open and capture the graph

Call `MZSH_OpenAsset` first, then use `CaptureGraphScreenshot`. You can capture the full graph, focus on a node, or reuse a specified viewport. Before you share an image, check that titles, pins, and wires are clearly readable. The returned `SettlePasses` is the number of rounds spent arranging the node layout before the capture. When `bLayoutSettled` is false, the layout did not stabilize within the round limit, or the viewport changed during drawing. The image may be missing nodes or may not match the returned viewport. You can capture it again.

The screenshot tool requires an initialized Blueprint graph editor widget. It rejects requests when the graph editor is not open or the graph widget has zero size.

When you capture the full graph, the nodes are scaled down. This suits viewing the overall structure (see ["Complex production business flow graph"](#complex-production-business-flow-graph) below). To read the details of one area, focus on a node with `NodeGuid`, or specify a region with `GraphRect` and give it enough `Width` and `Height`. The image below captures the area around `Switch on E_GuardState` in the same function at 1:1 scale.

![Partial graph captured by region](/media-occurrence/doc%3Amcp-blueprint%3Agraph-screenshots%3Amedia%3A1)

The general tool `MZSH_CaptureGraph` can also capture graphs of Blueprints and Animation Blueprints. Call `MZSH_OpenAsset` first, then pass `AssetPath` and an optional `GraphName` (when omitted, it uses the first event graph). If needed, it opens and switches to that graph's tab. The optional `FileName` saves the PNG to `Saved/MZSHMCP/Captures` (a plain file name, no overwrite). When omitted, it returns the image. It captures the view that is currently displayed. It does not provide the node focus, fit-to-graph, viewport, and region modes of `CaptureGraphScreenshot`. It also requires the graph tab to be inside a visible real window. When there is no rendering environment, it returns `RenderUnavailable`. Keep using `CaptureGraphScreenshot` when you need those modes.

## Normal editor screenshots

### Complex production business flow graph

The image below shows the `Think` function of a guard AI. It first checks the game phase, then branches by the `E_GuardState` enum into three branches: Patrol, Chase, and Return. Each branch is in its own comment box.

![Complete function graph of the guard AI state machine](/media-occurrence/doc%3Amcp-blueprint%3Agraph-screenshots%3Amedia%3A2)
