---
title: Edit Blueprint Nodes, Connections, and Layout
type: doc
slug: mcp-blueprint-graphs
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/graphs/
lang: en
translationKey: doc:mcp-blueprint:graphs
sourceHash: aea3eda9d44a2fde7ac619adf6c60f6ec1cdaa5262043fddc9f220f8775d7e1c
translationStatus: translated
generatedBodyHash: 4986ae0a7aab6e914b71c99649a0a1695f751cbfd2eb6fca0038637c5a3eb460
docPage:
  work: mcp-blueprint
  group: features
  slug: graphs
  order: 2
---

## Find assets and graphs

- Use `ListBlueprints` to find assets page by page.
- Use `GetBlueprintOverview` to see graphs, variables, functions, components, interfaces, and the parent class.
- Use `ListBlueprintMembers` to see functions, custom events, event dispatchers, and local variables.
- Use `GetGraphDetail` to see nodes, pins, defaults, wires, and layout.
- Use `CompileBlueprint` to see editor diagnostics.

Use the asset path returned by the plugin. Page through large graphs so that a single call does not return too much content.

## Add graph logic safely

Search with Unreal's English action names, such as `Branch`, `For Loop`, `For Each Loop`, `Switch on Int`, `Switch on Name`, `Switch on String`, `Add`, `Subtract`, `Multiply`, or `Divide`. For comparison operators, you can search with `Greater`, `GreaterEqual`, `Less`, `LessEqual`, `EqualEqual`, or `NotEqual`, or with the symbols `>`, `>=`, `<`, `<=`, `==`, and `!=`. Outputs such as the returned `Operator:Greater` are bool, and the types of A and B are determined by the wires in the same patch. You can also search for function nodes by internal function name, for example `Conv_IntToDouble`.

`ApplyGraphPatch` supports:

- `Nodes` with temporary IDs and Action Registry `SpawnerId` values.
- `Connections` and `Disconnections`.
- `RemoveNodes`, addressed by node identifiers.
- `MoveNodes`, addressed by node identifiers and graph coordinates.
- Optional `PinDefaults`, `PromotedType`, layout scope, and layout style.

Creating, connecting, disconnecting, deleting, and moving together allow at most 60 operations. New nodes use temporary IDs. Existing nodes use `@<NodeGuid>`. The preview may state that Action Registry nodes, dynamically generated pins, type promotion, or the final layout can only be confirmed after the patch is actually applied. For ordinary edits, use the default Auto layout. Specify coordinates or `LayoutScope=None` only when you explicitly need fixed positions.

The whole patch uses a native UE transaction. If execution or compilation fails, the tool first ends the transaction, then checks the transaction ID and context at the top of the Undo stack, and undoes only this change. If it cannot confirm that the transaction belongs to this call, it does not undo and returns a clear error. Successful operations still support native Undo/Redo.

Beginning a write transaction clears the existing Redo history, following native UE rules. A failure rollback uses native `Undo(false)` and also removes the Redo record of the failed operation, so you cannot redo the failed operation. In the normal buffered state, your edits from before the call stay in the Undo history, and a later manual undo handles those earlier edits normally. As with other native edit operations, when the Undo buffer exceeds its memory budget, beginning a transaction may evict old records (including the previous edit), and a failure rollback cannot restore records that were already evicted.

Ordinary K2 function graphs and event graphs in Animation Blueprints are supported. For AnimGraph and animation state machine graphs, use the animation-specific tools. Editing does not require the animation runtime cache to be fully captured, and does not require an existing generated-class CDO.

Execution errors from `ApplyGraphPatch` return `FailedStep` and `NativeTransactionStatus`. `RolledBack=true` means the native Undo of this call succeeded. `bRollbackVerified=true` additionally means a read-back confirmed that the Blueprint editing content and the package Dirty state match those before the call. `bDirtyRestored` separately reports whether the Dirty state matches. `ChangesMayRemain=true` means changes may still remain, or the restored result could not be fully verified. In that case, check the graph content and the returned transaction or verification error before you continue editing. The tool does not automatically recompile the old state, and does not guarantee that the compile cache or runtime state is restored.

The recovery responses of `ManageMemberVariable` (Action=Modify), `ManageLocalVariable` (Action=Modify), and `ManageFunction` (Action=Signature) carry `RecoveryContractVersion: 2` and are still returned as errors. Check the following fields before you decide the next step:

| Field | Meaning |
|---|---|
| `bUndoSucceeded` | The Undo of this call itself succeeded. It does not undo other transactions added later. |
| `bContentRestored`, `bSnapshotRestored` | Declaration, graph, node, and pin content is the same as before the operation. `bRolledBack` additionally requires the call's own Undo to succeed. |
| `RuntimeVerification` | `Verified` means the runtime shape and defaults are the same. `Different` means there are differences. `Unavailable` means a full check was not possible. `NotRequested` means no check was requested. `bRuntimeRestored` is true only when the value is `Verified`. |
| `RecoveryAssets` | The actual `Status`, status code, and package Dirty state of each Blueprint before and after the operation. The package may still be Dirty after the content is restored. |
| `bRollbackStateRestored` | Content, required runtime, and native state are all the same. The tool does not backfill Status or clear Dirty to satisfy this field. |
| `RollbackRecoveryCompileReports` | The actual results of the necessary recovery compiles. A successful compile must still pass the content and runtime comparison. |
| `DefaultRepairResult`, `DefaultRepairProperties` | The result of restoring the defaults of the specified members after the variable recovery compile, and the property paths. `Applied` must still pass the final full comparison. |
| `AuthoringDifference`, `RuntimeDifference`, `RecoveryError` | The location and reason of content that was not restored or could not be checked. |

If these declaration-editing tools report a content difference, a runtime difference, or cannot prove recovery, stop editing and inspect the current asset. Their recovery requirements differ from those of `ApplyGraphPatch`. The latter allows editing graphs that are Dirty or already have compile errors, and does not require a fully restorable snapshot as a precondition for editing.

## SpawnerId for variable nodes

| Variable location | SpawnerId | Node form |
|---|---|---|
| A variable of this Blueprint itself | `VarGet:<Name>`, `VarSet:<Name>` | Self member, no Target pin |
| A variable inherited from a parent class (including a C++ parent class, such as `Tags` on Actor) | Same as above; search returns it directly | Self member, consistent with the editor's right-click menu |
| A variable of another class (for example, reading a `BP_X` variable after a Cast in an Animation Blueprint) | `VarGet:<ClassPath>:<Name>`, `VarSet:<ClassPath>:<Name>` | External member with a `self` Target pin that must be connected to the target object |

Variables of other classes do not appear in search results by default. Pass `TargetClass` to `SearchGraphNodes` (a class path such as `/Script/Engine.Actor` or `/Game/BP_X.BP_X_C`, or a Blueprint asset path such as `/Game/BP_X`) to return the accessible variables on that class and its parent classes. The accessibility rules match the editor: the variable must be visible to Blueprints, a variable marked Private can be used only inside its owning class, and a `BlueprintReadOnly` variable does not return Set. `ApplyGraphPatch` validates again when it applies, and rejects any Id that is not accessible. The old `VarGet:<Name>` form keeps working.

First connect the output of `Cast To <Class>` (or any object reference of that class) to the `self` pin of the variable node.

## `SetPinDefaults`: change only the literals of unconnected input pins

Get the target node identifier from `GetGraphDetail` and pass a nonempty `PinDefaults` map, for example `{"Duration": "2.0", "InString": "Hello"}`. Object/Class pins need full object paths. This tool does not change nodes, wires, or graph structure. If an input pin is already connected, the runtime ignores its default value. For structural changes, use `ApplyGraphPatch` instead. Invalid, non-input, or read-only pins are rejected. After the change, read the graph content and compile as needed.

## Tutorial: create a calculation function

The following example creates:

```text
FinalScore = (BaseScore + Bonus) × Multiplier
```

1. Use `CreateBlueprint` to create an Actor Blueprint.
2. Use `ManageFunction` (Action=Create) to create `CalculateScore` with three `double` inputs and one `double` output.
3. Use `GetGraphDetail` to find the Entry/Result node identifiers of the new function.
4. Search this function graph for `Add` and `Multiply`, and use the returned `Operator:Add` and `Operator:Multiply`.
5. Preview an `ApplyGraphPatch` that contains both nodes and five data connections.
6. Apply the exact same patch, using native `double` type promotion and automatic `Balanced` layout.
7. If you want to keep this change, call `MZSH_SaveAssets`.

The finished graph shows, from left to right, `BaseScore + Bonus` followed by multiplication by `Multiplier`.

## Tidy graph layout and comments

You can tell the AI: "Tidy the layout of the PC_Temple event graph and wrap each event in a comment box."

The `LayoutStyle` of `FormatGraph` can be `Balanced` (default), `Straight`, `Compact`, or `Flow`. `Flow` lays out by execution flow: each event or function entry is one region, execution wires are lined up in a row as far as possible, no Knots are inserted, and Knots previously inserted by this tool are removed. The following parameters take effect only when `LayoutStyle=Flow`:

| Parameter | Effect | Default |
|---|---|---|
| `bAddCommentBoxes` | Wraps each execution region in a comment box with a title. | `false` |
| `bReplaceCommentBoxes` | Deletes the existing comment boxes in the graph before layout. You must set it to `true` when the graph already has comment boxes, otherwise the request is rejected. | `false` |
| `bSplitSharedPureNodes` | When a pure node connects to several use points, makes a copy for each use point, so the long data wires disappear. Not executed when `bDryRun` is set. | `true` |
| `bLocalParameterGets` | Function graphs only: when an entry parameter connects to a node more than one step away, uses a parameter Get node at the point of use instead of pulling a long wire from the entry. | `true` |

```json
{"BlueprintPath":"/Game/PC_Temple","LayoutStyle":"Flow","LayoutScope":"WholeGraph","bAddCommentBoxes":true,"bReplaceCommentBoxes":true}
```

The following image shows the tidied player controller event graph: each key event, Event Tick, and Enter has its own comment box, titled with the event name.

![Event graph after FormatGraph](/media-occurrence/doc%3Amcp-blueprint%3Agraphs%3Amedia%3A1)
