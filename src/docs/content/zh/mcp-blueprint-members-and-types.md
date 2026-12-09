---
title: 创建与修改蓝图函数
type: doc
slug: mcp-blueprint-members-and-types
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
  slug: members-and-types
  order: 5
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/members-and-types/
lang: zh
translationKey: doc:mcp-blueprint:members-and-types
---

- 函数工具创建、重命名、执行受支持的签名修改，或安全删除用户函数。

## `ManageFunction`（Action=Signature）：函数参数不是普通节点 Pin

> UE5.2–5.8 均支持修改函数签名和函数详情（`ManageFunction` 的 Signature、Details，含预览）。UE5.3–5.6 上，只有父类的内部句柄尚未解析（UE5.6 启用 remote object handle 时同样）时，才会在写入和事务之前安全拒绝并返回 `AssociationGap`，蓝图保持原状。创建、改名和删除函数不受影响。

函数参数显示在函数图左侧的入口节点和右侧的 Return Node 上。下图的 `BuildResult` 有一个布尔输入 `Won` 和一个结构体输出 `Result`。增删或修改这些参数要用 Signature，不能用 `SetPinDefaults`。

![函数入口和返回节点上的参数](/media-occurrence/doc%3Amcp-blueprint%3Amembers-and-types%3Amedia%3A1)

使用 `GetGraphDetail` 找到函数图及 Entry/Result 的所需标识；不要用显示名称代替这些标识。选择一个操作：`AddInput`、`AddOutput`、`RenamePin`、`RemovePin`、`ChangePinType`、`MovePin`、`SetPinFlags` 或 `SetPinDefault`。默认 `bDryRun=true`；更新引用时必须设置 `bApproveReferenceUpdates=true`。删除参数、改参数类型或设置参数标志还须设置 `bAllowPotentialDataLoss=true`。工具会处理可安全更新的调用点，失败时尝试回滚；不会自动保存。

用 `Operation="MovePin"` 调整参数在输入组或输出组内的位置。从 `GetGraphDetail` 的函数 Entry 或 Result 取得参数 `PinId`，再指定 `NewIndex`，表示移动后在该组内从 0 开始的位置。例如输入为 `[A, B, Depth]`，把 `A` 移到 `NewIndex=2` 后得到 `[B, Depth, A]`。Exec 和 self Pin 不计入索引。`ListBlueprintMembers` 按名称显示参数，其中的 `DeclarationIndex` 表示参数在签名中的实际位置。

将蓝图路径、函数图 GUID 和声明 Pin ID 填入以下请求：

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Example",
  "FunctionName": "Evaluate",
  "FunctionGraphGuid": "<函数图 GUID>",
  "Operation": "MovePin",
  "PinId": "<Entry 或 Result 的 Pin GUID>",
  "NewIndex": 2
}
```

查看默认 dry-run 返回的影响范围后，在同一请求中设置 `bDryRun=false` 和 `bApproveReferenceUpdates=true` 执行移动。移到当前位置不会产生变更。`MovePin` 不接受重命名、类型、默认值或参数标志修改，也不需要潜在数据丢失批准。移动保留参数身份、类型、默认值、标志和连线，并更新同蓝图普通调用、递归调用及支持的外部普通调用。输出参数会在所有匹配的 Result 声明中同步排序，各 Result 保留自己的字面量和 Pin 身份；Result 签名不一致时拒绝移动。可用正常 Undo/Redo 撤销或重做，完成后自行保存受影响资产。使用 `MovePin` 时，从原始基类的函数声明发起。支持已加载且编译完成的普通蓝图派生类，包括函数图覆写、仅继承函数的后代、普通调用和父函数调用。不支持直接编辑覆写图。目标函数或其任一覆写被 CreateDelegate 绑定时，会阻止移动；绑定到其他函数的稳定委托保留所选函数及连线。其他签名操作仍遵循原有的派生与覆写限制。

用 `Operation="SetPinFlags"` 修改参数声明的引用与 const 标志，必须同时提供 `bIsReference` 和 `bIsConst` 两个布尔值。用 Entry 的 `PinId` 选择输入，或用任一 Result 的 `PinId` 选择输出；输出会按参数名同步所有 Result，保留各自的 Pin 身份。

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Calculator",
  "FunctionName": "Evaluate",
  "FunctionGraphGuid": "<函数图 GUID>",
  "Operation": "SetPinFlags",
  "PinId": "<Entry 或 Result 的 Pin GUID>",
  "bIsReference": true,
  "bIsConst": true
}
```

先查看默认 dry-run，再在同一请求中设置 `bDryRun=false`、`bApproveReferenceUpdates=true` 和 `bAllowPotentialDataLoss=true`。修改标志会清空所选参数的声明默认值。保存时，UE 可能将 Pin 当前的默认值同步回声明，例如整数输出的 `0`。两个标志都与当前值相同时，不清默认值，也不产生事务，Apply 仍需要上述批准。调用点的显式值和连线不会因批准而被清除。可写 ref 输入需要接到有效变量，单靠字面量无法通过编译；工具会拒绝或回滚不可编译的修改，不会替你补变量或改连线。原生声明若强制要求 const，与 `bIsConst=false` 冲突的请求会被拒绝。

`SetPinFlags` 不接受 `PinName`、`TypeName`、`NewIndex` 或 `DefaultValue`，其他操作也不接受这两个 flags 字段。数组即使声明的 `bIsReference=false`，仍可能隐式按引用传递；输出声明的 raw ref 也不保证编译后具有引用标志。修改成功后可正常 Undo/Redo，并自行保存受影响资产。

用 `Operation="SetPinDefault"` 修改函数输入参数的声明默认值。从 Entry 取得该参数的 `PinId`，并显式提供字符串 `DefaultValue`；允许空字符串。输出参数的各 Result 节点字面量使用 `SetPinDefaults`。

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Example",
  "FunctionName": "Evaluate",
  "FunctionGraphGuid": "<GetGraphDetail 返回的 GraphGuid>",
  "Operation": "SetPinDefault",
  "PinId": "<Entry 中输入参数的 PinId>",
  "DefaultValue": "17"
}
```

先查看 dry-run，再加入 `bDryRun=false` 和 `bApproveReferenceUpdates=true` 执行；此操作不需要 `bAllowPotentialDataLoss`。声明字符串已相同且编译基线一致时，不产生事务。调用点原来继承声明默认值时会采用新值，显式覆盖值会保留；已连接参数保留连线，运行值仍由连线提供。成功后自行保存受影响资产，空值及结构体文本的具体表示以 Unreal 原生解析和保存后的读回为准。

此操作不接受 `PinName`、`TypeName`、`NewIndex`、`bIsReference` 或 `bIsConst`。只支持普通非引用输入；容器、编译后隐式引用、硬对象/Class/Interface、soft Actor 及 exec 参数会被拒绝。已加载的原生 CreateDelegate 绑定必须能只读证明其签名、选择器与连线稳定；会修正或清除绑定选择器的请求会在修改前拒绝。派生、覆写和其他不完整引用场景仍受原有安全检查限制。 修改前须有当前可验证的编译基线；Undo/Redo 后若相关蓝图显示待编译，先正常编译，再提交新的默认值编辑。

函数重命名和签名修改会先分析影响。遇到无法安全处理的 Override、Delegate 绑定、派生类或引用时，工具会拒绝操作，不会勉强修改。
`ManageFunction`（Action=Rename） 失败时，只有仍能确认事务归属，才会用原生 Undo 恢复本次操作。`bRolledBack` 表示 Undo 成功；`bRollbackSnapshotRestored` 表示结构和引用恢复；`bRollbackStateRestored` 还要求恢复编译成功。这些字段不保证包恢复为 clean；`bChanged=false` 时，包仍可能被原生 Undo 或编辑器刷新标为 Dirty。

内容和恢复编译均成功后，`RollbackPackageDirtyStates` 分别返回各包的 `bDirtyBefore`、`bDirtyAfter` 和 `bDirtyMatchesBefore`；`bRollbackPackageDirtyStatesMatch` 汇总是否一致。不一致时，`RollbackDirtyStateNote` 会说明差异。工具不会清除 Dirty 或自动保存。内容或编译未恢复时，停止继续修改并检查返回的错误及编译报告。

函数改名使用当前插件加载期间的原生 Undo/Redo。插件卸载或重载后，已有历史中的调用引用刷新不作保证。

## 修改本地函数显示、编辑器与声明属性

`ListBlueprintMembers` 的函数 `Inputs`、`Outputs` 仍按名称字母顺序返回。每个函数参数额外包含 `DeclarationIndex`（其所属入口或结果 Terminal 声明数组中的零基下标）、`bIsReference` 和 `bIsConst`。下标属于各 Terminal，并非整个函数的唯一序号。`bIsReference`、`bIsConst` 表示声明的 raw 值。`bCompiledFlagsKnown=true` 时，还返回当前自有编译函数的 `bCompiledReference`、`bCompiledConst` 和 `bCompiledOutParm`；不可用时仅返回 `bCompiledFlagsKnown=false`，不把未知标志写成 false。查询不会触发编译，可先正常编译蓝图再读取。引用输入也可能带 OutParm，它仍属于逻辑输入组。原有分页、16 个 Pin 的签名上限及默认值截断规则保持有效；CustomEvent、EventDispatcher 的输入还返回声明 `PinId`、`DeclarationIndex` 和稳定身份 `Target`，用于[信号生命周期工具](/zh/works/mcp-blueprint/docs/events-dispatchers/)。

用 `MemberKind: "Function"` 调用 `ListBlueprintMembers`，把函数的 `Name` 和 `FunctionGraphGuid` 放入 `Kind: "Function"` 的 `Target`。`NodeGuid` 标识入口节点，不能代替图 GUID。先用相同 Target 调用 `GetBlueprintDetails` 查看可用属性和编辑限制，再调用 `ManageFunction`（Action=Details）：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"Function","Name":"SendSignal","FunctionGraphGuid":"<ListBlueprintMembers 返回的 FunctionGraphGuid>"},"DisplayName":"Send Signal","Tooltip":"Sends the current payload.","Category":"Signals","Keywords":"payload emit","CompactTitle":"SEND","bCallInEditor":true,"bDeprecated":false,"DeprecationMessage":""}
```

`DisplayName` 修改调用节点标题；`Tooltip` 提供函数提示；`Category` 控制菜单分类；`Keywords` 便于动作搜索；`CompactTitle` 设置紧凑调用节点标题。`bCallInEditor` 仅声明函数可从编辑器调用，不执行函数。`bDeprecated` 标记函数使用已弃用，启用该标记时 `DeprecationMessage` 提供替代建议。可用新显示名、分类或关键词调用 `SearchGraphNodes` 查找调用动作。

遗漏字段保持原值；空文本清除对应内容，空 `Category` 恢复 Unreal 默认分类。分类、关键词与紧凑标题会去除首尾空白。清除 `CompactTitle` 会恢复普通调用标题并保留关键词。弃用函数只有在 Blueprint Editor 中启用显示弃用函数的设置（`bExposeDeprecatedFunctions`）后，才会出现在动作搜索中。仅修改上述显示与编辑器属性时，工具保留原有直接应用行为，无实际变化会被拒绝。重写／接口实现、RepNotify、构造和其他受保护函数只读。

声明字段为 JSON 布尔值 `bPure`、`bConst`、`bExec`，以及 `Access: "Public" | "Protected" | "Private"`。包含任一声明字段的请求默认只预览，也可与显示属性一起提交。确认影响后，添加 `bDryRun: false` 和 `bApproveReferenceUpdates: true` 应用；完全相同的声明请求返回 `bNoOp: true`，不修改或编译。例如，先预览把函数设为 Pure：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"Function","Name":"CalculateScore","FunctionGraphGuid":"<ListBlueprintMembers 返回的 FunctionGraphGuid>"},"bPure":true}
```

从非 Pure 改为 Pure 时，受支持的普通调用链由 Unreal 原生逻辑旁路执行引脚，数据连接保持不变。反向修改若仍有已连接的数据输出且没有可证明的执行位置，会在写入前拒绝；先明确连接执行路径。作为 `CreateDelegate` 目标的函数不能设为 Pure；访问级别也不能使现有调用或目标委托的所属上下文失去访问权限。Const 由原生编译器校验，静态函数不支持修改 Const。Exec 控制原生命令调用资格，工具本身不执行函数。应用成功后用 `MZSH_SaveAssets` 保存；参数签名与 RPC 声明仍使用对应专用工具。
