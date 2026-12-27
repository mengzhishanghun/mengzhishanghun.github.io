---
title: 配置 UMG 事件与属性绑定
type: doc
slug: mcp-umg-events-navigation-animation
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
  slug: events-navigation-animation
  order: 11
lang: zh
translationKey: doc:mcp-umg:events-navigation-animation
description: 给 UMG 控件事件追加或替换动作，并把已有函数绑定到控件属性，介绍 BindWidgetEvent、AddEventActions 和 SetPropertyBinding 的用法，适用 UE 5.2–5.9。
---

配置事件动作和控件属性绑定。

**支持版本**：UE 5.2–5.9。

UE 5.2–5.5 仅支持通过安全检查的独立、原生父类 Widget Blueprint；继承、蓝图依赖等限制见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

**特殊说明**：事件动作使用插件提供的模板。高级 Blueprint 图表编辑可另用 MCPBlueprint；模板事件动作不依赖该插件。

**使用前准备**：控件有对应可绑定事件；属性绑定还要求控件暴露为变量、属性具有绑定委托，蓝图中已有签名匹配的函数。

**使用步骤**

1. 提供 WBP、控件和事件名，例如 StartButton.OnClicked，并说明期望动作。
2. 明确追加动作还是替换整条已有执行链。属性绑定则提供目标属性及已有函数名。
3. 查看编译报告，在已运行页面中体验行为，再保存目标 WBP。

> 请为 /Game/UI/WBP_Menu 的 StartButton.OnClicked 追加 PrintString，消息为“开始”，保留已有动作。如果已有相同动作，先告诉我，不要重复追加。完成后保存这个 WBP。

**操作结果**：事件图出现事件与动作链，或控件属性在运行时由已有函数提供值。

| 工具 | 说明 | 参数 |
|------|------|------|
| `BindWidgetEvent` | 绑定 Widget 事件 | 必填：`BlueprintPath`、`WidgetName`、`EventName`。 |
| `UnbindWidgetEvent` | 删除 Widget 事件绑定 | 必填：`BlueprintPath`、`WidgetName`、`EventName`。 |
| `AddEventActions` | 添加事件动作 | 必填：`BlueprintPath`、`WidgetName`、`EventName`、`Actions`。可选：`bReplaceExisting`。 |
| `SetPropertyBinding` | 设置 Widget 属性绑定 | 必填：`BlueprintPath`、`WidgetName`、`PropertyName`。可选：`FunctionName`、`bRemove`。 |

BindWidgetEvent 在已有绑定时返回原 NodeGuid；UnbindWidgetEvent 删除事件节点及执行链，未绑定时不修改。AddEventActions 的 bReplaceExisting 默认 false，追加到链尾；true 先删除旧链。事件节点创建是幂等的，动作追加不是。若报告 `Partial changes remain in one transaction`，先查看图表或用编辑器 Undo 撤销本次调用，不直接重复追加。

| Actions 中的 Type | 其他字段与允许值 |
|---|---|
| PlayAnimation | AnimationName；可选 PlayMode（Forward/Reverse/PingPong）、PlaybackSpeed。 |
| StopAnimation | AnimationName。 |
| SetVisibility | TargetWidgetName、Visibility（Visible/Collapsed/Hidden/HitTestInvisible/SelfHitTestInvisible）。 |
| CallFunction | FunctionName，限本蓝图已有的无参数函数或自定义事件。 |
| PrintString | Message。 |

Actions 为非空数组，按顺序执行。SetPropertyBinding 创建时需要 FunctionName；删除用 bRemove=true，可省略函数名。以下示例要求该 WBP 已有返回 FText、签名符合绑定要求的 GetTitle，且 TitleText 暴露为变量：

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"TitleText","PropertyName":"Text","FunctionName":"GetTitle"}
```

移除该绑定使用：

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"TitleText","PropertyName":"Text","bRemove":true}
```
