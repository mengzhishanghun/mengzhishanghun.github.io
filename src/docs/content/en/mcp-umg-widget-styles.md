---
title: Style Widgets
type: doc
slug: mcp-umg-widget-styles
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:widget-styles
sourceHash: a25f7b918f1fedc1ca746354faaf8ea9e2d7851efc74748ca076ad87f438071b
translationStatus: translated
generatedBodyHash: 26a871837e85bb107ea31506fbbed13d4c3f0aaa276b0215237095e43885ec92
docPage:
  work: mcp-umg
  group: features
  slug: widget-styles
  order: 8
---

SetWidgetStyle configures widget appearance with structured JSON and supports UE 5.2–5.9. BlueprintPath, WidgetName, and Style are required. Omitted style fields keep their original values, and the tool does not save automatically.

UE 5.2–5.5 only supports standalone Widget Blueprints with a native parent class that pass the safety checks. For limits such as inheritance and Blueprint dependencies, see [Versions and safety boundaries](/en/works/mcp-umg/docs/version-safety/).

On UE 5.2–5.5, style references only use supported resources that are already loaded and ready. Import the asset or load it in the editor first, then apply the style. For limits on compound property text, see [Property format](/en/works/mcp-umg/docs/editing-saving/).

## Steps

1. Tell the AI the target WBP, the widget name, the desired appearance, and the exact paths of any existing images, materials, or fonts.
2. Have the AI read the current type and properties first, then submit the matching Style object.
3. Check the design screenshot, and after confirming, save the target WBP with MZSH_SaveAssets.

> Read TitleText in /Game/UI/WBP_Menu, change the font size to 28 and turn on auto wrap, keeping the original font, color, and other styles. Show me the design screenshot before saving.

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"TitleText","Style":{"Text":{"fontSize":28,"autoWrap":true}}}
```

If there is an unknown field, a JSON type mismatch, a missing resource, or a resource type mismatch, the whole request is rejected before any change is made.

## Brush, text, and button

| Style area | Settable content |
|---|---|
| Brush | resource, drawType, imageSize, tint, margin, tiling, uv, outline. |
| Text | color, fontSize, font, typefaceFontName, letterSpacing, lineHeight, wrapTextAt, autoWrap, ellipsis. |
| Button | The four brush states normal, hovered, pressed, and disabled, plus normalPadding and pressedPadding. |

The resource of a Brush uses an existing resource path, and null clears the resource. Colors are r/g/b/a number objects, imageSize uses x/y, margin uses left/top/right/bottom, and uv uses minX/minY/maxX/maxY. For the full format of rounded corners and outline, see [Reference images and styles](/en/works/mcp-umg/docs/image-to-umg/#explicit-rounded-corners-and-button-padding).

The button example requires ConfirmButton to actually be a Button:

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"ConfirmButton","Style":{"Button":{"normalPadding":{"left":8,"top":4,"right":8,"bottom":4},"pressedPadding":{"left":8,"top":5,"right":8,"bottom":3}}}}
```

Button style padding is added to ButtonSlot padding. Brush.margin is the nine-slice margin and is not the same as content padding. Structured numeric values use JSON numbers and cannot be numeric strings.

## Extended widgets

CheckBox, Slider, ProgressBar, EditableTextBox, ScrollBar, ComboBoxString, and SpinBox use `Style.Extended`. Field names are the public reflected field names of the corresponding engine `WidgetStyle` or of the widget itself. Only `FSlateBrush`, `FSlateFontInfo`, `FSlateColor`/`FLinearColor`, `float`, and `bool` are supported. For example:

```json
{"Extended":{"CheckedImage":{"drawType":"Box"},"ForegroundColor":{"r":0.2,"g":0.4,"b":0.6}}}
```

Common Brushes include `UncheckedImage`/`CheckedImage` for CheckBox, `NormalBarImage`/`NormalThumbImage` for Slider, `BackgroundImage`/`FillImage` for ProgressBar, `BackgroundImageNormal`/`BackgroundImageFocused` for EditableTextBox, `NormalThumbImage` for ScrollBar, and the style fields of ComboBoxString that can be reflected directly. Slider's `Value`, `MinValue`, `MaxValue`, `StepSize` and ProgressBar's `Percent`/`FillColorAndOpacity` can also be set in this object. Nested styles use dotted paths that start inside `WidgetStyle` and take struct fields level by level, for example `{"Extended":{"ComboButtonStyle.ButtonStyle.Normal":{"drawType":"Box"},"TextStyle.Font":{"fontSize":18}}}`. Intermediate segments must be struct fields. If a path does not exist, the whole request is rejected with no changes. Font leaf fields support `font`, `fontSize`, `typefaceFontName`, and `letterSpacing`.

The background of a Border widget uses `Style.Border`: `{"Border":{"brush":{"drawType":"RoundedBox","outline":{...}}}}`. It writes to Background, and the Brush fields (including rounded corners and outline) are the same as in `Style.Brush`.

## Text and rich text limits

The `Text` of a TextBlock supports `color`, `fontSize`, `font` (an existing `/Game` or `/Engine` **UFont**), `typefaceFontName`, `letterSpacing`, `lineHeight`, `wrapTextAt`, `autoWrap`, and `ellipsis`. `ellipsis:false` explicitly sets the native Clip policy. A bare `FontFace` cannot be used as Text.font, and the tool rejects it. A native engine UFont (for example the default Roboto) can be used in styles and theme replay.

RichTextBlock uses `Style.RichText`: `textStyleSet` must be an existing `/Game` DataTable whose row struct is **strictly equal** to the engine's `FRichTextStyleRow`. `decoratorClasses` is an array of paths to existing, non-abstract subclasses of `URichTextBlockDecorator`. The tool only references them and calls the native `SetTextStyleSet`/`SetDecorators`, and does not create business Decorators. On UE 5.2–5.5, Decorator classes are limited to already loaded native classes and do not accept the Blueprint Decorator in the example. Such Blueprint references require UE 5.6–5.9. For example:

```json
{"RichText":{"textStyleSet":"/Game/UI/Styles/DT_RichText","decoratorClasses":["/Game/UI/Decorators/BP_LinkDecorator.BP_LinkDecorator_C"]}}
```

`ImportUIFont` imports one local `.ttf`/`.otf` as a new `/Game` FontFace and creates a UFont with the same name plus the suffix `_Font`. The default typeface of the UFont persistently references that FontFace. It returns `FontFacePath` and a `FontPath` that can be used directly for `Text.font`. `SourceFile` and `AssetPath` are required, and the source file limit is 64 MiB. If either of the two target packages already exists, is already loaded as a non-empty package, or already exists on disk, the call is rejected, to avoid overwriting or saving extra packages. `bSave` must be a boolean and defaults to `false`. When true, exactly these two packages are saved. After a default import, you can use `MZSH_SaveAssets` to list the FontFace/UFont paths separately in `Assets` and save them. Automatic saving runs in the order FontFace, then UFont, and there is no guarantee that both packages save successfully. The generated UFont has only one default typeface. If you need multiple weights or wider glyph coverage, use a UFont that fits the project's needs.

Example of importing a font with ImportUIFont:

```json
{"SourceFile":"D:/Fonts/Display.otf","AssetPath":"/Game/UI/Fonts/FF_Display","bSave":false}
```

After confirming the import result, use MZSH_SaveAssets to save the returned FontFacePath and FontPath (write both packages in `Assets` of the same call, and the results are returned per package):

```json
{"AssetPath":"/Game/UI/Fonts/FF_Display.FF_Display"}
```

```json
{"AssetPath":"/Game/UI/Fonts/FF_Display_Font.FF_Display_Font"}
```

Then use FontPath to set the text style. The textStyleSet of a RichTextBlock can be cleared with null, and decoratorClasses can be cleared with an empty array. The following is the content of the Style object:

```json
{"RichText":{"textStyleSet":null,"decoratorClasses":[]}}
```

## Style result

The following shows a combined style of title, background, and rounded button. It is a different example from the basic button in the quick start.

![Main menu style example](/media-occurrence/doc%3Amcp-umg%3Awidget-styles%3Amedia%3A1)

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `SetWidgetStyle` | Sets Image, Border, TextBlock, and Button styles with structured JSON | Required: `BlueprintPath`, `WidgetName`, `Style`. |
