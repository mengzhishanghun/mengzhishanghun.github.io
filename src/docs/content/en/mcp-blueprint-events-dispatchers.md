---
title: Add Events and Manage Event Dispatchers
type: doc
slug: mcp-blueprint-events-dispatchers
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/events-dispatchers/
lang: en
translationKey: doc:mcp-blueprint:events-dispatchers
sourceHash: 37cba4d3a6e98f86a7817ed094e9f6779be0c98fbd2dbd2ab34976ce5588ece6
translationStatus: translated
generatedBodyHash: f9fb3a9b2630b87e11f9ac2db1873ea4d87775bf0da4898be62fa97a14c73636
docPage:
  work: mcp-blueprint
  group: features
  slug: events-dispatchers
  order: 6
---

## Connect an Event Dispatcher

First declare the dispatcher with `ManageSignal` (Action=Create, Kind=EventDispatcher). For example, `OnSignal` with the input `Payload:int`. Then call `SearchGraphNodes` with the target `BlueprintPath`, `GraphName`, and `Query="OnSignal"` to get the real nodes and pins.

- `Bind`: Adds a receiving event.
- `Call`: Broadcasts the input parameters and calls all bound receiving events.
- `Unbind`: Removes the specified receiving event.
- `UnbindAll`: Removes all receiving events of the dispatcher.

In the image below, after the `Ignite` function lights the brazier, a `Call On Lit` node broadcasts the `OnLit` dispatcher and passes the brazier itself out as the `Which` parameter.

![Calling the OnLit dispatcher](/media-occurrence/doc%3Amcp-blueprint%3Aevents-dispatchers%3Amedia%3A1)

Use `ManageSignal` (Action=Create, Kind=CustomEvent) to create a receiving event with the same input signature, then use `ApplyGraphPatch` to create the nodes that the search returned. Connect the receiving event's `@<NodeGuid>.OutputDelegate` to the `Delegate` pin of Bind or Unbind. Connect the `then` of the initiating event to the `execute` of Bind, then connect the `then` of Bind to the `execute` of Call. You can set the `Payload` of Call through `PinDefaults`, or connect a data source. When you finish, use `GetGraphDetail` to check the connections and the compile result, and save with `MZSH_SaveAssets`.

`Assign` creates the dispatcher node and a Custom Event with a matching signature, and connects the delegate pin automatically. It adds a receiving event and keeps existing bindings. To connect the event body in the same `ApplyGraphPatch`, specify `EventTempId` in the Assign node object, for example `{"TempId":"assign","SpawnerId":"<搜索返回的 Assign ID>","EventTempId":"receive"}`. Then use `receive.then` to connect the event body's execution input, and `receive.Payload` to connect the data input. `EventTempId` shares one unique namespace with the `TempId` of all nodes. The result `NodeGuids` returns both aliases, and `CreatedNodeCount` includes the companion event. The companion event is also created if you do not specify an alias. Assign requires a graph that supports events. It cannot be placed in a function graph or a macro graph.

To use an existing function or Custom Event as the receiver, search for `Query="CreateDelegate"` and use the returned `Native:K2Node_CreateDelegate` ID to create a Create Event node. Fill in the required `DelegateTarget` in that node object:

- Function: `{"Kind":"Function","Name":"ExistingHandler","FunctionGraphGuid":"<ListBlueprintMembers 返回的 FunctionGraphGuid>"}`.
- Custom Event: `{"Kind":"CustomEvent","NodeGuid":"<已有 Custom Event 的 NodeGuid>"}`.

The target must be an existing handler function or event in the current Blueprint itself, with a compatible signature. Connect the `OutputDelegate` of Create Event to the `Delegate` of Bind or Unbind. If you need an object connection, provide it in the same Patch as well. The tool selects the target and checks the signature after it completes the connection. On failure, it may keep the Patch's changes, including the companion event of Assign. To discard the changes, use native Undo. The target is identified by a stable GUID. When the GUID becomes invalid, the tool does not fall back to a target with the same name.

These five dispatcher operations support scalar dispatchers declared by the target Blueprint itself. The `Delegate:<操作>:self:<声明GUID>` identifier stays stable after compilation and saving. Recreating a dispatcher with the same name after deletion produces a new GUID, and the old identifier is rejected, so search again. Node creation still does not support inherited or cross-Blueprint targets. For the signature and rename operations on existing local declarations, see the next section.

## Modify, rename, and delete signals

First call `ListBlueprintMembers` with `MemberKind: "CustomEvent"` or `"EventDispatcher"` to find the declaration, and copy the returned `Target`. A custom event uses `{"Kind":"CustomEvent","NodeGuid":"<返回的 NodeGuid>"}`. A dispatcher uses `{"Kind":"EventDispatcher","Name":"OnSignal","DeclarationGuid":"<返回的声明 GUID>"}`. Parameter edits use the current `PinId` from `Inputs`. After a change, read again. Do not use names in place of GUIDs.

The outer Kind of `ManageSignal` selects CustomEvent or EventDispatcher, with Action=Signature. Put the original Target, Operation, PinId, and the fields to change into Args. Run one operation at a time:

| Operation | Parameters | Purpose |
|---|---|---|
| `AddInput` | `PinName`, `TypeName`, optional `DefaultValue` | Adds an input. |
| `RenamePin` | `PinId`, `PinName` | Renames a parameter and keeps compatible connections. |
| `RemovePin` | `PinId` | Removes an unconnected input. |
| `ChangePinType` | `PinId`, `TypeName`, optional `DefaultValue` | Changes the type of an unconnected input. |
| `SetPinDefault` | `PinId`, explicit string `DefaultValue` | Sets the declared default value. |
| `MovePin` | `PinId`, zero-based `NewIndex` | Changes the declaration order. |

For example, preview a default value change on a local event:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","Kind":"CustomEvent","Action":"Signature","Args":{"Target":{"Kind":"CustomEvent","NodeGuid":"<返回的 NodeGuid>"},"Operation":"SetPinDefault","PinId":"<Inputs 返回的 PinId>","DefaultValue":"23"}}
```

After you check the returned `References` and `AffectedBlueprints`, add `bDryRun: false` and `bApproveReferenceUpdates: true` to `Args` of the same request to apply. Explicit overrides at existing call sites are kept. Connected inputs still take their value from the connection. Before you remove a pin or change its type, explicitly disconnect the related connections on the declaration, the calls, and the companion events, including split sub-pins. A signature change that is incompatible with an existing CreateDelegate handler is rejected, and the tool does not modify the handler's signature.

The hard object, class, and interface inputs of a CustomEvent accept only an empty declared default value, because a newly created Call node does not inherit non-empty values of these types. This limit covers `AddInput`, `ChangePinType` (including omitting the default value and so keeping the old non-empty value), and `SetPinDefault`. To clear the value, explicitly pass `DefaultValue: ""`. Set the object value on a specific Call node with `SetPinDefaults`. Other supported CustomEvent types can still use non-empty declared default values. For an EventDispatcher, `AddInput` and `ChangePinType` accept only an omitted or empty default value, and `SetPinDefault` must pass `DefaultValue: ""`. Non-empty values such as `"0"` and `"false"` are also rejected. When you change a type and the old default value that would carry over is non-empty, explicitly pass an empty string. A default value that you can read in a dispatcher declaration does not mean that Call nodes inherit it. Set other call values on the specific Call node with the existing `SetPinDefaults`.

The `Args` of `ManageSignal` (Action=Rename) use the same `Target` and `NewName`. The outer `Kind` matches `Target.Kind`, and the default is preview. After a dispatcher is renamed, it keeps its original `DeclarationGuid`, and the next request uses the new `Name`. A CustomEvent keeps its `NodeGuid`. The tool updates exact loaded call and binding references and keeps the original handler identity. Receiving events that are inherited, overridden, interface implementations, or driven directly by a delegate signature cannot be modified here.

To delete a CustomEvent, call `ManageSignal` (Action=Remove, Kind=CustomEvent) with the same Target. As before, preview first, then approve and apply. To delete a dispatcher, use `ManageSignal` (Action=Remove, Kind=EventDispatcher) and pass `DispatcherName` in `Args`. You can add `DeclarationGuid` to prevent a mismatch if a dispatcher with the same name was recreated. This tool performs the safe delete directly. Both reject a declaration that still has real calls or bindings, so first remove those references explicitly with `ApplyGraphPatch`. Unknown or unloaded references block the change. The tool does not cascade-delete external nodes and does not rewire execution chains automatically. Normal Undo/Redo is supported. When you finish, explicitly save the declaration and the affected assets with `MZSH_SaveAssets`.

## Modify custom event properties and RPCs

Get the event's `NodeGuid` from `ManageSignal` (Action=Create, Kind=CustomEvent) or `GetGraphDetail`. Use the same `Target` to call `GetBlueprintDetails` and `ManageSignal` (Action=Details, Kind=CustomEvent). For example, declare a local event as a reliable server RPC:

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Player",
  "Kind": "CustomEvent",
  "Action": "Details",
  "Args": {
    "Target": {
      "Kind": "CustomEvent",
      "NodeGuid": "<事件的 NodeGuid>"
    },
    "Replication": "Server",
    "bReliable": true
  }
}
```

`Replication` accepts `None`, `Server`, `Client`, or `Multicast`. `None` disables the RPC. When `bReliable` is not passed, it keeps the reliable bit saved in the declaration, and the bit has no effect in a non-RPC mode. When you explicitly set or clear `bReliable`, the final mode must be an RPC, and you can specify the mode in the same request. `Current` in Details shows the saved values, and `Effective` shows the RPC and reliable bit currently in effect.

`bCallInEditor` controls whether the declaration can be called from the editor. The tool does not execute the event. `bDeprecated` marks the event as deprecated, and `DeprecationMessage` stores the deprecation note. An empty string clears the note. Booleans must use JSON `true`/`false`. Omitted fields keep their original values, and a request for the same state reports no change. Only editable events that belong to the Blueprint itself and compile successfully are supported. Overrides, interface implementations, and receiving events bound to a dispatcher are rejected. When you finish, save with `MZSH_SaveAssets`. These settings do not change the Actor's replication switch. For networked play, you must still configure Actor replication, ownership, and the calling side.
