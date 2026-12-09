---
title: Install and Connect MCPBlueprint
type: doc
slug: mcp-blueprint-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/connect/
lang: en
translationKey: doc:mcp-blueprint:connect
sourceHash: de612df4e0127b24dcc6173f1976d242e16b886a8419b405c27e8436afd68b11
translationStatus: translated
generatedBodyHash: 94ebde7477462110da814754f2e22112d5d5dfffa0be03735625c0dc9ca7fc7b
docPage:
  work: mcp-blueprint
  group: getting-started
  slug: connect
  order: 1
---

## Requirements and installation

- The source targets Unreal Engine 5.2+ Editor, and the module declares Windows, macOS, and Linux as target platforms. For the version range of each feature, see the ["Features and UE versions" table on the work page](/en/works/mcp-blueprint/). For specific limits, see the relevant section.
- An MCP client that supports a local HTTP server.
- The plugin package must match the exact Unreal Engine minor version.

Install: install MCPBlueprint for the target UE version through the Epic Games Launcher. The plugin package must match the engine minor version.

Enable: after you restart the editor for the target version, MCP Blueprint is enabled by default and starts its server. You can check the enabled state under "Edit → Plugins". Install it once per engine. You do not need to add a plugin declaration to any project.

## Connect an AI client

MCPBlueprint enables itself automatically and starts its local MCP server when the editor starts. You do not need to enable the plugin manually in each project or add a plugin declaration to the project's `.uproject`.

Have your AI client connect to MCPBlueprint through its own MCP configuration process, and give it the endpoint shown in the plugin toolbar. The unified endpoint is `http://127.0.0.1:8760/mcp`. It can reach the tools of any plugin in the same series that is connected to the unified entry point and has started. Blueprint tools use the `BP_` prefix, for example `BP_ListBlueprints`. To connect only the Blueprint plugin, use `http://127.0.0.1:8760/mcp/blueprint`. The tool names stay the same. If the configured port is occupied, the plugin tries up to 20 candidate ports starting from that port. It does not wrap around and does not rewrite the configuration. Newer plugins of the same series in the same editor share the actual port. Each AI client uses a different configuration format, so use the actual address shown in the toolbar when you connect.

When you run several editors, call `MZSH_ListInstances` (with empty arguments) on the aggregate endpoint to read the project path, PID, port, and address of each local instance, then connect to the instance you need. After connecting, run `initialize` again. The direct-connection identity is in `result._meta.mzshContext`, and the aggregate identity is in `result._meta.mzshContexts.blueprint`. In a call, you can carry the target `SessionId` in `params._meta.MZSHExpectedSessionId`. If you omit it, calls work as before. A wrong or mistyped value is rejected before the tool runs. This is a guard against misdirected calls, not identity authentication. Instance records are written to `%LOCALAPPDATA%\MZSH\MCP\Instances` and are cleaned up on normal exit.

Steps for connecting when you run several editors: first connect to the aggregate endpoint `http://127.0.0.1:8760/mcp`, call `MZSH_ListInstances` to find the port of the target project, then reconnect through that port and check the project path in `mzshContext`. For the complete real-project verification procedure, see the real-project test plan.

If you are not sure how to configure it, you can tell the AI: "The client I use is [client name]. Connect to http://127.0.0.1:8760/mcp/blueprint using that client's MCP configuration method, and list the available tools." Replace the client name with the one you actually use.

String `enum` and `const` values are case-sensitive. Use the spelling given by `tools/list`.

The server binds only to the local machine. Browser-style `Origin` values are limited to `localhost`, `127.0.0.1`, and `[::1]`. Ordinary non-browser MCP clients can omit `Origin`.

## Quick start

Prepare the path of an existing Blueprint asset, for example `/Game/Blueprints/BP_Player`. You can tell the AI: "Read the overview of this Blueprint and list its functions, member variables, and components. Do not modify the asset." The AI uses `GetBlueprintOverview` with `BlueprintPath`. If you are not sure of the path, find it first with `ListBlueprints`. On success, it returns an overview of the parent class, graphs, declarations, and components.

## Settings

Open **Project Settings → Plugins → MCP Blueprint**:

- **Port** — defaults to `8760` and is shared by all MZSH MCP plugins. It is saved in `[MZSH.MCP] Port`. After you change it, the running server picks the actual port again. If the whole candidate range is unavailable, the original endpoint is kept.
- **Actual Port / Server Status** — read-only display of the actual listening port and the Running/Stopped state. It is not written to the configuration.
- **Auto Start** — starts the server with the editor.
- **Auto Compile After Modify** — compiles automatically after supported writes.
- **Request Timeout Seconds** — timeout for ordinary tools.
- **Compile Timeout Seconds** — separate timeout for compilation tools.
