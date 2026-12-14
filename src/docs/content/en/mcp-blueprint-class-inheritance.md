---
title: Change Class Inheritance
type: doc
slug: mcp-blueprint-class-inheritance
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
lang: en
translationKey: doc:mcp-blueprint:class-inheritance
sourceHash: 0330be0e5ea647ad1e2ce0038643a796cf5cb2592b953daa143a57dfa3515f7a
translationStatus: translated
generatedBodyHash: e886d834b7c5a5f65fa916f07b5de1cd3ac9bfe298fb1ba63b7b15dd5b43755d
docPage:
  work: mcp-blueprint
  group: features
  slug: class-inheritance
  order: 12
---

## `ReparentBlueprint` and `ManageComponent` (Action=Reparent): two completely different "parents"

`ReparentBlueprint` changes class inheritance. Pass `NewParentClassPath` (a full native path, a unique loaded short name, or a Blueprint-generated class). Start with `bDryRun=true` to inspect the risks. You must explicitly set `bAllowPotentialDataLoss=true` if the new parent is not a subclass of the old parent, the old parent is missing, or interfaces conflict. The actual write requires that the editor has no other transaction in progress. The tool refreshes the graphs and compiles. If compilation fails, it attempts native Undo and a recovery compile only when it still owns its own transaction. If transaction ownership or target identity changes, it stops and reports the current recovery state.

`bRolledBack` means its own transaction was undone. `bRollbackStateRestored` means the authored data and runtime state were both checked and restored. The package's dirty state is reported separately. It may still be marked dirty after the undo. Use `MZSH_SaveAssets` when you need to keep the result. After you run native Undo/Redo, the full generated class may not have been recompiled yet. Use `CompileBlueprint` before you run the Blueprint.

`ManageComponent` (Action=Reparent) changes the attachment tree of a local **SceneComponent** inside the same Actor Blueprint. Pass the component name and a new `NewParentName`. You cannot attach a node under itself or under one of its descendants. A component that is not a SceneComponent cannot be changed. To change the actual local root component, use `ManageComponent` (Action=SetRoot).
