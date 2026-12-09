---
title: Timeline Animation and Events
type: doc
slug: mcp-blueprint-timelines
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
documentKind: product-manual
websiteRoute: /en/works/mcp-blueprint/docs/timelines/
lang: en
translationKey: doc:mcp-blueprint:timelines
sourceHash: 2f118c745190d191109627dffc14f56666661976063978bb22a377f30a2ce72b
translationStatus: translated
generatedBodyHash: 0e52ce7021504c8eff6f2fa7f3eb4542e8219ce99fd9b919ab1927d5785eaf01
docPage:
  work: mcp-blueprint
  group: features
  slug: timelines
  order: 13
---

## Timeline animation and events

You can tell the AI: "In the character Blueprint, create a door-opening Timeline. Use a Float track to change from 0 to 1 over two seconds, and add an event output at one second." Provide the target Blueprint path, for example `/Game/Blueprints/BP_Door`.

Compile the ordinary Actor Blueprint first, then use `ManageTimeline` (Action=Create) to create a Timeline in the event graph. `ManageTimeline` (Action=AddTrack) supports `Float`, `Vector`, `LinearColor`, and `Event`. Use `ManageTimeline` (Action=SetKeys) to set the complete keyframe array of the track. It replaces the existing keyframes, and passing an empty array clears them. All write operations require `BlueprintPath`, `Action`, and `Args`. Put the original operation parameters into `Args`.

In the image below, the `Open` event plays the Timeline named `Rise`. `Update` runs once per frame, multiplies the `Alpha` output by the Float track with `RiseHeight` to get the height, and then sets the door panel position.

![Timeline driving the door panel rise](/media-occurrence/doc%3Amcp-blueprint%3Atimelines%3Amedia%3A1)

The following parameters use SetKeys to write two keyframes to a Float track:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Door","Action":"SetKeys","Args":{"TimelineName":"DoorMotion","TrackName":"Alpha","Keys":[{"Time":0,"Values":[0]},{"Time":2,"Values":[1]}]}}
```

`Values` contains 1 number, three XYZ numbers, or four RGBA numbers, depending on the track type. An event track uses an empty array, and `Time` decides when it fires. `Interpolation` accepts `Linear` (default), `Constant`, or `Auto`. Time cannot be negative, and after conversion to UE's single-precision time it cannot be duplicated. You can submit at most 1024 keyframes at a time, and the time limit is 1000000 seconds.

An event track adds an execution output pin with the same name. Connect the following logic through `ApplyGraphPatch`. `ManageTimeline` (Action=Settings) can change `Length`, `LengthMode` (`TimelineLength` or `LastKeyFrame`), `bLoop`, `bAutoPlay`, `bReplicated`, and `bIgnoreTimeDilation`. Omitted settings keep their original values. `GetTimeline` returns the Timelines, node GUIDs, tracks, and keyframes of the current Blueprint. `MaxKeys` defaults to 100 and has a maximum of 1024. When the limit is exceeded, `TotalKeys` and `bTruncated` are returned.

Timeline edits use native Undo/Redo, then compile and mark the asset dirty. After an undo or redo, if you want to keep editing, call `CompileBlueprint` first. Finally, save with `MZSH_SaveAssets`. A Color track keeps UE's default black and white keyframes, and writing a new array replaces them as a whole. Keyframe writes accept only the standard embedded curve of the matching track type. If the curve is shared by other tracks or Timelines, the write is rejected so that other tracks are not changed at the same time. Leave standalone curve assets to MCPDevTools. When a query returns `CurveError`, the curve of that track could not be read completely, so do not treat an empty `Channels` as zero keyframes.

Before you delete a track or Timeline, disconnect the connections on the corresponding pins. Deleting a Timeline also requires you to remove the variable references in this Blueprint and in other Blueprints. If the shared curve check or the deleted-reference check cannot fully verify the related Blueprints, the operation is rejected, so load the related assets first and retry. At creation, the operation is also rejected if unloaded child Blueprints cannot be checked, or if a member with the same name would affect a child Blueprint. Load the related child Blueprints, resolve the name conflict, and retry. When derived Blueprints exist, deleting a parent Blueprint's Timeline is not allowed. The tool creates at most 32 Timelines, and each can have at most 32 tracks.

When a compile request is pending, Timeline edits are rejected. The tool does not clear or execute these requests for you. If an error occurs after an edit, only a returned `bRolledBack=true` means that the restore was verified. When `bRolledBack=false` is returned, stop editing first, check the target content, handle the pending compile request, and then read the asset to decide what to do next. Do not treat an error response as "the asset did not change."
