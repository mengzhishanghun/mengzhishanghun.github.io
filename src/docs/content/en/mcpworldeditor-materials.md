---
title: Create and Save Material Instances
type: doc
slug: mcpworldeditor-materials
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpworldeditor
documentKind: product-manual
websiteRoute: /en/works/mcpworldeditor/docs/materials/
lang: en
translationKey: doc:mcpworldeditor:materials
sourceHash: 25e1deaf349f8bbc46d2f3e802ce1ca78173813d50b8802b7fe09589033c8629
translationStatus: translated
generatedBodyHash: faa600a8fbab6c921c79c32685ccd66dc449a04210cf28f3a047b5ac7a128184
docPage:
  work: mcpworldeditor
  group: features
  slug: materials
  order: 22
---

## Parent material and destination path

`CreateMaterialInstance` accepts a writable long package name under the project `/Game/` content root, such as `/Game/Materials/MI_Wall`. It rejects Developers and generated ExternalActors/ExternalObjects directories, invalid package names, and destinations that already exist in memory or on disk. The parent may be any loadable `MaterialInterface`, including a material instance.

Check that the parent material loads, then choose an unused destination package path. Use that path to find the resulting instance after creation.

## Save results and failure cleanup

The tool saves the created asset through the official `EditorAssetSubsystem`. Success requires the exact expected object path, a discoverable on-disk package, and a clean package, and returns `Saved=true`. On type, path, or persistence failure, cleanup is force-deleted only when the returned object exactly matches this call's target, and succeeds only when the target object, in-memory package, and on-disk package are all absent afterward. An unexpected object is never blindly deleted, and the error warns that partial state may remain. You cannot undo asset creation with a normal editor transaction. Failure cleanup uses Unreal Force Delete, which may clear the existing Undo history.

After a failure, check the target path for a remaining object, in-memory package, or file on disk before deciding whether to reuse it or choose another destination.
