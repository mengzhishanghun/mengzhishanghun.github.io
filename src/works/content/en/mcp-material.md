---
title: MCPMaterial
description: Let AI inspect and edit Unreal Engine materials through MCP, including node graphs, material instances, material functions, parameter collections, and compile checks.
type: work
slug: mcp-material
categoryId: ue-plugins
categoryName: UE plugins
categoryOrder: 0
order: 21
status: In final testing
workInfo:
  channels:
    - kind: docs
      href: /en/works/mcp-material/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - material graphs and material instances
  - MCP series
lang: en
translationKey: mcp-material
sourceHash: e29475a6761c4fc82a972787797a15ec8eff67d3d1bf5b5b5f63d203f4b41176
generatedBodyHash: 9be7c954abd217d4c190276d6d5d22553a322c3c5dde6272dc6fb95817b94873
translationStatus: translated
coverAlt: MCPMaterial cover
websiteCoverUrl: /media/covers/works/mcp-material-20261101.webp
---

## About this work

MCPMaterial is an Unreal Engine editor plugin. Once enabled, it runs a local MCP server, and an MCP-compatible AI client can inspect and edit the Materials, Material Instances, Material Functions, and Material Parameter Collections in your project from plain-language requests.

Finding assets, reading node graphs, adding or removing nodes, adjusting instance parameters, compiling, and checking statistics can all be done in the conversation. Most edits use native Unreal transactions and can be undone with Ctrl+Z. Edits only mark assets as modified and nothing is saved automatically.

[Install and connect MCPMaterial](/en/works/mcp-material/docs/connect/)

## Main features

The plugin provides 28 material tools plus 11 `MZSH_` tools shared by the MCP plugin series. The editor session's `tools/list` is the authoritative list of tools and parameters.

### Find and read

Search Materials and instances by folder and type; read graphs, links, inherited and overridden parameters, and properties such as blend mode and shading model.

### Create assets

Create base Materials, Material Instances, Material Functions (including Material Layer and Layer Blend), function instances, and Material Parameter Collections.

[Material assets](/en/works/mcp-material/docs/material-assets/)

### Graph editing

Search expressions, batch add, change, or delete nodes and links, set texture and sampler properties, arrange node layout, and frame the graph view.

[Editing graphs](/en/works/mcp-material/docs/edit-graph/)

### Material Instances

Set and reset scalar, vector, texture, static switch, and other parameters, override base properties, change the parent, and edit the material layer stack.

[Instance parameters](/en/works/mcp-material/docs/instance-parameters/)

### Functions and parameter collections

Edit function graphs and refresh the Materials that call them; add, remove, or rename collection members, with references in Materials and functions updated on rename. Before changing a function graph, updating a function, or changing a collection, you can preview which assets are affected and then list the assets allowed to change.

### Check the result

Compile and read errors, query instruction counts and sampler usage, render a preview sphere, and capture the graph.

[Compilation](/en/works/mcp-material/docs/material-compilation/) · [Preview](/en/works/mcp-material/docs/material-preview/)

## Features and UE versions

| Feature | Description | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 | UE 5.9 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Material search | Find Materials and instances by folder and type, with paging. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Material graph queries | Read expressions, links, and editable properties. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Parameter queries | Read parameter identity, inherited values, and local overrides. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Batch property queries | Read effective blend mode, shading model, two-sided, and other properties of Materials and instances. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Expression discovery | Look up expression classes with their inputs and outputs. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Materials and instances | Create a base Material, or a new instance from a Material or instance. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Material properties | Change blend mode, shading model, two-sided, and material domain; instances can override or clear base properties (blend mode, two-sided, opacity mask clip value, and so on). | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Graph editing | Batch add, update, and delete expressions and links; set texture and sampler properties. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Graph layout | Arrange node positions in material or function graphs. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Graph view framing | Frame all or selected nodes in the material or function graph editor for viewing and screenshots. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Instance parameters | Set scalar, vector, texture, static switch, static component mask, and structured parameters. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Clearing overrides | Reset chosen parameters to their inherited values. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Changing the parent | Change the parent Material while keeping compatible global overrides. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Material layer stack | View the layer stack and add or remove blend layers. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Layer order, visibility, and names | Swap two non-background layers, show or hide layers, and rename them; layer parameter overrides on the instance follow the swap. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Function instance creation | Create function, layer, and layer blend instances from a material function or function instance. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Function instance parameters | View, set, and reset scalar, vector, texture, and static switch parameters of function instances. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Material function creation | Create plain functions, Material Layer, and Layer Blend function assets. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Function graph queries and edits | Read function graphs and interfaces; preview and then approve graph changes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Function updates | Refresh callers and choose which consumers to compile. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Parameter collections | Create and query collections, add, delete, or rename members, and change defaults; renaming updates the material and function expressions that use the member and lists references that could not be updated, such as Blueprints. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Material compilation | Compile a Material and return diagnostics. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Compile statistics | Read maximum vertex and pixel instruction counts, sampler usage, and existing compile errors of the current resource. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Substrate query | Read the project setting and the compiled material type. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Substrate resource mode | Check whether the current material resource uses Substrate. | — | — | — | — | — | ✅ | ✅ | ✅ |
| Explicit save | Save Materials, instances, functions, and parameter collections. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Asset windows | Open and close asset editors. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Material preview | Render a preview sphere as PNG. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## Workflow

1. **Connect your AI client.** Install the plugin for your engine version and give the client the MCP address.
2. **Find and read the target.** Locate the Material or instance and read its graph and parameters.
3. **Change and check.** Let the AI change nodes or parameters, then compile and check the statistics and preview sphere.
4. **Save.** Review the result in the editor and save what you want to keep with `MZSH_SaveAssets`.

## Known limitations

- On UE 5.3 without a renderer (NullRHI or headless command line), material functions and function instances cannot be created or edited; those tools return `FunctionRendererRequired`. A normal editor with rendering is not affected.
- Asset window and screenshot tools need an editor with real rendering; they are refused under commandlets and NullRHI.
- The Substrate resource mode query is available on UE 5.7–5.9 only.
- Function graph editing does not support DynamicParameter, Landscape, or Interchange expressions.
- macOS and Linux are declared, but building and running there have not been verified.

## Installation and connection

Installation: once the plugin is listed, install MCPMaterial to a matching Unreal Engine version through the Epic Games Launcher.

Enabling: after you restart the editor, the plugin is enabled by default and starts a local MCP server. The unified endpoint `http://127.0.0.1:8760/mcp` gathers the tools of the started plugins in the series within the same editor, and material tools carry the `MT_` prefix, for example `MT_ListMaterials`. To connect to this plugin only, use `http://127.0.0.1:8760/mcp/material`, where tools keep their original names. If the port is taken, the server tries the following ports; use the address shown on the editor settings page.

The plugin runs only in the editor, is not included in packaged games, has no third-party dependencies, and does not connect to any cloud service. You need to provide your own AI client.

## Support

For questions or feedback, use the [contact page](https://mzsh.me/contact/).
