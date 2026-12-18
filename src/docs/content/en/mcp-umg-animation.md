---
title: Edit UMG Animations
type: doc
slug: mcp-umg-animation
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:animation
sourceHash: 68e553060b52a611f346391b14a5b02a9ac400494b841890176bf895d8fc227a
translationStatus: translated
generatedBodyHash: c84b096f3c3c144e88a2df3477c93b956601f6a5ed816ca5bd9a4aa30c1198b3
docPage:
  work: mcp-umg
  group: features
  slug: animation
  order: 13
---

Animation editing supports UE 5.2–5.9. Tell the AI the WBP, animation, widget, and the timing and values you want. Read an existing animation first, to avoid overwriting unrelated tracks or keyframes.

> Please create an Intro animation in /Game/UI/WBP_Menu that changes the opacity of StartButton from 0 to 1 between 0 and 0.3 seconds, using Linear interpolation. If Intro already exists, list its tracks and keyframes first and do not overwrite it. When done, show me the result first and do not save automatically.

UE 5.2–5.5 only supports standalone Widget Blueprints with a native parent class that pass the safety check. Inheritance, nested Blueprint widgets, user-defined structs, and mutual references are rejected. One-way type references no longer block animation editing (the Blueprint is not compiled automatically after editing, the status is `Skipped`, and you need to compile it with `CompileBlueprint` from MCPBlueprint). See [Version and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/).

UE 5.2–5.5 does not automatically load brush resources for material animations; prepare resources that are already loaded, ready, and of the matching type. Capturing screenshots of animation samples still requires UE 5.6–5.9; see [Temporary Preview](/en/works/mcp-umg/docs/preview-runtime/).

## Create, read, and delete animations

1. Use ListAnimations to read the current animations. Offset defaults to 0, and MaxResults defaults to 50 with a maximum of 100. Continue reading the following pages, and use GetAnimationDetail when the track overview is truncated.
2. Use CreateAnimation for a new animation. BlueprintPath and a unique AnimationName are required; LengthSeconds defaults to 1 and must be a finite number greater than 0.
3. Add tracks and check the result, then call MZSH_SaveAssets to save as needed.

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","LengthSeconds":0.3}
```

These parameters are for CreateAnimation. Then use AddAnimationTrack to add a fade-in track:

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"StartButton","PropertyPath":"RenderOpacity","Keys":[{"Time":0,"Value":0,"Interp":"Linear"},{"Time":0.3,"Value":1,"Interp":"Linear"}]}
```

DeleteAnimation uses BlueprintPath and AnimationName. When you delete an animation that a graph still references, it returns ReferencingNodeGuids and a warning; you need to delete or rebind those nodes, otherwise the Blueprint fails to compile. The tool does not automatically repair the related logic graphs.

## Generic property tracks

`AddAnimationTrack`, `SetAnimationKeys`, and `RemoveAnimationTrack` resolve `PropertyPath` against the real properties of the target object. TargetKind defaults to `"Widget"`; when set to `"Slot"`, the property belongs to the widget's current PanelSlot, for example `Padding` of a HorizontalBoxSlot. The optional `SlotWidgetName` must match the name of the current slot object. The root Widget has no slot; after a widget is reparented to another slot, the old binding is rejected, and you need to repair the old binding first.

| Property type | `Value` format |
|---|---|
| `float` | A finite number, for example `Percent` of a ProgressBar |
| `double` | A finite number, keeping double precision |
| `int32` | An integer from -2147483648 to 2147483647; step interpolation, omit `Interp` or use `Constant`, and do not carry tangent fields |
| Standalone 2/3/4-dimensional vectors | A complete `{X,Y}`, `{X,Y,Z}`, or `{X,Y,Z,W}`, with no missing items, extra items, or a single number |
| `bool` | `true` or `false` |
| `uint8` | An integer from 0 to 255 |
| Enum stored as `uint8` | A name from the property's actual enum, for example `Hidden` for `Visibility` |
| `FLinearColor`, `FColor`, `FSlateColor` | `{R,G,B,A}`, with color components as linear float values; `A` can be omitted and defaults to 1 |
| `FMargin` | `{Left,Top,Right,Bottom}`, all four required |
| `FWidgetTransform` components | `.Translation`, `.Scale`, and `.Shear` use `{X,Y}` or a single number that applies to both axes; `.Angle` uses a number in degrees |

A path can include fixed struct fields and is saved using the actual property names. Arrays, sets, maps, fixed arrays, cross-UObject paths, deprecated properties, and integer properties other than `int32` and `uint8` are not supported. The property must also have a usable playback update route: a matching engine accessor, a native setter, a signature-compatible `Set<Property>`, or an `Interp` field that can be written directly and safely. A nested field is rejected if it would misuse the same-named setter of the root object or bypass the refresh logic of the parent property. A writable field alone does not mean it can be used for animation.

Vector types are distinguished by the real reflected struct: float uses `FVector2f`, `FVector3f`, and `FVector4f`; double uses `FVector2D`, `FVector`, `FVector4`, and the explicit `FVector3d` and `FVector4d`. Float components must be within the float representable range, and double components must be finite. The dimensions of existing vector tracks, sections, and channels must match the property. An existing integer channel with linear interpolation enabled is also rejected and is not repaired automatically.

For a bool property that has no native setter or full-path accessor and whose name starts with a lowercase `b`, the normal setter route is rejected if a function exists named `Set` plus either the full property name or the name with the `b` removed. This avoids different playback behavior across engine versions. Only when neither function exists can the property be written directly under the `Interp` field rules. An uppercase `B` is not treated as a prefix; for example, `Busy` maps to `SetBusy`, and its signature is checked.

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"Progress","PropertyPath":"Percent","Keys":[{"Time":0,"Value":0},{"Time":1,"Value":1,"Interp":"Linear"}]}
```

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"Progress","TargetKind":"Slot","PropertyPath":"Padding","Keys":[{"Time":0,"Value":{"Left":0,"Top":0,"Right":0,"Bottom":0}},{"Time":1,"Value":{"Left":20,"Top":0,"Right":20,"Bottom":0}}]}
```

First create the track with `AddAnimationTrack`; then call `SetAnimationKeys` with the same target and path. `bReplaceAll` defaults to `true` and replaces the keys of the target channel; when set to `false`, keys are merged. The four components of `FWidgetTransform` share one parent track. Replacing one component keeps the keys of the others; calling `RemoveAnimationTrack` with the path of any component deletes the whole parent track. The existing `RenderTransform` components and the `LayoutData.Offsets` path of CanvasPanelSlot continue to work.

Full property paths within the same binding must be unique. Duplicate tracks, mismatched types or enums, multiple sections, and incompatible channels are rejected before any modification.

UE 5.4 and UE 5.5 have one more restriction: an Enum track and a raw `uint8` track cannot exist in the same animation. When the engine plays this combination in these two versions, it triggers a MovieScene assertion and crashes, so `AddAnimationTrack` rejects creating whichever one is added later before modifying anything, and tells you to delete the other kind of track first. UE 5.2, 5.3, and 5.6–5.9 are not subject to this restriction. Add, Set, and Remove support Undo/Redo, and none of them save the asset; save the Blueprint explicitly after you finish editing.

`DuplicateAnimation` deep-copies the MovieScene, tracks, and Widget bindings of the source animation, and the source animation is unchanged; the new name must be unique. `SetAnimationPlaybackRange` sets `[StartSeconds, EndSeconds)` in seconds, and all parameters are validated first and then written in one transaction. Both only mark the asset dirty and do not save.

Cubic keys of `SetAnimationKeys` can use `TangentMode` (`Auto`, `User`, `Break`) and the finite numeric values `ArriveTangent` and `LeaveTangent`. Linear or Constant keys that carry tangents are rejected, and the asset is not modified.

`GetAnimationDetail` also returns the tangent mode and the arrive/leave tangents of Cubic keys. With `Auto`, the engine computes the tangents; for manual slopes, use `User` or `Break`. Tangents must be JSON numbers within the float representable range.

`GetAnimationDetail` uses `DoubleChannels` and `IntegerChannels` to return the corresponding channels, and vector tracks also include `Dimensions`; these channels share the paging quota with other tracks.

`GetAnimationDetail` also returns, in pages, the binding GUID, the track/section indexes, and the key details of Float, Double, Integer, Bool, and Byte channels. Use it to find the exact position first, then use `EditAnimationKeys` to delete, clear, or shift keys in one channel. The request needs `BindingGuid`, `WidgetName` (also pass `SlotWidgetName` for a Slot binding), `TrackIndex`, `SectionIndex`, `ChannelType`, and `ChannelIndex`. `Operation` is `Delete`, `Clear`, or `Shift`. Select keys with the integer tick frame array `Frames`, or with both `StartSeconds` and `EndSeconds`, which include the endpoints. `Clear` without a selector clears the whole channel; `Shift` also needs `ShiftSeconds`, and the target must not collide with existing keys or go beyond the playback range.

`bDryRun` defaults to `true` and returns the `Fingerprint` of this section and the number of affected keys. To apply, pass `bDryRun:false` together with that value as `ExpectedFingerprint`; a stale fingerprint is rejected. After the change, the Blueprint still needs to be saved explicitly.

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","SourceAnimationName":"FadeIn","NewAnimationName":"FadeInFast"}
```

`RenameAnimation` renames an animation using `BlueprintPath`, the existing `AnimationName`, and a unique `NewAnimationName`; the new name must not conflict with a widget, another animation, or a Blueprint member. The tool rejects the rename if a native `BindWidgetAnim` or `BindWidgetAnimOptional` property of the parent class uses the old name, or if a known external asset references this Widget Blueprint. It also rejects the rename if a graph string pin contains the old animation name; you need to review these dependencies manually first. After renaming, you still need to save explicitly.

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"FadeIn","NewAnimationName":"FadeInFast"}
```

## Material parameter tracks

The TrackKind of AddAnimationTrack, SetAnimationKeys, and RemoveAnimationTrack can be set to MaterialParameter. In this case TargetKind must be Widget, and PropertyPath points to a direct FSlateBrush property on the widget, for example the Brush of an Image. The brush must already reference a UI-domain material, and the material must already have a parameter with the specified name and type.

You must also provide ParameterName and ParameterType (Scalar or Vector). The Value of Scalar is a finite number, and Vector uses a finite linear color object `{R,G,B,A}`. The example below requires an existing LogoImage whose Brush material has a scalar parameter Reveal; it is used for AddAnimationTrack:

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"LogoImage","TrackKind":"MaterialParameter","PropertyPath":"Brush","ParameterName":"Reveal","ParameterType":"Scalar","Keys":[{"Time":0,"Value":0,"Interp":"Linear"},{"Time":0.3,"Value":1,"Interp":"Linear"}]}
```

SetAnimationKeys edits an existing track using the same target and material fields, and bReplaceAll defaults to true; RemoveAnimationTrack deletes the specified parameter using the same material locating fields. The tool does not create materials or parameters that do not exist. Temporary preview has its own material instance copy conditions; see [Temporary Preview](/en/works/mcp-umg/docs/preview-runtime/).

## Event tracks

First prepare a unique Custom Event with no user parameters in the WBP, for example OnIntroMarker. Use AddAnimationTrack with TrackKind=Event and PropertyPath=Event to add the animation's root event track. In Keys, use only Time and a string Value; Value is the name of an existing custom event, and interpolation and tangents are not accepted.

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","TrackKind":"Event","PropertyPath":"Event","Keys":[{"Time":0.25,"Value":"OnIntroMarker"}]}
```

This operation does not need WidgetName. If there are multiple root event tracks, multiple sections, or non-trigger sections, the modification is rejected; two keys also cannot be quantized to the same animation frame.

SetAnimationKeys edits an existing event track using the same locating method; bReplaceAll defaults to true and replaces the event keys, and false merges them. RemoveAnimationTrack deletes the unique root event track using BlueprintPath, AnimationName, TrackKind=Event, and PropertyPath=Event. During normal playback, events can run project logic; temporary preview removes event tracks and is not used to run these events.

## Edit event keyframes precisely

`RootTracks` of `GetAnimationDetail` returns the animation's root tracks, including the `EventChannels` of each section of an event track, `ChannelIndex`, the `Frame` and `Time` of keys, and the available event names, endpoint GUIDs, and compile status. `TrackIndex` is the original index in the root track list and cannot be renumbered after filtering by event tracks. The tracks in `Bindings` share `Offset`, `MaxItems`, and `NextOffset` with `RootTracks`; a parent object with `ContextOnly:true` is used only to locate the children on the current page.

When editing a root event channel, pass `TrackScope:"Root"` and `ChannelType:"Event"` explicitly, and use the returned `TrackIndex`, `SectionIndex`, and `ChannelIndex`. The request must not contain `BindingGuid`, `WidgetName`, or `SlotWidgetName`, and empty strings are not allowed either. If `TrackScope` is omitted, `Binding` is still used, which supports Float, Double, Integer, Bool, and Byte channels and binding addresses.

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","TrackScope":"Root","TrackIndex":0,"SectionIndex":0,"ChannelType":"Event","ChannelIndex":0,"Operation":"Shift","StartSeconds":0.25,"EndSeconds":0.25,"ShiftSeconds":0.25,"bDryRun":true}
```

This request selects the event at 0.25 seconds and previews shifting it to 0.5 seconds. To apply it, change `bDryRun` to `false` in the same request and fill in the returned `Fingerprint` as `ExpectedFingerprint`. If the track or section is replaced, the addresses are rearranged, or the playback range or section content changes, preview again.

`Delete` deletes the selected events; `Clear` without a selector clears the event channel. `Frames` uses integer tick frames, and the time range includes both endpoints. The shift target cannot collide with unselected keys or go beyond the playback range. The edit keeps the endpoints and payloads of the remaining events and supports Undo/Redo. The tool does not save the asset; save the Blueprint explicitly after you confirm the result.

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `ListAnimations` | List all animations | Required: `BlueprintPath`. Optional: `Offset`, `MaxResults`. |
| `GetAnimationDetail` | Get animation details | Required: `BlueprintPath`, `AnimationName`. Optional: `Offset`, `MaxItems`. |
| `CreateAnimation` | Create an animation | Required: `BlueprintPath`, `AnimationName`. Optional: `LengthSeconds`. |
| `DeleteAnimation` | Delete an animation | Required: `BlueprintPath`, `AnimationName`. |
| `AddAnimationTrack` | Add an animation track | Required: `BlueprintPath`, `AnimationName`, `PropertyPath`, `Keys`. Optional: `WidgetName`, `TargetKind`, `SlotWidgetName`, `TrackKind`, `ParameterName`, `ParameterType`. |
| `RemoveAnimationTrack` | Remove an exactly specified property track, material parameter, or root event track | Required: `BlueprintPath`, `AnimationName`, `PropertyPath`. Optional: `WidgetName`, `TargetKind`, `SlotWidgetName`, `TrackKind`, `ParameterName`, `ParameterType`. |
| `SetAnimationKeys` | Set animation keyframes | Required: `BlueprintPath`, `AnimationName`, `PropertyPath`, `Keys`. Optional: `WidgetName`, `TargetKind`, `SlotWidgetName`, `TrackKind`, `ParameterName`, `ParameterType`, `bReplaceAll`. |
| `DuplicateAnimation` | Duplicate an animation, its tracks, and Widget bindings | Required: `BlueprintPath`, `SourceAnimationName`, `NewAnimationName`. |
| `SetAnimationPlaybackRange` | Set the animation playback range in seconds | Required: `BlueprintPath`, `AnimationName`, `StartSeconds`, `EndSeconds`. |
| `EditAnimationKeys` | Dry-run, then precisely delete, clear, or shift selected keyframes | Required: `BlueprintPath`, `AnimationName`, `TrackIndex`, `SectionIndex`, `ChannelType`, `ChannelIndex`, `Operation`. Optional: `BindingGuid`, `WidgetName`, `SlotWidgetName`, `TrackScope`, `Frames`, `StartSeconds`, `EndSeconds`, `ShiftSeconds`, `ExpectedFingerprint`, `bDryRun`. |
| `RenameAnimation` | Rename an existing animation | Required: `BlueprintPath`, `AnimationName`, `NewAnimationName`. |
