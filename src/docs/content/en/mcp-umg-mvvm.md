---
title: Configure MVVM Contexts and Bindings
type: doc
slug: mcp-umg-mvvm
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:mvvm
sourceHash: 74b05527bbcb617fa55204b4665852a925d60e2aaf2dca2388043ca10ebdfaf4
translationStatus: translated
generatedBodyHash: 4ff4974b8fa66f9dbf53719fc30505ec1e27a6d39df964ca3709fb847d93853c
docPage:
  work: mcp-umg
  group: features
  slug: mvvm
  order: 15
---

MVVM configuration requires UE 5.6–5.9 and a project with the corresponding plugins enabled. For the availability query, how to enable them, and the steps, see [Configure CommonUI Widgets and Input](/en/works/mcp-umg/docs/commonui/#steps).

## MVVM

`GetMVVMView` reads the existing Contexts and Bindings of a Widget Blueprint. It is read-only and does not create or modify MVVM data.

`AddMVVMViewModelContext` adds one real ViewModel Context to an existing Widget Blueprint. `BlueprintPath`, `ViewModelClass`, and `CreationType` are all required; `CreationType` can only be `Manual` or `CreateInstance`.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "ViewModelClass": "/Game/UI/VM/BP_InventoryViewModel.BP_InventoryViewModel_C",
  "CreationType": "CreateInstance"
}
```

The ViewModel class must implement `NotifyFieldValueChanged`, be a currently valid concrete non-Widget class, and allow the requested creation policy. The tool does not save the asset. After adding, you can check the Context with `GetMVVMView`, then compile and save explicitly as needed.

`ValidateMVVMBinding` is a read-only preflight check and does not add, remove, or modify Bindings. It only validates one direct `OneTime` property relationship with exactly matching types: the source can be a ViewModel Context or a Widget, and the destination must be a public writable runtime property of an existing Widget.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "SourceType": "ViewModel",
  "SourceName": "InventoryViewModel",
  "SourceProperty": "Title",
  "DestinationWidgetName": "TitleText",
  "DestinationProperty": "Text",
  "BindingMode": "OneTime"
}
```

Functions, nested paths, static arrays, conversion functions, implicit conversions, private or EditorOnly properties, and notification-driven binding modes are outside the scope of this validator.

### MVVM enhanced tools

UE 5.6–5.9 also provides `GetMVVMViewDetails`, `ValidateMVVMBindingAdvanced`, `SetMVVMBinding`, `RemoveMVVMBinding`, `UpdateMVVMViewModelContext`, and `RemoveMVVMViewModelContext`. First read the GUIDs and fingerprints of the existing Contexts and Bindings, then check the full path with the read-only validator. When creating a new binding, `SetMVVMBinding` omits `BindingId`; when updating, provide both `BindingId` and the current `ExpectedFingerprint`. `SourcePath` and `DestinationPath` are non-empty arrays that list field names in order; they cannot be written as dot-separated strings.

```json
{"BlueprintPath":"/Game/UI/WBP_Inventory","SourceType":"ViewModel","SourceName":"InventoryViewModel","SourcePath":["Title"],"DestinationWidgetName":"TitleText","DestinationPath":["Text"],"BindingMode":"OneTime"}
```

The enhanced tools support `OneTime`, `OneWay`, and native `TwoWay`. Notification-driven modes require an actual FieldNotify descriptor; for `TwoWay`, both ends must also be readable and writable and have the same type. In the supported UE versions, the native compiler does not accept **TwoWay combined with a conversion function**, so the tool rejects it before writing. A one-way binding can use `SourceToDestinationConversion` to point to an existing, loaded, single-parameter, valid conversion `UFunction`; fill in only this field and do not provide a reverse conversion. Write tools compile and try Undo on failure, but they do not save the asset. `RemoveMVVMBinding` requires `BindingId` and `ExpectedFingerprint`; updating or removing a Context requires the exact `ViewModelId` and the expected old values. When removing a Context that is referenced by bindings, `CascadeBindingIds` must list exactly all the dependent Binding IDs, otherwise the call is rejected. Finally, save the Widget Blueprint explicitly as needed.

In UE 5.7, for a `OneWay` binding of a manual ViewModel Context from `Nested.Label` to the `Text` property of a text widget, the source can change from object A to null and then be restored to object B. On restore, the current value of B is read, later FieldNotify of B continues to update the UI, and notifications from A no longer update the UI. This behavior is limited to the path and configuration above; restore behavior for other paths, project settings, and engine versions cannot be inferred from it. `GetUIFrameworkCapabilities.ModelViewViewModel.EnhancedModule.BindingLimits.DynamicObjectSourceNotifications` returns `EngineSupported`, `Reason`, and `RequiresNativePathValidation` for the current engine; a supported mechanism does not mean all paths and settings have been verified.

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `GetMVVMView` | Read the MVVM Contexts and Bindings of a Widget Blueprint | Required: `BlueprintPath`. |
| `ValidateMVVMBinding` | Read-only validation of one direct OneTime MVVM property relationship | Required: `BlueprintPath`, `SourceType`, `SourceName`, `SourceProperty`, `DestinationWidgetName`, `DestinationProperty`, `BindingMode`. |
| `AddMVVMViewModelContext` | Add a supported MVVM ViewModel Context | Required: `BlueprintPath`, `ViewModelClass`, `CreationType`. |

| Tool | Description | Parameters |
|------|------|------|
| `GetMVVMViewDetails` | Read detailed information and fingerprints of Contexts and Bindings | Required: `BlueprintPath`. |
| `ValidateMVVMBindingAdvanced` | Read-only preflight check of the full property path, binding mode, and conversion function | Required: `BlueprintPath`, `SourceType`, `SourceName`, `SourcePath`, `DestinationWidgetName`, `DestinationPath`, `BindingMode`. Optional: `SourceToDestinationConversion`. |
| `SetMVVMBinding` | Create or precisely update an MVVM Binding | Required: `BlueprintPath`, `SourceType`, `SourceName`, `SourcePath`, `DestinationWidgetName`, `DestinationPath`, `BindingMode`. Optional: `BindingId`, `ExpectedFingerprint`, `SourceToDestinationConversion`. |
| `RemoveMVVMBinding` | Remove a binding by Binding ID and expected fingerprint | Required: `BlueprintPath`, `BindingId`, `ExpectedFingerprint`. |
| `UpdateMVVMViewModelContext` | Update an existing ViewModel Context by GUID | Required: `BlueprintPath`, `ViewModelId`, `ExpectedName`, `ExpectedCreationType`. Optional: `NewName`, `CreationType`. |
| `RemoveMVVMViewModelContext` | Remove a Context by GUID and handle dependent bindings precisely | Required: `BlueprintPath`, `ViewModelId`, `ExpectedName`. Optional: `CascadeBindingIds`. |
