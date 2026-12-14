---
title: Capture a Sequence Preview
type: doc
slug: mcp-level-sequence-sequence-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-level-sequence
lang: en
translationKey: doc:mcp-level-sequence:sequence-preview
sourceHash: 89812e7cc41723d6d2a0b36ac74825f2a80b3492a27fbca18d01822a9850263d
translationStatus: translated
generatedBodyHash: f38ef1fd109d597c1adef2bc77b41f79164f17cfdd4c5e7b6461694675ac7bb7
docPage:
  work: mcp-level-sequence
  group: features
  slug: sequence-preview
  order: 2
---

## Capture the active viewport

| Group | Tools | Purpose |
|---|---|---|
| Preview | `CaptureSequencerView` | Capture the active level editor viewport as PNG |

Show the shot you want in the active level viewport, then call `CaptureSequencerView` for a loaded or readable sequence. The PNG shows what was in that viewport at the time of capture. The limit is 16 Mi pixels and 8 MiB of compressed PNG data.
