---
title: Prepare and query Niagara for the first time
type: doc
slug: mcpniagara-quickstart
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpniagara
docPage:
  work: mcpniagara
  group: getting-started
  slug: quickstart
  order: 1
documentKind: product-manual
websiteRoute: /en/works/mcpniagara/docs/quickstart/
lang: en
translationKey: doc:mcpniagara:quickstart
sourceHash: 3b483974d051e1fccc2361f671c1a1ac39e84830b7fa0f169fa4dc9118ce87b2
translationStatus: translated
generatedBodyHash: 5c6740fb732a4ee1f1e21623874ef41c7221b2003f2065db4f2fea1338e0bb4d
---

## Prepare the session

This page starts with MCPNiagara installed and loaded in an Unreal Editor session. Obtain the MCP service address configured for the target editor and add that service in your AI client, following the client's official configuration instructions.

The plugin is in development, and compatibility with UE 5.2–5.8 remains unconfirmed. Start with a copy of the project and check that the client is connected to the intended project.

## Run the first query

You can give the AI this request:

> Connect to the target editor using the MCP address I provide. First list the project's Niagara Systems, then read the system I specify. Do not modify, create, or save assets yet.

Use `ListNiagaraSystems` to find Systems and `GetSystemDetail` to read system details. Continue paged queries using the returned `HasMore` and `NextOffset`. Use the full asset path returned by the query in later requests instead of selecting an asset by display name alone.

See [find and inspect Niagara assets](/en/works/mcpniagara/docs/inspect/) for pagination parameters and module selection.

## Move from queries to editing

After confirming the target, choose the relevant [System asset operation](/en/works/mcpniagara/docs/niagara-system-assets/), [emitter edit](/en/works/mcpniagara/docs/edit-emitter/), or [user parameter edit](/en/works/mcpniagara/docs/parameters-preview/). Check created or modified assets and save them explicitly as described by the relevant feature.

Cached thumbnails do not render in real time and cannot show whether a recent edit is visible. Check the actual Niagara effect in the target editor to confirm the visual result.
