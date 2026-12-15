---
title: Build UMG from a Reference Image
type: doc
slug: mcp-umg-image-to-umg
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:image-to-umg
sourceHash: a48e5d21226985a461a72866db599f5a8af0f4dd11b7623c1ac053462eed9373
translationStatus: translated
generatedBodyHash: 4515bc3bb4887433ec4ce1fdbf716020f73cadb1465579dc316d4bb9c70d55d9
docPage:
  work: mcp-umg
  group: features
  slug: image-to-umg
  order: 3
---

This workflow requires UE 5.6–5.8. MCPUMG does not connect to an image model inside the plugin and does not store model keys. The AI client is responsible for understanding the reference image, checking the text, splitting out reusable components, and generating a structured spec. MCPUMG is responsible for validating, building, measuring, and saving Unreal Engine assets under explicit rules.

On UE 5.2–5.5, the AI can build a standalone UI step by step from the reference image using the basic widget, layout, style, and import tools, but it cannot run the advanced tree Patch workflow described below.

## Describing the Task to the AI

Prepare the reference image, the target WBP path, the design size, and the asset file paths on the computer running UE. For an existing UI, also state the widgets and interactions to keep.

> Please refer to this image to adjust /Game/UI/WBP_Menu, with a design size of 1280×720, keeping the existing button events and animations. First read the current tree and capabilities, list what cannot be determined from the image, then generate an incremental Patch and run a preflight check. Show the diff before executing. Do not overwrite existing assets and do not save automatically.

## Workflow

1. Call `GetUIDesignCapabilities` to read the current Schema, limits, and supported Widget/style capabilities.
2. The AI generates a `schemaVersion=1` Widget spec from the reference image, and states the design size, layout assumptions, and asset sources.
3. Call `ImportUITexture` to import PNG/JPEG. Overwriting existing assets is disallowed by default.
4. Call `ApplyWidgetTreePatch` with `dryRun` to rehearse the whole tree or the incremental operations.
5. `dryRun` returns a simulated result. For the real execution, keep using the `expectedRevision` and `expectedFingerprint` from before the rehearsal, change `dryRun` to `false`, obtain the `inputHash` of the normalized request again, then execute the same operations.
6. Use `SetWidgetStyle` to apply structured Brush, text, or button state styles.
7. Use `ExportWidgetSpec` and `GetWidgetTree` to read back the structure and properties.
8. Use `InspectWidgetLayout` to check screen pixel bounds, clipping, text overflow, and resource status.
9. Use `MZSH_CaptureWidget` or `CaptureRuntimeWidgetScreenshot` to get the design-time or runtime view.
10. Use `MZSH_CompareImages` to compare with the reference image, and the AI generates the next round of Patch from the differences.
11. After verification, call `MZSH_SaveAssets`, and list the target WBP and the imported images and font packages in `Assets` to save precisely.

## Runtime Version and File Lock Preflight Check

- Before each start, rely on the `tools/list` of the running editor. An updated source repository or install directory does not mean the editor process that is already open has loaded the new DLL. If the tool count or capability descriptions do not match, confirm the deployment directory first, then restart the target editor.
- An old `-game`, PIE, or second editor process of the same project may still hold a handle on the `.uasset` file. When `MZSH_SaveAssets` returns a failure, check `LogSavePackage` and the system error code in the project log first. Windows `Error 32` indicates a sharing violation. Close only the leftover process whose command line clearly points to the same project, then retry the precise save.
- Do not bypass a file lock with `Save All`, external file overwrite, or repeated Patch. When a Patch succeeded but saving failed, the in-memory state may still be the new version. Keep the current editor, release the lock, and call `MZSH_SaveAssets`. Do not resubmit the same write operation.
- `CaptureRuntimeWidgetScreenshot` depends on the MCPUMG editor module being loaded and the target Widget instance already existing. A process started only with `-game` is not guaranteed to load the editor module. When you need runtime measurements, use an editor PIE/Game session with the plugin loaded.

## Widget Spec v1

The full tool parameters of ApplyWidgetTreePatch include:

- `schemaVersion`: fixed to `1`.
- `BlueprintPath`: the single target Widget Blueprint.
- `expectedRevision`, `expectedFingerprint`: the current version and content identifier of the target, to prevent overwriting changes another operation just completed.
- `requestId`, `inputHash`: idempotent call identifiers.
- `dryRun`: rehearsal or real execution. After changing this field, `inputHash` must be recalculated.
- `operations`: `create`, `set`, `move`, `rename`, `remove`.

Nodes are identified by stable names and contain `class`, `parent`, `order`, `properties`, and `slot`. Before modifying, the plugin validates single root, cycles, container compatibility, names, properties, Slot, node count, depth, and the cumulative text budget. A parameter error points to the corresponding JSON Pointer location.

`inputHash` is the SHA-1 of the canonical JSON of the full request with requestId/inputHash removed: object keys are sorted lexicographically, arrays keep their order, strings are escaped as JSON, and numbers use 17 significant digits. When the hash does not match, the error provides `ComputedInputHash`, which can be used to resubmit the exact same request. The dryRun of the preflight request and the real request differ, so a correct hash must be obtained for each. The same requestId is used only to retry the same content, and the real execution uses a new requestId.

## Importing and Saving Textures

Texture import and precise saving also support UE 5.2–5.5. The full Patch workflow still requires UE 5.6–5.8. For the conditions of older-version resources, see [UI Asset Import](/en/works/mcp-umg/docs/import-ui-fonts/#import-and-save-limits-on-ue-5255).

The SourceFile of `ImportUITexture` is the absolute PNG/JPEG path on the computer running UE, and AssetPath is a new path under /Game that includes the asset name. The source file must be larger than 0 and at most 32 MiB. Each side is at most 8192 pixels, the total pixels are at most 33,554,432, and the decoded size is at most 128 MiB. bSRGB defaults to true, and bOverwrite defaults to false.

```json
{"SourceFile":"D:/UI/Logo.png","AssetPath":"/Game/UI/Textures/T_Logo","bSRGB":true,"bOverwrite":false}
```

Import does not save. To overwrite, you must explicitly provide bOverwrite=true and the current ExpectedRevision of that texture.

Save the texture with `MZSH_SaveAssets`:

```json
{"Assets":[{"AssetPath":"/Game/UI/Textures/T_Logo"}]}
```

## NamedSlot Content and Whole-Tree Replacement

`ExportWidgetSpec` identifies Named Slot relationships with the node's `parent` and `namedSlot`. `parent` is the host widget name, and `namedSlot` is the slot name exposed by the host. `create` and `move` can place content into an empty slot. `namedSlot` and `order` cannot be specified together, and a PanelSlot `slot` property cannot be attached. When the target slot already has other content, explicitly remove the old content first.

`remove` can directly delete content in a NamedSlot together with its full subtree. Deleting the host widget also deletes external content injected into that host's Named Slots. The internal widgets of a component UserWidget are not Patch nodes of the current tree, and are not edited along with the external content. The host, the content, and the host's internal tree that might be modified must belong to the isolated copy of this operation. Cross-tree references are rejected.

UE 5.3–5.5 has a known crash risk: after consecutive widget tree modifications, removing the external content of a nested component's NamedSlot and then running Undo may cause the editor to crash during later garbage collection. On UE 5.2–5.5, MCPUMG keeps the basic query, editing, animation, asset import, and screenshots for standalone Blueprints with a native parent class, but does not provide `ApplyWidgetTreePatch`, NamedSlot editing, or component extraction, including the `dryRun` of these tools. Inheritance and dependencies are further constrained by [Versions and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/). This limit does not change the engine's own Undo/Redo behavior.

When there are no external dependencies, you can `remove` first in the same Patch, then `create` content or rebuild the subtree with the same name. For example, the following `operations` replace the content named `HeaderContent` in `DetailsArea.Header`:

```json
[
  {"op":"remove","name":"HeaderContent"},
  {"op":"create","name":"HeaderContent","class":"TextBlock","parent":"DetailsArea","namedSlot":"Header"}
]
```

If the old content or any descendant is referenced by a Blueprint graph, event binding, animation, focus, or component dependency, the whole Patch is rejected. Creating a widget with the same name afterward cannot stand in for the old object's references. Duplicate reachable nodes, cycles, and moving a node into its own descendant are also rejected. Rehearse with `dryRun:true` first, then apply for real using the current concurrency tokens and the recalculated `inputHash`. The real operation shares one Undo/Redo transaction and does not save automatically. After confirming the result, call `MZSH_SaveAssets` (`CompileBeforeSave:true`) to save.

A child Blueprint that inherits the parent Blueprint's root widget can export and modify the top-level `NamedSlotBindings` of the WidgetTree it holds. For such content, use `parentScope:"Tree"` and `namedSlot`, and do not fill in `parent`, `order`, or `slot`. For example:

```json
{"op":"create","name":"ChildHeader","class":"TextBlock","parentScope":"Tree","namedSlot":"Header"}
```

When `parentScope` is omitted, the original widget relationship handling still applies. An ordinary tree keeps a single-root structure. An inherited tree uses the parent's root and can hold zero or more top-level bindings. The parent chain must be compiled beforehand, and the target must be an empty named slot exposed by the parent chain. A slot with default content, one exposed only to instances, or one already occupied cannot be overwritten. A child widget cannot have the same name as a parent template widget. `set`, `rename`, and `remove` still operate by child widget name, and the inheritance relationship is kept after the last binding is deleted. The tool does not modify, compile, or save the parent Blueprint.

The `treeContext` exported from an inherited tree contains the parent chain and slot context, and participates in `revision` and `fingerprint`. Export again after the parent chain changes. If, after the parent Blueprint is first saved, a mismatch between the parent source tree and the compiled template is reported, explicitly recompile the parent chain, and recompile the child Blueprint if necessary, then export. Recompiling does not save these changes by itself. If a post-install compile or consistency check fails, the original tree is restored. If the restoration cannot be fully verified, the tool forbids saving this package in the session. Reload or restart to restore the asset state first.

## Styles and Assets

### Checking the Actual Layout

`dryRun` validates only that the tree and properties are legal and does not perform Slate layout. The Design mode of `InspectWidgetLayout` provides metadata only. PIE mode adds the bounds of direct Slate parent nodes, up to 64 levels of clipping ancestors (up to 256 entries output per page), and vertical overflow clues including auto-wrapped text. `PossibleAncestorClipping` and `PossibleVerticalOverflow` need to be located together with an actual screenshot. `Unverified*` means there is not enough evidence. It does not mean the layout has no problems.

Ancestor rectangles use screen-space axis-aligned bounding boxes, which are not the same as the final draw clip region. Rotation, OnDemand, ClipToBoundsWithoutIntersecting, custom drawing, and the timeliness of cached geometry can all affect the judgment. The tool does not create instances, force preview data, or change the runtime state for diagnostics. Let the real page finish layout first, then inspect the target instance.

### Property Update, Zeroing, and Restoring Defaults

`SetWidgetProperties` and `SetSlotProperties` keep the default partial update. `Properties={}` is invalid. `Padding="()"` keeps the old struct members and does not zero them. To set zero, give all four sides explicitly: `(Left=0,Top=0,Right=0,Bottom=0)`.

The optional `ResetToClassDefault=true` restores only the top-level fields specified in `Properties` to the class defaults of that Widget/Slot, then imports the provided values. It does not affect other fields and does not modify the class default object. A default value is not the same as zero, and it does not read the instance override values of the parent Blueprint. The returned `PropertyUpdateMode` distinguishes `PatchCurrentValue` from `ResetToClassDefault`.

### Explicit Rounded Corners and Button Padding

The Brush of `SetWidgetStyle` supports `drawType="RoundedBox"`. `outline` is a complete object and must provide the four corners, width, color, and `roundingType`. Only `FixedRadius` draws by the four corner values. `HalfHeightRadius` is capsule mode. `resource:null` explicitly clears the Brush resource. Fields not provided keep their original values.

```json
{
  "Brush": {
    "drawType": "RoundedBox",
    "outline": {
      "topLeft": 4, "topRight": 4, "bottomRight": 4, "bottomLeft": 4,
      "width": 1,
      "color": {"r": 0.4, "g": 0.25, "b": 0.06, "a": 1},
      "roundingType": "FixedRadius"
    }
  }
}
```

A button uses `Style.Button.normalPadding` / `pressedPadding`, each containing four numbers `left/top/right/bottom`, and supports explicit zero and finite negative values (intentional overlap). The button style padding is added to the ButtonSlot padding. The nine-slice Brush.margin is not content padding. Numeric values in structured styles must be JSON numbers, nested unknown fields are rejected, and the whole call is validated before any modification.

`SetWidgetStyle` uses JSON objects and does not require the caller to assemble UE text structures:

- Brush: resource, draw type, image size, color, nine-slice Margin, tiling, and UV.
- Text: color and font size.
- Button: four Brushes for Normal, Hovered, Pressed, and Disabled.

Texture import explicitly sets sRGB, UI compression, no Mip, and the UI Texture Group. A material can only reference a Material Instance that already exists and whose actual `MaterialDomain == MD_UI`. The plugin does not generate arbitrary material graphs from images.

## Safety Boundaries

- `dryRun` does not modify the real Widget Blueprint, and does not compile or save.
- A single Patch operates on only one Widget Blueprint. Cross-package operations make no atomicity claim.
- The final tree is fully computed before modification, and refreshed and compiled only once after success.
- Deleting or renaming also migrates the navigation bindings within the same widget tree that can be safely migrated. It refuses to execute when it meets dependencies it cannot prove safe, such as external Blueprint graphs, animations, events, variables, and C++ `BindWidget`.
- Image files, decoded pixels, Widget count, depth, request text, and response body all have hard budgets.
- Any save operation accepts only one precise target package and does not run Save All.
- A reference image cannot uniquely express interactions, occluded content, and responsive rules. The AI must record its assumptions in the spec, and the plugin does not guess business logic.
