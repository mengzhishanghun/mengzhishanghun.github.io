---
title: Interfaces and Function Libraries
type: doc
slug: mcp-blueprint-interfaces
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/interfaces/
lang: en
translationKey: doc:mcp-blueprint:interfaces
sourceHash: 760ff58660086bc6d87258927870c6b66c30d0ac7a1cf42fae8b2a2f7dda56c6
translationStatus: translated
generatedBodyHash: ae32ebeca91cdfbd55e61436a346a2945cf97b5bad03aca11222f62752e67b0c
docPage:
  work: mcp-blueprint
  group: features
  slug: interfaces
  order: 7
---

## Create interfaces and function libraries

You can tell the AI: "Create a damage interface, add a query function with a return value to it, and then have the character Blueprint implement this interface."

To create an interface with `CreateBlueprint`, pass `BlueprintKind="Interface"`. The parent class is fixed to `/Script/CoreUObject.Interface`. To create a function library, use `BlueprintKind="FunctionLibrary"`. The parent class is fixed to `/Script/Engine.BlueprintFunctionLibrary`. Then add functions with `ManageFunction` (Action=Create). UE creates functions in a function library as static functions. For interface implementation and message calls, keep using `ManageInterface` (Action=Add), `Action="Create"` of `ManageFunction`, `Args.OverrideParentFunction`, `SearchGraphNodes`, and `ApplyGraphPatch`. Finally, explicitly call `MZSH_SaveAssets` to save the interface, the function library, and the consuming Blueprints. Asset creation itself does not support deleting the asset through Undo. Later declaration and graph edits use their own native transactions.

The image below shows `GradeFor` in the function library `BPFL_Temple`. It takes a score, records the grade in the local variable `G`, and returns it. Other Blueprints can call this function directly without a target object.

![GradeFor function in a function library](/media-occurrence/doc%3Amcp-blueprint%3Ainterfaces%3Amedia%3A1)

After a Blueprint implements an interface, the interface functions with return values appear in the Blueprint's function list. You can edit their graphs like ordinary functions. The image below shows `Interact` implemented by `BP_Interactable`, which returns directly by default.

![Implemented interface function Interact](/media-occurrence/doc%3Amcp-blueprint%3Ainterfaces%3Amedia%3A2)

To remove an interface that the current Blueprint implements directly, first copy the full interface class path from `Interfaces` in `GetBlueprintOverview`, then call `ManageInterface` (Action=Remove):

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","Action":"Remove","Args":{"InterfacePath":"/Game/Interfaces/BPI_Signal.BPI_Signal_C"}}
```

The tool keeps the interface function bodies, converts implemented interface events into local Custom Events that keep their wires, and compiles the change. After removal, interface messages are no longer dispatched to this Blueprint. The kept functions and events can be called as local implementations. To change an inherited interface, go to the parent Blueprint that declares it. Short names and non-interface class paths are rejected. If the target interface is no longer in the current Blueprint, it returns no change. This operation only provides the keep-implementation-body mode and does not save the asset. Call `MZSH_SaveAssets` when you need to persist it.
