---
title: Tool Reference and Parameter Quick Lookup
type: doc
slug: mcp-blueprint-tool-reference
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/tool-reference/
lang: en
translationKey: doc:mcp-blueprint:tool-reference
sourceHash: 17f15fc6274bf015032a53b735ffb811bde51942ad3ed63e0d9b2955cc75a996
translationStatus: translated
generatedBodyHash: 94667b979998d10c35e1ca2950ed1ab8360644463fdfb802d3e15b5e1eb66415
docPage:
  work: mcp-blueprint
  group: reference
  slug: tool-reference
  order: 1
---

## Feature Table for All 39 Tools

Regular editing tools only mark assets dirty. They never save silently. To keep your changes, use `MZSH_SaveAssets`. The table below describes what each tool does and the limits you need to know about.

| Tool | Function | Notes |
|---|---|---|
| `ListBlueprints` | Finds Blueprint assets in the project, with paging. | In large projects, narrow the search with `PathFilter` and paging. |
| `GetBlueprintOverview` | Shows an overview of a Blueprint's parent class, graphs, variables, components, and interfaces. Member variables include `VarGuid`, declaration flags, and Details metadata. | You must provide an exact `BlueprintPath`. The `IsSet` field of the metadata tells an unset value from an empty string. |
| `GetBlueprintDetails` | Queries the declared properties and edit restrictions of implemented member variables, custom events, functions, local macros, and class settings. | For member variables, use `Target.Kind: "MemberVariable"`, `Name`, and an optional `VarGuid`. For custom events, use `Target.Kind: "CustomEvent"` and `NodeGuid`. For functions, use `Target.Kind: "Function"`, `Name`, and the `FunctionGraphGuid` returned by `ListBlueprintMembers`. For macros, use `Target.Kind: "Macro"`, `Name`, and the `GraphGuid` returned by `GetGraphDetail`. For class settings, use `Target: {"Kind":"ClassSettings"}`. `bRequireLoaded: true` requires an exact match with an already loaded Blueprint. By default, the tool may load the asset. `CoverageComplete: false` means not all Details features are covered yet. |
| `ListBlueprintMembers` | Lists functions, events, dispatchers, and local variables, with paging. | Use paging for large Blueprints. |
| `GetGraphDetail` | Shows the nodes, pins, wires, and layout information of a graph. | Use `GraphName` to limit the target graph. |
| `SearchGraphNodes` | Finds creatable nodes by English action name. | When you create nodes later, use only the returned `SpawnerId`. For reading and writing member variables, see ["SpawnerId for variable nodes"](/en/works/mcp-blueprint/docs/graphs/). |
| `FindBlueprintReferences` | Locates where nodes in graphs use a declaration of this Blueprint. | Supports member variables, functions, macros, custom events, and dispatchers. Results are paged stably by graph and node GUID. |
| `ManageTimeline` | Action is Create, Settings, AddTrack, SetKeys, RemoveTrack, or Remove. | Args requires TimelineName. Track operations also need TrackName. Connections, derived classes, and curves are protected. Does not save automatically. |
| `GetTimeline` | Reads the Timeline, playback settings, tracks, and keyframes. | `MaxKeys` limits how many keys are returned per channel. Does not compile or modify. |
| `CreateUserDefinedType` | Creates a user-defined Struct or Enum according to Kind. | Uses AssetPath. Does not save automatically, and is rejected when a transaction is already active. The initial fields of a Struct support native undo. Creating an Enum adds no undo record. Neither can delete the asset through Undo. |
| `GetUserDefinedType` | Reads a user-defined type by Kind and AssetPath, with paging. | A Struct returns fields and stable GUIDs. An Enum returns entries, values, and display names. Rejected if Kind does not match. |
| `ModifyUserDefinedStruct` | Adds, adjusts, or deletes Struct fields. | Use `bDryRun` first. Explicit approval is required when the change may cause data loss. |
| `ModifyUserDefinedEnum` | Adds, adjusts, or deletes Enum entries. | Use `bDryRun` first. Explicit approval is required when the change alters serialization semantics. |
| `ManageMemberVariable` | Adds, modifies, or removes member variables according to Action. Put the operation parameters in Args. | Modify keeps the preview, reference updates, and data-loss permission. A variable with RepNotify cannot be renamed. Remove rejects referenced variables by default. bForce removes only local references, and external references always block deletion. |
| `ManageMacro` | Creates, renames, changes the signature of, changes the details of, or removes a macro. Supports regular Blueprints and macro libraries. | Use Action and Args. Fill in GraphGuid, PinId, the default preview, and reference approval as the specific operation requires. |
| `ManageFunction` | Creates, renames, changes the signature of, changes the declaration details of, or deletes a function. Uses Action and Args. | Rename, Signature, and Details declaration changes preview by default. Signature keeps stable PinIds, and actual execution keeps the reference and loss permissions. It does not save automatically. On UE5.3–5.6, only when the parent class handle is not yet resolved do Signature and Details safely reject and return `AssociationGap`. |
| `ManageSignal` | Creates, renames, edits the signature of, or removes a CustomEvent/EventDispatcher. CustomEvent also supports Details. | For operations that use Args.Target, the outer Kind must match Args.Target.Kind. Signature changes and CustomEvent removal preview by default. Dispatcher removal executes directly. |
| `AddEventNode` | Adds a supported event node. | Specify the Blueprint and the event type. |
| `AddBoundEvent` | Adds a bound event for an Actor component or for an Actor in a Level Blueprint. | The target must be resolvable. For UMG WidgetTree events, use MCPUMG. |
| `ManageLocalVariable` | Adds, modifies, or deletes a local variable of a specified function. Add/Remove use the function name and variable name. | Modify uses a stable Target and previews by default. Execution keeps the reference and loss permissions. Remove rejects local variables that are still referenced. Does not save automatically. |
| `ManageNodePin` | Adds or removes pins on dynamic nodes with `Action=Add/Remove`. | `Args` requires `NodeGuid`. Add accepts an optional `Count` (1–50, default 1). Remove requires `PinName`. Required or connected pins are rejected. |
| `ManageInterface` | Manages interface implementations with `Action=Add/Remove`. | `Args.InterfacePath` specifies the interface. Add is idempotent. Remove requires the full class path, keeps the implementation body, and rejects removing inherited interfaces. |
| `ModifyClassSettings` | Edits ten native class settings of a regular Blueprint, including display text, construction script options, hidden categories, the property-GUID cook policy, abstract class, deprecation, and compile mode. | Query each field's `Editable` and `Reason` first. Class flags and compile mode require the target and its dependencies to be loaded. Supports `bDryRun` preview. Does not modify instance defaults. |
| `ApplyGraphPatch` | Creates, connects, disconnects, deletes, and moves nodes, sets default values, and lays out the graph in one native transaction. | Search for nodes first. Supports dry-run. At most 60 operations in total. On failure, it tries to roll back only this transaction. Check RolledBack, bRollbackVerified, and ChangesMayRemain, and stop editing if recovery is not confirmed. |
| `SetPinDefaults` | Changes the literal values of input pins on existing nodes. | A connected input pin ignores its literal value at runtime. |
| `FormatGraph` | Arranges the graph layout with `Balanced`, `Straight`, `Compact`, or `Flow`. | Supports dry-run and a layout scope. `Flow` can add comment boxes by region. Other styles can optionally add reroutes. |
| `AddCommentBox` | Adds a native Comment Box. | NodeGuids and Title are required to specify the target nodes and the title. Color, font size, and padding are optional. Use dry-run to preview the bounds. |
| `ReadComponents` | Mode=List reads the component tree and various paged lists. Mode=Properties reads component template properties. | Put paging or component identity in Args. Reading inherited properties requires both DeclaringBlueprintPath and ComponentGuid. No override record is created. |
| `ManageComponent` | Action is Add, Rename, Remove, Reparent, SetRoot, or Duplicate. | Put the original component name, parent component name, and new name in Args. Structural edits are limited to the local SCS, with root and hierarchy protections. Does not save automatically. |
| `SetComponentProperties` | Changes default values on local or specified inherited SCS templates, and restores inherited properties. | Supports `Properties`, `ResetProperties`, and `bDryRun`. Actual changes need an editor transaction. |
| `GetClassDefaults` | Shows CDO default values and comparison with parent defaults, with paging. | Returns UE text values and Reset availability. Use paging for large property sets. |
| `SetClassDefaults` | Changes the Blueprint's CDO default values and restores inherited properties. | Supports `Properties`, `ResetProperties`, and `bDryRun`. Property names are case-sensitive. Actual edits need a native transaction. |
| `CreateBlueprint` | Creates a Blueprint asset of a supported type. | Specify the asset path and parent class. BlueprintKind can be Normal (default), MacroLibrary, Interface, or FunctionLibrary. The asset is not saved automatically after creation. |
| `ReparentBlueprint` | Changes the parent class of a Blueprint class. | Use `bDryRun` first. Hierarchy or interface conflicts may require `bAllowPotentialDataLoss`. |
| `CompileBlueprint` | Compiles the specified Blueprint and returns diagnostics. | Use it to handle errors or warnings reported by the editor. |
| `ReloadBlueprintFromDisk` | Replaces the Blueprint currently in memory with the on-disk version. | dry-run by default. Applying it discards unsaved changes and resets Undo/Redo, so explicit approval is required. |
| `DeleteAsset` | Deletes a regular Blueprint, interface, function library, macro library, user-defined struct, or enum. | Deleting from disk cannot be undone. Reference, Undo history, and single-asset package protections still apply. Other domain types return `AssetDomainMismatch` and point to MCPDevTools. |
| `TransformAsset` | Renames, moves, or duplicates an asset according to Action. The target is Args.NewAssetPath. | Rename keeps redirectors. Duplicate creates an independent copy. The type limits of each original operation are kept, overwriting the target is rejected, and you save explicitly afterward when needed. |
| `CaptureGraphScreenshot` | Captures a PNG of an opened Blueprint graph. | Run `MZSH_OpenAsset` first. The graph widget must already be initialized. Choose only one of the full-graph, node-focus, fixed-viewport, and graph-region modes each time. |

## Parameter Quick Lookup

`BlueprintPath` is the content path of the target Blueprint. `AssetPath` is the asset path for creating or reading a user-defined type. `GraphName` limits the graph. Get `NodeGuid`, `FunctionGraphGuid`, `GraphGuid`, `VarGuid`, and `PinId` from the corresponding read results. Paging uses `Offset` and `MaxResults`. For graphs, you can also limit the node page and the pin page separately. Text default values and property values use the UE text format.

The table below lists the outer fields of all 39 plugin tools. For merged tools, `Args` changes with `Action` or `Mode`. Pass only the fields the current branch allows. For specific fields, defaults, and approval requirements, see the corresponding sections and the tool definitions shown in your client. For `ManageSignal`, `Kind` also distinguishes CustomEvent from EventDispatcher. The default of `bDryRun` varies by operation, so do not treat every edit as a preview.

| Tool | Required outer fields | Optional outer fields |
|---|---|---|
| `AddBoundEvent` | `BlueprintPath`, `TargetKind`, `EventName` | `ComponentName`, `ActorName` |
| `AddCommentBox` | `BlueprintPath`, `NodeGuids`, `Title` | `GraphName`, `Color`, `FontSize`, `Padding`, `MoveMode`, `bDryRun` |
| `AddEventNode` | `BlueprintPath`, `EventName` | None |
| `ApplyGraphPatch` | `BlueprintPath`, `Patch` | `GraphName`, `bDryRun`, `bSkipCompile`, `LayoutScope`, `LayoutStyle`, `bInsertReroutes`, `MaxRerouteNodes` |
| `CaptureGraphScreenshot` | `BlueprintPath` | `GraphName`, `NodeGuid`, `bZoomToFit`, `ViewLocation`, `Zoom`, `GraphRect`, `bClearSelection`, `Width`, `Height`, `SavePath`, `bOverwrite` |
| `CompileBlueprint` | `BlueprintPath` | `bWarningsAsErrors` |
| `CreateBlueprint` | `AssetPath`, `ParentClassPath` | `BlueprintKind` |
| `CreateUserDefinedType` | `AssetPath`, `Kind` | None |
| `DeleteAsset` | `BlueprintPath` | `bForce` |
| `FindBlueprintReferences` | `BlueprintPath`, `MemberKind`, `MemberName` | `MaxResults`, `Offset` |
| `FormatGraph` | `BlueprintPath` | `GraphName`, `NodeGuids`, `LayoutScope`, `LayoutStyle`, `bDryRun`, `bInsertReroutes`, `MaxRerouteNodes`, `bAddCommentBoxes`, `bReplaceCommentBoxes`, `bSplitSharedPureNodes`, `bLocalParameterGets` |
| `GetBlueprintDetails` | `BlueprintPath`, `Target` | `bRequireLoaded` |
| `GetBlueprintOverview` | `BlueprintPath` | `Offset`, `MaxResults` |
| `GetClassDefaults` | `BlueprintPath` | `Offset`, `MaxResults` |
| `GetGraphDetail` | `BlueprintPath` | `GraphName`, `MaxNodes`, `Offset`, `PinOffset`, `MaxPinsPerNode` |
| `GetTimeline` | `BlueprintPath` | `MaxKeys` |
| `GetUserDefinedType` | `AssetPath`, `Kind` | `Offset`, `MaxResults` |
| `ListBlueprintMembers` | `BlueprintPath` | `MemberKind`, `Offset`, `MaxResults` |
| `ListBlueprints` | None | `PathFilter`, `ParentClassFilter`, `MaxResults`, `Offset` |
| `ManageComponent` | `BlueprintPath`, `Action`, `Args` | None |
| `ManageFunction` | `BlueprintPath`, `Action`, `Args` | None |
| `ManageInterface` | `BlueprintPath`, `Action`, `Args` | None |
| `ManageLocalVariable` | `BlueprintPath`, `Action`, `Args` | None |
| `ManageMacro` | `BlueprintPath`, `Action`, `Args` | None |
| `ManageMemberVariable` | `BlueprintPath`, `Action`, `Args` | None |
| `ManageNodePin` | `BlueprintPath`, `Action`, `Args` | None |
| `ManageSignal` | `BlueprintPath`, `Action`, `Args`, `Kind` | None |
| `ManageTimeline` | `BlueprintPath`, `Action`, `Args` | None |
| `ModifyClassSettings` | `BlueprintPath` | `bDryRun`, `DisplayName`, `Description`, `Category`, `bRunConstructionScriptOnDrag`, `bRunConstructionScriptInSequencer`, `HideCategories`, `ShouldCookPropertyGuidsValue`, `bGenerateAbstractClass`, `bDeprecate`, `CompileMode` |
| `ModifyUserDefinedEnum` | `EnumPath`, `Operation` | `EnumeratorIndex`, `TargetIndex`, `DisplayName`, `bAllowSerializedValueSemanticChange`, `bDryRun`, `MaxResults` |
| `ModifyUserDefinedStruct` | `StructPath`, `Operation` | `FieldGuid`, `Name`, `TypeName`, `DefaultValue`, `bAllowPotentialDataLoss`, `bDryRun`, `MaxResults` |
| `ReadComponents` | `BlueprintPath`, `Mode`, `Args` | None |
| `ReloadBlueprintFromDisk` | `BlueprintPath` | `bDryRun`, `bDiscardUnsavedChanges`, `bAcknowledgeUndoHistoryReset`, `bReopenEditor` |
| `ReparentBlueprint` | `BlueprintPath`, `NewParentClassPath` | `bAllowPotentialDataLoss`, `bDryRun` |
| `SearchGraphNodes` | `BlueprintPath`, `Query` | `GraphName`, `TargetClass`, `MaxResults`, `Offset` |
| `SetClassDefaults` | `BlueprintPath` | `Properties`, `ResetProperties`, `bDryRun` |
| `SetComponentProperties` | `BlueprintPath`, `ComponentName` | `DeclaringBlueprintPath`, `ComponentGuid`, `Properties`, `ResetProperties`, `bDryRun` |
| `SetPinDefaults` | `BlueprintPath`, `NodeGuid`, `PinDefaults` | None |
| `TransformAsset` | `BlueprintPath`, `Action`, `Args` | None |

`SetClassDefaults` and `SetComponentProperties` need a non-empty `Properties` or `ResetProperties`. The names in the two must not repeat or overlap. `ModifyClassSettings` accepts only the listed setting fields. Omitted fields keep their current values. `AddBoundEvent` also needs `ComponentName` or `ActorName`, depending on `TargetKind`. `GetBlueprintDetails.Target`, the `Args.Target` of declaration edits, and each `Operation` have their own conditionally required fields. Meeting the outer fields alone is not enough to run them.

## Merged Entry Parameters

`ManageMemberVariable` requires `BlueprintPath`, `Action`, and `Args`. `Action` is `Add`, `Modify`, or `Remove`. Put the original operation parameters in `Args`. `Modify` keeps `bDryRun` (default false), `bApproveReferenceUpdates`, and `bAllowPotentialDataLoss`. `Remove` keeps `bForce` (default false). Fields from other operations are rejected.

`TransformAsset` requires `BlueprintPath`, `Action`, and `Args.NewAssetPath`. `Rename` moves the original asset. `Duplicate` creates an independent copy. Both are rejected on a target conflict. Both keep their own supported asset types and returned fields.

`CreateUserDefinedType` uses `Kind: "Struct"` or `"Enum"` together with `AssetPath`. `GetUserDefinedType` uses the same identity fields and accepts `Offset` (default 0) and `MaxResults` (default 50, range 1 to 100). It returns `Kind` and the matching `Fields` or `Entries`, keeping GUIDs and paging information. It rejects the call when Kind does not match the real type. The two modify tools keep using StructPath and EnumPath respectively.

`MZSH_OpenAsset` requires a renderable editor and a valid Slate renderer for every asset type. In Commandlet, NullRHI, or uninitialized Slate environments, the common tool rejects the call before it calls window APIs. The error text starts with `AssetEditorUnavailable` and includes the environment state. `MZSH_CloseAsset` returns `bWasOpen=false` right away for an asset that is not open. `RenderOffScreen` does not give NullRHI rendering capability.

## Merged Entries for Local Variables and Functions

`ManageLocalVariable` requires `BlueprintPath`, `Action`, and `Args`. `Action` is `Add`, `Modify`, or `Remove`. Add/Remove use `Args.FunctionName` and `Args.VariableName`. Add also needs `TypeName`. Deletion applies only to the specified function. Modify uses the existing `Args.Target`, which contains `Kind: "LocalVariable"`, `FunctionGraphGuid`, and `VarGuid`. Provide at least one of NewName, TypeName, DefaultValue, Category, and Tooltip. `bDryRun=true` by default. An actual change requires `bApproveReferenceUpdates=true`. When TypeName is provided, it also requires `bAllowPotentialDataLoss=true`. A wrong or stale GUID rejects the change.

`ManageFunction` uses the same outer structure. Action is Create, Rename, Signature, Details, or Remove. Put all the original operation parameters in Args. Parameters of different branches cannot be mixed. Rename and Signature preview by default, and actual execution requires explicit reference approval. Signature keeps FunctionName, FunctionGraphGuid, Operation, and the PinIds of existing parameters. The loss permission follows the original operation's requirements. Details keeps the Function Target, metadata changes, and the Pure/Const/Exec declaration branches. Declaration changes preview by default. Create and Remove keep their original execution behavior. No operation saves automatically.

## Merged Entries for Macros and Signals

`ManageMacro` requires `BlueprintPath`, `Action`, and `Args`. Action is Create, Rename, Signature, Details, or Remove. Create uses MacroName and optional Inputs/Outputs. The other operations keep their own Macro Target, GraphGuid, PinId, Operation, or metadata fields. Rename, Signature, and Remove keep the default preview, and actual changes still require reference approval. Details keeps the original direct-modification behavior. Connected parameters and unloaded references still block the corresponding changes. Regular Blueprints and MacroLibrary keep their own original compile behavior. The tool does not save automatically.

`ManageSignal` additionally requires Kind, which is CustomEvent or EventDispatcher. Create uses EventName or DispatcherName in Args respectively, and can include Inputs. CustomEvent can specify GraphName. For Rename, Args.Target.Kind must match the outer Kind. It previews by default, and execution requires bDryRun=false and bApproveReferenceUpdates=true. The stable declaration, call, and binding identity keep their original protections. Details is limited to CustomEvent. It uses the original NodeGuid Target and fields such as bCallInEditor, deprecation, Replication, and reliability. Dispatcher Details and RPC are not supported. Signature's Args use the corresponding Target, Operation, and PinId, and keep default values, order, and the reference gate. Existing handler signatures are not migrated automatically. Remove uses Target for a CustomEvent and previews by default. For an EventDispatcher, it uses DispatcherName and an optional DeclarationGuid, and deletes directly and safely. For both kinds, you must first explicitly remove real calls and binding references.

## Common Tools (MZSH_)

Tools whose names start with `MZSH_` are shared by the MZSH MCP plugin family. They do not belong to any single plugin. Both the unified entry and the direct Blueprint entry provide them, and their names carry no `BP_` prefix. `MZSH_ListInstances` is provided only by the unified entry. They are available on UE5.2–5.8.

| Tool | Purpose | Parameters |
|---|---|---|
| `MZSH_SaveAssets` | Saves assets. | Either `Assets` (a list of `AssetPath`, up to 100 items) or `AllDirty`. Optional `DryRun` and `CompileBeforeSave` |
| `MZSH_OpenAsset` | Opens an asset in its editor. | `AssetPath` |
| `MZSH_CloseAsset` | Closes all editors of an asset. Unsaved changes stay in memory. | `AssetPath` |
| `MZSH_Undo`, `MZSH_Redo` | Undoes or redoes the most recent editor transaction through the engine's native transaction buffer. Same as Ctrl+Z and Ctrl+Y, and covers writes by any plugin. | Optional `ExpectedTransactionName`, which must exactly match the title of the next transaction, otherwise nothing is executed |
| `MZSH_CaptureViewport` | Captures the current level editor viewport. | Optional `FileName` |
| `MZSH_CaptureEditor` | Captures the visible tab of an opened asset editor. | `AssetPath`. Optional `FileName` |
| `MZSH_CaptureGraph` | Captures the node graph currently shown in an asset editor. See ["Capturing graphs"](/en/works/mcp-blueprint/docs/graph-screenshots/). | `AssetPath`. Optional `GraphName` (Blueprint assets only), `FileName` |
| `MZSH_CaptureThumbnail` | Outputs an asset thumbnail with the engine's thumbnail renderer. | `AssetPath`. Optional `Width`, `Height` (64–1024, default 256), `FileName` |
| `MZSH_CaptureWidget` | Renders a Widget Blueprint off-screen. It belongs to UMG scenarios and is not needed for Blueprint editing itself. | `AssetPath`. Optional `Width`, `Height`, `WidgetName`, `FileName` |
| `MZSH_CompareImages` | Compares two local PNG/JPEG files and returns difference metrics and a heat map. | `ReferencePath`, `CandidatePath`. Optional `PixelThreshold`, `IgnoreRects`, and others |
| `MZSH_ListInstances` | Lists the running editor instances on this machine and their addresses. Unified entry only. | No parameters |

When a capture tool receives `FileName`, the PNG is written to the project's `Saved/MZSHMCP/Captures`, existing files are not overwritten, and the image is no longer returned. When `FileName` is omitted, the image is returned directly. Captures need a truly rendering editor. Commandlet and NullRHI environments reject them.

### Saving (MZSH_SaveAssets)

The parameters are: `Assets` (a list of `{ "AssetPath": ... }`) or `AllDirty: true` (saves all dirty content packages, except levels), choose one of the two; `DryRun` (only checks and lists the packages that would be written, without compiling or writing to disk); and `CompileBeforeSave` (compiles Blueprints first, and Blueprints with compile errors are not saved). Example:

```json
{"Assets":[{"AssetPath":"/Game/Blueprints/BP_Player"}],"CompileBeforeSave":true}
```

This plugin registers the Blueprint rules. A level Blueprint is rejected (reason code `LevelBlueprint`, so save the level through the World Editor). A Blueprint whose status is compile error is rejected (reason code `BlueprintCompileErrors`). A Blueprint that is not compiled but has no errors may be saved. Use `CompileBeforeSave` when needed. The common tool rejects the following uniformly: engine content, levels, nested objects, read-only files, files checked out by others in source control, and cases where PIE, saving, garbage collection, or a transaction is in progress. Struct and Enum can be saved as well.

The result lists each package: `Status` (`Saved`, `WouldSave`, `Skipped`, `Failed`), `ReasonCode`, `Reason`, `bWasDirty`, `bWritten`, `bStillDirty`, `bCompiled`, plus `SavedCount`, `WouldSaveCount`, `SkippedCount`, and `FailedCount`.
