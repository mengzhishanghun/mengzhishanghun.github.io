---
title: Reuse Component Instances and Named Slots
type: doc
slug: mcp-umg-components-styles
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:components-styles
sourceHash: f7c042152051652428141b8b273174cae95b5484b32bf0f0c276164c0b87eca3
translationStatus: translated
generatedBodyHash: 584b8c41615b30ae12a029fa81444aec6a3d6e62e647dbf865995e5cc244c1d7
docPage:
  work: mcp-umg
  group: features
  slug: components-styles
  order: 6
---

Supports UE 5.6–5.9. Give the AI the host WBP, the component instance name, the target slot name, or the path of an existing entry WBP. Distinguish between modifying an instance in the host and modifying the component class defaults.

> First read DetailsArea in /Game/UI/WBP_Page, and run a preflight check for creating a Txt_DetailsHeader text in its public, empty Header Named Slot. Keep the component class defaults and the other slots. Do not execute or save yet.

## Set the list entry class

1. In the editor, prepare an entry WBP such as WBP_ItemEntry, add the IUserObjectListEntry interface, implement the display logic required by OnListItemObjectSet, and compile it successfully.
2. Have the AI confirm whether the target is a ListView, TileView, or TreeView, then use SetListViewEntryClass to assign that entry WBP.
3. Save the host WBP. The list data is filled by the project's Blueprint or runtime logic through SetListItems/AddItem.

```json
{"BlueprintPath":"/Game/UI/WBP_Page","WidgetName":"ItemList","EntryWidgetBlueprintPath":"/Game/UI/WBP_ItemEntry"}
```

This operation sets EntryWidgetClass and compiles. It does not save automatically and does not write the transient ListItems. The entry class must implement IUserObjectListEntry, and circular WBP references are rejected.

## Create content for a Named Slot

`SetNamedSlotContent` finds `HostWidgetName` in the widget tree of the specified Widget Blueprint and performs `Create` (default), `Replace`, `Clear`, or `Move` on its `SlotName`. The host can be a widget that natively implements `INamedSlotInterface`, or a nested UserWidget that has compiled successfully and exposes a Named Slot.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Page",
  "HostWidgetName": "DetailsArea",
  "SlotName": "Header",
  "WidgetClass": "TextBlock",
  "WidgetName": "Txt_DetailsHeader",
  "bIsVariable": true,
  "dryRun": true
}
```

First use `dryRun: true` to check the host, slot name, class, name, compile state, and circular references, then change it to `false` to execute. After success, read back with `GetWidgetTree` or `GetWidgetProperties` and call `MZSH_SaveAssets` explicitly. The tool does not save by itself.

`Create` requires the target slot to be empty. `Replace` and `Clear` must provide the `ExpectedContentName` of the current content, to guard against stale state. `Move` uses `ExistingWidgetName` to specify an existing widget in the same widget tree, and the target slot must be empty. Run a dry run for the operation first, check the dependencies and the returned status, then apply and save.

## Set instance parameters of a nested UserWidget

`SetWidgetInstanceProperties` modifies the editable fields of a nested UserWidget instance in the widget tree of the host Widget Blueprint. It does not modify the class defaults of the referenced Widget Blueprint, does not call arbitrary functions, and does not write business Data Assets.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Page",
  "WidgetName": "CardInstance",
  "Properties": {
    "Title": "炼丹房",
    "AccentColor": "(R=0.15,G=0.8,B=0.55,A=1.0)"
  }
}
```

The field must be editable on that instance, and the value uses UE text format. The variable does not need to be marked `ExposeOnSpawn`. Whether it is writable depends on the editor property flags and `CanEditChange`. `ResetToClassDefault: true` first takes the default value of each specified field from the nested widget class default object, then imports the supplied text. Calls with empty `Properties`, structural relationship fields, or values that are all unchanged are rejected.

After execution, you can view the instance's parameters in the host WBP, then call `MZSH_SaveAssets` to save the host. The class defaults of the referenced component stay unchanged.

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `SetListViewEntryClass` | Configures a validated `IUserObjectListEntry` entry class for a ListView, TileView, or TreeView | Required: `BlueprintPath`, `WidgetName`, `EntryWidgetBlueprintPath`. |
| `SetWidgetInstanceProperties` | Sets the editable properties of a nested UserWidget instance | Required: `BlueprintPath`, `WidgetName`, `Properties`. Optional: `ResetToClassDefault`. |
| `SetNamedSlotContent` | Creates, replaces, clears, or moves Named Slot content | Required: `BlueprintPath`, `HostWidgetName`, `SlotName`. Optional: `WidgetClass`, `WidgetName`, `Operation`, `ExpectedContentName`, `ExistingWidgetName`, `bIsVariable`, `dryRun`. |
