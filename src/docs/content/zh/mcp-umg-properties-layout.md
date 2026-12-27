---
title: 设置控件属性与布局
type: doc
slug: mcp-umg-properties-layout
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
  slug: properties-layout
  order: 2
lang: zh
translationKey: doc:mcp-umg:properties-layout
description: 读取并修改 UMG 控件属性、插槽布局和导航规则，包括位置、尺寸、边距与对齐；结构化布局和导航先预检再执行，适用 UE 5.2–5.9。
---

编辑控件属性、插槽布局与导航。

**支持版本**：UE 5.2–5.9。

UE 5.2–5.5 仅支持通过安全检查的独立、原生父类 Widget Blueprint；继承、蓝图依赖等限制见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

**特殊说明**：导航设置不自动保存。实际布局与命中检查见[布局诊断](/zh/works/mcp-umg/docs/layout-inspection/)，导航规则见[导航](/zh/works/mcp-umg/docs/navigation/)。

**使用步骤**

1. 提供 WBP 和控件名称，让 AI 读取属性与 SlotType。
2. 说明位置、尺寸、边距、对齐或导航目标。结构化布局、导航先预检，其他属性按对应工具直接修改。
3. 查看设计效果；真实裁切与焦点需在运行页面检查。确认后保存目标 WBP。

> 请读取 /Game/UI/WBP_Menu 的 StartButton 布局，预检将它设为 Canvas 左上角偏移 40、80，大小 240×64，不更换父容器。展示预检结果后再执行。

**操作结果**：指定属性、Slot 布局或导航方向更新，未提交字段保持原值。

| 工具 | 说明 | 参数 |
|------|------|------|
| `GetWidgetProperties` | 获取 Widget 属性 | 必填：`BlueprintPath`、`WidgetName`。可选：`PropertyNames`、`Offset`、`MaxItems`。 |
| `SetWidgetProperties` | 设置 Widget 属性 | 必填：`BlueprintPath`、`WidgetName`、`Properties`。可选：`ResetToClassDefault`。 |
| `SetSlotProperties` | 设置插槽属性（布局参数） | 必填：`BlueprintPath`、`WidgetName`、`Properties`。可选：`ResetToClassDefault`。 |
| `SetWidgetLayout` | 结构化设置 SizeBox、Canvas、Box 与通用 Slot，支持 dryRun | 必填：`BlueprintPath`、`WidgetName`、`Layout`。可选：`dryRun`。 |

Properties 必须非空，ResetToClassDefault 默认 false。SetWidgetLayout 只修改当前控件或其已有 Slot，不更换父级；导航 Rules 仅更新提供的方向。完整值格式、规则枚举与预检默认值见对应专题。

## 结构化布局

`SetWidgetLayout` 接受 BlueprintPath、WidgetName、Layout 与可选 dryRun。只修改指定控件或它已有的 Slot，不自动包裹、换父级、修改父控件或保存。dryRun 默认 false，需要预检时显式设为 true。

| Layout 区域 | 目标 | 参数 |
|---|---|---|
| sizeBox | 目标自身为 SizeBox | widthOverride、heightOverride：非负数字；null 清除该覆盖 |
| canvas | CanvasPanelSlot | anchors.min/max（x/y）、offsets 四边、alignment（x/y）、autoSize、zOrder |
| box | HorizontalBoxSlot / VerticalBoxSlot | size.rule 为 Auto/Fill，Fill 可带正 weight；padding、hAlign、vAlign |
| slot | Button/Border/Overlay/SizeBox/ScrollBox/HorizontalBox/VerticalBox Slot | padding、hAlign、vAlign |

hAlign 为 Left/Center/Right/Fill，vAlign 为 Top/Center/Bottom/Fill。padding 和 offsets 都使用 left/top/right/bottom 四个 JSON 数字。不能在 box 和 slot 重复指定相同字段。

```json
{
  "BlueprintPath":"/Game/UI/WBP_Menu",
  "WidgetName":"StartButton",
  "dryRun":true,
  "Layout":{"canvas":{
    "anchors":{"min":{"x":0,"y":0},"max":{"x":0,"y":0}},
    "offsets":{"left":20,"top":30,"right":170,"bottom":60},
    "alignment":{"x":0,"y":0},"autoSize":false,"zOrder":2
  }}
}
```

Canvas 未拉伸的轴：right/bottom 是宽高；拉伸轴：right/bottom 是原生 UMG 的右/下边距。坐标相对于直接父容器，不是整个屏幕。sizeBox null 清除覆盖并不等于宽高0；省略字段保留当前值。

dryRun 验证参数、类型和适用目标，不执行实际排版；成功不证明无重叠。正式执行把 dryRun 改为 false，读回 GetWidgetProperties，验证后 MZSH_SaveAssets 精确保存。
