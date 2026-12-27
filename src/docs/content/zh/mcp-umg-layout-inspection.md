---
title: 检查布局、裁切与命中
type: doc
slug: mcp-umg-layout-inspection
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
  slug: layout-inspection
  order: 4
lang: zh
translationKey: doc:mcp-umg:layout-inspection
description: 只读检查 UMG 界面的布局、裁剪、命中路径和控件树复杂度，用来排查按钮看得到却点不到等问题；复杂度检查需要 UE 5.6–5.9。
---

检查布局、命中路径与控件树复杂度。

**支持版本**：`InspectWidgetLayout`、`InspectWidgetHitTest` 的基础读取支持 UE 5.2–5.9；`InspectWidgetPerformance` 需要 UE 5.6–5.9。

UE 5.2–5.5 的蓝图读取受[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)约束。运行布局和命中检查始终要求已有运行实例。

**特殊说明**：命中检查只读取缓存路径，不注入输入；结构指标不能代替实测 CPU、GPU 或最终视觉效果。结构统计见[性能结构诊断](/zh/works/mcp-umg/docs/widget-performance/)。

**使用步骤**

1. 提供资产和问题控件。没有运行实例时只查看设计结构；实际尺寸与命中检查需先运行页面。
2. 让 AI 分别查看布局、命中及结构，区分明确发现、可能问题和无法确认的部分。
3. 根据具体问题修改布局或属性，再查看页面效果；诊断工具本身不修改界面。

> /Game/UI/WBP_Menu 的 StartButton 看得到但点不到。请确认运行实例，检查布局、启用状态、可见性和命中路径。只诊断，不点击、修改或保存。

**操作结果**：返回布局线索、缓存命中路径或结构统计，达到数量限制时标明截断。

| 工具 | 说明 | 参数 |
|------|------|------|
| `InspectWidgetLayout` | 分页检查设计元数据或 PIE 实际布局、裁剪、文本与资源状态 | 必填：`BlueprintPath`。可选：`Mode`、`InstanceIndex`、`Offset`、`MaxItems`、`MaxPixels`。 |
| `InspectWidgetHitTest` | 只读检查目标中心或局部坐标的实际缓存命中路径；不注入输入 | 必填：`BlueprintPath`、`WidgetName`。可选：`InstanceIndex`、`LocalX`、`LocalY`。 |
| `InspectWidgetPerformance` | 统计限定节点数内的设计态控件树结构 | 必填：`BlueprintPath`。可选：`MaxWidgets`。 |

## 解释裁切与缩放

使用 InspectWidgetLayout 的 PIE 模式读取实际尺寸、布局缩放、父节点边界、裁切祖先和文本溢出线索。Design 模式不能给出真实排版结论。Unverified 不表示通过；旋转包围盒、条件裁切、缓存过期等仍需结合截图。

Button 样式 NormalPadding 与 ButtonSlot Padding 相加。子控件不能直接使用外层 SizeBox 的尺寸作为可用空间；应核对内部实际布局。

## 检查按钮为什么无法命中

`InspectWidgetHitTest` 接受 BlueprintPath、WidgetName 和可选 InstanceIndex。默认检查目标中心；可成对提供 LocalX/LocalY（目标自身局部坐标）。只查询目标窗口的缓存命中网格，不移动鼠标、不发送点击、不改变焦点。

结果包含 bTargetOnHitPath、目标启用/可见性、键盘焦点及最多64个 Slate 路径节点。TargetNotOnCachedHitPath 可能来自遮挡、禁用、命中可见性或缓存状态，不能直接等同于某一种故障。其他窗口、鼠标捕获和实际事件执行不在该诊断范围内。没有运行实例或有效几何时明确失败。

使用顺序：确认连接的项目和会话，读取布局并检查命中；调整后查看实际页面和交互效果，再保存目标 WBP。
