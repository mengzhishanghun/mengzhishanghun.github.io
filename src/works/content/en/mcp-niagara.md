---
title: MCPNiagara
description: Let AI inspect and edit Unreal Engine Niagara effects through MCP, including module stacks, parameters, renderers, compile diagnostics, and timed previews.
type: work
slug: mcp-niagara
categoryId: ue-plugins
categoryName: UE plugins
categoryOrder: 0
order: 22
status: In final testing
workInfo:
  channels:
    - kind: docs
      href: /en/works/mcp-niagara/docs/quickstart/
featured: false
draft: false
sitePublish: true
tags:
  - Niagara systems, emitters and modules
  - MCP series
lang: en
translationKey: mcp-niagara
sourceHash: a764210e593a5a9d631d2ae4a05658d32cfc31fd8000dd23b92f7ba092507f15
generatedBodyHash: e31ca724e1e74c7e34f7c248e7330bb3228bd853237ff59e9162b1cccf492663
translationStatus: translated
coverAlt: MCPNiagara cover
websiteCoverUrl: /media/covers/works/mcp-niagara-20261101.webp
---

## About this work

MCPNiagara is an Unreal Engine editor plugin. Once enabled, it runs a local MCP server, and an MCP-compatible AI client can inspect and edit the Niagara effects in your project from plain-language requests.

You can ask the AI to find systems and emitters, build module stacks, tune parameters and renderers, fix compile errors, and then simulate the system at chosen times to check the result. Edits use native Unreal transactions and can be undone with Ctrl+Z; undo is not guaranteed to remove newly created assets or a newly created Data Channel. Editing and compiling never save automatically; you decide when to save.

[Connect and run your first query](/en/works/mcp-niagara/docs/quickstart/)

## Main features

The plugin provides 53 Niagara tools plus 11 `MZSH_` tools shared by the MCP plugin series. The editor session's `tools/list` is the authoritative list of tools and parameters.

### Find and read

Find Niagara Systems, emitters, and modules, and read emitters, renderers, user parameters, and module order.

[Inspecting assets](/en/works/mcp-niagara/docs/inspect/)

### Systems and emitters

Create Systems, copy templates, and create standalone emitters; add, remove, rename, enable, or disable emitters, and adjust simulation target, local space, warmup, fixed bounds, and related properties.

[Systems](/en/works/mcp-niagara/docs/niagara-system-assets/) · [Emitters](/en/works/mcp-niagara/docs/edit-emitter/)

### Module stacks and inputs

Add, remove, reorder, and toggle modules in each stage; set local values, parameter links, dynamic inputs, and custom HLSL expressions, or add assignment modules directly.

### User parameters, data interfaces, and renderers

Add, remove, rename, and set user parameters; edit float and color curves and mesh sampling data interfaces; override parameters on a single NiagaraComponent placed in a level. Switch renderer types, append or remove a single renderer, and set materials, mesh lists, and material parameters.

[User parameters](/en/works/mcp-niagara/docs/parameters-preview/) · [Renderers](/en/works/mcp-niagara/docs/niagara-renderers/)

### Advanced features

Scalability settings and Effect Type assets, CPU event handlers, and simulation stages; Data Channel definitions and references on UE 5.5 and later.

### Check the result

Request a native compile and read the diagnostics; simulate a system at given times and get back images, active particle counts, and bounds.

[Thumbnails and previews](/en/works/mcp-niagara/docs/niagara-preview/)

## Features and UE versions

| Feature | Description | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 | UE 5.9 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Asset and module discovery | Page through Niagara Systems, emitters, and modules. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| System details | Read emitters, renderers, user parameters, and the ordered module list. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| System creation | Create an empty System or copy an existing template. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Emitter management | Add an emitter from an asset, then remove, rename, enable, or disable it. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Emitter properties | Adjust CPU/GPU simulation, local space, and supported value properties. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| System properties | Read and adjust warmup, fixed bounds, and fixed tick delta. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Module stacks | Add, remove, reorder, and toggle modules in System (SystemSpawn/SystemUpdate), emitter, particle Spawn/Update, event, and simulation stages. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Module inputs | Query nested inputs and adjust supported local values. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Input links and reset | Link module inputs to Particles, Emitter, System, or Engine attributes or to dynamic inputs, and reset them to default; data interface inputs expose readable and writable properties. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Object asset inputs | Set or clear assets on texture, static mesh, and material object inputs. | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| User parameters | Add, set, and remove value parameters (float, integer, bool, vector, color, and so on) and Texture, StaticMesh, and Material object parameters. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Component parameter overrides | Read, override, and restore user parameters on a single NiagaraComponent in a level, addressed by component path, without changing the System asset. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Parameter links | Link an existing user parameter of the same type to a module or dynamic input. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Dynamic inputs | Assign a dynamic input script whose output type matches the module input. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Custom expression inputs | Set a module input to a custom HLSL expression and read it back. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Assignment modules | Add a Set Parameters node to a chosen stage to assign attributes directly. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Curve data interfaces | Create and edit float and RGBA curves in System user parameters. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Mesh sampling data interfaces | Configure the static mesh source, and the preview mesh and source mode for skeletal meshes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Renderer editing | Switch renderer types and change supported properties and material references. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Adding and removing renderers | Append a single renderer to an emitter, or remove one by index. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Mesh renderer list | Set the ordered static mesh list of a Mesh Renderer, with scale, rotation, and pivot offset per mesh. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Renderer material parameters | Write the renderer's scalar, vector, texture, and other material parameter lists. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Quality level switches and object references | Toggle emitters and renderers by quality level mask; set single object references such as the Sprite cutout texture or the Component Renderer component type. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Compile feedback | Request a native compile and read the final state and diagnostics. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Save and open | Explicitly save Niagara assets and open the asset editor. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Preview thumbnails | Return an existing thumbnail as PNG; if there is none, an editor with real rendering renders one. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Timed simulation preview | Simulate a System at given times in a separate preview scene and return images, active particle counts, and bounds per frame. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Standalone emitter creation | Copy an existing template into a reusable standalone emitter asset. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Scalability settings | Bind an existing Effect Type and adjust simple distance, instance count, and spawn count overrides. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Effect Type assets | Create, read, and edit an Effect Type's update frequency, cull reaction, significance handler, and simple culling settings per quality level. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Event handlers | Manage CPU event receiving stages and bindings to existing event sources. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Simulation stages | Read, add, and remove simulation stages, adjust basic properties, add modules to a stage, and bind Grid2D, Grid3D, or RenderTarget2D data interfaces as the iteration source. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Data Channel definitions | Create Global channels and read and replace variable definitions. | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| Data Channel references | Read and write the channel references stored in module Reader/Writer data interfaces. | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ |

## Workflow

1. **Connect your AI client.** Install the plugin for your engine version and give the client the MCP address.
2. **Find and read the target.** Locate the System or emitter and read its module stack, parameters, and renderers.
3. **Change and check.** Let the AI adjust modules, parameters, or renderers, compile, then simulate at chosen times and look at the images and particle counts.
4. **Save.** Review the result in the editor and save what you want to keep with `MZSH_SaveAssets`.

## Known limitations

- UE 5.2–5.4 have no Data Channel support; related calls are refused.
- On UE 5.2, `SetModuleInput` does not accept an object asset path (`ObjectAssetPath`), and `MZSH_CaptureThumbnail` does not work for Niagara assets; use `CapturePreview` instead.
- Editing Scratch Pad modules is not supported.
- Unsupported or protected structures, such as certain writes on inherited emitters, are refused with an explanation.
- macOS and Linux are declared in the `.uplugin` but have not been built or tested.

## Installation and connection

Installation: once the plugin is listed, install MCPNiagara to a matching Unreal Engine version through the Epic Games Launcher.

Enabling: after you restart the editor, the plugin is enabled by default and starts a local MCP server. The unified endpoint `http://127.0.0.1:8760/mcp` gathers the tools of the started plugins in the series within the same editor, and Niagara tools carry the `NI_` prefix. To connect to this plugin only, use `http://127.0.0.1:8760/mcp/niagara`, where tools keep their original names. If the port is taken, the server tries the following ports; use the address shown on the editor settings page.

The plugin runs only in the editor, is not included in packaged games, has no third-party dependencies, and does not connect to any cloud service. You need to provide your own AI client.

## Support

For questions or feedback, use the [contact page](https://mzsh.me/contact/).
