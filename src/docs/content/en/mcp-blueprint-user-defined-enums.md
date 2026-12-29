---
title: Create and Modify User-Defined Enums
type: doc
slug: mcp-blueprint-user-defined-enums
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
lang: en
translationKey: doc:mcp-blueprint:user-defined-enums
sourceHash: b658c8805f0d8bcb8cd428da7986039961ac56a83fbd3d258b081053f556ad2b
translationStatus: translated
generatedBodyHash: 3f34ffe555029d72c07a8848987065f5c7932f58fbae139c7228d9b2004ebb44
docPage:
  work: mcp-blueprint
  group: features
  slug: user-defined-enums
  order: 9
---

- An operation that may lose data or change the meaning of serialized Enum values requires separate explicit approval.

For creating and modifying Structs, see [Create and Modify User-Defined Structs](/en/works/mcp-blueprint/docs/user-defined-structs/).

`CreateUserDefinedType` (Kind=Enum) uses `AssetPath` to create an empty enum under `/Game`, for example `/Game/Data/E_ItemType`. After creation, add the enumerators you need, and save explicitly when needed. Creation follows the native UE asset flow and does not add an undo record itself. Ctrl+Z continues to undo earlier edits and does not delete the new enum. Later enumerator edits use native UE Undo/Redo. If a transaction is already active, finish the current edit and retry.

If creation fails, the tool cleans up the unregistered object from this run only when it can confirm that this is safe. If there are external strong references, the object identity has changed, or the creation notification has already been sent, the tool keeps the state as is and reports an error. Check the returned status and the asset before you continue. The tool does not clear the Dirty state or save automatically.

After an enum is created, a Switch node is commonly used in graphs to branch on the enum value, with one execution output for each enumerator. In the image below, `SetState` branches on `E_GuardState` into three paths: `Patrol`, `Chase`, and `Return`.

![Switch node branching on an enum value](/media-occurrence/doc%3Amcp-blueprint%3Auser-defined-enums%3Amedia%3A1)

> UE5.2–5.6 and 5.9 support writing enum changes. UE5.7 and 5.8 support only creating, reading, and previewing, not writing changes: in these two versions the engine hits an assertion crash when a user-defined enum change is undone (the name table is not cleared before deserialization; UE5.9 fixes this). In addition, UE5.8 and later accept only user-defined enums whose underlying type is `uint8`. Enums created and loaded by the editor are all `uint8`, so normal assets are not affected.

`ModifyUserDefinedEnum` provides `Add`, `RenameDisplay`, `Remove`, and `Move`. Except for adding, use `EnumeratorIndex` to locate an existing enumerator. A move also needs `TargetIndex`. First use `bDryRun=true` to see the impact on references. To delete or move, you must explicitly set `bAllowSerializedValueSemanticChange=true`. A move that leaves the index unchanged and a rename that leaves the display name unchanged do not create a modification transaction.

```json
{"EnumPath":"/Game/Data/E_ItemType","Operation":"Move","EnumeratorIndex":0,"TargetIndex":2,"bDryRun":true}
```

After you confirm, set `bDryRun` to `false` and add `bAllowSerializedValueSemanticChange=true`. The tool does not save assets automatically. If you want to keep the changes, save explicitly. Undo and redo use native UE Undo/Redo.

The reflected fields of ordinary UObject and DataAsset Blueprints can contain arrays, structs, Maps, and Sets. The field value of a deleted entry is mapped to the enum's `MAX`. If this produces duplicate Map keys or Set members, the whole operation is rejected before any write, and the asset and field location are reported.

A UDS, and an ordinary DataTable that uses it as the row type, currently support only enum, numeric, and Boolean scalar fields. If the UDS has a pending default value change, finish that edit first. DataTable rows keep the underlying integer, so moving or deleting an enumerator may change the meaning of the row data. Actor, component, and unverified custom-serialization types are rejected before any write, and the error states the exact location.

If a change fails, check `NativeUndoSucceeded`, `AuditedBeforeVerification`, and `ContentVerification`. They tell you, respectively, whether the native Undo for this run succeeded, whether the verified scope was restored, and whether all affected content has complete proof. After a successful native Undo, the content of objects attached by third-party callbacks may still show as `Unavailable`. This does not mean that these objects are confirmed to be completely restored.

A native undo after a Blueprint compile may mark the package as modified again. If the returned message says that the package's dirty state differs, the tool keeps UE's native result and does not mark full state restoration as confirmed. `NativeUndoSucceeded=true` does not mean that all content and the save state were restored.

If a callback changes the struct identity, or the transaction reference after compilation fails the safety check, the tool explicitly ends this transaction while it still holds it, keeps the UE native Undo, and returns `RecoveryMode="NativeOnlyUnverified"`. Whether it is closed is determined by `NativeTransactionClosed`. If you cannot confirm it, stop editing and check the error message. `NativeUndoAvailable` indicates whether this failure record can still be undone. When both the content proof and the replay proof are `Unavailable`, check the returned asset and fields first, and then decide whether to undo or continue editing. The tool does not set an undo barrier.

When a new edit starts, UE discards the existing Redo according to its native rules, and old records may be trimmed because of the history budget. The automatic Undo after a failure can only revert this change. Whether the earlier history is kept is reported separately by `HistoryRestored` and `HistoryVerification`.
