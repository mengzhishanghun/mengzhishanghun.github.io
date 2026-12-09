---
title: Read and Edit Blueprint Class Defaults and Class Settings
type: doc
slug: mcp-blueprint-class-defaults
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/class-defaults/
lang: en
translationKey: doc:mcp-blueprint:class-defaults
sourceHash: e774021181c116627a0d3a7e6b604f96aeaf8f0046da85ad122c6a27a177c65d
translationStatus: translated
generatedBodyHash: 1dffe702d7f413b169d3bb649a14b18e57f965fbb4619c0fb9ab97e6d71ef563
docPage:
  work: mcp-blueprint
  group: features
  slug: class-defaults
  order: 11
---

## `SetClassDefaults`: edit the CDO, including inherited properties

Use `GetClassDefaults` to find editable, case-sensitive reflected property names and their UE text values. `PropertyMetadata` gives the parent value, the difference, whether Reset is available, and the rejection reason. `ParentDefaultPath` marks the source. `SetClassDefaults` accepts `Properties` to change values. It also accepts `ResetProperties` to restore inherited properties from the current CDO prototype. A field declared only in the target Blueprint, with no matching property in the parent class, cannot be restored this way. Reset does not support config properties or instanced subobjects.

For example, `{"BlueprintPath":"/Game/MyActorChild","ResetProperties":["InheritedNumber"],"bDryRun":true}` previews the restore result of an inherited integer. After you check it, remove `bDryRun` and run it. The collection and preview rules are the same as for the [component setter described earlier](/en/works/mcp-blueprint/docs/components-and-inheritance/). A CDO change provides defaults for instances of the target class created later. It does not actively update existing descendant defaults or placed instances. After the change, read it back, compile as needed, and save separately.

## Read Blueprint class settings

For a regular Blueprint, use `GetBlueprintDetails` with `Target: {"Kind":"ClassSettings"}` to read 12 native class settings. This Target accepts only `Kind`. Do not add a member name or GUID. Each field returns the raw value `Current`, the JSON type `Type`, the parameter constraint `Schema`, and `Editable` and `Reason`. Check these two capability fields before editing. Native property restrictions and the Blueprint context can make a field read-only. `CoverageComplete` stays `false`.

The following ten fields can be edited through `ModifyClassSettings`:

| Field | Input type | Purpose |
|------|----------|------|
| `DisplayName` | String | Blueprint display name. |
| `Description` | String | Blueprint description. |
| `Category` | String | Blueprint category. |
| `bRunConstructionScriptOnDrag` | Boolean | Construction script option when dragging an Actor. Applies only to Actor Blueprints. |
| `bRunConstructionScriptInSequencer` | Boolean | Construction script option in Sequencer. Applies only to Actor Blueprints. |
| `HideCategories` | String array | Categories to hide in the class Details panel. At most 1000 items, each at most 1024 characters. |
| `ShouldCookPropertyGuidsValue` | `"No"`, `"Yes"`, or `"Inherit"` | Cook policy for Blueprint property GUIDs. |
| `bGenerateAbstractClass` | Boolean | Whether to generate an abstract class. No related non-CDO instances may exist before the change. |
| `bDeprecate` | Boolean | Whether to deprecate the Blueprint. Limited by the parent class, child class declarations, and existing instances. |
| `CompileMode` | `"Default"`, `"Development"`, or `"FinalRelease"` | Native compile mode. The editor setting `bAllowExplicitImpureNodeDisabling` must be enabled. The tool does not change that setting. |

`bGenerateConstClass` and `BlueprintNamespace` return the actual values and the reason they are read-only. `NamespaceInventory` additionally gives the raw `BlueprintNamespace`, the sorted `ImportedNamespaces`, and the `ResolvedNamespace`, `DefaultImports`, and `ExplicitNonDefaultImports` derived from the current default settings. The derived values do not represent the actual import context of an open Blueprint editor. Namespace and imports cannot be written yet. For the parent class and interfaces, use `ReparentBlueprint`, `ManageInterface` (Action=Add), and `ManageInterface` (Action=Remove).

When a request includes abstract class, deprecation, or compile mode, you must use an exact path, and the target must already be loaded. An actual change also requires that the full dependencies are loaded and ready. Circular dependencies, unloaded related Blueprints, or an identity change after the preflight check block the write. Abstract class and deprecation changes reject related non-CDO instances, including derived instances, templates, and instances of the Skeleton or an associated old generated class. When the parent class is deprecated, you cannot change the deprecation option of the child class. The whole request is also rejected if a compile would change the own deprecation value of a child Blueprint you did not request to modify from false to true.

By default, a query may load the target asset. To avoid loading on entry, pass `bRequireLoaded: true` and use a full long package path or a Blueprint object path. The target must already be loaded and ready. Short names, fuzzy matches, and unloaded targets are rejected. For loaded class settings, the query itself does not compile, does not create a CDO, and does not read instance defaults. For example, when the asset is already loaded, you can call:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","Target":{"Kind":"ClassSettings"},"bRequireLoaded":true}
```

When you call `ModifyClassSettings`, pass `BlueprintPath` and at least one editable field directly. You do not need `Target`. Omitted fields keep their values. An empty string or empty array clears the corresponding content, and spaces and line breaks are saved as is. Boolean fields accept only JSON `true` or `false`. Unknown fields, wrong types, or any non-editable field reject the whole request. The tool does not apply only the valid fields.

Pass `bDryRun: true` to preview the fields and input values to be changed. It does not apply property changes, create a write transaction, or actively compile. A preview that contains only the original seven fields can still load the target. A request that contains abstract class, deprecation, or compile mode rejects an unloaded target. In the response, `bWouldChange` indicates whether a change would occur, and `ChangedFields` lists the fields that differ. The following example applies to an Actor Blueprint:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","bDryRun":true,"DisplayName":"Signal Receiver","bRunConstructionScriptOnDrag":false,"HideCategories":["Rendering","Input"],"ShouldCookPropertyGuidsValue":"Inherit"}
```

After you confirm the preview, set `bDryRun` to `false` or omit it, and submit the same fields. A request with identical values creates no transaction and does not compile. An actual change compiles the Blueprint but does not save the asset. To persist it, call `MZSH_SaveAssets`.

Native Undo/Redo restores the Blueprint's declared values. Generated-class metadata such as the display name and hidden categories is rebuilt at the next compile. To check these derived results, compile the Blueprint first.
