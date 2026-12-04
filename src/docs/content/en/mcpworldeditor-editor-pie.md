---
title: Inspect and Control PIE
type: doc
slug: mcpworldeditor-editor-pie
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpworldeditor
documentKind: product-manual
websiteRoute: /en/works/mcpworldeditor/docs/editor-pie/
lang: en
translationKey: doc:mcpworldeditor:editor-pie
sourceHash: 836d8f83af73712b8a94fcc0f45949928e5534651d014bea72a8e2ae21c0d11f
translationStatus: translated
generatedBodyHash: 51d84e2fbfb068a188af5724bb7019ca4f5dc0e6e51a1b673b750532e643cdc0
docPage:
  work: mcpworldeditor
  group: features
  slug: editor-pie
  order: 20
---

## Queued starts and cancellation

As soon as a PIE start request enters the queue, the editor is busy. `PIEControl/GetState` and `GetEditorState` distinguish `Idle`, `StartQueued`, and `Playing`, while `Stop` can cancel a queued start.

Read the state after requesting a start. If it is `StartQueued`, wait for `Playing` before taking an action that needs a live session. If you cancel a queued start, read the state again and check that it returns to `Idle`.
