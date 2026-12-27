---
title: Edit Niagara User Parameters
type: doc
slug: mcp-niagara-parameters-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-niagara
lang: en
translationKey: doc:mcp-niagara:parameters-preview
sourceHash: cddb2aae00251f1bb166e824f58a442c8d0eee2d70047a3eca703a43ed053d66
translationStatus: translated
generatedBodyHash: 8fe723c977800a46da4541eaf33678749c85b5d5d78cb6e811a4d067a24d089d
docPage:
  work: mcp-niagara
  group: features
  slug: parameters-preview
  order: 6
---

## User parameter editing

`AddUserParameter` adds a float, int, bool, Vector, Vector2, Vector4, or Color value parameter, or a Texture, StaticMesh, or Material object parameter, in an undo transaction and sends a system PostEditChange. `SetSystemParameters` atomically writes 1–64 existing value parameters per call: all names and values are validated and old values are snapshotted before commit. JSON booleans are stored using Niagara's `FNiagaraBool` representation. `RemoveUserParameter` uses the same public exposed-parameter removal semantics as UE 5.8 External and requires an unambiguous name.

Read the system’s user parameters first and confirm the target by name and type. Use the add tool for a new parameter and the set tool to change an existing one. Assign object parameters by passing an asset path to `SetSystemParameters`; an empty string or `None` clears it, and a wrong class or missing asset rejects the whole batch. Data interfaces do not go through the value tools: inspect them with `GetDataInterface` and change them with `SetDataInterface` (static mesh, skeletal mesh, float and color curves, Grid2D, Grid3D, RenderTarget2D).

Removal does not rewrite graph references, so update them separately. To rename, use `RenameUserParameter`: the new name is carried into linked inputs in system and emitter graphs, renderer bindings, simulation stage data interface bindings, and parameter metadata, and one undo restores everything. An existing name is rejected. Run `CompileSystem` after renaming.
