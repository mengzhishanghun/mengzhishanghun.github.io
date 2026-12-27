---
title: 查看与控制 PIE 状态
type: doc
slug: mcp-world-editor-editor-pie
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
  slug: editor-pie
  order: 20
lang: zh
translationKey: doc:mcp-world-editor:editor-pie
---

## 启动队列与取消

PIE 状态查询与启停（`GetEditorState`、`PIEControl`）已移到 MCPDevTools。本插件不再提供这些工具；需要启停 PIE 时请同时安装并启用 MCPDevTools。

MCPDevTools 在统一入口中的工具带 `DT_` 前缀，连接方法见[连接 MCPDevTools](/zh/works/mcp-dev-tools/docs/connect/)。
