---
title: Manage Blueprint Components and Attachments
type: doc
slug: mcp-blueprint-components-and-inheritance
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/components-and-inheritance/
lang: en
translationKey: doc:mcp-blueprint:components-and-inheritance
sourceHash: 2f4a95b273ef10adb5e768b666084efcaaff0320c8dfeb77f175fc2b67b631c6
translationStatus: translated
generatedBodyHash: 80e58b7cb96e6925c7f74782ec5174d43521861d79e46356680b299132934932
docPage:
  work: mcp-blueprint
  group: features
  slug: components-and-inheritance
  order: 10
---

## Components and class defaults

Use `ReadComponents` to query components. The outer fields `BlueprintPath`, `Mode`, and `Args` are required. For `Mode=List`, `Args` accepts only `Offset` and `MaxResults`, and the local, native, and inherited SCS lists keep independent pagination. `Mode=Properties` also requires `ComponentName`, and you can supply the paired `DeclaringBlueprintPath` and `ComponentGuid`. Property values use UE text. The result returns a bounded comparison with the parent defaults and the status of the whole local override record.

Use `ManageComponent` for structural edits. The outer fields `BlueprintPath`, `Action`, and `Args` are required. For `Add`, `Args` uses `ComponentClass`, `ComponentName`, and an optional `ParentComponentName`. `Rename` and `Duplicate` use `ComponentName` and `NewName`. `Reparent` uses `ComponentName` and `NewParentName`. `Remove` and `SetRoot` use `ComponentName`. Property writes continue to use the separate `SetComponentProperties`.

Structural operations edit only local SCS components. When you add a component, specify the component class and a unique name. The attachment parent must be a SceneComponent. Renaming updates existing member references, and the new name must be unique. Removal promotes child components. It is rejected when references exist, when it cannot be restored safely, or when derived Blueprints are unverified. Reparenting cannot create a cycle. Use `SetRoot` for the actual local root component. `SetRoot` cannot replace an inherited or native root component. Duplication keeps the template properties and the original parent. The actual local root component cannot be duplicated. These operations do not save automatically.

Before you add, rename, duplicate, reparent, set the root of, change template properties of, or delete a component, read the current component hierarchy first. The class-defaults tools read or modify supported Blueprint defaults. They do not pass off instance values as class defaults.

## `SetComponentProperties`: edit the SCS template, not instances

First find the `ComponentName` with `ReadComponents` (Mode=List), then view the properties with `ReadComponents` (Mode=Properties). Pass `Properties` as a map of "property name → UE text value", for example `RelativeLocation: \"(X=0,Y=0,Z=50)\"`. When you modify an inherited SCS component, also copy the paired `DeclaringBlueprintPath` and `ComponentGuid`. An actual change creates an override only in the target Blueprint when needed. The ancestor template is not the write target.

Pass `ResetProperties` to restore the specified properties from the nearest verified parent template. For example, add `"ResetProperties":["RelativeLocation"]` to the inherited component identity parameters. Other property overrides are kept. Restoring a property does not require deleting the whole override record. On a normal compile, UE can drop records that are no longer needed. Reset is not supported for local SCS templates.

Both setters support `bDryRun:true`. It validates and previews `Changes`, and it does not create a transaction, handler, or template, compile, or save. At least one of `Properties` and `ResetProperties` must be non-empty. A property name cannot repeat or appear in both. Existing calls that pass only `Properties` still work. The inherited edit/Reset path does not support config properties, instanced subobjects, fixed arrays, native default subobjects, or templates that cannot be edited through inheritance. Dry-run for local templates and the CDO also does not support config properties and instanced subobjects. A dynamic array such as `ComponentTags` is used as one whole property with a UE text value.

The tool edits the target defaults. It does not actively propagate them to existing descendant defaults or placed instances. Normal UE notifications and compiles can still produce the editor's own related updates. After you turn off auto-compile, or after Undo/Redo makes the target dirty, compile normally and then call the inheritance query or edit. The tool does not save automatically. To write to disk, call `MZSH_SaveAssets` separately.

## `ReadComponents` (Mode=Properties): read inherited SCS templates

`ReadComponents` (Mode=List) returns an independently paginated `InheritedSCSComponents` list. Each row gives the declaring Blueprint `DeclaringBlueprintPath`, `ComponentGuid`, the component `Name`, the effective `TemplatePath`, and the source Blueprint `SourceBlueprintPath`. `TemplateSource` is `Declaration` or `Override`. When you read a child Blueprint, copy this declaration identity:

```json
{"BlueprintPath":"/Game/MyActorChild","Mode":"Properties","Args":{"ComponentName":"InheritedRoot","DeclaringBlueprintPath":"/Game/MyActorParent","ComponentGuid":"11111111-2222-3333-4444-555555555555"}}
```

Use the GUID that `ReadComponents` (Mode=List) actually returns. The two optional identity fields must be supplied as a pair. When you omit them, the tool still reads the local SCS template. An inherited read requires a successfully compiled target and a consistent ancestor chain. It returns the effective value from the nearest existing override or the original declaration, and states the source. When generated state is missing, the GUID is ambiguous, or the owner or template is inconsistent, it returns the reason, and you must fix it separately. The query does not create a CDO, handler, or override template. `SetComponentProperties` uses the same paired identity to select an inherited target.

`PropertyMetadata` returns a bounded `ParentDefaultValue`, `bDiffersFromParent`, `bCanReset`, and the reason Reset is unavailable. `ParentTemplatePath` marks the comparison source. `bHasLocalOverrideRecord` indicates whether the whole local record exists. Equal property values do not prove that the record does not exist. The result does not provide a per-property override flag.
