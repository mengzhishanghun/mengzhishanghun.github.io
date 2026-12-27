---
title: Create and Save Material Instances
type: doc
slug: mcp-world-editor-materials
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-world-editor
lang: en
translationKey: doc:mcp-world-editor:materials
sourceHash: cdb5023c479ca6bc4909c6aed124dd58cb912a2b07c710430c53f0e86a33d193
translationStatus: translated
generatedBodyHash: a27acaa2862b4421f43afd146a8ac0aa8eb2ced8f10bdaf3b0ee0d2edc050261
docPage:
  work: mcp-world-editor
  group: features
  slug: materials
  order: 22
---

## Parent material and destination path

This plugin no longer provides `CreateMaterialInstance`. Use MCPMaterial to create material instances: its `CreateMaterialInstance` takes `AssetPath` and an existing `ParentPath`, and is named `MT_CreateMaterialInstance` on the unified endpoint.

This plugin can still assign existing materials to actors in the level (`SetMaterial`) and set dynamic material parameters on components (`SetMaterialParameter`).

## Save results and failure cleanup

Assets created by MCPMaterial stay dirty in memory until you save them with `MZSH_SaveAssets`. See [material assets](/en/works/mcp-material/docs/material-assets/).
