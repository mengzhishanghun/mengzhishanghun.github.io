---
title: Enable and Connect MCP Dev Tools
type: doc
slug: mcp-dev-tools-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-dev-tools
lang: en
translationKey: doc:mcp-dev-tools:connect
sourceHash: 2622cd204f6aab355005f687f5c53e8ccf0df8603ed6f867736a1e41e7a190f7
translationStatus: translated
generatedBodyHash: 6f47f97c33405360dd3d20cbb0279cb1976125a04ea9b96da4dae38e158e8734
docPage:
  work: mcp-dev-tools
  group: getting-started
  slug: connect
  order: 1
---

## Enable and configure the plugin

MCPDevTools provides asset queries and editing, project workflows, and editor control and diagnostics over HTTP MCP in Unreal Editor (UE 5.2–5.9, Win64). Enter the address from the editor log in your MCP client. Once connected, use `tools/list` to check which tools that editor instance offers.

Place `Plugins/MCPDevTools` in your project's `Plugins` directory and enable `MCPDevTools` in the `.uproject` `Plugins` array. After opening the editor, configure the port and automatic startup under **Project Settings → Plugins → MCPDevTools**. The unified endpoint is `http://127.0.0.1:8760/mcp`, where this plugin's tools carry the `DT_` prefix. The single-plugin endpoint is `http://127.0.0.1:8760/mcp/devtools`, which keeps the original tool names. Plugins in the series share the default port `8760`; when it is occupied, up to 20 candidates are tried from the configured port, so use the actual address.

## Preview writes and save explicitly

1. Use the relevant `Get...` tool to read the complete current values. If the type or fields are unclear, call `GetAssetTypeSchema`. For creation, keep the default `bDryRun=true` first, check the path, class, or mode, then set `bDryRun=false`.
2. For edits, copy the complete old values into the corresponding `Expected...` parameters and provide the new values. Start with the default dry-run, then set `bDryRun=false`. Conflicts or invalid fields cause rejection. Created or edited assets are dirty in memory.
3. Once you have checked the result, call `SaveAsset` separately to write that asset package. Tools do not automatically check out files, overwrite an existing creation path, or save referenced assets.

| Type | Tools | Purpose and main parameters |
|---|---|---|
| Save | `SaveAsset` | Explicitly save one supported standalone asset package under `/Game` using `AssetPath`. Does not save referenced assets or automatically check out read-only files. |

## Scope

Besides the asset tools, the plugin provides PIE control, console commands, project packaging, C++ classes and project files, and project settings and ini tools. For each tool's parameters and limits, go by `tools/list` on your instance. The plugin has no authentication, so expose the service only to trusted clients.
