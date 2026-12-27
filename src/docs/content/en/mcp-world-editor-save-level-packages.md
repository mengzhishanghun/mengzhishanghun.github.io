---
title: Save Level Packages
type: doc
slug: mcp-world-editor-save-level-packages
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-world-editor
lang: en
translationKey: doc:mcp-world-editor:save-level-packages
sourceHash: 2259a6933759207e68a73c154b1ae637c67e1c8e2502456138f32ba74b5e0a63
translationStatus: translated
generatedBodyHash: 89f2182d9bb6f7b32994621c3fb4d2be8a5b344d50122b03a7d0fa2be07a17ab
docPage:
  work: mcp-world-editor
  group: features
  slug: save-level-packages
  order: 2
---

## Select and save packages

Save the current level with this plugin's `SaveLevel`. It takes no parameters and saves the current level, its loaded external object packages, and the dirty standalone Map BuiltData package if there is one. The result reports the actual level package path and any packages that remain dirty. It does not save the whole project, and when a source control provider is enabled, the local save refuses to write.

Save other assets with `MZSH_SaveAssets`, which the plugins in the series share (no `WE_` prefix). Preview with `DryRun`, then run it and check the result for each package. It rejects level assets (`LevelAsset`); save levels with `SaveLevel`. While a world operation such as a navigation or lighting build or a level instance transition is in progress, the whole call is rejected.

The former `GetDirtyPackages` and `SavePackages` tools have been removed. A failure on one package does not undo files already written, and saving to disk is not part of editor Undo.
