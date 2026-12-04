---
title: MCPWorldEditor
description: MCPWorldEditor is an Unreal Editor MCP plugin in development, providing tool interfaces for Actors, levels, terrain and viewports. Features and compatibility are still being verified.
type: work
slug: mcpworldeditor
categoryId: ue-plugins
categoryName: UE plugins
categoryOrder: 0
order: 24
status: In development
workInfo:
  stage: developing
  channels:
    - kind: docs
      href: /en/works/mcpworldeditor/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - Actors, levels, terrain and viewports
  - MCP series
lang: en
translationKey: mcp-world-editor
sourceHash: faea2ffe820dc121effe063716a2cb2b0dae79e7467e1d852ae9432cb577ffef
generatedBodyHash: b2e7a7b07b5167b9a14d6a17d25c8b00db3da6b1678886fbfdc4ef1454968001
translationStatus: translated
coverAlt: MCPWorldEditor cover
websiteCoverUrl: /media/covers/works/mcp-world-editor-20261101.webp
docIds:
  - mcpworldeditor-connect
  - mcpworldeditor-maps
  - mcpworldeditor-save-level-packages
  - mcpworldeditor-navigation
  - mcpworldeditor-lighting-build
  - mcpworldeditor-world-settings
  - mcpworldeditor-actors
  - mcpworldeditor-foliage
  - mcpworldeditor-instanced-meshes
  - mcpworldeditor-actor-splines
  - mcpworldeditor-actor-hierarchy
  - mcpworldeditor-actor-components
  - mcpworldeditor-streaming-levels
  - mcpworldeditor-streamed-world
  - mcpworldeditor-world-partition-regions
  - mcpworldeditor-level-instances
  - mcpworldeditor-landscape
  - mcpworldeditor-landscape-paint-layers
  - mcpworldeditor-landscape-splines
  - mcpworldeditor-editor-viewport
  - mcpworldeditor-editor-pie
  - mcpworldeditor-viewport-statistics
  - mcpworldeditor-materials
---

## About this work

MCPWorldEditor is an Unreal Editor MCP plugin in development. External AI tools can use it to query and edit actors, levels, and terrain in the current world, and inspect the level editor viewport and PIE state. The available operations and diagnostics are still being tested and may change.

## Development direction

### Actors, components, and foliage

Identify an actor by path or another unique identifier before placing it, grouping it, changing its attachment, or adding a component. You can edit actor splines, convert supported instanced meshes, or query and edit instances in loaded foliage partitions. Foliage indices are valid only for the queried snapshot. [Actor placement](/en/works/mcpworldeditor/docs/actors/) · [Grouping and attachments](/en/works/mcpworldeditor/docs/actor-hierarchy/) · [Components](/en/works/mcpworldeditor/docs/actor-components/) · [Actor splines](/en/works/mcpworldeditor/docs/actor-splines/) · [Instanced meshes](/en/works/mcpworldeditor/docs/instanced-meshes/) · [Foliage](/en/works/mcpworldeditor/docs/foliage/)

### Level organization and map checks

Check the map, adjust World Settings, manage actors in streaming levels, work with World Partition Data Layers and loaded regions, or edit Level Instances. Navigation and lighting builds have separate previews. A path query against existing navigation data does not start a build. [Map checks](/en/works/mcpworldeditor/docs/maps/) · [World Settings](/en/works/mcpworldeditor/docs/world-settings/) · [Streaming levels](/en/works/mcpworldeditor/docs/streaming-levels/) · [Data Layers](/en/works/mcpworldeditor/docs/streamed-world/) · [Partition regions](/en/works/mcpworldeditor/docs/world-partition-regions/) · [Level Instances](/en/works/mcpworldeditor/docs/level-instances/) · [Navigation](/en/works/mcpworldeditor/docs/navigation/) · [Lighting](/en/works/mcpworldeditor/docs/lighting-build/)

### Terrain and viewports

Read or update Landscape heights or paint weights in bounded regions, and edit Landscape splines through their dedicated topology tools. Check the loaded area, target layers, and edit requirements before applying changes. Each write covers one region. Multiple writes cannot be rolled back as a single transaction. Capture the viewport to inspect the scene and check whether PIE is idle, queued to start, or playing. [Height data](/en/works/mcpworldeditor/docs/landscape/) · [Paint layers](/en/works/mcpworldeditor/docs/landscape-paint-layers/) · [Landscape splines](/en/works/mcpworldeditor/docs/landscape-splines/) · [Viewport capture](/en/works/mcpworldeditor/docs/editor-viewport/) · [PIE state](/en/works/mcpworldeditor/docs/editor-pie/)

## Workflow

To update a batch of foliage instances, follow the [connection guide](/en/works/mcpworldeditor/docs/connect/) and query the target partition and instances in the target editor. Preview the edit against the current snapshot before applying it. If the snapshot is stale, query and preview again. Check the result, select only the level packages with changes you want to keep, then preview and apply the save using the [package saving guide](/en/works/mcpworldeditor/docs/save-level-packages/). Saving writes to disk and cannot be undone in the editor. If saving an empty package may delete a file, explicitly allow that operation.

## Development status

Work on UE 5.2–5.8 is ongoing. Compatibility remains unconfirmed, and testing across those versions is incomplete. [MCPWorldEditor user guide](/en/works/mcpworldeditor/docs/connect/)

## Support

Send feedback to [mzsh.me@icloud.com](mailto:mzsh.me@icloud.com).
