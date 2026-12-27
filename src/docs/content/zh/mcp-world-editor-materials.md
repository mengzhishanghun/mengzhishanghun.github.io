---
title: 创建并保存材质实例
type: doc
slug: mcp-world-editor-materials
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
  slug: materials
  order: 22
lang: zh
translationKey: doc:mcp-world-editor:materials
---

## 父材质与目标路径

本插件不再提供 `CreateMaterialInstance`。创建材质实例请使用 MCPMaterial：它的 `CreateMaterialInstance` 需要 `AssetPath` 和已有的 `ParentPath`，在统一入口中名为 `MT_CreateMaterialInstance`。

本插件仍可给场景中的 Actor 分配现有材质（`SetMaterial`），以及设置组件上的动态材质参数（`SetMaterialParameter`）。

## 保存结果与失败清理

MCPMaterial 创建的资产先处于内存 Dirty 状态，需要用 `MZSH_SaveAssets` 保存。步骤见[材质资产说明](/zh/works/mcp-material/docs/material-assets/)。
