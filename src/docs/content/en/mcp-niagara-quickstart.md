---
title: Prepare and query Niagara for the first time
type: doc
slug: mcp-niagara-quickstart
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-niagara
docPage:
  work: mcp-niagara
  group: getting-started
  slug: quickstart
  order: 1
lang: en
translationKey: doc:mcp-niagara:quickstart
sourceHash: 7bc37d865e65ede61cb64ce05b5ac269c64e6da4fe88c3f13e72c420e7a89a3c
translationStatus: translated
generatedBodyHash: 6777db34535456849eff444d2c3195235e1ba4d4c71f0e9056343e095b8dd7bf
---

## Prepare the session

This page starts with MCPNiagara installed and loaded in an Unreal Editor session. Obtain the MCP service address configured for the target editor and add that service in your AI client, following the client's official configuration instructions.

The plugin supports the UE 5.2–5.9 editor and is enabled by default after installation. The unified endpoint is `http://127.0.0.1:8760/mcp` (Niagara tools carry the `NI_` prefix); to connect to this plugin only, use `http://127.0.0.1:8760/mcp/niagara`. If the port is taken, the server tries the following ports, so use the address shown on the editor settings page. For first use, try it on a copy of your project and check that the client is connected to the intended project.

## Run the first query

You can give the AI this request:

> Connect to the target editor using the MCP address I provide. First list the project's Niagara Systems, then read the system I specify. Do not modify, create, or save assets yet.

Use `ListNiagaraSystems` to find Systems and `GetSystemDetail` to read system details. Continue paged queries using the returned `HasMore` and `NextOffset`. Use the full asset path returned by the query in later requests instead of selecting an asset by display name alone.

See [find and inspect Niagara assets](/en/works/mcp-niagara/docs/inspect/) for pagination parameters and module selection.

## Move from queries to editing

After confirming the target, choose the relevant [System asset operation](/en/works/mcp-niagara/docs/niagara-system-assets/), [emitter edit](/en/works/mcp-niagara/docs/edit-emitter/), or [user parameter edit](/en/works/mcp-niagara/docs/parameters-preview/). Check created or modified assets and save them explicitly as described by the relevant feature.

A thumbnail cannot show whether a recent edit is visible. To confirm the visual result, simulate the system at chosen times with `CapturePreview` (see [thumbnails and previews](/en/works/mcp-niagara/docs/niagara-preview/)) or check the actual Niagara effect in the editor.
