---
title: 添加事件与管理事件分发器
type: doc
slug: mcp-blueprint-events-dispatchers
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
  slug: events-dispatchers
  order: 6
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/events-dispatchers/
lang: zh
translationKey: doc:mcp-blueprint:events-dispatchers
---

## 连接 Event Dispatcher

先用 `ManageSignal`（Action=Create，Kind=EventDispatcher） 声明分发器，例如 `OnSignal`，输入 `Payload:int`。随后调用 `SearchGraphNodes`，传入目标 `BlueprintPath`、`GraphName` 和 `Query="OnSignal"`，获取真实节点和 Pin。

- `Bind`：添加一个接收事件。
- `Call`：广播输入参数，调用所有已绑定的接收事件。
- `Unbind`：移除指定接收事件。
- `UnbindAll`：移除该分发器的所有接收事件。

下图的 `Ignite` 函数点燃火盆后，用 `Call On Lit` 节点广播 `OnLit` 分发器，把火盆自身作为 `Which` 参数传出去。

![调用 OnLit 分发器](/media-occurrence/doc%3Amcp-blueprint%3Aevents-dispatchers%3Amedia%3A1)

用 `ManageSignal`（Action=Create，Kind=CustomEvent） 创建输入签名相同的接收事件，再用 `ApplyGraphPatch` 创建搜索返回的节点。把接收事件的 `@<NodeGuid>.OutputDelegate` 连到 Bind 或 Unbind 的 `Delegate` Pin；把发起事件的 `then` 连到 Bind 的 `execute`，再把 Bind 的 `then` 连到 Call 的 `execute`。Call 的 `Payload` 可以通过 `PinDefaults` 设置，也可以连接数据来源。完成后用 `GetGraphDetail` 核对连线和编译结果，使用 `MZSH_SaveAssets` 保存。

`Assign` 会创建分发器节点和一个签名匹配的 Custom Event，并自动连接委托 Pin；它添加接收事件，保留已有绑定。需要在同一次 `ApplyGraphPatch` 中连接事件体时，在 Assign 的节点对象中指定 `EventTempId`，例如 `{"TempId":"assign","SpawnerId":"<搜索返回的 Assign ID>","EventTempId":"receive"}`。随后用 `receive.then` 连接事件体执行输入，用 `receive.Payload` 连接数据输入。`EventTempId` 与所有节点的 `TempId` 共用唯一名称空间；结果 `NodeGuids` 返回这两个别名，`CreatedNodeCount` 包含伴生事件。不指定别名也会创建伴生事件。Assign 需要支持事件的图，不能放入函数图或宏图。

要把已有函数或 Custom Event 作为接收者，可搜索 `Query="CreateDelegate"`，使用返回的 `Native:K2Node_CreateDelegate` ID 创建 Create Event 节点。在该节点对象中填写必需的 `DelegateTarget`：

- 函数：`{"Kind":"Function","Name":"ExistingHandler","FunctionGraphGuid":"<ListBlueprintMembers 返回的 FunctionGraphGuid>"}`。
- Custom Event：`{"Kind":"CustomEvent","NodeGuid":"<已有 Custom Event 的 NodeGuid>"}`。

目标必须是当前蓝图自身已有、且签名兼容的处理函数或事件。把 Create Event 的 `OutputDelegate` 连到 Bind 或 Unbind 的 `Delegate`；需要对象连接时也在同一 Patch 中提供。工具完成连接后选择目标并检查签名，失败时可能保留 Patch 的修改，包括 Assign 的伴生事件；需要放弃修改时使用原生 Undo。目标使用稳定 GUID 识别，GUID 失效时不会按同名目标回退。

这五种分发器操作支持目标蓝图自身声明的标量分发器。`Delegate:<操作>:self:<声明GUID>` 标识在编译和保存后保持稳定；删除后同名重建会产生新 GUID，旧标识会被拒绝，应重新搜索。节点创建仍不支持继承或跨蓝图目标。已有本地声明的签名与改名操作见下节。

## 修改、改名与删除信号

先调用 `ListBlueprintMembers`，用 `MemberKind: "CustomEvent"` 或 `"EventDispatcher"` 找到声明，复制返回的 `Target`。自定义事件使用 `{"Kind":"CustomEvent","NodeGuid":"<返回的 NodeGuid>"}`；分发器使用 `{"Kind":"EventDispatcher","Name":"OnSignal","DeclarationGuid":"<返回的声明 GUID>"}`。参数编辑使用 `Inputs` 中当前的 `PinId`；修改后重新读取，不用名称代替 GUID。

`ManageSignal` 的外层 Kind 选择 CustomEvent 或 EventDispatcher，Action=Signature；原 Target、Operation、PinId 和修改字段放入 Args，每次执行一种操作：

| Operation | 参数 | 用途 |
|---|---|---|
| `AddInput` | `PinName`、`TypeName`，可选 `DefaultValue` | 增加输入。 |
| `RenamePin` | `PinId`、`PinName` | 改名参数并保留兼容连线。 |
| `RemovePin` | `PinId` | 删除未连接的输入。 |
| `ChangePinType` | `PinId`、`TypeName`，可选 `DefaultValue` | 修改未连接输入的类型。 |
| `SetPinDefault` | `PinId`、显式字符串 `DefaultValue` | 设置声明默认值。 |
| `MovePin` | `PinId`、零基 `NewIndex` | 调整声明顺序。 |

例如预览一个本地事件的默认值修改：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","Kind":"CustomEvent","Action":"Signature","Args":{"Target":{"Kind":"CustomEvent","NodeGuid":"<返回的 NodeGuid>"},"Operation":"SetPinDefault","PinId":"<Inputs 返回的 PinId>","DefaultValue":"23"}}
```

检查返回的 `References` 和 `AffectedBlueprints` 后，在同一请求的 `Args` 中加入 `bDryRun: false`、`bApproveReferenceUpdates: true` 应用。已有调用点的显式覆盖保留；已连接的输入仍从连线取值。删除或改类型前须显式断开声明、调用及伴生事件上的相关连接，包括拆分子 Pin。与已有 CreateDelegate 处理器不兼容的签名变更会被拒绝，工具不会修改处理器签名。

CustomEvent 的硬对象、类和接口输入只接受空声明默认值，因为新建 Call 节点不会继承这些类型的非空值。此限制覆盖 `AddInput`、`ChangePinType`（包括省略默认值而沿用旧非空值）和 `SetPinDefault`；清空时显式传 `DefaultValue: ""`，具体 Call 节点的对象值用 `SetPinDefaults` 设置。其他已支持的 CustomEvent 类型仍可使用非空声明默认值。EventDispatcher 的 `AddInput`、`ChangePinType` 只接受省略或空默认值，`SetPinDefault` 必须传 `DefaultValue: ""`；`"0"`、`"false"` 等非空值也会被拒绝。改类型时如果沿用的旧默认值非空，请显式传空字符串。分发器声明中可读到默认值不代表 Call 节点会继承它；其他调用值请用已有 `SetPinDefaults` 设置在具体 Call 节点上。

`ManageSignal`（Action=Rename） 的 `Args` 使用同一 `Target` 和 `NewName`，外层 `Kind` 与 `Target.Kind` 一致，默认预览。分发器改名后保留原 `DeclarationGuid`，下一次请求使用新 `Name`；CustomEvent 保留 `NodeGuid`。工具更新精确的已加载调用与绑定引用，保留原有处理器身份。继承、覆盖、接口实现及直接由委托签名驱动的接收事件不能在此修改。

删除 CustomEvent 使用同一 Target 调用 `ManageSignal`（Action=Remove，Kind=CustomEvent），同样先预览再批准应用。删除分发器使用 `ManageSignal`（Action=Remove，Kind=EventDispatcher），在 `Args` 中传入 `DispatcherName`，可附 `DeclarationGuid` 防止同名重建误匹配；此工具直接执行安全删除。两者都会拒绝仍有真实调用或绑定的声明，须先用 `ApplyGraphPatch` 显式移除这些引用。未知或未加载引用会阻止变更；不级联删除外部节点，也不自动重接执行链。支持普通 Undo/Redo；完成后显式 `MZSH_SaveAssets` 保存声明及受影响资产。

## 修改自定义事件属性与 RPC

从 `ManageSignal`（Action=Create，Kind=CustomEvent） 或 `GetGraphDetail` 获取事件的 `NodeGuid`，用相同 `Target` 调用 `GetBlueprintDetails` 和 `ManageSignal`（Action=Details，Kind=CustomEvent）。例如，把本地事件声明为可靠的服务端 RPC：

```json
{
  "BlueprintPath": "/Game/Blueprints/BP_Player",
  "Kind": "CustomEvent",
  "Action": "Details",
  "Args": {
    "Target": {
      "Kind": "CustomEvent",
      "NodeGuid": "<事件的 NodeGuid>"
    },
    "Replication": "Server",
    "bReliable": true
  }
}
```

`Replication` 可选 `None`、`Server`、`Client`、`Multicast`。`None` 停用 RPC，未传 `bReliable` 时保留声明中保存的可靠位；它在非 RPC 模式下不生效。显式设置或清除 `bReliable` 时，最终模式必须是 RPC，可在同一个请求中指定模式。Details 的 `Current` 显示保存值，`Effective` 显示当前生效的 RPC 和可靠位。

`bCallInEditor` 控制编辑器可调用声明，工具不会执行事件；`bDeprecated` 标记弃用，`DeprecationMessage` 保存弃用说明，空字符串清除说明。布尔值须使用 JSON `true`/`false`。遗漏的字段保持原值，相同状态请求报无变化。只支持本蓝图自身且编译成功的可编辑事件；覆盖、接口实现和已绑定分发器的接收事件会被拒绝。完成后用 `MZSH_SaveAssets` 保存。这些设置不改变 Actor 的复制开关，联机运行仍须配置 Actor 复制、所有权和调用端。
