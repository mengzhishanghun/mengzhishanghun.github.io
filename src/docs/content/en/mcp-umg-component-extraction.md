---
title: Extract Reusable Widget Components
type: doc
slug: mcp-umg-component-extraction
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:component-extraction
sourceHash: 434887ad5985df74d5baa1d85869996c78325f1c97d86dfd080ef815623501ad
translationStatus: translated
generatedBodyHash: 457b779e9be2234ff6b56da57384e186987b6a07c9b9f47df9bab51e3c4ae441
docPage:
  work: mcp-umg
  group: features
  slug: component-extraction
  order: 7
---

Supports UE 5.6–5.9. Give the AI the source WBP, the root widget of the subtree, and the new asset path, and state whether to replace the source location. Run a preflight check on dependencies first, then execute, and finally save the new WBP and the source WBP separately.

> Run a preflight check for extracting CardPanel from /Game/UI/WBP_Menu to /Game/UI/Components/WBP_Card. Copy only and keep the source page. Show the dependencies and limits first, and do not create or save anything.

`ExtractWidgetComponent` extracts the specified WidgetTree subtree into a new `/Game` Widget Blueprint. The default `ReplaceSource:false` only copies and leaves the source Blueprint unchanged. When set to `true`, it replaces the source location with a new component instance in a single editor transaction, and `InstanceName` can specify the instance name (default: the original widget name). The target must be a new asset path. An existing on-disk package or a non-empty in-memory package is rejected.

The copy keeps native widget properties, ordinary `bIsVariable` flags, the internal child node hierarchy, and native slot properties. `DependencyMode` defaults to `Reject`. Choosing `MigrateSupported` migrates the NamedSlot content inside the subtree, as well as animations whose bindings are all inside the subtree, that have only property tracks, and that have no dynamic binding functions. Dependencies such as cross-subtree animations, non-property tracks, graph references, inherited `BindWidget`/`BindWidgetOptional`, editor delegate bindings, default focus, UI Components, and custom or cross-subtree navigation are still rejected.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Menu",
  "WidgetName": "CardPanel",
  "AssetPath": "/Game/UI/WBP_Card",
  "dryRun": true
}
```

First use `dryRun:true` to view `WouldChange`, `Dependencies`, and any `PreflightError`. After confirming, change it to `false` to create the component. The new Blueprint is compiled in memory but is not saved automatically. If the source location is replaced, the source Blueprint must also be saved. Call `MZSH_SaveAssets` on each path.

The tool does not move the source page's business graphs into the component.

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `ExtractWidgetComponent` | Copies a widget subtree, or extracts it and replaces it with a new instance; can migrate supported dependencies | Required: `BlueprintPath`, `WidgetName`, `AssetPath`. Optional: `dryRun`, `ReplaceSource`, `DependencyMode`, `InstanceName`. |
