---
title: Capture a Sequence Preview
type: doc
slug: mcplevelsequence-sequence-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcplevelsequence
documentKind: product-manual
websiteRoute: /en/works/mcplevelsequence/docs/sequence-preview/
lang: en
translationKey: doc:mcplevelsequence:sequence-preview
sourceHash: bb3a0c521f276435aec70f956a9e4a0e60d8b3b4685cd75fdb421d44234f80c3
translationStatus: translated
generatedBodyHash: f38ef1fd109d597c1adef2bc77b41f79164f17cfdd4c5e7b6461694675ac7bb7
docPage:
  work: mcplevelsequence
  group: features
  slug: sequence-preview
  order: 2
---

## Capture the active viewport

| Group | Tools | Purpose |
|---|---|---|
| Preview | `CaptureSequencerView` | Capture the active level editor viewport as PNG |

Show the shot you want in the active level viewport, then call `CaptureSequencerView` for a loaded or readable sequence. The PNG shows what was in that viewport at the time of capture. The limit is 16 Mi pixels and 8 MiB of compressed PNG data.
