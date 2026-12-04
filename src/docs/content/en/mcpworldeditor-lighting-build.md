---
title: Build Level Lighting
type: doc
slug: mcpworldeditor-lighting-build
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpworldeditor
documentKind: product-manual
websiteRoute: /en/works/mcpworldeditor/docs/lighting-build/
lang: en
translationKey: doc:mcpworldeditor:lighting-build
sourceHash: 563a71aec38817b55c49b038f22b7f620a26358407f15889c4e8b61e0b476cd2
translationStatus: translated
generatedBodyHash: 7865b6661bf0e2cdab1d921091747ab7765abb8607d34fb27a110eb97165c8a8
docPage:
  work: mcpworldeditor
  group: features
  slug: lighting-build
  order: 4
---

## Preview and build status

`BuildLighting` previews the build by default. To run it, return the preview’s `PlanHash` and set `DryRun=false`.

Lighting builds use Preview quality. Keep the returned `OperationId` and use `GetBuildStatus` until it reports a final state. Receiving an ID gives you a build to track. A lighting build succeeds only after all active lighting scenarios have applied their results. The tool does not report a progress percentage or save the map. Switching or unloading the map invalidates running operation IDs.
