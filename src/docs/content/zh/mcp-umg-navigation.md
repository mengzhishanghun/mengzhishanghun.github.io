---
title: 设置 UMG 焦点导航
type: doc
slug: mcp-umg-navigation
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
  slug: navigation
  order: 12
lang: zh
translationKey: doc:mcp-umg:navigation
---

支持 UE 5.2–5.8。告诉 AI WBP、起点控件、导航方向和目标，先读取现有六方向配置，再预检修改；未提交的方向保持不变。

> 请读取 /Game/UI/WBP_Menu 的 PlayButton 导航，预检将 Down 指向同树的 OptionsButton，其他方向保持原值。确认后再执行并保存。

`SetWidgetNavigation` 为 Widget Blueprint 模板中的单个控件配置原生 `UWidgetNavigation` 数据；不会发送输入、改变运行时焦点或保存资产。调用成功后资产仅在内存中标脏，需要时再调用 `MZSH_SaveAssets` 保存。

UE 5.2–5.5 仅支持通过安全检查的独立、原生父类 Widget Blueprint；修改导航（非 `dryRun`）只要求没有已加载的派生蓝图，被其他蓝图单向引用不再拦截，详见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

## 读取当前六方向

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"PlayButton"}
```

调用 `GetWidgetNavigation` 会始终返回 `Up`、`Down`、`Left`、`Right`、`Next`、`Previous` 六个方向。没有配置导航对象时，六个方向均报告为 `Escape`。

## 局部更新与预检

`Rules` 只更新提供的方向，其余原有方向不变。支持 `Escape`、`Stop`、`Wrap`、`Explicit`、`Custom` 和 `CustomBoundary`。`Explicit` 的目标必须是同一个 `WidgetTree` 内、且不是自身的控件；`Custom` 和 `CustomBoundary` 均须提供 Widget Blueprint 生成类中已有、签名为 `UWidget* Function(EUINavigation)` 的 `CustomFunction`。使用下例前，请先在蓝图中定义符合该签名的 `ChooseBoundaryTarget`。

```json
{
  "BlueprintPath":"/Game/UI/WBP_Menu",
  "WidgetName":"PlayButton",
  "Rules":{
    "Down":{"Rule":"Explicit","TargetWidget":"OptionsButton"},
    "Next":{"Rule":"Wrap"},
    "Right":{"Rule":"CustomBoundary","CustomFunction":"ChooseBoundaryTarget"}
  },
  "dryRun":true
}
```

去掉 `dryRun` 或传入 `false` 后，所有方向会先完成验证，再在一个事务中一次写入。要恢复某个方向的默认逃逸规则，只提交该方向：

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"PlayButton","Rules":{"Down":{"Rule":"Escape"}}}
```

无效方向、缺失/跨树/自身显式目标，或不存在的自定义函数都会在写入前失败，且不会修改任何对象。

`CustomBoundary` 保存的是原生“到达边界时使用自定义导航”的配置。上下左右导航到达边界时可调用该委托；`Next`、`Previous` 使用引擎原生的顺序焦点导航，不执行这个边界委托。模板 Set/Get 不执行导航委托；`InteractWithWidget` 的运行时 `Navigate` 仍拒绝 `CustomBoundary`。切回 `Escape` 会清除该方向的旧函数绑定，其余方向保持不变。

## 工具参数

| 工具 | 说明 | 参数 |
|------|------|------|
| `SetWidgetNavigation` | 局部设置原生 UMG 导航方向，不自动保存 | 必填：`BlueprintPath`、`WidgetName`、`Rules`。可选：`dryRun`。 |
| `GetWidgetNavigation` | 读取全部六个原生 UMG 导航方向 | 必填：`BlueprintPath`、`WidgetName`。 |
