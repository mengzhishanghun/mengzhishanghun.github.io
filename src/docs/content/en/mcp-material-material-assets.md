---
title: Create, Open, and Save Material Assets
type: doc
slug: mcp-material-material-assets
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-material
lang: en
translationKey: doc:mcp-material:material-assets
sourceHash: fd6896671f23596ad70932320c3ef721c95b508db1e244e462e43bcec5517f18
translationStatus: translated
generatedBodyHash: 13c7e5944b46982aaff933bb3c51f4f0e50662e463d07c2bbe4553898695a7b9
docPage:
  work: mcp-material
  group: features
  slug: material-assets
  order: 1
---

## Find and create assets

Use `ListMaterials` to find materials and material instances. The plugin can create both asset types. New assets start in editor memory.

## Resolve editor changes and save

If the target is open in an asset editor, save or resolve changes there before using `MZSH_CloseAsset`.

Write, compile, and save tools reject targets that are still open in an asset editor. This prevents the Material Editor's transient preview and the backing asset from diverging, and prevents a later editor Apply operation from overwriting completed MCP changes.

Newly created assets remain dirty in memory until you call `MZSH_SaveAssets`. It reports results per package, with a reason code for any package that is rejected or fails to write.

Writes use transactions and mark the package dirty. Use `CompileMaterial` to check compilation before saving. You can save first and then use `MZSH_OpenAsset` to inspect the result. If you open it before saving, close the asset editor again before you save.

The plugins in the series share these `MZSH_` tools, which take no `MT_` prefix.
