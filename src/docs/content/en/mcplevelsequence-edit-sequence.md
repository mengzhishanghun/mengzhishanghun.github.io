---
title: Edit Sequence Tracks and Sections
type: doc
slug: mcplevelsequence-edit-sequence
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcplevelsequence
documentKind: product-manual
websiteRoute: /en/works/mcplevelsequence/docs/edit-sequence/
lang: en
translationKey: doc:mcplevelsequence:edit-sequence
sourceHash: e99b60ffa7c4dd4e59e773ec5d05f233e9dd4519ecb155a55601a6afbe73b34f
translationStatus: translated
generatedBodyHash: 72b86002a6da09c2c657f0451417c074cf3dccf19275cba1a4972b85dde1ee57
docPage:
  work: mcplevelsequence
  group: features
  slug: edit-sequence
  order: 4
---

## Supported tracks and sections

| Group | Tools | Purpose |
|---|---|---|
| Track | `ListTrackTypes`, `AddTrack`, `RemoveTrack` | Query, add, and cascade-remove tracks |
| Section | `AddSection`, `RemoveSection`, `SetSectionRange` | Create, remove, and resize sections |

`AddTrack` supports eight track classes:

- Binding tracks: `MovieScene3DTransformTrack`, `MovieSceneFloatTrack`, `MovieSceneBoolTrack`, and `MovieSceneSkeletalAnimationTrack`.
- Root or binding tracks: `MovieSceneAudioTrack` and `MovieSceneEventTrack`.
- Root-only tracks: `MovieSceneCameraCutTrack` and `MovieSceneFadeTrack`.

Choose a track type with `ListTrackTypes`. Check whether it belongs at the root or under an object binding, then add the track and section. To edit an existing section, find its track in the sequence details first.

Float and Bool property tracks require `PropertyName` and accept `PropertyPath` for nested properties. Skeletal Animation sections require `AnimationAssetPath`, validated as `AnimSequenceBase`; Audio sections require `SoundAssetPath`, validated as `SoundBase`. Event tracks currently create section containers only; they do not create Director Blueprint endpoints or event payloads.

## Transactions, removal, and limits

Mutation and save tools accept only valid `/Game/...` Level Sequence paths. Read-only discovery, inspection, opening, capture, and closing may access other readable sequence locations. Editing tools reject PIE/save/GC busy states and read-only MovieScenes, and use editor transactions for Undo.

Deleting a Track also removes objects it owns. Ambiguous name selectors return an error; use the `TrackName` from `GetSequenceDetail`.

There are currently no write tools for creating or navigating subsequences.

The plugin does not support arbitrary track or class creation, folders, tags, selection state, or advanced bone-level operations. The official experimental toolset covers more operations.

Section bounds use the sequence’s `TickResolution`; see [Time Units and Frame Rates](/en/works/mcplevelsequence/docs/sequence-timing/).
