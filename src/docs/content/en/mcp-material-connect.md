---
title: Connect to MCP Material
type: doc
slug: mcp-material-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-material
lang: en
translationKey: doc:mcp-material:connect
sourceHash: 474be1dfd7966af081ff403e9624eff9e5fa60630bdd8a0f2512b342bb48bfc2
translationStatus: translated
generatedBodyHash: 3427be2aafd8075f4a49f6b53d7453c5a8f241755baffc058bce4f42e7536927
docPage:
  work: mcp-material
  group: getting-started
  slug: connect
  order: 1
---

## Endpoint and supported versions

MCPMaterial exposes Unreal Editor material and material-instance workflows to AI clients through MCP tools. The plugin supports Unreal Engine 5.2–5.9 (Win64, Mac, Linux). The unified endpoint is `http://127.0.0.1:8760/mcp`, where this plugin's tools carry the `MT_` prefix. The single-plugin endpoint is `http://127.0.0.1:8760/mcp/material`, which keeps original names such as `ListMaterials`. Plugins in the series share the default port `8760`; when it is occupied, up to 20 candidates are tried. `ActualPort` in the MCP Material project settings shows the port in use.

## HTTP limits and failures

HTTP request bodies default to a 1 MiB limit and JSON-RPC response bodies to 8 MiB; both are configurable in the MCP Material project settings.

The server recursively enforces every tool input schema, rejecting unknown fields, missing required fields, invalid types, and out-of-range values even for raw `tools/call` requests.

Oversized tool results preserve the real success/error terminal state while omitting excessive content; do not blindly retry a successful write tool solely because its result was omitted.

JSON-RPC treats only messages without an `id` member as notifications; an explicit `id:null` still receives a response with a null id.

If the GameThread has picked up the operation, it may keep running after the client reports a timeout. Read the target asset back to see whether the request took effect before deciding whether to retry.

## Feedback

Send feedback to [mzsh.me@icloud.com](mailto:mzsh.me@icloud.com).
