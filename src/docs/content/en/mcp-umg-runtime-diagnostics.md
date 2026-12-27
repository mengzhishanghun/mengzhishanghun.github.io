---
title: Inspect Runtime Instances and Interaction
type: doc
slug: mcp-umg-runtime-diagnostics
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:runtime-diagnostics
sourceHash: 7a656f30b91e316ceebb5ec7a0deda9dc3eeea02c13294f69b394c6ce496ff8c
translationStatus: translated
generatedBodyHash: f73ee0b8a3ff1316e15eb110625ea5151a2370757e212092becec13610fc48ae
docPage:
  work: mcp-umg
  group: features
  slug: runtime-diagnostics
  order: 19
description: List UMG widget instances in PIE or a running game, read their live state, and operate text inputs, lists, and combo boxes. Interaction tools need UE 5.6 to 5.9.
---

Inspect existing UI, and operate on input, lists, and dropdowns.

**Supported versions**: Input, lists, dropdowns, and operation query and cancel require UE 5.6–5.9. Basic reads in `ListRuntimeWidgets` and `InspectWidgetRuntime` support UE 5.2–5.9 and follow [Version and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/).

**Notes**: An existing runtime instance and a valid session token are required. The list hierarchy is an observation result. ComboBox support is limited to ComboBoxString, and the popup must be closed before selecting and the callback restrictions must be followed.

**Before you start**: The target page is already displayed in a PIE/Game session of the editor that has MCPUMG loaded. Opening only the WBP designer does not give you a runtime instance.

## Steps

1. Tell the AI the WBP path, list the instances, and confirm the target window and player.
2. Read the live state first, then specify the input, selection, or scrolling. Use a new RequestId for each new action.
3. When an OperationId is returned, query the final state. After a PIE restart or a widget rebuild, get the instance token again.

> Find the runtime instance of /Game/UI/WBP_Inventory and show a snapshot of ItemList and the current selection. Perform the selection after I choose an entry; do not send clicks or change the runtime state for now.

**Result**: You get the live state, or perform input, selection, expansion, and scrolling on the specified instance. The WBP is not saved.

| Tool | Description | Parameters |
|------|------|------|
| `ListRuntimeWidgets` | Issues short-lived tokens for running widget instances of the same class | Required: `BlueprintPath`. Optional: `Offset`, `MaxItems`. |
| `InspectWidgetRuntime` | Reads a named running widget or a paginated WidgetTree | Required: `RuntimeInstanceToken`. Optional: `WidgetName`, `Offset`, `MaxItems`. |
| `GetRuntimeOperation` | Queries the progress and result of a runtime operation | Required: `OperationId`. |
| `CancelRuntimeOperation` | Requests cancellation of a runtime operation that has not finished | Required: `OperationId`. |
| `InteractWithWidget` | Sends scoped click, wheel, text, drag, drag-and-drop, or navigation input to a running widget | Required: `RuntimeInstanceToken`, `WidgetName`, `Action`, `RequestId`. Optional: `Text`, `Direction`, `Device`, `DropWidgetName`, `WheelDelta`, `EndX`, `EndY`. |
| `ControlWidgetList` | Views or modifies the selection, expansion, and scrolling of a running list | Required: `RuntimeInstanceToken`, `ListName`, `Action`. Optional: `IncludeHierarchy`, `RequestId`, `ItemToken`, `TargetWidgetName`. |
| `ControlWidgetComboBox` | Reads ComboBoxString options and selection state, or natively selects an option while the popup is closed; callback restrictions must be followed | Required: `RuntimeInstanceToken`, `WidgetName`, `Action`. Optional: `Offset`, `Limit`, `RequestId`, `OptionText`, `OptionIndex`. |

## Runtime Instances and Reading

These tools operate on existing PIE/Game `UUserWidget` instances. Run the target page first, then use the `BlueprintPath` of `ListRuntimeWidgets` to find instances. The returned `Instances[].RuntimeInstanceToken` is bound to the current widget, World, session, and local player. After a PIE restart or a widget rebuild, get the token again. Read-only tools that accept `InstanceIndex` can still locate an instance by index; tools that require a runtime token cannot use an index instead. The token is for locating, not for authentication.

```json
{"BlueprintPath":"/Game/UI/WBP_Inventory","Offset":0,"MaxItems":32}
```

`InspectWidgetRuntime` uses `RuntimeInstanceToken` to read a named child widget (`WidgetName`), or uses `Offset` and `MaxItems` to read the running WidgetTree page by page. `MaxItems` defaults to 100 and is at most 200. Before any actual input operation, check the target widget and the window state.

## Input, Lists, and Operation IDs

`InteractWithWidget` requires `RuntimeInstanceToken`, the exact `WidgetName`, `Action`, and a caller-generated `RequestId`. `Action` is `Click`, `Wheel`, `Text`, `Drag`, `DragDrop`, or `Navigate`. Provide, as needed, `WheelDelta`, `Text`, the normalized end point `EndX`/`EndY`, `DropWidgetName`, or `Direction` with an optional `Device`. Text is limited to 1–128 printable BMP characters. This tool does not provide IME, control character, or clipboard input. Input acts on the target runtime window, so confirm before executing that it is exactly the page you want to operate on.

`ControlWidgetList` requires `RuntimeInstanceToken`, `ListName`, and `Action`. First use `Action: "Snapshot"` to get the `ItemToken` of list items. You can then use `Select`, `AddSelection`, `Deselect`, `ClearSelection`, `ScrollIntoView`, `Expand`, or `Collapse`, or, for a ScrollBox, `ScrollWidgetIntoView` with `TargetWidgetName`. Except for `Snapshot`, modifying actions require a `RequestId`. Item actions on ListView/TileView/TreeView require an `ItemToken` from the snapshot, except for `Snapshot` and `ClearSelection`. `ScrollWidgetIntoView` on a ScrollBox uses `TargetWidgetName` and does not need an ItemToken.

The default TreeView snapshot contains the root items and the child items that correspond to the currently generated entries. The `Index` of a root item keeps the root list index; child items have `Index: -1` and `IdentitySource: "GeneratedEntry"`. Expand the parent first, wait for the page to refresh, then take a Snapshot, and you can select, scroll, expand, or collapse the generated child items. After a child item scrolls out of the generated range, is recycled by collapsing, or is removed, the old token may become invalid and you need to take a new snapshot. During a refresh, you cannot operate on child items using the old entry mapping. When `GeneratedItemsStatus: "RefreshPending"`, the snapshot provides only root items. Hidden and ungenerated child items and the parent-child relationships remain unknown, and `TreeHierarchy` returns `Unknown`. Snapshot does not proactively expand the tree or call child getters.

To read the hierarchy of collapsed, ungenerated entries, add the boolean parameter `IncludeHierarchy: true` to the TreeView `Snapshot` request. The default is `false`. ListView and TileView do not support enabling it, and other Actions do not accept this field. The read synchronously calls the tree's child getter. It does not proactively expand the tree, select entries, or generate UI.

```json
{"RuntimeInstanceToken":"<token>","ListName":"QuestTree","Action":"Snapshot","IncludeHierarchy":true}
```

On success, `TreeHierarchy` is `ObservedTraversal`, and `Hierarchy` contains `Scope: "ProviderReturnedItems"`, `Consistency: "ObservedTraversal"`, `Complete: true`, the ordered `RootIds`, and `Nodes`. Each node provides `NodeId`, `ParentId`, `ChildIds`, `ChildIndex`, `Depth`, `ItemName`, and `ItemClass`. For a root, `ParentId` is null and `Depth` is 0, and the `ChildIndex` of a root indicates the order of the root list. Child order follows the order returned by the getter. `NodeId` identifies a node only within this result and cannot be used as an `ItemToken` for selection, expansion, or other operations. The identity scope of `Items` is still the root items and the currently generated entries.

The getter should return child items following the usual read-only query convention. The result describes the hierarchy observed during this traversal and does not guarantee an atomic state of the whole tree at a single moment. It reads at most 2048 unique nodes and a depth of 64. An empty item, an invalid item, a cycle, a duplicate node, or multiple parents causes a failure. The traversal has a time budget of about 100 ms, checked before and after child queries and while processing nodes. A single query that is already running cannot be interrupted, so the request is not guaranteed to finish within that limit. A change to the token, the widget tree, the target list, the root order, or the cached Slate identity during the read, as well as a re-entrant read, terminates the request. A failure does not issue a new ItemToken. The read-only convention of the getter is upheld by the project implementation.

## Runtime Navigation

`Navigate` supports native Wrap cyclic navigation and Custom navigation. The directions include `Next`, `Previous`, and up, down, left, and right, and `Device` can be `Keyboard` or `Gamepad`. The target must be within the original widget tree and original window of the token. The cycle range of Wrap is determined by the navigation rules actually in effect. Directional-key Wrap requires the static rules to agree with the boundary determined by this callback, and the source path must not contain navigation simulation metadata; if these conditions are not met, the request is rejected.

The Custom business delegate and its bound objects must remain valid from the start of the call until native UMG finishes converting the return value, and a non-null returned `UWidget` must also remain valid during that period. Destroying these objects or invalidating them through GC during this process is not supported. The delegate is called only once. The target must be visible, enabled, and focusable. If it returns null, or the target does not satisfy the original tree, original window, or the focus conditions above, the operation fails and does not fall back to automatic navigation. CustomBoundary and hardware/CommonUI input handling are not supported. Replacing the tree, rebuilding Slate, changing the source path or the expected focus, or revoking the token inside the callback makes the operation fail or become invalid, and clears the virtual focus of this tool.

## Querying and Cancelling Operations

Use a new `RequestId` for each new action. Reuse one only when retrying exactly the same request. Reuse with conflicting parameters is rejected. For tools that return an `OperationId` after starting, you can use `GetRuntimeOperation` to query `Status`, `Data`, and errors. The status can be `Pending`, `Completed`, `Failed`, `Cancelled`, `TimedOut`, or `Invalidated`; an expired or unknown ID returns `Unknown`. `CancelRuntimeOperation` accepts only an `OperationId` that is still pending. Cancellation may still need cleanup, and `bCleanupPending` indicates that the final state has not been confirmed yet; keep querying until it ends. Completed results are kept only briefly, so do not treat an `OperationId` as a permanent record.

## ComboBoxString

`ControlWidgetComboBox` supports only a running `UComboBoxString`. Pass `RuntimeInstanceToken`, `WidgetName`, and `Action: "Snapshot"` to read the options, `OptionCount`, `SelectedText`, `SelectedIndex`, and `IsOpen`. `Offset` defaults to 0, and `Limit` defaults to 64 with a maximum of 128. Use `NextOffset` and `bHasMore` to page. The text of options and of the current selection is returned up to 4096 characters, with a corresponding flag when truncated. Snapshot does not create Slate and does not open or close the popup.

```json
{"RuntimeInstanceToken":"<token>","WidgetName":"BallType","Action":"Snapshot","Offset":0,"Limit":32}
```

`Select` must provide a `RequestId` and provide only one of `OptionText` or `OptionIndex`. Text is matched exactly, case-sensitive, and duplicate text is rejected. The index must be a non-negative integer. Select requires the popup to be closed both at request time and at execution time. If it is open, `PopupOpen` is returned, and the tool does not close it for the caller. Selecting the same item returns `NoChange` and does not broadcast again. A transition between the same label at a different index, including labels that differ only in case, is not supported. Clearing the current selection and then reselecting the original label may also cause the native string equality check to skip the delegate; the tool rejects such transitions before the call. If the options change after queuing, read the Snapshot again and use a new `RequestId`. Select processes at most 2048 options, at most 4096 characters per option, and at most 65536 characters in total; anything over a limit is rejected.

```json
{"RuntimeInstanceToken":"<token>","WidgetName":"BallType","Action":"Select","RequestId":"choose-butterfly-1","OptionText":"蝴蝶"}
```

Before calling Select, confirm that your callbacks meet the following prerequisites. Synchronous `FieldNotify` callbacks must not re-entrantly modify the current selection or the options. Selection and content-generation callbacks must not directly or indirectly clear the options, destroy or rebuild the owning instance or the target widget, or release or rebuild its Slate resources. These scenarios are not supported. The plugin cannot preflight arbitrary callbacks and cannot guarantee that a native call that violates the prerequisites returns safely. Within these prerequisites, an ordinary `OnSelectionChanged` can change or clear the current selection, and the tool reports the result according to the actual state after a safe return.

`CallbackContract` in the result repeats these prerequisites. `Backend: "NativeUMG"` and `SelectionType: "Direct"` indicate a native semantic selection and do not represent a mouse click or a Slate popup click. The tool does not inject global input and operates only within the selected instance and window. Use `GetRuntimeOperation` to query the final result. Preflight state errors are also recorded in the operation. `bNativeCallIssued` only means that the native call was issued. If a callback changes the final state or invalidates the token, the selection is not reported as successful, the delegate is not retried, and business side effects are not rolled back. Runtime selection has no Undo.


Runtime operations do not save the Widget Blueprint and cannot be reverted with an asset-editing-style Undo.
