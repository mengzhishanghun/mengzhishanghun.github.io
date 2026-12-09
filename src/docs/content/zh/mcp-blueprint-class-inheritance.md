---
title: 更改蓝图父类
type: doc
slug: mcp-blueprint-class-inheritance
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
  slug: class-inheritance
  order: 12
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/class-inheritance/
lang: zh
translationKey: doc:mcp-blueprint:class-inheritance
---

## `ReparentBlueprint` 与 `ManageComponent`（Action=Reparent）：两个“父级”完全不同

`ReparentBlueprint` 改的是类继承：传 `NewParentClassPath`（原生完整路径、唯一已加载短名或 Blueprint 生成类）。先使用 `bDryRun=true` 查看风险；新父类不是旧父类的子类、旧父类缺失或接口冲突时，必须明确 `bAllowPotentialDataLoss=true`。实际写入要求编辑器没有进行中的其他事务。工具会刷新图并编译；编译失败时，只在确认仍拥有自身事务的情况下尝试原生 Undo 和恢复编译。事务归属或目标身份发生变化时会停止，并报告当前恢复状态。

`bRolledBack` 表示自身事务已撤销；`bRollbackStateRestored` 表示作者数据和运行状态均已核对恢复。包的 dirty 状态另行报告，撤销后仍可能标脏，需要保留时再使用 `MZSH_SaveAssets`。用户执行原生 Undo/Redo 后，完整生成类可能尚未重新编译；使用 `CompileBlueprint` 后再运行蓝图。

`ManageComponent`（Action=Reparent）改的是同一 Actor Blueprint 内本地 **SceneComponent** 的附着树：传组件名与新的 `NewParentName`。不能把节点挂到自身或子孙节点下；非 SceneComponent 不可改；实际本地根组件必须用 `ManageComponent`（Action=SetRoot）。
