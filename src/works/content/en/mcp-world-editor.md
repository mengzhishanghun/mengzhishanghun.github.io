---
title: MCPWorldEditor
description: Let AI inspect and edit Unreal Engine levels through MCP, including actors, volumes and lights, navigation builds, Data Layers, and Level Instances.
type: work
slug: mcp-world-editor
categoryId: ue-plugins
categoryName: UE plugins
categoryOrder: 0
order: 24
status: In final testing
workInfo:
  channels:
    - kind: docs
      href: /en/works/mcp-world-editor/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - Actors, levels, terrain and viewports
  - MCP series
lang: en
translationKey: mcp-world-editor
sourceHash: b7fd70373bc5d2dce6e41d293c40392adff024a6e8b9507354d19a1fb22fff17
generatedBodyHash: 9a21ea76b04e1ce99ec1529316241ee49ac66dc3d27d3101e73dfdbe11f70e7c
translationStatus: translated
coverAlt: MCPWorldEditor cover
websiteCoverUrl: /media/covers/works/mcp-world-editor-20261101.webp
---

## About this work

MCPWorldEditor is an Unreal Engine editor plugin. Once enabled, it runs a local MCP server, and an MCP-compatible AI client can inspect and edit your levels from plain-language requests.

You can ask the AI to query the scene, place and organize actors, add volumes and lights, check the map and build navigation, and edit splines, Data Layers, and Level Instances. Most scene edits use native Unreal transactions and can be undone with Ctrl+Z; after undoing an operation that generates files, such as mesh merging, the new files remain on disk.

[Enable and connect MCPWorldEditor](/en/works/mcp-world-editor/docs/connect/)

## Main features

The plugin provides 81 tools plus 11 `MZSH_` tools shared by the MCP plugin series. The editor session's `tools/list` is the authoritative list of tools and parameters.

### Levels

Create, open, duplicate, and save levels, including duplication of World Partition levels; read and change writable World Settings properties.

[Saving](/en/works/mcp-world-editor/docs/save-level-packages/) · [World Settings](/en/works/mcp-world-editor/docs/world-settings/)

### Actors and components

Query, spawn, duplicate, replace, and delete actors, and edit components and attachments; merge static mesh actors into one new static mesh or group them into ISM/HISM instances.

[Actors](/en/works/mcp-world-editor/docs/actors/) · [Components](/en/works/mcp-world-editor/docs/actor-components/) · [Groups and attachments](/en/works/mcp-world-editor/docs/actor-hierarchy/)

### Placement, volumes, and lights

Align, snap to ground, and array actors, batch replace material and static mesh references, measure bounds and distances, and manage folders, layers, and groups; place 11 kinds of box volumes, create and adjust lights, and set up basic outdoor lighting in one step.

### Checks and builds

Run Map Check, preview and build navigation, and choose lighting build quality; navigation data, HLOD, and level conversion for World Partition run in a subprocess.

[Map checks](/en/works/mcp-world-editor/docs/maps/) · [Navigation](/en/works/mcp-world-editor/docs/navigation/) · [Lighting builds](/en/works/mcp-world-editor/docs/lighting-build/)

### Large scenes

Streaming levels, World Partition region loading, Data Layers, Level Instances and Packed Level Actor Blueprints, non-foliage instanced meshes, splines, and spline meshes.

[Streaming levels](/en/works/mcp-world-editor/docs/streaming-levels/) · [Region loading](/en/works/mcp-world-editor/docs/world-partition-regions/) · [Data Layers](/en/works/mcp-world-editor/docs/streamed-world/) · [Level Instances](/en/works/mcp-world-editor/docs/level-instances/) · [Instanced meshes](/en/works/mcp-world-editor/docs/instanced-meshes/) · [Splines](/en/works/mcp-world-editor/docs/actor-splines/)

### Viewport and screenshots

Control the viewport camera and render modes, and capture the viewport with `MZSH_CaptureViewport`.

[Viewport](/en/works/mcp-world-editor/docs/editor-viewport/)

This plugin does not provide landscape, foliage, or PCG editing, and does not control PIE.

## Features and UE versions

Versions marked with a check have been verified. "Compile only" means the feature has only been compiled on that version and not run.

| Feature | Description | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 | UE 5.9 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Level management and saving | Create, open, duplicate, and query levels (duplication supports World Partition levels and temporarily loads all actors), view the level Blueprint, and save the current level; other assets are saved with the shared tool `MZSH_SaveAssets`. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅¹ | ✅ | ✅ |
| Actors and components | Query actor details and exact component object and type paths; create, duplicate, replace, merge (into one new static mesh with optional single-material baking, or grouped into ISM/HISM instances by mesh), and delete actors; edit attachments and add or remove components. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Transforms, properties, and placement | Edit transforms, properties, tags, visibility, and collision; align, snap to ground, and array actors. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Common volumes | Create box-shaped post process, blocking, trigger, nav bounds, audio, lightmass importance, physics, pain causing, KillZ, cull distance, and nav modifier volumes with size, location, and rotation. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Batch reference replacement | Replace exact material or static mesh references in the components and material slots of chosen actors. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Bounds and distance measurement | Query world axis-aligned bounds, combined extents, pivot distance, and the shortest distance between bounds. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Viewport and screenshots | Read and set camera, viewport type, and render mode, and focus actors; capture the viewport with the shared tool `MZSH_CaptureViewport`. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Lights and world settings | Create and adjust lights; read and edit writable World Settings properties. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Outdoor lighting kit | Set up sun light, sky atmosphere, sky light, and height fog in one step, optionally with volumetric clouds and a post process volume, and read or write common properties. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Map check, navigation, and lighting builds | Check the map, preview and build navigation for loaded visible areas, query paths, choose lighting build quality, and build reflection captures when rendering is available; navigation data, HLOD, and level conversion for World Partition worlds run in a subprocess with tracked status. Reflection captures are refused under Null RHI, and partition builds are refused when the required engine builder is missing. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Static lighting build | Run Lightmass with `BuildLighting`, track status, and apply the result (BuiltData); requires a rendering RHI and is refused under Null RHI, when the level forces no precomputed lighting, or when the project disables static lighting. | ✅ | Compile only | Compile only | Compile only | Compile only | Compile only | Compile only | ✅ |
| Materials and assets | Query assets, set actor materials, dynamic parameters, and static meshes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Streaming levels and region loading | Manage streaming levels, move actors, and load or unload World Partition regions. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Data Layers | Query and create Data Layers, assign actors, and manage hierarchy, visibility, and load state. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Level Instances | Create and edit Level Instances, commit or discard edits, break instances, and generate Packed Level Actor Blueprints. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Instanced meshes | Query and edit non-foliage ISM/HISM instances and convert between instanced meshes and actors. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Splines and spline meshes | Read spline data, add, remove, and adjust control points, and edit spline meshes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Actor organization | Query and select actors; manage folders, layers, and groups. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Editor control | Line traces; undo and redo use the shared tools `MZSH_Undo` and `MZSH_Redo`. Editor state, PIE control, and console commands are provided by MCPDevTools. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

¹ On UE 5.7, duplicating a World Partition level lost the editor session once during a long batch test. It has not been reproduced since, and the cause is unknown.

## Workflow

1. **Connect your AI client.** Install the plugin for your engine version and give the client the MCP address.
2. **Query and locate the target.** Let the AI read the level and actors and decide what to change.
3. **Preview, change, and check.** Preview batch operations before running them, and check the result with viewport screenshots.
4. **Save.** Save levels with `SaveLevel` and other assets with `MZSH_SaveAssets`.

## Known limitations

- Tools refuse with an explanation when the target is ambiguous, an object is read-only or locked, or engine conditions are not met.
- On UE 5.2, creating a Data Layer requires an existing DataLayerAsset.
- On UE 5.2 and 5.3, starting the editor off-screen with D3D12 may trigger an engine SwapChain4 ensure (it also happens without this plugin series). Rendering features on these two versions were fully accepted on D3D11, with additional rendering cases run on D3D12.
- Reflection capture builds need rendering.
- Building and running on macOS and Linux have not been verified; the plugin modules target Win64 only.

## Installation and connection

Installation: once the plugin is listed, install MCPWorldEditor to a matching Unreal Engine version through the Epic Games Launcher.

Enabling: after you restart the editor, the plugin is enabled by default and starts a local MCP server. The unified endpoint `http://127.0.0.1:8760/mcp` gathers the tools of the started plugins in the series within the same editor, and this plugin's tools carry the `WE_` prefix. To connect to this plugin only, use `http://127.0.0.1:8760/mcp/worldeditor`, where tools keep their original names. If the port is taken, the server tries the following ports; use the address shown on the editor toolbar.

The plugin runs only in the editor, is not included in packaged games, has no third-party dependencies, and does not connect to any cloud service. You need to provide your own AI client.

## Support

For questions or feedback, use the [contact page](https://mzsh.me/contact/).
