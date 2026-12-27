---
title: MCPDevTools
description: Let AI maintain Unreal Engine project assets and data through MCP, control the editor, and run project tasks such as packaging and adding C++ classes.
type: work
slug: mcp-dev-tools
categoryId: ue-plugins
categoryName: UE plugins
categoryOrder: 0
order: 19
status: In final testing
workInfo:
  channels:
    - kind: docs
      href: /en/works/mcp-dev-tools/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - asset tools and read-only development diagnostics
  - MCP series
lang: en
translationKey: mcp-dev-tools
sourceHash: 6e307fc9ad5977dae283e6fb880aebc177e9c04a081fd40317b7cd8840ec3590
generatedBodyHash: b828b3bc83e52e88a117f053f3b101f93127f520202fc7e6a571c8c8efcf4508
translationStatus: translated
coverAlt: MCPDevTools cover
websiteCoverUrl: /media/covers/works/mcp-dev-tools-20261101.webp
---

## About this work

MCPDevTools is an Unreal Engine editor plugin. Once enabled, it runs a local MCP server, and an MCP-compatible AI client can find and maintain project assets, edit data and input settings, control the editor, and run project tasks such as packaging or adding C++ classes from plain-language requests.

Tools that write assets and project files can preview first (`bDryRun`) and run after you confirm. Data, input, and asset setting edits use native Unreal transactions, can be undone, and only mark assets as modified. Import, export, asset file operations, project file generation, and packaging write to disk directly and cannot be undone.

[Enable and connect MCPDevTools](/en/works/mcp-dev-tools/docs/connect/)

## Main features

The plugin provides 53 tools plus 11 `MZSH_` tools shared by the MCP plugin series. The editor session's `tools/list` is the authoritative list of tools and parameters.

### Asset queries and cleanup

Find assets by path, type, name, or tag; read properties and references; audit and replace supported asset references; preview and then copy, rename, move, or delete assets.

[Querying assets](/en/works/mcp-dev-tools/docs/asset-registry/)

### Data editing

Create and edit DataAssets, DataTables, Curves, CurveTables, StringTables, and Primary Asset Labels, with CSV/JSON import and export for tables.

[DataAsset](/en/works/mcp-dev-tools/docs/data-assets/) · [DataTable](/en/works/mcp-dev-tools/docs/data-tables/) · [Curve](/en/works/mcp-dev-tools/docs/curves/) · [CurveTable](/en/works/mcp-dev-tools/docs/curve-tables/) · [StringTable](/en/works/mcp-dev-tools/docs/string-tables/) · [PrimaryAssetLabel](/en/works/mcp-dev-tools/docs/primary-asset-labels/)

### Enhanced Input

Create and edit Input Actions and Input Mapping Contexts.

[Enhanced Input](/en/works/mcp-dev-tools/docs/enhanced-input/)

### Import and export

Import and reimport meshes, animations, textures, and WAV files; export FBX, images, and WAV; change common texture, mesh, and sound settings.

### Editor control and diagnostics

Start and stop PIE (including multiplayer), run console commands and automation tests, and read editor state, logs, and crash reports.

[Diagnostics](/en/works/mcp-dev-tools/docs/inspect-editor/)

### Project tasks

Read and write project settings and Default config files, package for Win64 or cook only, create C++ classes and modules, enable or disable project plugins, and query source control status.

## Features and UE versions

| Feature | Description | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 | UE 5.9 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Asset queries | Find assets and read types, properties, and references. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Name and tag filters | Filter assets by name fragment, registry tag, and derived class. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Reference repair | Audit, locate, and replace asset references within supported types and versions. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| DataAssets | Find, read, create, and edit DataAssets. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| DataTables | Create DataTables and read or change rows. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| DataTable CSV/JSON | Export table text; import writable native flat string, name, bool, and int32 rows. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Curves | Create curves and read or change channels. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| CurveTables | Create CurveTables and read or change curve rows. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| StringTables | Maintain text entries and metadata. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| PrimaryAssetLabels | Create labels and read or edit properties. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Input Actions | Edit input settings, triggers, and modifiers. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Input Mapping Contexts | Create and edit ordered input mappings. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Asset saving | Save a supported single asset or a reference repair batch. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Development context | Read project, engine, and server information. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Project plugins | View discovered or enabled plugins. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Plugin log | Read the plugin log of the current session. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Editor log | Read the full editor log of this process, with cursor-based continuation and level and category filters. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Crash reports | Read crash summaries, call stacks, and crash log tails from Saved/Crashes, plus the log list in Saved/Logs. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| PIE control | Start, stop, and query PIE sessions, optionally multiplayer in one process (ListenServer, Client). | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Automation tests | List and run Automation tests in this editor, poll results, and cancel runs. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Editor state | Read engine and project, PIE, level, transaction, busy reasons, open asset editors, and MZSH framework information. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Console commands | Run any console command and return its output; refused while saving, garbage collecting, or in a transaction. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Shared open, close, save, and undo | Open or close the editor of any persistent asset, save assets, and undo or redo recent editor transactions (MZSH_ tools). | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Common asset settings | Edit supported texture, mesh, and sound fields, existing material slots, mesh sockets, and simple static mesh collision. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Source control status and preview | Query cached status and preview source control operations on explicit files. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Perforce add and check out | Add or check out explicitly named project files through the native provider. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Asset file operations | Preview and run restricted batch copy, rename, move, and delete. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Redirector preview | List redirectors and referencing packages by folder or explicit asset. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Redirector repair | Save approved referencing packages and delete fully fixed redirectors. | ✅ | ✅ | — | — | — | — | — | — |
| Native import and reimport | Import meshes, animations, textures, and WAV; reimport single-source static meshes, skeletal meshes, animations, textures, and WAV. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| New character import and options | A skeletal mesh can omit the Skeleton so the native FBX factory creates one, with material, texture, physics asset, collision, and scale options. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Asset export | Use native exporters to export static meshes, skeletal meshes, and animations to FBX, textures to images, and SoundWaves to WAV. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Project settings and ini | Read and write project settings such as default maps, GameMode, and collision channels, and raw lines of Default config files. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Project packaging | Preview or start Win64 UAT packaging or cook only, query progress, and cancel jobs. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| C++ classes and project files | Create project classes from native templates and generate project files separately. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| C++ classes from common base classes | Create project classes for 22 base classes such as Character, Pawn, PlayerController, GameMode, and Subsystem from native templates. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Enabling and disabling plugins | Preview or change plugin enablement in `.uproject`; takes effect after an editor restart. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Converting Blueprint-only projects and adding modules | Preview or write new Runtime and Editor modules; the first module of a Blueprint-only project is generated together with Target.cs. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Closing the editor before restart | Refused with unsaved changes or during PIE; otherwise the editor exits normally and is not reopened. | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## Workflow

1. **Connect your AI client.** Install the plugin for your engine version and give the client the MCP address.
2. **Query and locate the target.** Let the AI find assets and read their properties and references.
3. **Preview, then change.** Preview write operations, run them after you confirm, and read back the result.
4. **Save.** Save what you want to keep with `MZSH_SaveAssets` or the plugin's save tool.

## Known limitations

- Windows editor only.
- Repair of non-empty redirectors runs on UE 5.2 and 5.3 only; 5.4–5.9 refuse before writing, while preview works.
- Source control revert and submit are not provided.
- C++ compilation covers project modules through Live Coding only; compiling and packaging need a local C++ toolchain.
- Skeletal meshes with skin weight profiles, or still referenced by the undo history, cannot be reimported.

## Installation and connection

Installation: once the plugin is listed, install MCPDevTools to a matching Unreal Engine version through the Epic Games Launcher.

Enabling: after you restart the editor, the plugin is enabled by default and starts a local MCP server. The unified endpoint `http://127.0.0.1:8760/mcp` gathers the tools of the started plugins in the series within the same editor, and this plugin's tools carry the `DT_` prefix. To connect to this plugin only, use `http://127.0.0.1:8760/mcp/devtools`, where tools keep their original names. If the port is taken, the server tries the following ports; use the address shown on the editor settings page.

The plugin runs only in the editor, is not included in packaged games, and does not connect to any cloud service. You need to provide your own AI client.

## Support

For questions or feedback, use the [contact page](https://mzsh.me/contact/).
