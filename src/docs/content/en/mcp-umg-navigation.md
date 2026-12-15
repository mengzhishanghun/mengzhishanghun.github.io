---
title: Set Up UMG Focus Navigation
type: doc
slug: mcp-umg-navigation
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:navigation
sourceHash: 621f967b252f30fc0432c4e6949dfb359f347737f1d445b0c4efb488e335e60e
translationStatus: translated
generatedBodyHash: 0f7d6ee8b6f34209b70b843fa175fd23ee1c1d8d67b7060b72cdad0e478ca96a
docPage:
  work: mcp-umg
  group: features
  slug: navigation
  order: 12
---

Supports UE 5.2–5.8. Tell the AI the WBP, the starting widget, the navigation direction, and the target. It first reads the existing six-direction configuration, then runs a preflight check on the change. Directions you do not submit stay unchanged.

> Please read the navigation of PlayButton in /Game/UI/WBP_Menu, and run a preflight check for pointing Down at OptionsButton in the same tree, keeping the other directions as they are. After I confirm, apply the change and save.

`SetWidgetNavigation` configures the native `UWidgetNavigation` data for a single widget in a Widget Blueprint template. It does not send input, change runtime focus, or save the asset. After a successful call the asset is only marked dirty in memory; call `MZSH_SaveAssets` to save it when needed.

UE 5.2–5.5 only supports standalone Widget Blueprints with a native parent class that pass the safety check. Changing navigation (without `dryRun`) only requires that no derived Blueprint is loaded; being referenced one-way by other Blueprints no longer blocks it. See [Version and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/).

## Read the current six directions

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"PlayButton"}
```

Calling `GetWidgetNavigation` always returns the six directions `Up`, `Down`, `Left`, `Right`, `Next`, and `Previous`. When no navigation object is configured, all six directions report `Escape`.

## Partial update and preflight check

`Rules` updates only the directions you provide; the other existing directions stay unchanged. The supported rules are `Escape`, `Stop`, `Wrap`, `Explicit`, `Custom`, and `CustomBoundary`. The target of `Explicit` must be a widget in the same `WidgetTree` and not the widget itself. `Custom` and `CustomBoundary` both require a `CustomFunction` that already exists in the Widget Blueprint's generated class and has the signature `UWidget* Function(EUINavigation)`. Before using the example below, define a `ChooseBoundaryTarget` with that signature in the Blueprint.

```json
{
  "BlueprintPath":"/Game/UI/WBP_Menu",
  "WidgetName":"PlayButton",
  "Rules":{
    "Down":{"Rule":"Explicit","TargetWidget":"OptionsButton"},
    "Next":{"Rule":"Wrap"},
    "Right":{"Rule":"CustomBoundary","CustomFunction":"ChooseBoundaryTarget"}
  },
  "dryRun":true
}
```

If you remove `dryRun` or pass `false`, all directions are validated first and then written at once in a single transaction. To restore the default escape rule for a direction, submit only that direction:

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"PlayButton","Rules":{"Down":{"Rule":"Escape"}}}
```

An invalid direction, a missing, cross-tree, or self-referencing explicit target, or a custom function that does not exist fails before writing and does not modify any object.

`CustomBoundary` stores the native "use custom navigation when reaching the boundary" configuration. Up, down, left, and right navigation can call this delegate when they reach the boundary; `Next` and `Previous` use the engine's native sequential focus navigation and do not run this boundary delegate. Template Set/Get does not run navigation delegates; the runtime `Navigate` of `InteractWithWidget` still rejects `CustomBoundary`. Switching back to `Escape` clears the old function binding for that direction, and the other directions stay unchanged.

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `SetWidgetNavigation` | Set native UMG navigation directions partially, without auto-saving | Required: `BlueprintPath`, `WidgetName`, `Rules`. Optional: `dryRun`. |
| `GetWidgetNavigation` | Read all six native UMG navigation directions | Required: `BlueprintPath`, `WidgetName`. |
