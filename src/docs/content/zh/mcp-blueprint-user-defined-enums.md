---
title: 创建与修改用户定义 Enum
type: doc
slug: mcp-blueprint-user-defined-enums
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
  slug: user-defined-enums
  order: 9
lang: zh
translationKey: doc:mcp-blueprint:user-defined-enums
---

- 可能丢失数据或改变 Enum 序列化值语义的操作需要独立显式批准。

Struct 的创建与修改见[创建与修改用户定义 Struct](/zh/works/mcp-blueprint/docs/user-defined-structs/)。

`CreateUserDefinedType`（Kind=Enum） 使用 `AssetPath` 在 `/Game` 下创建空枚举，例如 `/Game/Data/E_ItemType`。创建后请添加所需枚举项，并按需显式保存。创建操作遵循 UE 原生资产流程，本身不增加撤销记录；Ctrl+Z 会继续撤销此前的编辑，不会删除新枚举。后续枚举项修改使用 UE 原生 Undo/Redo。已有活动事务时，请完成当前编辑后重试。

创建失败时，工具只会在能够确认安全的情况下清理尚未注册的本次对象。存在外部强引用、对象身份发生变化或创建通知已发出时，会保留现场并报错。请检查返回状态和资产后再继续操作；工具不会清除 Dirty 状态或自动保存。

枚举创建后，图表里常用 Switch 节点按枚举值分支，每个枚举项对应一个执行输出。下图的 `SetState` 按 `E_GuardState` 分成 `Patrol`、`Chase`、`Return` 三路。

![按枚举值分支的 Switch 节点](/media-occurrence/doc%3Amcp-blueprint%3Auser-defined-enums%3Amedia%3A1)

> UE5.2–5.6 和 5.9 支持写入枚举修改。UE5.7、5.8 只支持创建、读取和预览，不支持写入修改：这两个版本的引擎在撤销用户定义枚举修改时会断言崩溃（反序列化前没有清空名称表，UE5.9 已修复）。另外，UE5.8 及以上只接受底层类型为 `uint8` 的用户定义枚举；编辑器创建和加载的枚举都是 `uint8`，不影响正常资产。

`ModifyUserDefinedEnum` 提供 `Add`、`RenameDisplay`、`Remove` 和 `Move`。除新增外，使用 `EnumeratorIndex` 定位已有枚举项；移动还需提供 `TargetIndex`。先用 `bDryRun=true` 查看引用影响；删除或移动须显式设置 `bAllowSerializedValueSemanticChange=true`。索引不变的移动及显示名不变的重命名不会创建修改事务。

```json
{"EnumPath":"/Game/Data/E_ItemType","Operation":"Move","EnumeratorIndex":0,"TargetIndex":2,"bDryRun":true}
```

确认后，将 `bDryRun` 设为 `false`，并补充 `bAllowSerializedValueSemanticChange=true`。工具不会自动保存资产；需要保留修改时，请显式保存。撤销与重做使用 UE 原生 Undo/Redo。

普通 UObject、DataAsset 蓝图的反射字段可包含数组、结构、Map 和 Set。删除项的字段值会映射到枚举的 `MAX`；如果因此出现重复 Map 键或 Set 成员，整次操作会在写入前被拒绝，并报告资产及字段位置。

UDS 及使用它作为行类型的普通 DataTable 当前仅支持枚举、数值和布尔标量字段；UDS 有待应用的默认值更改时，先完成该编辑。DataTable 行保留底层整数，因此移动或删除枚举项可能改变行数据的含义。Actor、组件和未经核验的自定义序列化类型会在写入前被拒绝，错误会说明具体位置。

修改失败时，查看 `NativeUndoSucceeded`、`AuditedBeforeVerification` 和 `ContentVerification`，分别了解本次原生 Undo 是否成功、已核验范围是否恢复，以及全部受影响内容是否有完整证明。原生 Undo 成功后，第三方回调附加对象的内容仍可能显示为 `Unavailable`；这不代表已经确认这些对象恢复完整。

蓝图编译后的原生撤销可能再次将包标记为已修改。若返回信息说明包的 dirty 状态不同，工具会保留 UE 的原生结果，不会将完整状态恢复标为已确认。`NativeUndoSucceeded=true` 不代表所有内容和保存状态都已恢复。

如果回调改变了结构身份，或编译后的事务引用未能通过安全检查，工具会在仍持有本次事务时显式结束它，保留 UE 原生 Undo，并返回 `RecoveryMode="NativeOnlyUnverified"`。是否已关闭以 `NativeTransactionClosed` 为准，无法确认时先停止编辑并检查错误信息。`NativeUndoAvailable` 表示本次失败记录是否仍可撤销；内容和回放证明均为 `Unavailable` 时，先检查返回的资产与字段，再决定是否撤销或继续编辑。工具不会设置撤销屏障。

开始新编辑时，UE 会按原生规则丢弃已有 Redo，并可能因历史预算裁剪旧记录。失败后的自动 Undo 只能撤回本次修改；此前历史是否保留由 `HistoryRestored` 和 `HistoryVerification` 单独报告。
