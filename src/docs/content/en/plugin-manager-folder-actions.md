---
title: Manage Plugin Folders
type: doc
slug: plugin-manager-folder-actions
draft: false
sitePublish: true
tags:
  - UnrealEngine
  - Plugins
  - Dependency Analysis
workIds:
  - plugin-manager
lang: en
translationKey: doc:plugin-manager:folder-actions
sourceHash: b12c17f342d2426c9f2cdecb80d1d4c9d3eee84f228ac79322698dd49cdd5d43
translationStatus: translated
generatedBodyHash: 48bf2d9cb2b61ee19a125460234df6e03373824491998ca3ad72d5a267c0b505
docPage:
  work: plugin-manager
  group: features
  slug: folder-actions
  order: 3
---

## Move, Delete, or Rename Plugin Folders

Close the UE editor first, then select the plugin in the Project or Marketplace tab.

- Move: Move the plugin between the project and Marketplace directories. If two plugins share a name, remove one first.
- Delete: Send the plugin to the Recycle Bin.
- Correct the folder name: Rename a garbled folder to match the plugin name.

Engine plugins cannot be moved or deleted. The tool removes read-only attributes so it can handle files in Perforce and similar version control environments.

## Folder and List Shortcuts

- **Open directory** - Open project/engine/plugin directories in one click
- **Close project** - Attempt to close the UE editor
- **Reload** - Refresh the plugin list after external changes
