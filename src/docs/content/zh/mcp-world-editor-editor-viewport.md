---
title: 设置视口并截取画面
type: doc
slug: mcp-world-editor-editor-viewport
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-world-editor
docPage:
  work: mcp-world-editor
  group: features
  slug: editor-viewport
  order: 19
lang: zh
translationKey: doc:mcp-world-editor:editor-viewport
---

## 关卡编辑器视口与渲染模式

视口类型与渲染模式工具只作用于插件识别的关卡编辑器视口。资产编辑器的预览视口不在范围内。同时提供 ViewMode 与 ShowFlag 时，工具会先校验两项；校验失败时，两项都不会应用。

先切到要截图的关卡编辑器视口，再设置渲染模式和显示项。调用截图前，在这个视口确认画面已符合预期。

## 截图输出

截图使用系列插件共用的 `MZSH_CaptureViewport`（名称不带 `WE_` 前缀），它取代了原来的 `CaptureViewport`。传纯文件名 `FileName` 时保存到项目 `Saved/MZSHMCP/Captures`，不覆盖已有文件；省略时返回 PNG 图片内容。PNG 编码前 Alpha 会统一为完全不透明。

截图上限为 16,777,216 像素（4096×4096），嵌入图片不超过 8 MiB，内嵌数据还受 `MaxResponseBodyBytes` 限制。更大的图用 `FileName` 保存。没有渲染环境时返回 `RenderUnavailable`。
