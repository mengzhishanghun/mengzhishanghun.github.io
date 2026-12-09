---
title: 截取蓝图图表
type: doc
slug: mcp-blueprint-graph-screenshots
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
docPage:
  work: mcp-blueprint
  group: features
  slug: graph-screenshots
  order: 3
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/graph-screenshots/
lang: zh
translationKey: doc:mcp-blueprint:graph-screenshots
---

## 截取图表

先调用 `MZSH_OpenAsset`，再使用 `CaptureGraphScreenshot`。可以截取完整图表、聚焦某个节点，或复用指定视口。分享图片前，请确认标题、Pin 和连线清晰可读。返回的 `SettlePasses` 是截图前整理节点布局的轮数；`bLayoutSettled` 为 false 时，说明布局在轮数上限内没有稳定，或绘制期间视口发生了变化，图片可能缺节点或与返回的视口不一致，可以再截一次。

截图工具要求已初始化的蓝图图表编辑器控件。未打开图表编辑器或图表控件尺寸为零时，截图请求会被拒绝。

截全图时节点会缩小，适合看整体结构（见下文[“复杂正式业务流程全图”](#复杂正式业务流程全图)）；要看清某处细节，用 `NodeGuid` 聚焦节点，或用 `GraphRect` 指定一块区域并给足 `Width`、`Height`。下图用 1:1 缩放截取了同一函数中的 `Switch on E_GuardState` 附近。

![按区域截取的局部图](/media-occurrence/doc%3Amcp-blueprint%3Agraph-screenshots%3Amedia%3A1)

通用工具 `MZSH_CaptureGraph` 也能截取蓝图和动画蓝图的图：先 `MZSH_OpenAsset`，传 `AssetPath` 和可选 `GraphName`（省略时取第一个事件图），需要时会打开并切到该图的标签；可选 `FileName` 把 PNG 存到 `Saved/MZSHMCP/Captures`（纯文件名，不覆盖），省略则返回图像。它截取当前显示的视图，不提供 `CaptureGraphScreenshot` 的节点聚焦、全图适配、视口和区域模式，也要求图标签在可见的真实窗口内；没有渲染环境时返回 `RenderUnavailable`。需要这些模式时继续使用 `CaptureGraphScreenshot`。

## 正常编辑器截图

### 复杂正式业务流程全图

下图是守卫 AI 的 `Think` 函数。它先判断游戏阶段，再按 `E_GuardState` 枚举分成巡逻（Patrol）、追击（Chase）、返回（Return）三个分支，每个分支都在各自的注释框里。

![守卫 AI 状态机的完整函数图](/media-occurrence/doc%3Amcp-blueprint%3Agraph-screenshots%3Amedia%3A2)
