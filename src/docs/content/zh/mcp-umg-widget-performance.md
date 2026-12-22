---
title: 分析 Widget 性能
type: doc
slug: mcp-umg-widget-performance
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
  slug: widget-performance
  order: 20
lang: zh
translationKey: doc:mcp-umg:widget-performance
---

支持 UE 5.6–5.9。告诉 AI WBP 路径和希望观察的结构，让它先读取统计与截断提示，再决定是否需要运行采样。

> 请检查 /Game/UI/WBP_Inventory 的层级、容器子项数、绑定和易失控件，最多读取 500 个控件。只报告结构线索，不把它解释为实测耗时，也不修改资产。

`InspectWidgetPerformance` 只读取一个 Widget Blueprint 的设计态 WidgetTree，并汇总可能影响 UI 复杂度的结构性信号。它不会创建 Widget、进入 PIE、编译、保存或修改资产。

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "MaxWidgets": 500
}
```

`BlueprintPath` 为必填 Widget Blueprint 资产路径。`MaxWidgets` 可选，默认 `500`，必须是 `1` 到 `1000` 的 JSON 整数；不接受小数、字符串或布尔值。达到上限时返回 `bTruncated: true`，这表示统计只覆盖已遍历的前缀，不能将其视为全树总数。

## 返回内容

- `MeasurementStatus` 固定为 `AuthoredIndicatorsOnly`，说明结果是已编辑结构的信号，不是实测性能。
- `WidgetsAnalyzed`、`MaxDepth` 与 `WidgetClassCounts`：已分析节点数、最大树深度和控件类计数。
- `PanelComplexity`：Canvas Panel 与 Overlay 的实例数，以及各自单个容器的最大直接子控件数。
- `PropertyBindingCount`：Widget Blueprint 中的属性绑定条目数。
- `VolatileWidgetCount`、`RetainerBoxCount`、`InvalidationBoxCount`、`ListViewCount`：对应控件或标记的实例数。
- `bCycleDetected`：Widget 在当前递归路径中再次出现时为 `true`。工具会停止该路径，避免循环导致无界遍历。
- `bDuplicateReferenceDetected`：已经统计过的 Widget 又从另一条路径可达时为 `true`。共享引用会去重，不会被误报为循环。
- `bTruncated`：分析节点达到 `MaxWidgets` 时为 `true`。

这些指标不能给出毫秒、CPU、GPU、内存、Slate Tick/Paint 开销或实际运行时失效行为。它们用于找出值得进一步观察的结构，例如过深的层级、大量直接子控件、过多绑定或易失控件。需要在运行中的 Widget 上取样时，使用 `MeasureWidgetPerformance`；需要有限时长的原生 Trace 时，使用 `CaptureWidgetTrace`，并遵循[运行时工作流](/zh/works/mcp-umg/docs/runtime-diagnostics/)中的目标与清理规则。进一步分析可使用 Unreal Insights；检查实际 Slate 层级、无效化和绘制行为可使用 Widget Reflector。

## Slate CPU 与 Trace

采样控件 CPU 事件并捕获原生 Trace。

**支持版本**：UE 5.6–5.9。

**特殊说明**：CPU 采样需要 WITH_SLATE_DEBUGGING；Prepass 采样从 UE 5.7 起可用。原生 Trace 需要 UE_SLATE_TRACE_ENABLED，采集范围是整个进程，需按目标 Widget ID 过滤，不是 GPU 或目标控件独占计时。详见[性能采样和 Trace](/zh/works/mcp-umg/docs/widget-performance/#性能采样和-trace)。

**使用前准备**：目标页面已运行，当前引擎构建支持所需采样或 Trace 能力。

**使用步骤**

1. 提供 WBP 路径，确认运行实例后选择 CPU 帧采样或限时 Trace。
2. 告诉 AI 帧数或时长，并使用正确的 RuntimeInstanceToken 和新 RequestId 启动。
3. 查询 OperationId。Trace 需等待文件关闭且清理确认，再在 Unreal Insights 中按目标 Slate Widget ID 过滤。

> 请对 /Game/UI/WBP_Inventory 的运行实例采样 30 帧 Slate CPU，最多统计 100 个节点。先检查当前构建是否支持，不要把结果解释为 GPU 或控件独占耗时。

**操作结果**：获得包含式 GameThread CPU 汇总，或已完成的进程级原生 Trace。

| 工具 | 说明 | 参数 |
|------|------|------|
| `MeasureWidgetPerformance` | 对运行中 Widget 子树采样 Slate CPU 工作 | 必填：`RuntimeInstanceToken`、`RequestId`。可选：`Frames`、`MaxNodes`。 |
| `CaptureWidgetTrace` | 捕获有限时长的原生 Slate Trace | 必填：`RuntimeInstanceToken`、`RequestId`。可选：`DurationSeconds`。 |

MeasureWidgetPerformance 的 Frames 默认 30、最多 120；MaxNodes 默认 100、最多 500。Trace 的 DurationSeconds 默认 3，范围 0.1–10 秒；不接管已有 Trace，最终文件只有在关闭且不超过 16 MiB 时保留，超限或取消会丢弃。CleanupPending/CleanupUnconfirmed 不表示结果可用。

## 性能采样和 Trace

`InspectWidgetPerformance` 读取设计态结构复杂度，不能代替运行时测量。`MeasureWidgetPerformance` 必填 `RuntimeInstanceToken`、`RequestId`；可设 `Frames`（默认 30，最大 120）和 `MaxNodes`（默认 100，最大 500）。它汇总实际 Slate paint、invalidation、update 事件的逐 Widget **包含式 GameThread CPU** 时间，不是独占时间或 GPU 时间。用返回的 `OperationId` 查询结果。

`CaptureWidgetTrace` 仅用于有缓存 Slate Widget 的 PIE 实例，必填 `RuntimeInstanceToken`、`RequestId`，`DurationSeconds` 可选（默认 3，范围 0.1–10 秒）。它启动进程级原生 Slate Trace；已有 Trace 正在运行或收尾时不会接管。结束后用 `GetRuntimeOperation` 查看 `Data.TraceStatus`、`TracePath`、实际字节数及清理状态。Trace 包含整个进程，需在 Unreal Insights 中按返回的目标 Slate Widget ID 过滤；它不是该 Widget 的独占或 GPU 计时。文件最终仅在已关闭且不超过 **16 MiB** 时保留，超限或取消会丢弃；`CleanupPending` / `CleanupUnconfirmed` 表示还不能把文件当成可用结果。

运行时操作不会保存 Widget Blueprint。设计态修改仍需显式调用相应保存工具；能力与参数以当前编辑器的 `tools/list` 为准。
