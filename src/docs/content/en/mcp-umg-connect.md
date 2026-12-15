---
title: Install and Connect MCPUMG
type: doc
slug: mcp-umg-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:connect
sourceHash: 691f052c23b35d523fffa27926846559e77a8462473a364e95be98ecb29a227a
translationStatus: translated
generatedBodyHash: 3718b0aac8f0f7dbe430325c4b20968c1bc5222982757d9c9f79d93710d78739
docPage:
  work: mcp-umg
  group: getting-started
  slug: connect
  order: 1
---

## Development Status and Requirements

This plugin is still in development and is not the final version. More features are under active development. Stay tuned.

- Unreal Engine 5.2–5.8, editor only.
- Build and runtime verification is currently complete on Windows only. macOS and Linux are declared but not yet tested.
- Optional: [MCPBlueprint](/en/works/mcp-blueprint/docs/connect/), for compiling, saving, and advanced Blueprint graph editing. Event action templates do not depend on MCPBlueprint.

For questions or feedback, visit the [unified contact page](https://mzsh.me/contact/) and add me on WeChat.

## Installation and Activation


**Install:** After the plugin is released, install MCPUMG for your UE version from the Epic Games Launcher. The launcher places it in the plugin directory of the matching engine automatically.

**Enable:** In **Edit → Plugins**, search for **MCP UMG** and confirm it is enabled. Restart the editor if prompted.

## Connecting an AI Client

In a client that supports MCP, add the unified server address `http://127.0.0.1:8760/mcp` to use the MZSH MCP plugins already started in the same editor. At this entry point, UMG tools use the `UMG_` prefix, for example `UMG_ListWidgetBlueprints`.

If you only need MCPUMG, connect to `http://127.0.0.1:8760/mcp/umg`, where tools keep their original names, for example `ListWidgetBlueprints`. The plugin starts with the editor by default. If the configured port is in use, the next 19 ports are tried in order, up to 65535. Automatic selection does not rewrite the configuration.

When multiple editors are running, call `MZSH_ListInstances` on either aggregate entry point, choose an instance by project path and PID, then connect to `http://127.0.0.1:<port>/mcp` using the `port` from the result and initialize again. The actual port is also shown in the log and the settings page. Instance records are written to `%LOCALAPPDATA%\MZSH\MCP\Instances` and are cleaned up on normal exit. All MZSH MCP plugins sharing the port must be recent enough to support automatic ports. Older plugins are not guaranteed to follow the fallback port.

If you are unsure how to configure it, fill in the client name and the actual address, and send the following message to the AI:

> I use [client name] and need to connect to MCPUMG. The server address is http://127.0.0.1:8760/mcp. Please guide me through the configuration in the way this client actually supports. After connecting, first confirm the current project, then list the Widget Blueprints under /Game/UI. Query only. Do not modify or save anything.

After a successful connection, the client should display the plugin tools. When multiple editors are running, check the project name, project file, and engine version returned at connection time before modifying assets. MCPUMG has no authentication. Expose the service only to trusted clients.

### Discovering Editor Instances

`MZSH_ListInstances` is provided only on the aggregate entry point `/mcp`. It does not use the `UMG_` prefix, and its parameter is an empty object `{}`. The returned `instances` array contains `projectFile`, `projectName`, `engineVersion`, `pid`, `port`, `sessionId`, `startedAt`, and `plugins`. `port` is the actual listening port, and `plugins` lists the short names of the plugins started in that instance.

For example, if the selected record has `port` `8761`, the unified connection address is `http://127.0.0.1:8761/mcp`, and the UMG-only address is `http://127.0.0.1:8761/mcp/umg`. After connecting, check the project and plugin session again. The `sessionId` in a discovery record cannot be used as a tool call token for MCPUMG.


### Shared MZSH_ Tools

The MZSH MCP plugins in the same editor share 11 `MZSH_` tools. They appear only once, under their full names, on both the aggregate entry point and `/mcp/umg`:

| Category | Tools | Relationship to MCPUMG |
|---|---|---|
| Save and editor | `MZSH_SaveAssets`, `MZSH_OpenAsset`, `MZSH_CloseAsset` | UMG save checks are added through rules registered by the plugin. A package is skipped with a reason code if a Widget Blueprint has compile errors, an old version is unsupported, or an image or font package is outside `/Game` or contains other assets. `CompileBeforeSave:true` compiles first. |
| Undo | `MZSH_Undo`, `MZSH_Redo` | Undo or redo the native UE transactions used by UMG edits. `ExpectedTransactionName` prevents undoing the wrong operation. |
| Screenshots | `MZSH_CaptureWidget`, `MZSH_CompareImages`, `MZSH_CaptureViewport`, `MZSH_CaptureEditor`, `MZSH_CaptureGraph`, `MZSH_CaptureThumbnail` | `MZSH_CaptureWidget` replaces `CaptureWidgetScreenshot`, and `MZSH_CompareImages` replaces `CompareUIImages`. Screenshots require an editor with rendering. In environments without rendering (NullRHI, command line), they are explicitly rejected instead of crashing. On UE5.2–5.5, `MZSH_CaptureWidget` rejects Widget Blueprints that do not meet the editing conditions, such as inherited ones or ones with Blueprint dependencies. See [Versions and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/). |

The old `SaveUIAsset`, `SaveWidgetBlueprint`, `CaptureWidgetScreenshot`, and `CompareUIImages` have been removed and replaced by the shared tools in the table above. The runtime UI screenshot tool `CaptureRuntimeWidgetScreenshot` and the temporary preview tools are still provided by MCPUMG.

## Server Settings

Open **Project Settings → Plugins → MCP UMG**.

| Setting | Purpose | Default and range |
|---|---|---|
| Port | The configured port shared by all MZSH MCP plugins in the current project. After a change, the service tries to switch. If no candidate port is available, the original entry point is kept. | Default 8760, range 1024–65535. |
| Actual Port / Server Status | The actual listening port and running status. Updated every second, read-only, and not written to the configuration. | The port is 0 when not running. |
| bAutoStart | Start the service with the editor. | Default true. |
| RequestTimeoutSeconds | Execution wait timeout for ordinary tools, in seconds. | Default 30, range 5–600. |
| CompileTimeoutSeconds | Separate wait timeout for compile-type tools, in seconds. | Default 120, range 30–1200. |

## Connecting to the Correct Project

The project context returned at connection time contains ProjectFile, ProjectName, EngineVersion, PluginVersion, ProcessId, ConfiguredPort, ActualPort, and SessionId. The unified entry point returns a session for each plugin. When multiple editors are running, check the project file and version before modifying assets. The sessionId in a discovery record and the plugin SessionId identify the instance and the plugin service respectively, and cannot substitute for each other.

A client that supports session validation can reuse the SessionId returned at connection time to avoid sending later operations to a different editor. When a session becomes invalid, confirm the connection target again first. Do not mix session fields into tool business parameters.

Older clients can still omit the session token. The token is used to check the target session and does not provide authentication.
