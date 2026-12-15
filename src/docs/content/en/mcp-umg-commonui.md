---
title: Configure CommonUI Widgets and Input
type: doc
slug: mcp-umg-commonui
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:commonui
sourceHash: 46ce01fc2ad10585c91c633a28b1cb0e86c170c0e491cc8cd77e538def56e3e4
translationStatus: translated
generatedBodyHash: 6838b907ade33f714e3e09ceb9d2c57e4d51498bf1d7e3d5a360d754deab0d4c
docPage:
  work: mcp-umg
  group: features
  slug: commonui
  order: 14
---

Configuring, binding, and runtime control for CommonUI and MVVM require UE 5.6–5.8. `GetUIFrameworkCapabilities` can query capabilities in UE 5.2–5.8; a visible query entry does not mean earlier versions allow these configuration or control operations. See the relevant sections for the conditions of each feature.

## Steps

1. Tell the AI which framework you want to use and the WBP path. It queries the current capabilities first and does not enable project plugins automatically.
2. Run a preflight check before configuring design-time fields; read the actual instance before runtime control. For MVVM enhanced operations, read the exact GUID and old value first.
3. Execute after the scope of the change is clear, and save design-time assets separately. Configuring an input reference does not mean the full input chain is usable.

> Please only query the current status of CommonUI, native MVVM, and the MVVM enhanced module, and tell me which operations are available. Do not enable plugins, modify assets, or control runtime instances.

MCPUMG can use the corresponding tools when the project has CommonUI or ModelViewViewModel (MVVM) enabled. First call `GetUIFrameworkCapabilities` to see the state of each framework: `NotInstalled`, `InstalledDisabled`, `EnabledNotLoaded`, or `Available`. This query does not change the state of the project, modules, or assets.

To use an optional framework, the project owner must enable the plugin manually as the project requires and restart the editor. MCPUMG does not enable plugins or load disabled modules on your behalf.

`GetUIFrameworkCapabilities.ModelViewViewModel.State` describes only native MVVM; `EnhancedModule.OptInModuleDeclared`, `ModuleLoaded`, `CanWriteBindingsNow`, and `AvailabilityReason` describe the `MCPUMGMVVM` enhanced module. Even if the native MVVM state is `Available`, the base version does not provide full Binding writes. The `MCPUMGMVVM` Editor module ships with the plugin. The MCPUMG plugin descriptor declares it and the engine's built-in `ModelViewViewModel` plugin dependency, and both are enabled together when you enable MCPUMG. The 6 enhanced tools are registered only in UE 5.6–5.8. Treat `tools/list` from the running editor as authoritative.

## CommonUI

`ConfigureCommonUIWidget` only modifies existing instances in the specified Widget Blueprint tree. Its parameters are `BlueprintPath`, `WidgetName`, and `Properties`; the optional `dryRun` checks the complete request without modifying the asset.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Menu",
  "WidgetName": "ConfirmButton",
  "Properties": {"bIsLocked": "True"},
  "dryRun": true
}
```

The supported widgets and field ranges are as follows:

| Widget | Configurable content |
| --- | --- |
| CommonButtonBase | Style, lock/selection/toggle behavior, click/touch/key modes, and the legacy TriggeringInputAction |
| CommonActivatableWidget | Back, auto-activation, focus/modal, and activation/deactivation visibility |
| CommonTextBlock | Style, ScrollStyle, MobileFontSizeMultiplier |

The tool only accepts fields that pass the widget-family allowlist, edit conditions, and editability checks. It does not call CommonUI functions, modify Style default objects, configure Enhanced Input, enable plugins, or save automatically.

`ConfigureCommonUIInput` can run `dryRun` on allowlisted input fields of an existing CommonUI Widget, and then write existing persistent asset references. By widget type, it supports `CommonButtonBase.TriggeringEnhancedInputAction`, `CommonActivatableWidget.InputMapping`/`InputMappingPriority`, and `CommonActionWidget.EnhancedInputAction`/`InputActions`. Its parameters are `BlueprintPath`, `WidgetName`, a non-empty `Properties`, and the optional `dryRun`. It only validates fields and asset references; the returned `InputChainStatus: NotVerifiedByAssetConfiguration` does not mean the whole input chain is usable.

At runtime, after you get a token with `ListRuntimeWidgets`, `InspectCommonUI` can read the instance or a specified `WidgetName`. The `Action` of `ControlCommonUI` can be `Activate`, `Deactivate`, `Push`, or `Remove`. `Push` requires the container `WidgetName` and a compiled `WidgetClassPath`; `Remove` uses the `TargetToken` of the current stack target. These operate on existing instances and do not save the Widget Blueprint. See [Runtime Interaction and Diagnostics](/en/works/mcp-umg/docs/runtime-diagnostics/).

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `GetUIFrameworkCapabilities` | Read the available CommonUI and MVVM operations | No required parameters. |
| `ConfigureCommonUIWidget` | Configure one supported existing CommonUI Widget instance | Required: `BlueprintPath`, `WidgetName`, `Properties`. Optional: `dryRun`. |
| `InspectCommonUI` | Inspect a running CommonUI Widget | Required: `RuntimeInstanceToken`. Optional: `WidgetName`. |
| `ControlCommonUI` | Activate, deactivate, push, or remove a supported running CommonUI Widget | Required: `RuntimeInstanceToken`, `Action`. Optional: `WidgetName`, `WidgetClassPath`, `TargetToken`. |
| `ConfigureCommonUIInput` | Configure existing CommonUI input asset references on the allowlist | Required: `BlueprintPath`, `WidgetName`, `Properties`. Optional: `dryRun`. |
