---
title: Add an Interface to a Blueprint
type: doc
slug: mcpblueprint-interfaces
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpblueprint
documentKind: product-manual
websiteRoute: /en/works/mcpblueprint/docs/interfaces/
lang: en
translationKey: doc:mcpblueprint:interfaces
sourceHash: 3e3cbd68aa53dbce93d8485860416157052950f5bc0a6781460a08a3b667286e
translationStatus: translated
generatedBodyHash: 22a020b6fc4c401afbd692d023340ac7f91d83f377f827d748437fc7059c57c3
docPage:
  work: mcpblueprint
  group: features
  slug: interfaces
  order: 7
---

## Read the current interfaces and specify the new one

Use `GetBlueprintOverview` to confirm the target `BlueprintPath` and see whether the interface is already listed. If it needs to be added, pass its class path to `AddInterface`. Check the same Blueprint’s interface list after adding it, then call `SaveAsset` if you want to keep the change.
