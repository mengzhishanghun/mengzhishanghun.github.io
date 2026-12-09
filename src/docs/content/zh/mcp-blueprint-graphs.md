---
title: 编辑蓝图节点、连线与布局
type: doc
slug: mcp-blueprint-graphs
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
  slug: graphs
  order: 2
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/graphs/
lang: zh
translationKey: doc:mcp-blueprint:graphs
---

## 查找资产与图表

- 用 `ListBlueprints` 分页查找资产。
- 用 `GetBlueprintOverview` 查看图、变量、函数、组件、接口和父类。
- 用 `ListBlueprintMembers` 查看函数、自定义事件、事件分发器和局部变量。
- 用 `GetGraphDetail` 查看节点、Pin、默认值、连线和布局。
- 用 `CompileBlueprint` 查看编辑器诊断。

使用插件返回的资产路径。大型图请分页查看，避免一次返回过多内容。

## 安全添加图表逻辑

使用 Unreal 英文动作名搜索，例如 `Branch`、`For Loop`、`For Each Loop`、`Switch on Int`、`Switch on Name`、`Switch on String`、`Add`、`Subtract`、`Multiply` 或 `Divide`。比较运算符可用 `Greater`、`GreaterEqual`、`Less`、`LessEqual`、`EqualEqual`、`NotEqual` 搜索，也可用符号 `>`、`>=`、`<`、`<=`、`==`、`!=`；返回的 `Operator:Greater` 等输出为 bool，A、B 的类型由同一补丁里的连线决定。函数节点也可以用内部函数名搜索，例如 `Conv_IntToDouble`。

`ApplyGraphPatch` 支持：

- 带临时 ID 和 Action Registry `SpawnerId` 的 `Nodes`。
- `Connections` 与 `Disconnections`。
- 通过节点标识定位的 `RemoveNodes`。
- 通过节点标识和图坐标定位的 `MoveNodes`。
- 可选的 `PinDefaults`、`PromotedType`、布局范围和布局风格。

创建、连线、断线、删除与移动合计最多 60 个操作。新节点使用临时 ID，现有节点使用 `@<NodeGuid>`。预览可能说明 Action Registry 节点、动态生成 Pin、类型提升或最终布局需要实际执行后才能确认。普通编辑使用默认 Auto 布局；只有明确需要固定位置时才指定坐标或 `LayoutScope=None`。

整个 Patch 使用 UE 原生事务。执行或编译失败时，工具先结束本次事务，再核对 Undo 栈顶的事务 ID 和上下文，只撤销本次修改。无法确认归属时不执行撤销，并返回明确错误。成功操作仍支持原生 Undo/Redo。

开始写入事务会按 UE 原生规则清除已有 Redo 历史。失败回滚使用原生 `Undo(false)`，同时移除失败操作的 Redo 记录，因此不能重做这笔失败操作。正常缓冲状态下，调用前的用户编辑仍保留在 Undo 历史中；之后主动撤销会正常处理此前的编辑。与其他原生编辑操作一样，Undo 缓冲超出内存预算时，开始事务可能淘汰旧记录（包括上一笔编辑），失败回滚无法恢复已被淘汰的记录。

支持动画蓝图中的普通 K2 函数图和事件图；AnimGraph 和动画状态机图应使用动画专用工具。编辑不要求完整捕获动画运行时缓存，也不要求已有生成类 CDO。

`ApplyGraphPatch` 的执行错误返回 `FailedStep` 和 `NativeTransactionStatus`。`RolledBack=true` 表示本次原生 Undo 成功；`bRollbackVerified=true` 还表示已读回确认蓝图编辑内容和包 Dirty 与调用前一致。`bDirtyRestored` 单独表示 Dirty 是否一致。`ChangesMayRemain=true` 表示仍可能有修改残留，或无法完整核对恢复结果；此时请先检查图内容及返回的事务或核对错误，再继续编辑。工具不会自动重新编译旧状态，也不保证恢复编译缓存或运行时状态。

`ManageMemberVariable`（Action=Modify）、`ManageLocalVariable`（Action=Modify） 和 `ManageFunction`（Action=Signature） 的恢复响应带有 `RecoveryContractVersion: 2`，仍作为错误返回。查看以下字段后再决定下一步：

| 字段 | 含义 |
|---|---|
| `bUndoSucceeded` | 本次调用自己的 Undo 成功；不会撤销后来加入的其他事务。 |
| `bContentRestored`、`bSnapshotRestored` | 声明、图、节点和 Pin 内容与操作前相同。`bRolledBack` 还要求自己的 Undo 成功。 |
| `RuntimeVerification` | `Verified` 表示运行时形状与默认值相同；`Different` 表示存在差异；`Unavailable` 表示无法完整检查；`NotRequested` 表示未要求检查。只有 `Verified` 时 `bRuntimeRestored` 才为 true。 |
| `RecoveryAssets` | 各蓝图操作前后的实际 `Status`、状态码和包 Dirty；内容恢复后仍可能是 Dirty。 |
| `bRollbackStateRestored` | 内容、所需运行时与原生状态均相同。工具不会为满足此字段而回填 Status 或清除 Dirty。 |
| `RollbackRecoveryCompileReports` | 必要恢复编译的实际结果；编译成功还须通过内容和运行时比较。 |
| `DefaultRepairResult`、`DefaultRepairProperties` | 变量恢复编译后对指定成员默认值的恢复结果和属性路径；`Applied` 仍须通过最终全量比较。 |
| `AuthoringDifference`、`RuntimeDifference`、`RecoveryError` | 未恢复内容或无法检查的位置和原因。 |

上述声明编辑工具若报告内容差异、运行时差异或无法证明恢复，请停止修改并检查当前资产。它们的恢复要求与 `ApplyGraphPatch` 不同；后者允许编辑 Dirty 或已有编译错误的图，不以完整恢复快照作为编辑前提。

## 变量节点的 SpawnerId

| 变量位置 | SpawnerId | 节点形态 |
|---|---|---|
| 本蓝图自己的变量 | `VarGet:<名称>`、`VarSet:<名称>` | self 成员，无 Target 引脚 |
| 父类继承的变量（含 C++ 父类，例如 Actor 的 `Tags`） | 同上，搜索直接返回 | self 成员，与编辑器右键菜单一致 |
| 其他类的变量（例如动画蓝图里 Cast 之后读取 `BP_X` 的变量） | `VarGet:<类路径>:<名称>`、`VarSet:<类路径>:<名称>` | 外部成员，带 `self` Target 引脚，需要连入目标对象 |

其他类的变量默认不出现在搜索结果里。调用 `SearchGraphNodes` 时传入 `TargetClass`（类路径如 `/Script/Engine.Actor`、`/Game/BP_X.BP_X_C`，或蓝图资产路径如 `/Game/BP_X`），才会返回该类及其父类上可访问的变量。可访问规则与编辑器一致：变量必须对蓝图可见；带 Private 的变量只能在所属类内使用；`BlueprintReadOnly` 的变量不返回 Set。`ApplyGraphPatch` 应用时会再次校验，不可访问的 Id 直接拒绝。旧的 `VarGet:<名称>` 形式保持可用。

先用 `Cast To <类>` 的输出（或任何该类对象引用）连到变量节点的 `self` 引脚。

## `SetPinDefaults`：只改未连接输入 Pin 的字面量

从 `GetGraphDetail` 取得目标节点标识，传入非空 `PinDefaults` 映射，例如 `{\"Duration\": \"2.0\", \"InString\": \"Hello\"}`。对象/Class Pin 需要完整对象路径。该工具不改变节点、连线或图结构；若输入 Pin 已连接，运行时会忽略它的默认值。结构变化请改用 `ApplyGraphPatch`。无效、非输入或只读 Pin 会被拒绝；修改后读取图内容并按需编译。

## 教程：创建计算函数

下面的示例创建：

```text
FinalScore = (BaseScore + Bonus) × Multiplier
```

1. 用 `CreateBlueprint` 创建 Actor 蓝图。
2. 用 `ManageFunction`（Action=Create） 创建 `CalculateScore`，包含三个 `double` 输入和一个 `double` 输出。
3. 用 `GetGraphDetail` 找到新函数的 Entry/Result 节点标识。
4. 在这个函数图中搜索 `Add` 和 `Multiply`，使用返回的 `Operator:Add` 和 `Operator:Multiply`。
5. 预览一个同时包含两个节点和五条数据连接的 `ApplyGraphPatch`。
6. 对完全相同的 Patch 执行写入，使用原生 `double` 类型提升和自动 `Balanced` 布局。
7. 需要保留这项改动时，调用 `MZSH_SaveAssets`。

最终图从左到右呈现 `BaseScore + Bonus` 后再乘以 `Multiplier` 的计算流程。

## 整理图表布局与注释

可以对 AI 说：“整理 PC_Temple 事件图的布局，每个事件套一个注释框。”

`FormatGraph` 的 `LayoutStyle` 可选 `Balanced`（默认）、`Straight`、`Compact` 或 `Flow`。`Flow` 按执行流排版：每个事件或函数入口是一个区域，执行线尽量排成一行，不插入 Knot，并移除本工具以前插入的 Knot。以下参数只在 `LayoutStyle=Flow` 时生效：

| 参数 | 作用 | 默认值 |
|---|---|---|
| `bAddCommentBoxes` | 给每个执行区域套一个带标题的注释框。 | `false` |
| `bReplaceCommentBoxes` | 排版前删除图中已有的注释框。图中已有注释框时必须设为 `true`，否则请求会被拒绝。 | `false` |
| `bSplitSharedPureNodes` | 一个纯节点同时连到多个使用点时，为每个使用点复制一份，长数据线因此消失。`bDryRun` 时不执行。 | `true` |
| `bLocalParameterGets` | 仅函数图：入口参数连到一步以外的节点时，在使用处改用参数 Get 节点，不再从入口拉长线。 | `true` |

```json
{"BlueprintPath":"/Game/PC_Temple","LayoutStyle":"Flow","LayoutScope":"WholeGraph","bAddCommentBoxes":true,"bReplaceCommentBoxes":true}
```

下图是整理后的玩家控制器事件图：每个按键事件、Event Tick 和 Enter 各占一个注释框，标题即事件名。

![FormatGraph 整理后的事件图](/media-occurrence/doc%3Amcp-blueprint%3Agraphs%3Amedia%3A1)
