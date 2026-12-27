---
title: Connect to MCP World Editor
type: doc
slug: mcp-world-editor-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-world-editor
lang: en
translationKey: doc:mcp-world-editor:connect
sourceHash: 84c12f5e353e246ef02b586e503e1fd94a92702b1c2af35aeff7d4eb54539b55
translationStatus: translated
generatedBodyHash: 821073d022597e7fda52ebfbc7481cc06a0a5df2455196490599b8ce6f90b644
docPage:
  work: mcp-world-editor
  group: getting-started
  slug: connect
  order: 1
---

## Requirements and scope

MCPWorldEditor runs an HTTP service inside Unreal Editor so AI assistants can create actors, edit transforms and properties, and work with lights, levels, and the viewport.

- UE 5.2–5.9, Win64
- Editor only

## Configuration

Configure it under `Project Settings > Plugins > MCP World Editor`:

| Setting | Type | Default | Description |
|---|---|---|---|
| Port | int32 | 8760 | Shared by the plugins in the series; when occupied, up to 20 candidates are tried from this port |
| bAutoStart | bool | true | Start the service when the editor starts |
| RequestTimeoutSeconds | int32 | 30 | Tool execution timeout |
| MaxRequestBodyBytes | int32 | 1048576 | Request body limit for the single-plugin endpoint; restart the editor after changing it |
| MaxResponseBodyBytes | int32 | 8388608 | UTF-8 byte budget for tool results, including screenshot image data |

## MCP connection

Start the target Unreal Editor first. `bAutoStart` is on by default, so the service starts with the editor. The unified endpoint is `http://127.0.0.1:8760/mcp`; it gathers the tools of the series plugins running in the current editor, and this plugin's tools carry the `WE_` prefix. To connect to this plugin alone, use `http://127.0.0.1:8760/mcp/worldeditor`, which keeps the original tool names. If the port is occupied, copy the actual address with **Copy Endpoint URL** in the editor toolbar menu.

### Claude Code

Merge the `ue-world-editor` entry below into `mcpServers` in `.mcp.json` at the project root, keeping existing entries. If the toolbar shows a different port, use the actual address. To use it across projects, add a user-scope MCP server through Claude Code, which writes it to `~/.claude.json`.

```json
{
  "mcpServers": {
    "ue-world-editor": {
      "type": "http",
      "url": "http://127.0.0.1:8760/mcp/worldeditor"
    }
  }
}
```

### Other AI clients

Cursor, Windsurf, VS Code Copilot, and other clients keep their settings in different places. Follow the client's documentation to add the same MCP server address.

## Request validation and failures

Before a request reaches the Game Thread, the server checks required fields, types, and unknown fields against each tool's published `inputSchema`. Individual tools then validate asset paths, value ranges, and whether objects exist.

A tool request that times out before reaching the Game Thread is cancelled and can be retried once you have confirmed it is safe. If the Game Thread has already picked it up, the error returns `code=timeout_execution_in_progress`, `retryable=false`, and `stateMayHaveChanged=true`. The operation may still complete, so query the editor state before doing anything else and do not retry blindly.

Response size is checked after the tool runs. If a `tools/call` result exceeds the budget, the JSON-RPC error data returns `code=response_too_large`, `retryable=false`, and `stateMayHaveChanged=true`. This does not mean the tool was rolled back, so verify the editor state first here as well.

After connecting, call MCP `tools/list`. Once it returns, confirm the tools you need and their input schemas; the tool list changes between plugin versions.

## Feedback

Send feedback to [mzsh.me@icloud.com](mailto:mzsh.me@icloud.com).
