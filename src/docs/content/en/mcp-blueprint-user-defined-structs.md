---
title: User Defined Structs and Enums
type: doc
slug: mcp-blueprint-user-defined-structs
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/user-defined-structs/
lang: en
translationKey: doc:mcp-blueprint:user-defined-structs
sourceHash: c038f03204abf02dc191e381452aeb0bc4318478221ef152da2da2771d4bf539
translationStatus: translated
generatedBodyHash: 91933166b2d841a9c291a49d8292c8a68a32b5c85cba636bf2915a2f0e22657d
docPage:
  work: mcp-blueprint
  group: features
  slug: user-defined-structs
  order: 8
---

- Struct/Enum modifications use field or entry identifiers and report the impact on references.

After `CreateUserDefinedType` (Kind=Struct) succeeds, save the asset explicitly if you need to keep it. The create operation uses a native UE transaction. Undo reverts the initial fields while the asset remains, and Redo restores the fields. To delete the asset, use the Content Browser.

When creation fails, `bTransactionUndone` means this transaction was undone, and `bCleanupComplete` means the leftovers of the new asset were cleaned up. `bRolledBack` is `true` only when both are complete. An undone transaction does not mean the new asset was deleted. When other objects still hold references, the asset keeps its original path and the tool reports that cleanup is incomplete. If transaction ownership, object identity, or content changes, the tool reports an error and leaves the state as it is, which may leave a partially created asset. When state recovery is incomplete, check the asset and the error before you continue editing. The tool does not clear the package's dirty state or save automatically.

`ModifyUserDefinedStruct` provides `Add`, `Rename`, `Remove`, `ChangeType`, and `ChangeDefault`. Except when adding a field, all of them locate the field with `FieldGuid`. Set `bDryRun=true` first to see the impact on references. Removing a field or changing its type also requires you to explicitly set `bAllowPotentialDataLoss=true`. After success, save the asset if you need to keep it. Undo and Redo use native UE transactions. If a transaction is already active, finish the current edit and try again.

When modification fails, `bTransactionUndone` only means this transaction was undone. It does not guarantee that all referenced data and runtime state were restored. Also check `bRolledBack`, `bRollbackStateRestored`, and the specific differences. If the proof is incomplete or the state differs, check the asset before you continue editing. If transaction ownership or object identity changes, the tool reports an error and keeps the current state. The tool does not clear the dirty state or save automatically.
