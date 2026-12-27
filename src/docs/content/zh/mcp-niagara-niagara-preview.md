---
title: Niagara 缩略图与按时间预览
type: doc
slug: mcp-niagara-niagara-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-niagara
docPage:
  work: mcp-niagara
  group: features
  slug: niagara-preview
  order: 3
lang: zh
translationKey: doc:mcp-niagara:niagara-preview
---

## 缩略图来源与输出限制

`CapturePreview` 优先返回内存或已保存包中的缓存缩略图，不改动它；没有缩略图时，带真实渲染的编辑器会现场渲染一张 256×256 的 PNG，不写入包。命令行和 NullRHI 下返回 `RenderUnavailable`。尺寸上限 1024×1024，原始数据上限 16 MiB，压缩 PNG 上限 8 MiB。缩略图不能证明刚做的编辑已经反映到画面上。

## 按时间点模拟预览

要看系统随时间的实际效果，给 `CapturePreview` 传 `SimTimes`（1–8 个严格递增的秒数，大于 0、不超过 30），可选 `Resolution`（64–1024 的整数，默认 256，只能与 `SimTimes` 一起用）。系统在独立预览场景里按 1/60 秒步长模拟，不修改关卡和资产。返回的每帧包含实际模拟时间、活动粒子数（合计与按发射器，GPU 发射器的数量回读有延迟）和世界空间包围盒。系统或发射器使用固定包围盒时，返回的就是固定范围，相机也按它取景，粒子在画面里可能偏小。压缩图像合计上限 8 MiB。
