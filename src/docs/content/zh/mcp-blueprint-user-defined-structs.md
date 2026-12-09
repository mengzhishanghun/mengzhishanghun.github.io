---
title: 创建与修改用户定义 Struct
type: doc
slug: mcp-blueprint-user-defined-structs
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
  slug: user-defined-structs
  order: 8
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/user-defined-structs/
lang: zh
translationKey: doc:mcp-blueprint:user-defined-structs
---

- Struct/Enum 修改使用字段或条目标识，并会报告引用影响。

`CreateUserDefinedType`（Kind=Struct） 成功后，请按需显式保存资产。创建操作使用 UE 原生事务；Undo 会撤销初始字段，资产仍保留，Redo 可恢复字段。需要删除资产时，请使用内容浏览器。

创建失败时，`bTransactionUndone` 表示已撤销本次事务，`bCleanupComplete` 表示新建残留已清理；`bRolledBack` 只有在两者均完成时才为 `true`。已撤销事务不等于新资产已删除；其他对象仍持有引用时，会保留资产原路径并报告清理未完成。事务归属、对象身份或内容发生变化时，工具会报错并保留现场，可能留下部分创建的资产。恢复状态未完成时，先检查资产与错误，再继续编辑；工具不会清除包的 Dirty 状态或自动保存。

`ModifyUserDefinedStruct` 提供 `Add`、`Rename`、`Remove`、`ChangeType` 和 `ChangeDefault`。除新增字段外，均使用 `FieldGuid` 定位字段。建议先设置 `bDryRun=true` 查看引用影响；删除或变更类型还须显式设置 `bAllowPotentialDataLoss=true`。成功后按需保存资产，撤销与重做使用 UE 原生事务。已有活动事务时，请完成当前编辑后重试。

修改失败时，`bTransactionUndone` 仅表示本次事务已撤销，不保证所有引用数据及运行状态均已恢复。请同时查看 `bRolledBack`、`bRollbackStateRestored` 和具体差异；证明不完整或状态存在差异时，先检查资产再继续编辑。事务归属或对象身份变化时，工具会报错并保留当前状态。工具不会清除 Dirty 状态或自动保存。
