---
title: Create and Use Macros
type: doc
slug: mcp-blueprint-macros
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/macros/
lang: en
translationKey: doc:mcp-blueprint:macros
sourceHash: d6e5d8bbfb3648845e0c4b3304e59fb893afc317cfc596c93e301a1a8657ae8a
translationStatus: translated
generatedBodyHash: b1176edeaa238b07bb8b23aeca1abeabf01d912cc8096f1c25e2c0b1177e4fb9
docPage:
  work: mcp-blueprint
  group: features
  slug: macros
  order: 14
---

## Create and use macros

A macro graph is bounded by two nodes: Inputs and Outputs. The image below shows the local macro `ClampTime`. It takes the larger of the input value and 0 and outputs it, so the time never becomes negative.

![Local macro ClampTime](/media-occurrence/doc%3Amcp-blueprint%3Amacros%3Amedia%3A1)

In a function or event graph, a macro is called as a node, just like a function. The image below subtracts 1 from the remaining time in `OnSecond`, passes the result to the `Clamp Time` macro, and writes it back.

![Calling the Clamp Time macro in a function](/media-occurrence/doc%3Amcp-blueprint%3Amacros%3Amedia%3A2)

`ManageMacro` (Action=Details) edits the native input Tunnel metadata of a local macro in a successfully compiled regular Blueprint. First get the macro's `GraphGuid` with `GetGraphDetail`. Then call `GetBlueprintDetails` with `Target: {"Kind":"Macro","Name":"Relay","GraphGuid":"<returned GUID>"}` to see each property's raw `Current`, `Editable`, `Reason`, and `Impact`.

Call `ManageMacro` (Action=Details) with the same Target and pass the `Category`, `Tooltip`, `Keywords`, or `CompactTitle` strings you want to change. Omitted fields keep their values. Category, keywords, and compact title are trimmed of leading and trailing whitespace. An empty category restores the default Unreal category. An empty tooltip, keywords, or compact title clears only that field, and clearing the compact title keeps the separate keywords. Action search reads the native category, keywords, and tooltip and keeps name-based `SpawnerId` values. When the raw tooltip is empty, search results can show Unreal's default tooltip for macro instances. A substantive category change is rejected when a skeleton or inherited function has the same name. Unknown fields, null, stale identifiers, and requests with no substantive change are rejected. Regular Blueprint changes preserve existing graph identifiers, pins, and wires, and the Blueprint is compiled after the change. The tool does not change the signature or name. Save the asset explicitly.

A native macro library uses the same Target and the same four fields. `GetBlueprintDetails` returns the raw values and the editing capability. The library must have a valid GeneratedClass and a status of UpToDate, Warning, or Dirty. A missing class, an Error or Unknown status, or an in-progress compile is rejected before any write. If a new library has not generated a class yet, compile it explicitly first. A display edit keeps the library's existing status and preserves the content, status, and dirty state of consumers in the authoritative graphs (including nested subgraphs) of loaded assets. Unsupported Blueprint subclasses, custom macro-instance types, and unresolved related references are rejected. The operation does not load consumer packages that are not yet loaded.

A macro library display edit does not actively request a full Blueprint compile. Native editor Undo/Redo can regenerate the skeleton and leave the library Dirty. You can still keep editing the display fields in that state. `bCompilationRequired`, `AfterStatus`, and `bPackageDirty` report the asset state as it is. When an operation fails, `bContentRestored` and `bRollbackStateRestored` indicate content restoration and editor-state restoration respectively. The library can still be Dirty after content is restored, and the response is still an error. Call `MZSH_SaveAssets` explicitly to persist the library. Metadata operations do not modify or save consumers.

`CreateBlueprint` accepts an optional `BlueprintKind: "MacroLibrary"`. When omitted, it keeps regular Blueprint behavior. A macro library currently supports only valid native parent classes, such as `/Script/Engine.Actor` or `/Script/CoreUObject.Object`. A Blueprint-generated class is rejected as the parent.

For a new asset, call `CompileBlueprint` first, then call `ManageMacro` (Action=Create). Creation requires the current Blueprint to be compiled successfully, and it preserves existing graphs and links. Execution pins must be written explicitly as `TypeName: "exec"`. Omitting `Inputs` or `Outputs` does not add execution pins automatically. Data pins use the existing concrete-type syntax. Wildcard, by-reference, and const signatures are not supported.

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_MacroLibrary",
  "Action": "Create",
  "Args": {
    "MacroName": "Relay",
    "Inputs": [
      {
        "Name": "Enter",
        "TypeName": "exec"
      },
      {
        "Name": "Value",
        "TypeName": "int"
      }
    ],
    "Outputs": [
      {
        "Name": "Leave",
        "TypeName": "exec"
      },
      {
        "Name": "Result",
        "TypeName": "int"
      }
    ]
  }
}
```

The call returns `GraphGuid`, `EntryNodeGuid`, `ExitNodeGuid`, and the real pin details. Inputs correspond to the output pins of the entry Tunnel. Outputs correspond to the input pins of the exit Tunnel. Use `ApplyGraphPatch` to connect the logic inside the macro. `GetGraphDetail` also returns `GraphGuid`.

In the actual consuming graph, call `SearchGraphNodes` to get the exact macro `SpawnerId`, place and wire the node with `ApplyGraphPatch`, and then compile the consuming Blueprint. A macro in a regular Blueprint is used only in that Blueprint. Macro library availability follows the native parent class and the official ActionFilter. The existing graph-context checks reject self-recursion and the use of latent macros in functions. `ManageMacro` (Action=Create) only creates new macros. To edit an existing macro, see the lifecycle tools below. Save both the macro library and the consuming Blueprint explicitly with `MZSH_SaveAssets`.

## Modify, rename, and delete existing macros

Macros owned by a regular Blueprint and native macro libraries share the following workflow. First compile the declaring Blueprint and any loaded consumers. Then query `GetBlueprintDetails` with `Target: {"Kind":"Macro","Name":"Relay","GraphGuid":"<returned GUID>"}`. The returned `Inputs` and `Outputs` contain the declared `PinId`, the actual type, the default value, and a zero-based `Index`. Inputs correspond to the entry Tunnel, and outputs correspond to the exit Tunnel.

`ManageMacro` (Action=Signature) performs one `Operation` per call:

| Operation | Additional fields required |
|---|---|
| `AddInput`, `AddOutput` | `PinName`, `TypeName`; use `exec` for execution parameters and a concrete type for data parameters. |
| `RenamePin` | The current declared `PinId` and the new `PinName`. |
| `RemovePin` | The current declared `PinId`. |
| `ChangePinType` | The current declared `PinId` and `TypeName`. |
| `MovePin` | The current declared `PinId` and the final `NewIndex`; the order includes the execution parameters of the same Tunnel. |
| `SetPinDefault` | The `PinId` of the current data parameter declaration and an explicit string `DefaultValue`. |

For example, preview a parameter rename first:

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Macros",
  "Action": "Signature",
  "Args": {
    "Target": {
      "Kind": "Macro",
      "Name": "Relay",
      "GraphGuid": "<returned GUID>"
    },
    "Operation": "RenamePin",
    "PinId": "<PinId from Inputs>",
    "PinName": "Amount"
  }
}
```

The Rename, Signature, and Remove actions all default to `Args.bDryRun: true`. Check `Instances` and `AffectedBlueprints` in the preview. To apply the change, add `bDryRun: false` and `bApproveReferenceUpdates: true` to `Args`. A signature change accepts only the additional fields listed for that operation. Omitting `DefaultValue` does not set a default value. Removing a parameter or changing its type is rejected when wires exist inside the declaration or on instances. Disconnect them explicitly first, then submit. A type change resets default values according to native rules, so read the actual result after the change. Renaming a parameter and rebuilding update loaded instances. Unaffected wires and instance override default values are preserved. Unknown or unloaded references block the operation before any change.

`ManageMacro` (Action=Rename) uses the same Target and `NewName`. After success, continue to query or modify with the new `Name` and the original `GraphGuid`. For a macro library, the native redirect from the old name can be kept. `ManageMacro` (Action=Remove) uses the same Target. When instances exist, it returns a rejection along with the Blueprint, graph GUID, and node GUID of each instance. First remove all local and external instances explicitly and compile. Then preview and delete the declaration. Removing an instance itself changes execution semantics. The tool does not rebuild the execution chain and does not cascade-delete external nodes. The changes support normal Undo/Redo. When a related Blueprint needs compiling, compile it before the next edit. When finished, save the declaring Blueprint and the affected consumers explicitly.
