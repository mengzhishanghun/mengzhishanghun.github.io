---
title: Versions and Safety Boundaries
type: doc
slug: mcp-umg-version-safety
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:version-safety
sourceHash: 29142db00db1ea7b39877632e14a51dd57811c64fbb44cbf0786065482c6d97a
translationStatus: translated
generatedBodyHash: 83dea2b3016281af7da0275ab71054990ad1202caf266c3c8b5f3feec75d9b0e
docPage:
  work: mcp-umg
  group: reference
  slug: version-safety
  order: 1
---

This tutorial applies to version `0.1.0`. Rely on the tool list and operation errors returned by the running editor, not on the files in the directory or the documentation, to determine which features are loaded. The plugin modules declare Windows, macOS, and Linux; macOS and Linux are not yet verified.

## Basic features on UE 5.2–5.5

The older versions are not query-only. The following entry points are available, but reading, creating, modifying, compiling, saving, and capturing screenshots of Blueprint content must still meet the applicable safety conditions.

| Feature | Tools |
|---|---|
| Asset and capability queries | `ListWidgetBlueprints`、`SearchWidgetClasses`、`GetUIDesignCapabilities`、`GetUIFrameworkCapabilities` |
| Basic Blueprint and widget tree | `CreateWidgetBlueprint`、`GetWidgetTree`、`AddWidget`、`RemoveWidget`、`RenameWidget`、`ReparentWidget`、`DuplicateWidget`、`WrapWidget`、`SetWidgetBlueprintSettings`、`ExportWidgetSpec` |
| Properties, layout, and navigation | `GetWidgetProperties`、`SetWidgetProperties`、`SetSlotProperties`、`SetWidgetLayout`、`GetWidgetNavigation`、`SetWidgetNavigation` |
| Styles, themes, and batch changes | `SetWidgetStyle`、`ApplyWidgetTheme`、`ExportWidgetTheme`、`BatchSetWidgetProperties` |
| Animation | `CreateAnimation`、`ListAnimations`、`GetAnimationDetail`、`AddAnimationTrack`、`SetAnimationKeys`、`EditAnimationKeys`、`RemoveAnimationTrack`、`DeleteAnimation`、`DuplicateAnimation`、`RenameAnimation`、`SetAnimationPlaybackRange` |
| Events and bindings | `BindWidgetEvent`、`UnbindWidgetEvent`、`AddEventActions`、`SetPropertyBinding` |
| Asset import | `ImportUITexture`、`ImportUIFont` |
| Runtime screenshots and basic reads | `CaptureRuntimeWidgetScreenshot`、`InspectWidgetLayout`、`InspectWidgetHitTest`、`ListRuntimeWidgets`、`InspectWidgetRuntime` |

Querying capabilities or exporting a spec does not mean the corresponding advanced write tools are available on the older versions. Basic reads also do not send runtime input; `InteractWithWidget` and list and dropdown control still require UE 5.6–5.8.

## Blueprint requirements

Basic editing on UE 5.2–5.5 targets standalone Widget Blueprints with a native parent class, for example a standalone UI that uses `/Script/UMG.UserWidget` as its parent class and contains only native UMG widgets.

- You cannot use Blueprint parent classes, Blueprint-derived classes, or nested Blueprint widget classes.
- References to or from other Blueprints, and dependencies on user-defined structs, trigger protection. Availability cannot be judged by the target's parent class alone. Protection is graded by operation:
  - Animation tools (create, delete, duplicate, and rename animations; add and remove tracks; set and edit keyframes; change the playback range) are at the same level as widget structure edits: already-loaded one-way type references (for example, a variable type pointing to a class in another WBP, or a hard one-way reference from a PlayerController) no longer block them. Inheritance, nested Blueprint widgets, user-defined structs, and mutual references are still rejected. These edits do not trigger a Blueprint compile when they finish, and the compile status in the result is `Skipped`. Compile and save afterward with MCPBlueprint's `CompileBlueprint`.
  - `SetWidgetNavigation` (without `dryRun`) is treated as a value change and only requires that no derived Blueprint is loaded.
  - `SetWidgetProperties` changing `bIsVariable` adds or removes members of the generated class, so it is at the same level as widget structure edits: one-way references do not block it, while inheritance, nested Blueprint widgets, user-defined structs, and mutual references are still rejected. If compiling is unsafe after the change takes effect, the compile is skipped and `CompileStatus` is `Skipped`. The change is already in memory, so do not run it again. Compile with MCPBlueprint's `CompileBlueprint` or in the editor, then save. Changes to other properties are still treated as value changes.
  - `RenameWidget` still requires a Blueprint with no dependencies of any kind: on 5.2–5.5, renaming does not replace variable references, and relaxing this check carries data risk.
  - Macro instance nodes in a graph that use macro libraries shipped with the engine (macro libraries under `/Engine/`, such as ForEachLoop and ForLoop from StandardMacros) no longer count as Blueprint dependencies; macro libraries inside the project still block structure edits.
  - Nodes deleted from a graph remain in memory until garbage collection and are no longer treated as references. When an operation is rejected, the error message includes the path of the object that caused the block or the path of the dependent Blueprint.
- Assets that are not yet loaded must first pass the package version, parent class, and dependency checks; if these conditions cannot be confirmed, the operation is rejected before loading. An asset saved in a higher version cannot be opened in a lower version as a result.
- When an asset is being indexed, loaded, or compiled, or when the class and template state are not yet ready, wait for the corresponding editor operation to finish, then handle the issue according to the error message.
- Being loaded does not mean an asset can be edited or compiled; loading an asset does not lift the inheritance and dependency restrictions. A `dryRun` for content reads is also not a way to bypass the load check.

`ListWidgetBlueprints` lists only asset metadata and does not load Blueprints. When you need to handle inheritance, components, or complex dependencies, use UE 5.6–5.8, isolate the engine upgrade in a version control branch, and do not overwrite assets saved in a higher version back into a lower-version project.

## Legacy resources and properties

Structured styles, themes, and direct object references use only loaded, ready, type-matching supported resources. Top-level text is written as a literal string; composite property text that contains object references or localized text is not supported. For the exact syntax, see [Paths, properties, and saving conventions](/en/works/mcp-umg/docs/editing-saving/).

Animation limit on UE 5.4 and UE 5.5: a single animation cannot contain both an Enum track and a raw `uint8` track, and `AddAnimationTrack` rejects any attempt to form this combination (see [Animation and keyframes](/en/works/mcp-umg/docs/animation/)).

New textures and fonts can be imported. For saving and design-time screenshots, use the shared tools `MZSH_SaveAssets` and `MZSH_CaptureWidget` instead; they load assets by path and no longer reject them as "not yet loaded". On UE 5.2–5.5, `MZSH_CaptureWidget` still runs the Blueprint requirement checks above first, so Blueprints with inheritance or dependencies are rejected. Texture overwrite requires the current version identifier, and an existing target that is not yet loaded is not treated as a new asset to overwrite. For the steps, see [UI asset import](/en/works/mcp-umg/docs/import-ui-fonts/).

## Advanced features on UE 5.6–5.8

The following features require UE 5.6–5.8 and are still subject to the prerequisites of each feature:

- Inherited Blueprints, and the formal execution and `dryRun` of `ApplyWidgetTreePatch`.
- Named Slot, nested instance editing, list entry class configuration, and component extraction; copying the source only is no exception.
- `CaptureWidgetPreview` and `CaptureWidgetPreviewMatrix`, including animation time sampling.
- Runtime input, list and dropdown control, and operation query and cancellation.
- `InspectWidgetPerformance`, Slate CPU sampling, and Trace.
- CommonUI configuration and control, and basic and enhanced MVVM operations; the corresponding native plugins are still required.

These restrictions do not change UE's own Undo/Redo behavior, and they do not repair an editor session that is already corrupted.
