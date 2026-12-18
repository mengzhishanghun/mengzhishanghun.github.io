---
title: Analyze Widget Performance
type: doc
slug: mcp-umg-widget-performance
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:widget-performance
sourceHash: 90423782fc7e67e128c561a84e1fcace9cd35e2d2f7c3a0f92afa94fed5dadce
translationStatus: translated
generatedBodyHash: f7543c067ae203e51cb92b5778fb4f790bb2c84ecf39eadd4841478b15c688ba
docPage:
  work: mcp-umg
  group: features
  slug: widget-performance
  order: 20
---

Supports UE 5.6–5.9. Tell the AI the WBP path and the structures you want observed, and have it read the statistics and truncation hints first, then decide whether runtime sampling is needed.

> Check the hierarchy, container child counts, bindings, and volatile widgets of /Game/UI/WBP_Inventory, reading at most 500 widgets. Report only structural clues; do not interpret them as measured timings, and do not modify the asset.

`InspectWidgetPerformance` reads only the design-time WidgetTree of one Widget Blueprint and summarizes structural signals that may affect UI complexity. It does not create widgets, enter PIE, compile, save, or modify assets.

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "MaxWidgets": 500
}
```

`BlueprintPath` is a required Widget Blueprint asset path. `MaxWidgets` is optional, defaults to `500`, and must be a JSON integer from `1` to `1000`. Decimals, strings, and booleans are not accepted. When the limit is reached, `bTruncated: true` is returned, which means the statistics cover only the prefix that was traversed and must not be treated as totals for the whole tree.

## Returned Content

- `MeasurementStatus` is always `AuthoredIndicatorsOnly`, indicating that the result is a signal from the authored structure, not measured performance.
- `WidgetsAnalyzed`, `MaxDepth`, and `WidgetClassCounts`: the number of analyzed nodes, the maximum tree depth, and the counts per widget class.
- `PanelComplexity`: the number of Canvas Panel and Overlay instances, and the maximum number of direct child widgets in a single container of each.
- `PropertyBindingCount`: the number of property binding entries in the Widget Blueprint.
- `VolatileWidgetCount`, `RetainerBoxCount`, `InvalidationBoxCount`, `ListViewCount`: the number of instances of the corresponding widgets or flags.
- `bCycleDetected`: `true` when a widget appears again on the current recursion path. The tool stops that path so that a cycle cannot cause unbounded traversal.
- `bDuplicateReferenceDetected`: `true` when a widget that has already been counted is reachable again from another path. Shared references are deduplicated and are not misreported as cycles.
- `bTruncated`: `true` when the number of analyzed nodes reaches `MaxWidgets`.

These metrics cannot provide milliseconds, CPU, GPU, memory, Slate Tick/Paint cost, or actual runtime invalidation behavior. They are used to find structures worth observing further, such as an overly deep hierarchy, many direct child widgets, too many bindings, or volatile widgets. To sample a running widget, use `MeasureWidgetPerformance`. For a native Trace of limited duration, use `CaptureWidgetTrace` and follow the target and cleanup rules in [Runtime Workflow](/en/works/mcp-umg/docs/runtime-diagnostics/). For further analysis you can use Unreal Insights; to inspect the actual Slate hierarchy, invalidation, and paint behavior, you can use the Widget Reflector.

## Slate CPU and Trace

Sample widget CPU events and capture a native Trace.

**Supported versions**: UE 5.6–5.9.

**Notes**: CPU sampling requires WITH_SLATE_DEBUGGING. Prepass sampling is available from UE 5.7. Native Trace requires UE_SLATE_TRACE_ENABLED. Its capture scope is the whole process, so you must filter by the target Widget ID. It is not GPU timing and not timing exclusive to the target widget. See [Performance Sampling and Trace](/en/works/mcp-umg/docs/widget-performance/#performance-sampling-and-trace) for details.

**Before you start**: The target page is running, and the current engine build supports the required sampling or Trace capability.

**Steps**

1. Provide the WBP path, confirm the runtime instance, then choose CPU frame sampling or a time-limited Trace.
2. Tell the AI the number of frames or the duration, and start with the correct RuntimeInstanceToken and a new RequestId.
3. Query the OperationId. For a Trace, wait until the file is closed and cleanup is confirmed, then filter by the target Slate Widget ID in Unreal Insights.

> Sample 30 frames of Slate CPU on the runtime instance of /Game/UI/WBP_Inventory, counting at most 100 nodes. First check whether the current build supports it, and do not interpret the result as GPU or widget-exclusive time.

**Result**: Get an inclusive GameThread CPU summary, or a completed process-level native Trace.

| Tool | Description | Parameters |
|------|------|------|
| `MeasureWidgetPerformance` | Samples Slate CPU work on a running widget subtree | Required: `RuntimeInstanceToken`, `RequestId`. Optional: `Frames`, `MaxNodes`. |
| `CaptureWidgetTrace` | Captures a native Slate Trace of limited duration | Required: `RuntimeInstanceToken`, `RequestId`. Optional: `DurationSeconds`. |

For MeasureWidgetPerformance, Frames defaults to 30 with a maximum of 120, and MaxNodes defaults to 100 with a maximum of 500. For Trace, DurationSeconds defaults to 3, in the range 0.1–10 seconds. An existing Trace is not taken over. The final file is kept only if it is closed and does not exceed 16 MiB; if it exceeds the limit or is cancelled, it is discarded. CleanupPending/CleanupUnconfirmed does not mean the result is usable.

## Performance Sampling and Trace

`InspectWidgetPerformance` reads design-time structural complexity and cannot replace runtime measurement. `MeasureWidgetPerformance` requires `RuntimeInstanceToken` and `RequestId`; you can set `Frames` (default 30, maximum 120) and `MaxNodes` (default 100, maximum 500). It summarizes the per-widget **inclusive GameThread CPU** time of actual Slate paint, invalidation, and update events. This is not exclusive time or GPU time. Use the returned `OperationId` to query the result.

`CaptureWidgetTrace` is only for PIE instances that have cached Slate widgets. It requires `RuntimeInstanceToken` and `RequestId`, and `DurationSeconds` is optional (default 3, range 0.1–10 seconds). It starts a process-level native Slate Trace. It does not take over an existing Trace that is running or finishing. When it ends, use `GetRuntimeOperation` to view `Data.TraceStatus`, `TracePath`, the actual byte count, and the cleanup status. The Trace covers the whole process, so filter by the returned target Slate Widget ID in Unreal Insights. It is not timing exclusive to that widget and not GPU timing. The file is finally kept only if it is closed and does not exceed **16 MiB**; if it exceeds the limit or is cancelled, it is discarded. `CleanupPending` / `CleanupUnconfirmed` means the file cannot yet be treated as a usable result.

Runtime operations do not save the Widget Blueprint. Design-time changes still require explicitly calling the corresponding save tool. Capabilities and parameters follow the `tools/list` of the current editor.
