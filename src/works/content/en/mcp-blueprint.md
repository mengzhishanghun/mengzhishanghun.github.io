---
title: MCPBlueprint
description: Connect AI tools through MCP to edit Unreal Engine Blueprints, manage members and components, and read compilation feedback.
type: work
slug: mcp-blueprint
categoryId: ue-plugins
categoryName: UE plugins
categoryOrder: 0
order: 18
status: On sale
workInfo:
  channels:
    - kind: sale
      href: https://www.fab.com/listings/22073900-edb6-456b-b840-753db7205713
    - kind: docs
      href: /en/works/mcp-blueprint/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - Blueprint discovery, editing and compilation feedback
  - MCP series
lang: en
translationKey: mcp-blueprint
sourceHash: 0018fc97513193293acf4eafc231a21d0e435896034b8bbf66a2dbf0e1498524
generatedBodyHash: ace8e5a80909a1a003329158048c361c8b0e84ca5be7aa00d33f6987be4c6714
translationStatus: translated
coverAlt: MCPBlueprint cover
websiteCoverUrl: /media/covers/works/mcp-blueprint-20261101.webp
docIds:
  - mcp-blueprint-connect
  - mcp-blueprint-workflow
  - mcp-blueprint-asset-lifecycle
  - mcp-blueprint-graphs
  - mcp-blueprint-graph-screenshots
  - mcp-blueprint-variables
  - mcp-blueprint-members-and-types
  - mcp-blueprint-events-dispatchers
  - mcp-blueprint-interfaces
  - mcp-blueprint-user-defined-structs
  - mcp-blueprint-user-defined-enums
  - mcp-blueprint-components-and-inheritance
  - mcp-blueprint-class-defaults
  - mcp-blueprint-class-inheritance
  - mcp-blueprint-timelines
  - mcp-blueprint-macros
  - mcp-blueprint-find-references
  - mcp-blueprint-tool-reference
  - mcp-blueprint-limits-troubleshooting
---

## About this work

MCPBlueprint is an Unreal Engine Editor plugin. Once enabled, it provides an MCP server on your machine. MCP-compatible AI clients can read and modify the Blueprints in your project from your natural-language requests.

You can ask the AI to find Blueprints, understand graph structure, and create nodes and connections. It can maintain variables, functions, macros, events, dispatchers, interfaces, Timelines, components, structs, and enums. After the edits, it compiles and reads errors and warnings that point to nodes, then arranges the layout, adds comment boxes, and takes screenshots to check the result. Most edits use native UE transactions and can be undone. Ordinary edits only mark the asset as modified. They do not save automatically, and you decide when to save.

The mini-game in the demo video was built by an AI that orchestrated Blueprint logic through MCPBlueprint. The footage comes from Unreal Engine running the game.

[Install and connect MCPBlueprint](/en/works/mcp-blueprint/docs/connect/) · [Buy on Fab](https://www.fab.com/listings/22073900-edb6-456b-b840-753db7205713)

## Main features

This version provides 39 Blueprint tools, plus 11 general `MZSH_` tools shared with plugins of the same series. Check the editor session's `tools/list` for the tools and parameters that are actually available.

### Find and manage Blueprint assets

Find Blueprints by path and read an overview of the parent class, graphs, variables, components, and interfaces. You can create ordinary Blueprints, function libraries, and macro libraries. You can duplicate, rename, delete, and reload assets, open or close the Blueprint editor, and compile and read structured diagnostics. Reloading from disk and deleting have extra impact checks and approval requirements.

[Read about asset management](/en/works/mcp-blueprint/docs/asset-lifecycle/)

### Edit nodes, connections, and graph layouts

Read the nodes, pins, connections, and positions in a graph and search for the nodes you can currently create. Then add and remove nodes, add and remove connections in batches, and set default values on unconnected input pins. To arrange a graph, you can choose the `Balanced`, `Straight`, `Compact`, or `Flow` layout. `Flow` can also wrap each event area in a comment box. The screenshot tool can capture the full graph, focus on a node, or capture a specified region.

[Read about graph editing](/en/works/mcp-blueprint/docs/graphs/) · [Read about graph screenshots](/en/works/mcp-blueprint/docs/graph-screenshots/)

### Manage variables, functions, and macros

Add, modify, and delete member variables and function-local variables, and adjust declaration properties such as type, default value, category, and tooltip. Create, rename, and delete functions, and add, remove, or modify function parameters. When call sites are involved, analyze the impact first and approve as required. Macros can be created, modified, renamed, and deleted in an ordinary Blueprint or a macro library.

[Read about variables](/en/works/mcp-blueprint/docs/variables/) · [Read about functions](/en/works/mcp-blueprint/docs/members-and-types/) · [Read about macros](/en/works/mcp-blueprint/docs/macros/)

### Events, dispatchers, interfaces, and Timelines

Create custom events and component events, declare event dispatchers, and generate call, bind, and unbind nodes. Create interface assets, and implement or remove interfaces for a Blueprint. Timelines support Float, Vector, LinearColor, and Event tracks and keyframe editing. You can also find where variables, functions, macros, events, and dispatchers are used, based on this Blueprint's declarations.

[Read about events and dispatchers](/en/works/mcp-blueprint/docs/events-dispatchers/) · [Read about interfaces and function libraries](/en/works/mcp-blueprint/docs/interfaces/) · [Read about Timelines](/en/works/mcp-blueprint/docs/timelines/) · [Read about finding references](/en/works/mcp-blueprint/docs/find-references/)

### User-defined Structs and Enums

Create and read user-defined Structs, add and remove fields, and rename them or change their types and defaults. Create and read user-defined Enums, add entries, change display names, delete entries, and move entries. Before you modify, you can preflight check the impact on references. Operations that may lose data or change the meaning of existing serialized values require explicit approval.

[Read about Structs](/en/works/mcp-blueprint/docs/user-defined-structs/) · [Read about Enums](/en/works/mcp-blueprint/docs/user-defined-enums/)

### Components, class defaults, and inheritance

Read the component tree of an Actor Blueprint, add, duplicate, and rename local components, change attachment parents and the root component, and modify component template properties. The class defaults tools modify the default properties of the Blueprint's generated class, including editable inherited properties. The class settings tools read and modify native settings such as display name, category, and abstract class. Changing the Blueprint parent class uses a separate tool for preflight check and execution.

[Read about components](/en/works/mcp-blueprint/docs/components-and-inheritance/) · [Read about class defaults and class settings](/en/works/mcp-blueprint/docs/class-defaults/) · [Read about parent classes](/en/works/mcp-blueprint/docs/class-inheritance/)

## In practice

The image below shows the `Think` function of a guard AI. It first checks the game phase, then branches by the `E_GuardState` enum into three branches: Patrol, Chase, and Return. Each branch is in its own comment box.

![Complete function graph of the guard AI state machine](/media-occurrence/work%3Amcp-blueprint%3Amedia%3A1)

The player controller event graph after arranging with the `Flow` layout of `FormatGraph`. Each key event, Event Tick, and Enter has its own comment box:

![Event graph arranged by FormatGraph](/media-occurrence/work%3Amcp-blueprint%3Amedia%3A2)

A Timeline raises a door panel: the `Open` event plays `Rise`, and each frame multiplies `Alpha` by the height to set the door panel position.

![Timeline raising a door panel](/media-occurrence/work%3Amcp-blueprint%3Amedia%3A3)

## Features and UE versions

| Feature | Description | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Blueprint discovery and reading | Find Blueprints and read members, graphs, nodes, pins, and declaration details. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ordinary Blueprints and inheritance | Create ordinary Blueprints and adjust the parent class and class settings. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Variables and defaults | Edit member variables, local variables, metadata, and class defaults. | ✅ | Local Modify limited | Local Modify limited | Local Modify limited | Local Modify limited | Local Modify limited | ✅ |
| Function creation, rename, and delete | Create, rename, and delete functions. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Function signature and detail editing | Edit signatures, parameters, and details. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Events and dispatchers | Maintain custom events, component events, and dispatchers, and create call, bind, and unbind nodes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Blueprint interfaces | Create interface assets, implement interfaces for a Blueprint, and add interface events and call nodes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Function libraries and macro libraries | Create library assets, edit functions and macros, and generate the matching call nodes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Graph editing | Search available nodes, add and remove nodes in batches, connect and disconnect wires, and edit pins. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Timeline | Create, read, and delete Timelines, and maintain playback settings, Float/Vector/Color/Event tracks, keyframes, and event outputs. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Node layout and comments | Add comment boxes, move nodes, and arrange graphs automatically. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| References inside a Blueprint | Locate the node usage sites of variables, functions, macros, events, and dispatchers based on this Blueprint's declarations. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Actor Blueprint components | Add, duplicate, and rename components, and maintain the hierarchy, root component, and template defaults. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Compile diagnostics | Compile Blueprints and read structured errors, warnings, and related nodes. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| User-defined structs | Create and query structs, and edit struct fields, types, and defaults. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| User-defined enum query and preview | Create and read enums, and preview enum entry changes and their impact on references. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| User-defined enum editing | Modify enum entries under reference and data-semantics gates. | ✅ | ✅ | ✅ | ✅ | ✅ | Limited by native undo | Limited by native undo |
| Blueprint asset operations | Explicitly save, reload, duplicate, rename, and delete Blueprint assets. Duplicate and delete also support user-defined structs and enums. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Blueprint editor window | Open and close the asset editor of a specified Blueprint. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Graph screenshots | Capture the full graph, a node, a fixed viewport, or a specified graph region. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

UE5.2–5.8 all support modifying function signatures and function details (Signature and Details of `ManageFunction`, including preview). On UE5.3–5.6, only when the parent class's internal handle is not yet resolved (the same applies to UE5.6 with remote object handle enabled) does the tool safely reject the request and return `AssociationGap`. Creating, renaming, and deleting functions are not affected.

When UE5.3–5.5 enable late object handle resolution, or UE5.6 enables late/remote object handle, Modify of `ManageLocalVariable` (including preview) returns `EngineVersionLimitation`, because these versions have no non-resolving `SuperStruct` read interface that can be reused directly. Local variables can still be added, read, and deleted. A modify request is rejected before edit planning and the transaction, and the details return `Editable=false` with the reason.

On UE5.7, a resident subobject may still point to a component Outer that is marked Garbage, so the compile association closure cannot be completed safely. This version therefore also rejects local Modify (including preview), and the details return `Editable=false`. Add, Remove, and read keep their original capability. The tool does not skip unsafe objects or force GC to let a modification through.

Platforms: the module declares three Editor platforms in `.uplugin`: Win64, Mac, and Linux. Build and runtime verification has so far been completed only on Windows. macOS and Linux are declared but not tested.

## Workflow

1. **Connect your AI client.** Install the plugin that matches your engine version and give the MCP endpoint to the client.
2. **Read and locate the target.** Find the Blueprint, read the overview and graph details, and identify the asset, node, or member to modify.
3. **Preflight check, then apply changes.** When the tool supports it, use dry-run first to see the scope of impact and the limits. When reference updates or data changes are involved, approve explicitly as required.
4. **Check, compile, and save.** Check the result in the editor and read the compile feedback. After you fix the problems, explicitly save the changes you want to keep.

## Installation and connection

Install: install MCPBlueprint for a matching Unreal Engine version through the Epic Games Launcher.

Enable: after you restart the editor, the plugin is enabled by default and starts its local MCP server. You do not need to add a plugin declaration to your project. The unified endpoint is `http://127.0.0.1:8760/mcp`. It aggregates the tools of plugins of the same series that are connected to the unified entry point and have started. Blueprint tools use the `BP_` prefix, for example `BP_ListBlueprints`. The single-plugin endpoint `http://127.0.0.1:8760/mcp/blueprint` keeps the tool names. The configured port is shared by the settings pages of all plugins and defaults to 8760. If it is occupied, the plugin automatically tries the next 19 ports and does not rewrite the configuration. Newer plugins of the same series in the same editor share the actual port. When you connect, use the actual address shown in the toolbar. The aggregate tool `MZSH_ListInstances` can discover the running instances on your machine. Instance records are in `%LOCALAPPDATA%\MZSH\MCP\Instances`.

Besides the 39 Blueprint tools, both endpoints also provide 11 general `MZSH_` tools shared by plugins of the same series (`MZSH_SaveAssets`, `MZSH_OpenAsset`, `MZSH_CloseAsset`, `MZSH_Undo`, `MZSH_Redo`, `MZSH_CaptureViewport`, `MZSH_CaptureEditor`, `MZSH_CaptureGraph`, `MZSH_CaptureThumbnail`, `MZSH_CaptureWidget`, `MZSH_CompareImages`). Their names do not carry the `BP_` prefix. Save Blueprints with `MZSH_SaveAssets`. Open and close editor windows with `MZSH_OpenAsset` and `MZSH_CloseAsset`. Building and running on macOS and Linux has not been verified.

## Purchase and documentation

The plugin is on sale on the [Fab listing](https://www.fab.com/listings/22073900-edb6-456b-b840-753db7205713). For your first session, start with [Install and connect MCPBlueprint](/en/works/mcp-blueprint/docs/connect/).

The documentation is organized by feature and covers assets and graphs, members and types, class structure, and reference material. Each guide explains how to use the feature, the required parameters, and the limits.

## Support

For questions or feedback, use the [unified contact page](https://mzsh.me/contact/).
