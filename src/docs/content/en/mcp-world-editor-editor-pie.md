---
title: Inspect and Control PIE
type: doc
slug: mcp-world-editor-editor-pie
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-world-editor
lang: en
translationKey: doc:mcp-world-editor:editor-pie
sourceHash: 120cd1470ddadd42c7ab79aa6d52bf8bb17a3d67ee18ee0a31b7321f518a364e
translationStatus: translated
generatedBodyHash: 1df57896f102702c9c0fac3eb0ed6df31cabb682ec9c963c1edbe3a3fa676d10
docPage:
  work: mcp-world-editor
  group: features
  slug: editor-pie
  order: 20
---

## Queued starts and cancellation

PIE state queries and control (`GetEditorState`, `PIEControl`) have moved to MCPDevTools. This plugin no longer provides them; to start or stop PIE, also install and enable MCPDevTools.

MCPDevTools tools carry the `DT_` prefix on the unified endpoint. See [how to connect MCPDevTools](/en/works/mcp-dev-tools/docs/connect/).
