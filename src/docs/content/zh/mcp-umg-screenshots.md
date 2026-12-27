---
title: 截图与图像比较
type: doc
slug: mcp-umg-screenshots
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
  slug: screenshots
  order: 18
lang: zh
translationKey: doc:mcp-umg:screenshots
description: 给 UMG 设计视图、临时预览和运行中的界面截取 PNG，并比较两张图，输出差异指标与热图。临时预览和多状态截图需要 UE 5.6–5.9。
---

生成预览、多状态截图并比较图像。

**支持版本**：`MZSH_CaptureWidget`、`CaptureRuntimeWidgetScreenshot` 和 `MZSH_CompareImages` 支持 UE 5.2–5.9（`MZSH_` 工具由 MCP 公共框架提供，同一编辑器里只出现一份，参数见下表）；`CaptureWidgetPreview` 与 `CaptureWidgetPreviewMatrix` 需要 UE 5.6–5.9。

UE 5.2–5.5 的蓝图截图受[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)约束，不会因截图而绕过继承或依赖检查。

**特殊说明**：临时预览与运行中界面截图是不同路径。运行截图要求已有 PIE/Game Widget 实例；图像比较不会自动缩放、裁剪或对齐。详见[临时预览](/zh/works/mcp-umg/docs/preview-runtime/)与[预览矩阵](/zh/works/mcp-umg/docs/state-preview/)。

**使用步骤**

1. 告诉 AI 要查看设计效果、临时数据状态，还是已经运行的实例，提供 WBP 路径。
2. 设计预览指定宽高；矩阵列出状态与尺寸；运行截图先让目标页面在 PIE/Game 中显示。
3. 查看 PNG。比较图片时提供运行 UE 的电脑上的两个文件路径，保持尺寸与 sRGB 色彩空间一致。

> 请为 /Game/UI/WBP_Menu 生成 1280×720 的设计截图，只查看效果，不保存资产。不要把设计截图当作实际游戏运行截图。

**操作结果**：返回设计、临时或运行 PNG，图像比较另返回差异指标及热图。

| 工具 | 说明 | 参数 |
|------|------|------|
| `MZSH_CaptureWidget` | 将 Widget 设计视图截取为 PNG；返回图像内容，给出 `FileName` 时改为保存到 `Saved/MZSHMCP/Captures` | 必填：`AssetPath`。可选：`Width`、`Height`、`WidgetName`、`FileName`。 |
| `CaptureRuntimeWidgetScreenshot` | 按实际 Slate 窗口几何截取 PIE/Game 中已存在的 Widget 实例为 PNG；不会创建 Widget 或注入预览状态 | 必填：`BlueprintPath`。可选：`WidgetName`、`InstanceIndex`。 |
| `MZSH_CompareImages` | 在不自动缩放、裁剪或对齐的前提下比较两张 UI 图片并返回热图 | 必填：`ReferencePath`、`CandidatePath`。可选：`ReferenceColorSpace`、`CandidateColorSpace`、`BackgroundColor`、`IgnoreRects`、`PixelThreshold`、`MaxPixels`。 |
| `CaptureWidgetPreviewMatrix` | 按命名状态和尺寸渲染临时预览矩阵 | 必填：`BlueprintPath`、`States`、`Sizes`。 |
| `CaptureWidgetPreview` | 渲染临时 Widget 实例并返回离屏 PNG | 必填：`BlueprintPath`、`Width`、`Height`。可选：`InstanceProperties`、`WidgetOverrides`、`ListSamples`、`AnimationName`、`TimeSeconds`。 |

MZSH_CaptureWidget 默认 1280×720，必要时自动编译。UE 5.2–5.5 上，编译前先做 Widget Blueprint 的编辑支持检查（要求完全加载、父类为稳定的原生类、与其他已加载蓝图没有继承或引用关系），不通过时直接拒绝，不编译；CaptureWidgetPreview/Matrix 则要求蓝图事先编译为 UpToDate。单张临时预览每边最多 4096 像素、最多 8 MP，矩阵最多 16 格、累计 32 MP。临时实例的 Construct 和列表回调仍可能执行项目代码，预览不提供脚本沙箱。

MZSH_CompareImages 只接受同尺寸 sRGB 图片，可明确指定共同的 #RRGGBB 背景和忽略矩形。PixelThreshold 默认 16，范围 0–255；MaxPixels 默认 8,388,608，硬上限 16,777,216。偏移检测只报告差异，不会自动对齐输入图片。

## 截取完整界面

需要整张设计图时，不传 `WidgetName`，并按界面设计尺寸设置 `Width`、`Height`；传入 `WidgetName` 只截指定子控件。基础设计截图每边限制为 16–4096 像素。工具输出 PNG，不包含 UMG 编辑器工具栏、层级面板或 Blueprint 图表；需要展示这些编辑器内容时，另行在编辑器中截取完整窗口。

设计截图会创建临时实例，必要时编译蓝图；Widget 生命周期仍可能执行项目代码，不是无副作用的脚本沙箱。运行截图只截已有实例的实际 Slate 几何，不用设计宽高替代真实运行画面。
