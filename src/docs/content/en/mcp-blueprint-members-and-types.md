---
title: Create and Modify Blueprint Functions
type: doc
slug: mcp-blueprint-members-and-types
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/members-and-types/
lang: en
translationKey: doc:mcp-blueprint:members-and-types
sourceHash: 955762d50319d091fad8aa98f810c306b738f139677b45fd96d746f3fc483e07
translationStatus: translated
generatedBodyHash: e10710ed0c060a8864f61227adad87f60166fc2092e45275b8985de3313636ee
docPage:
  work: mcp-blueprint
  group: features
  slug: members-and-types
  order: 5
---

- The function tools create and rename functions, apply supported signature changes, and safely remove user functions.

## `ManageFunction` (Action=Signature): function parameters are not ordinary node pins

> UE5.2–5.8 all support editing function signatures and function details (`ManageFunction` Signature and Details, including preview). On UE5.3–5.6, the tool rejects the request safely and returns `AssociationGap` before any write or transaction only when the parent class's internal handle is not yet resolved (the same applies on UE5.6 when remote object handles are enabled). The Blueprint stays unchanged. Creating, renaming, and removing functions are not affected.

Function parameters appear on the entry node on the left of the function graph and on the Return Node on the right. In the image below, `BuildResult` has a Boolean input `Won` and a struct output `Result`. To add, remove, or change these parameters, use Signature. Do not use `SetPinDefaults`.

![Parameters on the function entry and return nodes](/media-occurrence/doc%3Amcp-blueprint%3Amembers-and-types%3Amedia%3A1)

Use `GetGraphDetail` to find the function graph and the required Entry/Result identifiers. Do not use display names in place of these identifiers. Choose one operation: `AddInput`, `AddOutput`, `RenamePin`, `RemovePin`, `ChangePinType`, `MovePin`, `SetPinFlags`, or `SetPinDefault`. The default is `bDryRun=true`. To update references, you must set `bApproveReferenceUpdates=true`. Removing a parameter, changing its type, or setting its flags also requires `bAllowPotentialDataLoss=true`. The tool handles call sites that can be updated safely and attempts rollback on failure. It does not save automatically.

Use `Operation="MovePin"` to change a parameter's position within the input group or output group. Get the parameter `PinId` from the function Entry or Result in `GetGraphDetail`, then specify `NewIndex`, the zero-based position within that group after the move. For example, if the inputs are `[A, B, Depth]`, moving `A` to `NewIndex=2` gives `[B, Depth, A]`. Exec and self pins do not count toward the index. `ListBlueprintMembers` lists parameters by name. Its `DeclarationIndex` is the parameter's actual position in the signature.

Fill in the Blueprint path, function graph GUID, and declaration pin ID in the following request:

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Example",
  "FunctionName": "Evaluate",
  "FunctionGraphGuid": "<函数图 GUID>",
  "Operation": "MovePin",
  "PinId": "<Entry 或 Result 的 Pin GUID>",
  "NewIndex": 2
}
```

After you review the affected scope that the default dry-run returns, set `bDryRun=false` and `bApproveReferenceUpdates=true` in the same request to perform the move. Moving a parameter to its current position makes no change. `MovePin` does not accept rename, type, default value, or parameter flag changes, and it does not need potential-data-loss approval. The move preserves parameter identity, type, default value, flags, and connections. It updates ordinary calls in the same Blueprint, recursive calls, and supported external ordinary calls. Output parameters are reordered in sync across all matching Result declarations. Each Result keeps its own literals and pin identity. If the Result signatures are inconsistent, the move is rejected. You can undo or redo the move with normal Undo/Redo. Save the affected assets yourself afterward. When you use `MovePin`, start from the function declaration in the original base class. Loaded, fully compiled ordinary Blueprint derived classes are supported, including function graph overrides, descendants that only inherit the function, ordinary calls, and parent function calls. Directly editing an override graph is not supported. If the target function or any of its overrides is bound by CreateDelegate, the move is blocked. A stable delegate bound to a different function keeps its selected function and connections. Other signature operations still follow the existing derivation and override limits.

Use `Operation="SetPinFlags"` to change the reference and const flags of a parameter declaration. You must provide both Boolean values, `bIsReference` and `bIsConst`. Select an input with the Entry `PinId`, or select an output with the `PinId` of any Result. For outputs, all Results are synchronized by parameter name, and each keeps its own pin identity.

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Calculator",
  "FunctionName": "Evaluate",
  "FunctionGraphGuid": "<函数图 GUID>",
  "Operation": "SetPinFlags",
  "PinId": "<Entry 或 Result 的 Pin GUID>",
  "bIsReference": true,
  "bIsConst": true
}
```

Review the default dry-run first. Then, in the same request, set `bDryRun=false`, `bApproveReferenceUpdates=true`, and `bAllowPotentialDataLoss=true`. Changing the flags clears the declared default value of the selected parameter. When you save, UE may sync the pin's current default value back to the declaration, for example `0` for an integer output. If both flags already match the current values, the default value is not cleared and no transaction is created, but Apply still requires the approvals above. Explicit values and connections at call sites are not cleared by the approval. A writable ref input must be connected to a valid variable, because a literal alone does not compile. The tool rejects or rolls back changes that do not compile. It does not add a variable or rewire connections for you. If the native declaration forces const, a request that conflicts with `bIsConst=false` is rejected.

`SetPinFlags` does not accept `PinName`, `TypeName`, `NewIndex`, or `DefaultValue`. Other operations do not accept these two flag fields. Arrays may still be passed by reference implicitly even when the declared `bIsReference=false`. A raw ref declared on an output also does not guarantee a reference flag after compilation. After a successful change, you can use normal Undo/Redo. Save the affected assets yourself.

Use `Operation="SetPinDefault"` to change the declared default value of a function input parameter. Get the parameter's `PinId` from the Entry and explicitly provide the string `DefaultValue`. An empty string is allowed. To set the literals on the Result nodes for an output parameter, use `SetPinDefaults`.

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Example",
  "FunctionName": "Evaluate",
  "FunctionGraphGuid": "<GetGraphDetail 返回的 GraphGuid>",
  "Operation": "SetPinDefault",
  "PinId": "<Entry 中输入参数的 PinId>",
  "DefaultValue": "17"
}
```

Review the dry-run first, then add `bDryRun=false` and `bApproveReferenceUpdates=true` to apply. This operation does not need `bAllowPotentialDataLoss`. If the declaration string is already the same and the compile baseline is consistent, no transaction is created. Call sites that previously inherited the declared default take the new value, and explicit override values are kept. Connected parameters keep their connections, and the runtime value still comes from the connection. After success, save the affected assets yourself. The exact representation of empty values and struct text depends on Unreal's native parsing and the read-back after saving.

This operation does not accept `PinName`, `TypeName`, `NewIndex`, `bIsReference`, or `bIsConst`. Only ordinary non-reference inputs are supported. Containers, implicit references after compilation, hard object/Class/Interface types, soft Actor types, and exec parameters are rejected. A loaded native CreateDelegate binding must be provable, read-only, to have a stable signature, selector, and connections. A request that would repair or clear the binding selector is rejected before any change. Derived classes, overrides, and other incomplete-reference scenarios are still limited by the existing safety checks. Before the edit, a current, verifiable compile baseline must exist. If the related Blueprint shows a pending compile after Undo/Redo, compile normally first, then submit the new default value edit.

Function renames and signature changes analyze their impact first. If the tool meets an override, Delegate binding, derived class, or reference that it cannot handle safely, it rejects the operation and does not force the change.
When `ManageFunction` (Action=Rename) fails, the tool restores the operation with native Undo only if it can still confirm ownership of the transaction. `bRolledBack` means Undo succeeded. `bRollbackSnapshotRestored` means the structure and references were restored. `bRollbackStateRestored` additionally requires the restore compile to succeed. These fields do not guarantee that the package is restored to clean. When `bChanged=false`, the package may still be marked Dirty by native Undo or an editor refresh.

When both the content and the restore compile succeed, `RollbackPackageDirtyStates` returns `bDirtyBefore`, `bDirtyAfter`, and `bDirtyMatchesBefore` for each package. `bRollbackPackageDirtyStatesMatch` summarizes whether they all match. If they do not match, `RollbackDirtyStateNote` explains the difference. The tool does not clear Dirty and does not save automatically. If the content or compile is not restored, stop editing and check the returned errors and compile report.

Function renames use native Undo/Redo while the current plugin is loaded. After the plugin is unloaded or reloaded, the refresh of call references in existing history is not guaranteed.

## Modify local function display, editor, and declaration properties

The function `Inputs` and `Outputs` from `ListBlueprintMembers` are still returned in alphabetical order by name. Each function parameter additionally includes `DeclarationIndex` (the zero-based index in the declaration array of the entry or result terminal that owns it), `bIsReference`, and `bIsConst`. The index belongs to each terminal. It is not a unique index across the whole function. `bIsReference` and `bIsConst` are the declared raw values. When `bCompiledFlagsKnown=true`, the response also returns `bCompiledReference`, `bCompiledConst`, and `bCompiledOutParm` for the currently owned compiled function. When they are unavailable, only `bCompiledFlagsKnown=false` is returned, and unknown flags are not written as false. The query does not trigger a compile. Compile the Blueprint normally first, then read. A reference input may also carry OutParm, and it still belongs to the logical input group. The existing pagination, the 16-pin signature limit, and the default value truncation rules remain in effect. For CustomEvent and EventDispatcher, the inputs also return the declaration `PinId`, `DeclarationIndex`, and the stable identity `Target`, which you use with the [signal lifecycle tools](/en/works/mcp-blueprint/docs/events-dispatchers/).

Call `ListBlueprintMembers` with `MemberKind: "Function"`, and put the function's `Name` and `FunctionGraphGuid` in a `Target` of `Kind: "Function"`. `NodeGuid` identifies the entry node. It cannot replace the graph GUID. First call `GetBlueprintDetails` with the same Target to see the available properties and editing limits. Then call `ManageFunction` (Action=Details):

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"Function","Name":"SendSignal","FunctionGraphGuid":"<ListBlueprintMembers 返回的 FunctionGraphGuid>"},"DisplayName":"Send Signal","Tooltip":"Sends the current payload.","Category":"Signals","Keywords":"payload emit","CompactTitle":"SEND","bCallInEditor":true,"bDeprecated":false,"DeprecationMessage":""}
```

`DisplayName` changes the call node title. `Tooltip` provides the function tooltip. `Category` controls the menu category. `Keywords` helps action search. `CompactTitle` sets the compact call node title. `bCallInEditor` only declares that the function can be called from the editor. It does not execute the function. `bDeprecated` marks the function as deprecated, and when it is enabled, `DeprecationMessage` provides a suggested replacement. You can call `SearchGraphNodes` with the new display name, category, or keywords to find the call action.

Omitted fields keep their original values. Empty text clears the corresponding content, and an empty `Category` restores the Unreal default category. Leading and trailing whitespace is trimmed from the category, keywords, and compact title. Clearing `CompactTitle` restores the normal call title and keeps the keywords. A deprecated function appears in action search only after you enable the setting that shows deprecated functions in the Blueprint Editor (`bExposeDeprecatedFunctions`). When you only change the display and editor properties above, the tool keeps its existing direct-apply behavior, and a request with no actual change is rejected. Override/interface implementation, RepNotify, construction, and other protected functions are read-only.

The declaration fields are the JSON Boolean values `bPure`, `bConst`, and `bExec`, and `Access: "Public" | "Protected" | "Private"`. A request that contains any declaration field is preview-only by default. It can also be submitted together with display properties. After you confirm the impact, add `bDryRun: false` and `bApproveReferenceUpdates: true` to apply. A declaration request that is identical to the current state returns `bNoOp: true` and does not modify or compile anything. For example, first preview making a function Pure:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"Function","Name":"CalculateScore","FunctionGraphGuid":"<ListBlueprintMembers 返回的 FunctionGraphGuid>"},"bPure":true}
```

When you change a function from non-Pure to Pure, Unreal's native logic bypasses the execution pins on supported ordinary call chains, and data connections stay unchanged. The reverse change is rejected before any write if connected data outputs remain and there is no provable execution position, so connect the execution path explicitly first. A function that is the target of `CreateDelegate` cannot be set to Pure. An access level also cannot make an existing call, or the owning context of a target delegate, lose access. Const is validated by the native compiler, and changing Const is not supported for static functions. Exec controls whether the function qualifies as a native command call. The tool itself does not execute the function. After a successful apply, save with `MZSH_SaveAssets`. Parameter signatures and RPC declarations still use their dedicated tools.
