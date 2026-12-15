---
title: Editing and Saving
type: doc
slug: mcp-umg-editing-saving
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:editing-saving
sourceHash: f57d6e3425ea5b104803d04e19ec57b36c550399ecc10c4742ecdf1aec8661e3
translationStatus: translated
generatedBodyHash: 7ca306e0cdb10bb2d568c8f0a3a8c877b00d57f6a0e22701ac11cbfbffad40e7
docPage:
  work: mcp-umg
  group: reference
  slug: editing-saving
  order: 2
---

Replace the assets, widgets, and fields in the examples with the actual names in your project. JSON examples are tool parameters; you do not need to wrap them in a protocol request by hand.

| Name | How to fill it in and what it means |
|---|---|
| `BlueprintPath` | WBP asset path, for example `/Game/UI/WBP_Menu`; prefer the Path returned by a query. |
| `AssetPath` | Location of the asset to create or save, including the asset name; for a new WBP, for example `/Game/UI/WBP_Menu`. |
| `WidgetName` | Unique name in the widget tree, for example StartButton; read it from GetWidgetTree. |
| Widget class | Use the class name or full class path returned by SearchWidgetClasses; Blueprint-generated classes usually end in `_C`. |
| `Properties` | Regular property tools use UE text strings, for example `{"RenderOpacity":"0.8","bIsEnabled":"True"}`. |
| `dryRun` / `bDryRun` | The preflight check switch of the corresponding tool; capitalization and default values vary by tool, and tools without this parameter execute directly. |
| revision / fingerprint | The version or content identifier returned when reading; it prevents overwriting content that another operation just modified. Do not make one up. |
| Unsaved changes | A creation or edit has taken effect in memory but has not yet been written to the asset file. |

1. Read the widget tree and current properties first. For operations that support a preflight check, run it first; a successful preflight check only means the check conditions are met, and does not guarantee the final layout or business behavior is correct.
2. Do not add dryRun everywhere. For example, AddWidget, SetWidgetProperties, and AddEventActions have no preflight switch and execute directly.
3. Design-time edits usually do not save automatically. The shared tool MZSH_SaveAssets saves the specified asset packages (for a WBP, add `CompileBeforeSave:true` to compile first); images and fonts are also saved with it. ImportUIFont can also explicitly use bSave=true.
4. Edits that support undo use UE's native Undo/Redo. Undoing an in-memory edit does not automatically restore a saved file on disk; runtime input, selection, and business callbacks do not provide asset-edit-style Undo.
5. Multiple WBPs or a matching font package are saved separately, and after a partial success the files already written are not restored automatically. When an error occurs, check the result first and do not repeat the whole create or modify flow.
6. When the tree, properties, or animation details show pagination hints such as bHasMore/NextOffset, keep reading; truncated, ContextOnly, or incomplete results cannot be treated as the full content.


## Property format and saving

In regular Properties, numbers, booleans, and enums use strings, for example `"0.8"`, `"True"`, `"Visible"`; vectors use `"(X=10,Y=20)"`, and four-sided padding uses `"(Left=0,Top=0,Right=0,Bottom=0)"`. Structured Layout, Style, Theme, and animation Keys follow their own JSON formats and must not be mixed.

UE text structs update only the members you provide by default, and `Padding="()"` does not reset it to zero. To reset to zero, provide all four sides explicitly. `ResetToClassDefault:true` first restores only the fields specified in this call to the Widget/Slot class defaults, then imports the text; it does not affect other fields and does not read instance override values from the parent Blueprint. Empty Properties are invalid.

For the saving behavior of the layout, navigation, property, and style tools, see the corresponding sections. MZSH_SaveAssets saves only the asset packages listed in `Assets`; `DryRun:true` only runs the preflight check and writes nothing to disk, and `AllDirty:true` saves all modified content packages but does not automatically save levels. The UMG save check rejects Widget Blueprints with compile errors, packages that still contain other registered assets, and image or font packages that are outside `/Game` or contain other assets; read-only files, files checked out by others, engine packages, and transient assets are also rejected, and files are not checked out automatically. See `Packages` for per-package results.


## Property and resource syntax on UE 5.2–5.5

Top-level `FText` fields are assigned as literal strings, for example `{"Text":"开始"}`; expressions such as `LOCTABLE(...)` are not resolved into localization references. Composite UE property text that contains object references or localized text is not supported; use structured tools such as `Style` and `Theme` instead.

Direct object properties accept only loaded, ready, type-matching non-Blueprint objects; resource references in structured styles and themes are likewise not loaded automatically. When you need an image or font, import it first or load the correct resource in the editor, then use the returned path in the style. Regular numbers, booleans, enums, and basic structs that contain no such references still follow the UE text format described above.

On the older versions, MZSH_SaveAssets still applies inheritance and dependency protection to Widget Blueprints (the result is `Skipped` with reason code `UnsupportedWidgetBlueprint`). For other conditions on inheritance, dependencies, and cold loading, see [Version and safety boundaries](/en/works/mcp-umg/docs/version-safety/).
