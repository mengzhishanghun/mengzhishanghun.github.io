---
title: Read and Edit Keyframes
type: doc
slug: mcplevelsequence-sequence-keyframes
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcplevelsequence
documentKind: product-manual
websiteRoute: /en/works/mcplevelsequence/docs/sequence-keyframes/
lang: en
translationKey: doc:mcplevelsequence:sequence-keyframes
sourceHash: c5955a739dc1d6a4ff407ace1d4034a19dd86e79b5e64a325b30f2340cf3b945
translationStatus: translated
generatedBodyHash: 53288e04153ac2fcffcd9c678fb1db55abe773a8d79e023d36e5f17b89125951
docPage:
  work: mcplevelsequence
  group: features
  slug: sequence-keyframes
  order: 5
---

## Supported channels and pagination

| Group | Tools | Purpose |
|---|---|---|
| Key | `GetKeyframes`, `SetKeyframes`, `RemoveKeyframes` | Page, write, and remove keys |

Keyframe tools support three channel families: Double for Transform, Float for Float/Fade, and Bool for Bool property tracks. `GetSequenceDetail` returns track and section structure but does not enumerate channels; use the `ChannelName` contract for the selected track type when calling keyframe tools.

Find the track and section first, then choose the channel for that track type. Read the channel’s keys before changing or removing them, and check the frame positions and value type. After editing, check the same channel.

- `GetKeyframes`: 200 by default, capped at 1000 and returns `NextOffset`.

Paged responses report totals, the current offset, whether more data exists, and a `NextOffset` when applicable. Clients should continue paging instead of assuming that one response contains the whole asset.

Mutation and save tools accept only valid `/Game/...` Level Sequence paths. Read-only discovery, inspection, opening, capture, and closing may access other readable sequence locations. Editing tools reject PIE/save/GC busy states and read-only MovieScenes, and use editor transactions for Undo.

Keyframe positions use the sequence’s `TickResolution`; see [Time Units and Frame Rates](/en/works/mcplevelsequence/docs/sequence-timing/).
