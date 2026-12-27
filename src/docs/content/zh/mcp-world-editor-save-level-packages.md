---
title: 保存关卡包
type: doc
slug: mcp-world-editor-save-level-packages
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
  slug: save-level-packages
  order: 2
lang: zh
translationKey: doc:mcp-world-editor:save-level-packages
---

## 选择并保存包

保存当前关卡用本插件的 `SaveLevel`。它无参数，保存当前关卡以及已加载的外部对象包和单独存在且为 dirty 的 Map BuiltData 包，结果同时报告实际的 Level 包路径和残留脏包。它不代表保存整个工程；启用源控提供器时，本地保存流程拒绝实际写入。

保存其他资产用系列插件共用的 `MZSH_SaveAssets`（名称不带 `WE_` 前缀）。先用 `DryRun` 预览，再正式执行，并逐包查看结果。它拒绝关卡资产（`LevelAsset`），关卡须用 `SaveLevel`。导航或光照构建、关卡实例过渡等世界操作进行中时，整次调用会被拒绝。

原有的 `GetDirtyPackages` 和 `SavePackages` 已移除。逐包保存失败不会撤回先前已写入的文件，磁盘保存也不属于编辑器 Undo。
