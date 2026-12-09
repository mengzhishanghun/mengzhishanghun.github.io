---
title: 创建与使用宏
type: doc
slug: mcp-blueprint-macros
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
  slug: macros
  order: 14
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/macros/
lang: zh
translationKey: doc:mcp-blueprint:macros
---

## 创建与使用宏

宏图以输入（Inputs）和输出（Outputs）两个节点为边界。下图是本地宏 `ClampTime`：把输入值和 0 取较大值后输出，保证时间不会变成负数。

![本地宏 ClampTime](/media-occurrence/doc%3Amcp-blueprint%3Amacros%3Amedia%3A1)

在函数或事件图中，宏和函数一样以节点形式调用。下图在 `OnSecond` 中先把剩余时间减 1，再交给 `Clamp Time` 宏处理后写回。

![在函数中调用 Clamp Time 宏](/media-occurrence/doc%3Amcp-blueprint%3Amacros%3Amedia%3A2)

`ManageMacro`（Action=Details） 编辑已成功编译的普通蓝图中本地宏的原生输入 Tunnel 元数据。先用 `GetGraphDetail` 获取宏的 `GraphGuid`，再用 `Target: {"Kind":"Macro","Name":"Relay","GraphGuid":"<返回的 GUID>"}` 调用 `GetBlueprintDetails`，查看各属性的原始 `Current`、`Editable`、`Reason` 和 `Impact`。

用同一 Target 调用 `ManageMacro`（Action=Details），传入需要改变的 `Category`、`Tooltip`、`Keywords` 或 `CompactTitle` 字符串。省略字段保持原值；分类、关键词和紧凑标题会去除首尾空白。空分类恢复 Unreal 默认分类；空提示、关键词或紧凑标题只清除对应字段，清除紧凑标题仍保留独立关键词。动作搜索读取原生分类、关键词和提示，保持名称式 `SpawnerId`；原始提示为空时，搜索结果可以显示 Unreal 的宏实例默认提示。分类实质变更遇到同名 skeleton 或继承函数时拒绝。未知字段、null、过期标识和无实质变化的请求均拒绝。普通蓝图修改保全既有图标识、Pin 与连线，并编译修改。工具不改签名或名称；请显式保存资产。

原生宏库使用同一组 Target 和四个字段。`GetBlueprintDetails` 返回原始值及编辑能力。库须有有效 GeneratedClass，状态为 UpToDate、Warning 或 Dirty；缺少类、Error/Unknown 状态或正在编译时，写入前拒绝。新库尚未生成类时，先显式编译。展示编辑保留库现有状态，并保全已加载资产的权威图（含嵌套子图）中消费者的内容、状态及 dirty。不支持的 Blueprint 子类、自定义宏实例类型和未解析的相关引用会被拒绝；操作不会加载尚未加载的消费者包。

宏库展示编辑不主动请求完整蓝图编译。原生编辑器 Undo/Redo 可能重新生成 skeleton 并使库保持 Dirty；此时仍可继续修改展示字段。`bCompilationRequired`、`AfterStatus` 和 `bPackageDirty` 如实报告资产状态。操作失败时，`bContentRestored` 和 `bRollbackStateRestored` 分别表示内容恢复与编辑器状态恢复；内容恢复成功后库仍可能为 Dirty，响应仍为错误。请显式调用 `MZSH_SaveAssets` 持久化库，metadata 操作不会修改或保存消费者。

`CreateBlueprint` 可选 `BlueprintKind: "MacroLibrary"`；省略时保持普通蓝图行为。宏库当前只支持合法原生父类，如 `/Script/Engine.Actor` 或 `/Script/CoreUObject.Object`，拒绝蓝图生成类作为父类。

新建资产先调用 `CompileBlueprint`，再调用 `ManageMacro`（Action=Create）。创建要求当前蓝图已成功编译，并保全既有图和链接。执行 Pin 必须明确写 `TypeName: "exec"`；省略 `Inputs` 或 `Outputs` 不会自动增加执行 Pin。数据 Pin 沿用现有具体类型语法，不支持 wildcard、by-reference 或 const 签名。

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_MacroLibrary",
  "Action": "Create",
  "Args": {
    "MacroName": "Relay",
    "Inputs": [
      {
        "Name": "Enter",
        "TypeName": "exec"
      },
      {
        "Name": "Value",
        "TypeName": "int"
      }
    ],
    "Outputs": [
      {
        "Name": "Leave",
        "TypeName": "exec"
      },
      {
        "Name": "Result",
        "TypeName": "int"
      }
    ]
  }
}
```

返回 `GraphGuid`、`EntryNodeGuid`、`ExitNodeGuid` 和真实 Pin 详情。Inputs 对应入口 Tunnel 的输出 Pin；Outputs 对应出口 Tunnel 的输入 Pin。使用 `ApplyGraphPatch` 连接宏内部逻辑；`GetGraphDetail` 也会返回 `GraphGuid`。

在实际消费图中调用 `SearchGraphNodes` 获得精确宏 `SpawnerId`，通过 `ApplyGraphPatch` 放置并连线，再编译消费蓝图。普通蓝图中的宏仅在本蓝图使用；宏库可用性遵循原生父类和官方 ActionFilter。现有图上下文检查会拒绝自递归及函数中使用 latent 宏。`ManageMacro`（Action=Create） 只负责新建；已有宏的编辑见下方生命周期工具。宏库与消费蓝图都需明确 `MZSH_SaveAssets` 保存。

## 修改、重命名与删除已有宏

普通蓝图中的自有宏和原生宏库共用以下流程。先编译声明方及已加载的消费者，再以 `Target: {"Kind":"Macro","Name":"Relay","GraphGuid":"<返回的 GUID>"}` 查询 `GetBlueprintDetails`。返回的 `Inputs`、`Outputs` 包含声明 `PinId`、实际类型、默认值及从零开始的 `Index`；输入对应入口 Tunnel，输出对应出口 Tunnel。

`ManageMacro`（Action=Signature） 每次执行一种 `Operation`：

| Operation | 需要的附加字段 |
|---|---|
| `AddInput`、`AddOutput` | `PinName`、`TypeName`；执行参数使用 `exec`，数据参数使用具体类型。 |
| `RenamePin` | 当前声明 `PinId` 和新的 `PinName`。 |
| `RemovePin` | 当前声明 `PinId`。 |
| `ChangePinType` | 当前声明 `PinId` 和 `TypeName`。 |
| `MovePin` | 当前声明 `PinId` 和最终 `NewIndex`；顺序包含所在 Tunnel 的执行参数。 |
| `SetPinDefault` | 当前数据参数声明 `PinId` 和显式字符串 `DefaultValue`。 |

例如先预览参数改名：

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Macros",
  "Action": "Signature",
  "Args": {
    "Target": {
      "Kind": "Macro",
      "Name": "Relay",
      "GraphGuid": "<返回的 GUID>"
    },
    "Operation": "RenamePin",
    "PinId": "<Inputs 中的 PinId>",
    "PinName": "Amount"
  }
}
```

Rename、Signature、Remove 三个 Action 都默认 `Args.bDryRun: true`。检查预览中的 `Instances` 和 `AffectedBlueprints`，应用时在 `Args` 中添加 `bDryRun: false`、`bApproveReferenceUpdates: true`。签名修改只接受该操作列出的附加字段；省略 `DefaultValue` 不能设置默认值。删参或改类型遇到声明内部或实例上的连线会拒绝，先显式断开再提交；类型变化会按原生规则重置默认值，修改后读取真实结果。参数改名和重建会更新已加载实例，未受影响的连线及实例覆盖默认值保留；未知或未加载引用会在修改前阻止操作。

`ManageMacro`（Action=Rename） 使用同一 Target 和 `NewName`。成功后用新 `Name` 与原 `GraphGuid` 继续查询或修改；宏库旧名的原生重定向可以保留。`ManageMacro`（Action=Remove） 使用同一 Target；有实例时返回拒绝及实例所在蓝图、图 GUID、节点 GUID。先显式移除所有本地、外部实例并编译，再预览和删除声明。移除实例本身会改变执行语义，工具不会补执行链，也不会级联删除外部节点。修改可正常 Undo/Redo；相关蓝图需要编译时先编译，再进行下一次编辑。完成后显式保存声明方和受影响消费者。
