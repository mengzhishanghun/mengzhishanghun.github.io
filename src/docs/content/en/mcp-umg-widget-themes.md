---
title: Export and Apply Widget Themes
type: doc
slug: mcp-umg-widget-themes
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:widget-themes
sourceHash: 885ba35684daa3f41886ce472f8db0e392044a0aed497ecec7eb800531325c2d
translationStatus: translated
generatedBodyHash: bcea74092d02dedcca24f862d912fc2256396352fdea0592b3667923e4821582
docPage:
  work: mcp-umg
  group: features
  slug: widget-themes
  order: 9
---

Supports UE 5.2–5.9. First specify the source WBP and the list of widgets to export, then give the target WBP. Have the AI confirm the target names and class matches, run a preflight check on the result of applying, and only then execute and save.

> Export the theme of PlayButton and TitleText from /Game/UI/WBP_MainMenu, and run a preflight check for applying it to the widgets with the same name and class in /Game/UI/WBP_Options, keeping the layout. Show me the result first and do not modify the latter.

`ExportWidgetTheme` exports a portable version 1 theme from the specified Image, Border, TextBlock, or Button. `ApplyWidgetTheme` applies that theme to another Widget Blueprint that has widgets with the same names and classes. Export only reads the asset. Apply modifies memory in a single transaction and does not save automatically.

UE 5.2–5.5 only supports standalone Widget Blueprints with a native parent class that pass the safety checks. For limits such as inheritance and Blueprint dependencies, see [Versions and safety boundaries](/en/works/mcp-umg/docs/version-safety/).

When applying a theme on UE 5.2–5.5, referenced resources must already be loaded and ready. `dryRun` follows the same limit and does not load resources on your behalf.

## Export a theme

`BlueprintPath` and the single `WidgetNames` array are required, with at most 64 widgets. Only styles that can be fully represented are exported: Brush, Text, and the four Button states plus padding. Dynamic Slate colors, Brush resources outside `/Game`, and text resources that are not UFont are rejected, to avoid producing an incomplete theme. A text UFont can be in `/Game` or `/Engine`, so the default Roboto can also be exported and replayed. Layout is not exported at present. Re-applying exported styles does not change the layout.

```json
{
  "BlueprintPath": "/Game/UI/WBP_MainMenu",
  "WidgetNames": ["PlayButton", "TitleText"]
}
```

`uv` uses the form `{"minX","minY","maxX","maxY"}`. When there is no valid UV override, it outputs `uv: null`, and re-applying clears any existing UV override on the target.

## Apply a theme

`ApplyWidgetTheme` requires `BlueprintPath` and `Theme`. The theme root object can only be `{"version":1,"rules":[...]}`, with 0 to 64 rules. Each rule locates its target by an exact `name` and UObject `class`. The optional `dryRun: true` runs the same full preflight check but does not modify the asset.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Options",
  "dryRun": true,
  "Theme": {
    "version": 1,
    "rules": [
      {
        "name": "PlayButton",
        "class": "Button",
        "style": {
          "Button": {
            "normal": {
              "resource": null,
              "drawType": "RoundedBox",
              "imageSize": {"x": 96, "y": 36},
              "tint": {"r": 0.1, "g": 0.4, "b": 0.9, "a": 1},
              "margin": {"left": 4, "top": 4, "right": 4, "bottom": 4},
              "tiling": "NoTile",
              "uv": null
            },
            "normalPadding": {"left": 8, "top": 4, "right": 8, "bottom": 4}
          }
        }
      }
    ]
  }
}
```

`style.Brush` supports `resource`, `drawType`, `imageSize`, `tint`, `margin`, `tiling`, `uv`, and `outline`. `style.Text` supports the TextBlock color, a `/Game` or `/Engine` UFont, font size, typeface, letter spacing, line height, wrapping, and ellipsis. `style.Button` supports `normal`, `hovered`, `pressed`, `disabled`, plus `normalPadding` and `pressedPadding`. `layout` uses the existing fields of `SetWidgetLayout`. Fields that are not provided keep their current values.

An unknown field, a duplicate name/class combination, a missing target, a class mismatch, an incompatible style channel, an invalid layout, or an invalid resource rejects the whole request. A theme can hit at most 256 targets. After a non-dry-run success, call `MZSH_SaveAssets` to save as needed.

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `ApplyWidgetTheme` | Runs a preflight check and applies a portable style/theme object | Required: `BlueprintPath`, `Theme`. Optional: `dryRun`. |
| `ExportWidgetTheme` | Exports the portable style of the specified widgets | Required: `BlueprintPath`, `WidgetNames`. |
