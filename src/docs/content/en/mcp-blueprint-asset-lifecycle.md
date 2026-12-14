---
title: Create, Compile, and Manage Blueprint Assets
type: doc
slug: mcp-blueprint-asset-lifecycle
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
lang: en
translationKey: doc:mcp-blueprint:asset-lifecycle
sourceHash: 412447dce32f15b3426361273b3bac7955118efe61990af08060fa50f9ee4034
translationStatus: translated
generatedBodyHash: 2df378af640c9b182493fa0246ad1256f9e1065ff2236b600fab4f9e84b600f2
docPage:
  work: mcp-blueprint
  group: features
  slug: asset-lifecycle
  order: 1
---

## Asset lifecycle

Asset tools can create, duplicate, rename, reparent, compile, open, close, reload, delete, and save supported Blueprint assets.

- Reloading from disk is a dry-run by default. You must explicitly approve it before in-memory state is discarded.
- Destructive deletion has stricter Undo/Redo and Package safety requirements than ordinary graph edits.
