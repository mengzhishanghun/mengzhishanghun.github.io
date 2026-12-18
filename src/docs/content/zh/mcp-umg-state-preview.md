---
title: 多状态预览
type: doc
slug: mcp-umg-state-preview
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
  slug: state-preview
  order: 17
lang: zh
translationKey: doc:mcp-umg:state-preview
---

支持 UE 5.6–5.9。先准备已成功编译且 UpToDate 的 WBP，告诉 AI 要比较的状态与尺寸，再按返回的状态、尺寸名称查看 PNG。

> 请对 /Game/UI/WBP_Inventory 比较空列表、现有样本填充两种状态，分别使用 390×844 和 1280×720。样本路径由我提供，不修改源资产或已有运行实例。

`CaptureWidgetPreviewMatrix` 以 `States × Sizes` 生成一组设计预览 PNG。每个格子都会创建全新的临时 Widget 实例，因此不同状态不会相互污染；结果按状态名、尺寸名排序，`Cells[].PngIndex` 对应返回图片数组的索引。

`States` 与 `Sizes` 必填且非空，笛卡尔积最多 16 格，累计像素最多 32 MP；每张图片仍受 `CaptureWidgetPreview` 的 4096 单边和 8 MP 限制。每个状态可包含同名工具已有的 `InstanceProperties`、`WidgetOverrides` 和 `ListSamples`。

`ListSamples.items` 支持安全顶层资产路径字符串，或 `{ "class": "...", "properties": { ... } }` 动态样本。动态类必须是非 abstract、未废弃、`Within=UObject` 的 `UDataAsset` 或 `UCurveBase` 派生类；Actor、ActorComponent、World、GameInstance、Subsystem 等类型一律拒绝。`UDataAsset` 本身是 abstract，必须提供项目中的具体子类；也可以使用 `/Script/Engine.CurveFloat`。属性会先检查是否合法，再创建临时样本。工具不会调用任意函数、保存样本或写入业务资产；已有样本逐格使用独立临时副本，避免直接修改源资产或在不同状态间共用同一实例。

这不是递归隔离：资产的外部引用、以及 Widget Construct/列表条目代码对外部系统产生的副作用仍不能由本工具阻止。

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "States": [
    { "name": "empty", "ListSamples": [{ "name": "ItemList", "items": [] }] },
    { "name": "populated", "ListSamples": [{ "name": "ItemList", "items": ["/Game/Items/DA_Sword.DA_Sword"] }] },
    { "name": "curve", "ListSamples": [{ "name": "ItemList", "items": [{ "class": "/Script/Engine.CurveFloat" }] }] },
    { "name": "disabled", "WidgetOverrides": [{ "name": "BuyButton", "properties": { "bIsEnabled": "False" } }] }
  ],
  "Sizes": [
    { "name": "phone", "width": 390, "height": 844 },
    { "name": "desktop", "width": 1280, "height": 720 }
  ]
}
```

下面以同一主菜单的 `StartButton` 为例，分别预览启用和禁用状态。禁用时，按钮及文字变灰。

启用状态：

![StartButton 启用状态](/media-occurrence/doc%3Amcp-umg%3Astate-preview%3Amedia%3A1)

禁用状态：

![StartButton 禁用状态](/media-occurrence/doc%3Amcp-umg%3Astate-preview%3Amedia%3A2)

这仍是 `TemporaryNewInstance` 设计态预览，不代表 PIE/Game 运行状态。当前阶段不接受动画时间参数，避免在跨 UE 版本时把未实际评估的动画帧误报为截图结果。
