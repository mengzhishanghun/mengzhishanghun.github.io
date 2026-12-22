---
title: 设置控件样式
type: doc
slug: mcp-umg-widget-styles
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
docPage:
  work: mcp-umg
  group: features
  slug: widget-styles
  order: 8
lang: zh
translationKey: doc:mcp-umg:widget-styles
---

SetWidgetStyle 使用结构化 JSON 配置控件外观，支持 UE 5.2–5.9。必填 BlueprintPath、WidgetName 和 Style；省略的样式字段保持原值，工具不自动保存。

UE 5.2–5.5 仅支持通过安全检查的独立、原生父类 Widget Blueprint；继承、蓝图依赖等限制见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

UE 5.2–5.5 的样式引用仅使用已加载且就绪的受支持资源；先导入或在编辑器中加载素材，再应用样式。复合属性文本的限制见[属性格式](/zh/works/mcp-umg/docs/editing-saving/)。

## 使用步骤

1. 告诉 AI 目标 WBP、控件名称、期望外观，以及已有图片、材质或字体的准确路径。
2. 让 AI 先读取当前类型与属性，再提交对应 Style 对象。
3. 查看设计截图，确认后使用 MZSH_SaveAssets 保存目标 WBP。

> 请读取 /Game/UI/WBP_Menu 的 TitleText，把字号改为 28、开启自动换行，保留原字体、颜色及其他样式。展示设计截图后再保存。

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"TitleText","Style":{"Text":{"fontSize":28,"autoWrap":true}}}
```

未知字段、JSON 类型不符、资源不存在或资源类型不匹配时，整个请求在修改前被拒绝。

## 画刷、文字与按钮

| Style 区域 | 可设置内容 |
|---|---|
| Brush | resource、drawType、imageSize、tint、margin、tiling、uv、outline。 |
| Text | color、fontSize、font、typefaceFontName、letterSpacing、lineHeight、wrapTextAt、autoWrap、ellipsis。 |
| Button | normal、hovered、pressed、disabled 四个画刷状态，以及 normalPadding、pressedPadding。 |

Brush 的 resource 使用已有资源路径，null 清除资源；颜色为 r/g/b/a 数字对象，imageSize 使用 x/y，margin 使用 left/top/right/bottom，uv 使用 minX/minY/maxX/maxY。圆角与 outline 的完整格式见[参考图与样式](/zh/works/mcp-umg/docs/image-to-umg/#显式圆角和按钮内边距)。

按钮示例要求 ConfirmButton 实际为 Button：

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"ConfirmButton","Style":{"Button":{"normalPadding":{"left":8,"top":4,"right":8,"bottom":4},"pressedPadding":{"left":8,"top":5,"right":8,"bottom":3}}}}
```

Button 样式 padding 与 ButtonSlot padding 相加；Brush.margin 是九宫格边距，不等于内容内边距。结构化数值使用 JSON 数字，不能填数字字符串。

## 扩展控件

CheckBox、Slider、ProgressBar、EditableTextBox、ScrollBar、ComboBoxString、SpinBox 使用 `Style.Extended`。字段名是引擎对应 `WidgetStyle` 或控件自身的公开反射字段名；仅支持 `FSlateBrush`、`FSlateFontInfo`、`FSlateColor`/`FLinearColor`、`float`、`bool`。例如：

```json
{"Extended":{"CheckedImage":{"drawType":"Box"},"ForegroundColor":{"r":0.2,"g":0.4,"b":0.6}}}
```

常用 Brush 包括 CheckBox 的 `UncheckedImage`/`CheckedImage`，Slider 的 `NormalBarImage`/`NormalThumbImage`，ProgressBar 的 `BackgroundImage`/`FillImage`，EditableTextBox 的 `BackgroundImageNormal`/`BackgroundImageFocused`，ScrollBar 的 `NormalThumbImage`，以及 ComboBoxString 可直接反射的样式字段。Slider 的 `Value`、`MinValue`、`MaxValue`、`StepSize` 和 ProgressBar 的 `Percent`/`FillColorAndOpacity` 也可在该对象中设置。嵌套样式用点号路径，从 `WidgetStyle` 内部开始逐层取结构体字段，例如 `{"Extended":{"ComboButtonStyle.ButtonStyle.Normal":{"drawType":"Box"},"TextStyle.Font":{"fontSize":18}}}`；中间段必须是结构体字段，路径不存在时整体拒绝且不改动。字体叶子字段支持 `font`、`fontSize`、`typefaceFontName`、`letterSpacing`。

Border 控件的背景用 `Style.Border`：`{"Border":{"brush":{"drawType":"RoundedBox","outline":{...}}}}`，写入 Background，Brush 字段（含圆角与描边）与 `Style.Brush` 相同。

## 文本与富文本限制

TextBlock 的 `Text` 支持 `color`、`fontSize`、已有 `/Game` 或 `/Engine` **UFont** 的 `font`、`typefaceFontName`、`letterSpacing`、`lineHeight`、`wrapTextAt`、`autoWrap` 和 `ellipsis`。`ellipsis:false` 明确设置原生 Clip 策略。裸 `FontFace` 不能作为 Text.font，工具会拒绝。引擎原生 UFont（例如默认 Roboto）可用于样式和主题回放。

RichTextBlock 使用 `Style.RichText`：`textStyleSet` 必须是已有 `/Game` DataTable，且行结构**严格等于**引擎 `FRichTextStyleRow`；`decoratorClasses` 是已有、非 abstract `URichTextBlockDecorator` 子类的路径数组。工具仅引用并调用原生 `SetTextStyleSet`/`SetDecorators`，不会创建业务 Decorator。UE 5.2–5.5 的 Decorator 类仅限已加载的原生类，不接受示例中的蓝图 Decorator；此类蓝图引用需要 UE 5.6–5.9。例如：

```json
{"RichText":{"textStyleSet":"/Game/UI/Styles/DT_RichText","decoratorClasses":["/Game/UI/Decorators/BP_LinkDecorator.BP_LinkDecorator_C"]}}
```

`ImportUIFont` 将一个本地 `.ttf`/`.otf` 导入为新的 `/Game` FontFace，并创建同名后缀 `_Font` 的 UFont；UFont 默认 typeface 持久引用该 FontFace，返回 `FontFacePath` 与可直接用于 `Text.font` 的 `FontPath`。`SourceFile`、`AssetPath` 为必填项，64 MiB 为源文件上限；两个目标包只要已存在、已加载为非空包或磁盘已存在即拒绝，避免覆盖或夹带保存。`bSave` 必须为布尔值，默认为 `false`；为真时精确保存这两个包。默认导入后可用 `MZSH_SaveAssets` 在 `Assets` 中分别列出 FontFace/UFont 路径保存。自动保存按 FontFace、UFont 的顺序执行，两包保存不保证同时成功。生成的 UFont 仅有一个默认 typeface；需要多字重或更多字形覆盖时，使用符合项目需求的 UFont。

导入字体示例，使用 ImportUIFont：

```json
{"SourceFile":"D:/Fonts/Display.otf","AssetPath":"/Game/UI/Fonts/FF_Display","bSave":false}
```

确认导入结果后，用 MZSH_SaveAssets 保存返回的 FontFacePath 与 FontPath（两个包写在同一次调用的 `Assets` 中，逐包返回结果）：

```json
{"AssetPath":"/Game/UI/Fonts/FF_Display.FF_Display"}
```

```json
{"AssetPath":"/Game/UI/Fonts/FF_Display_Font.FF_Display_Font"}
```

再使用 FontPath 设置文字样式。RichTextBlock 的 textStyleSet 可用 null 清空，decoratorClasses 可用空数组清空；以下是 Style 对象的内容：

```json
{"RichText":{"textStyleSet":null,"decoratorClasses":[]}}
```

## 样式效果

下面展示标题、背景与圆角按钮的组合样式；它与快速上手中的基础按钮是不同示例。

![主菜单样式示例](/media-occurrence/doc%3Amcp-umg%3Awidget-styles%3Amedia%3A1)

## 工具参数

| 工具 | 说明 | 参数 |
|------|------|------|
| `SetWidgetStyle` | 使用结构化 JSON 设置 Image、Border、TextBlock 与 Button 样式 | 必填：`BlueprintPath`、`WidgetName`、`Style`。 |
