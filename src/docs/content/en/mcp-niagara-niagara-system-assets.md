---
title: Create, Open, and Save Niagara Systems
type: doc
slug: mcp-niagara-niagara-system-assets
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-niagara
lang: en
translationKey: doc:mcp-niagara:niagara-system-assets
sourceHash: 0a5e97a7e5b7242ee39c5ec9e0a5783d12ece27a84f1c1f53dbdb63122904e2c
translationStatus: translated
generatedBodyHash: 150e75891d49e3934bb2fffb42b4e74b46728dc2bf4fb1c9204a0e4a0886cdb5
docPage:
  work: mcp-niagara
  group: features
  slug: niagara-system-assets
  order: 2
---

## Create a system or copy a template

`CreateNiagaraSystem` accepts only a valid long package name in a writable mount and rejects a `.ObjectName` suffix. Disk packages, loaded packages, and exact Asset Registry entries are checked before creation, so an existing asset is never overwritten. To make a variant of an existing effect, find the template and provide `TemplatePath` to copy it to a new package path. With no template path, the Niagara factory creates an empty system. After creation, note the canonical object path and package name, check the dirty state, and call `MZSH_SaveAssets` to keep the asset.

## Open and save systems

Saving and opening use tools shared by the plugin series. List the system asset paths to save in `Assets` of `MZSH_SaveAssets`; `DryRun` only checks. Read-only files are refused, and an asset counts as saved only when saving succeeds, the file exists, and the package is no longer dirty. After saving, use `MZSH_OpenAsset` to open the system and check that you have the right asset. That tool needs an editor environment that can create windows.
