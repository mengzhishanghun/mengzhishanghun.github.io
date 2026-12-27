---
title: 创建、打开与保存 Niagara System
type: doc
slug: mcp-niagara-niagara-system-assets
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
  slug: niagara-system-assets
  order: 2
lang: zh
translationKey: doc:mcp-niagara:niagara-system-assets
---

## 创建或复制模板

`CreateNiagaraSystem` 仅接受可写挂载点内、不带 `.ObjectName` 后缀的合法长包名，并在创建前检查磁盘包、内存包和 Asset Registry 冲突，绝不覆盖同名资产。要基于现有特效做变体，先查到模板，再提供 `TemplatePath`，将模板复制到新的包路径。省略该参数时，Niagara Factory 会创建空 System。创建后记下返回的规范对象路径和包名，核对 dirty 状态，需要保留该资产时调用 `MZSH_SaveAssets`。

## 打开与保存

保存和打开使用同系列插件共用的工具：`MZSH_SaveAssets` 的 `Assets` 列出要保存的系统资产路径，`DryRun` 只预检；只读文件会被拒绝，只有保存成功、文件存在且包不再 dirty 才算已保存。保存后可用 `MZSH_OpenAsset` 在编辑器中打开 System，检查目标资产是否正确；该工具需要能创建窗口的编辑器环境。
