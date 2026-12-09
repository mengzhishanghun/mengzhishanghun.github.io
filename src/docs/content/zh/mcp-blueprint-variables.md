---
title: 管理成员变量与局部变量
type: doc
slug: mcp-blueprint-variables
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
  slug: variables
  order: 4
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/variables/
lang: zh
translationKey: doc:mcp-blueprint:variables
---

- 变量工具管理类型、默认值、Category、Tooltip 和安全删除。

- 局部变量操作需要函数图和变量声明标识。

## `ManageMemberVariable`：成员变量声明

1. 用 `BlueprintPath` 调用 `GetBlueprintOverview`，找到**由这个蓝图声明**的变量及其 `VarGuid`。再调用 `GetBlueprintDetails`，传入 `Target.Kind: "MemberVariable"`、变量 `Name`，并可附带 `VarGuid`。`CoverageComplete: false` 表示目前返回已实现目标类型的声明属性，尚未覆盖全部蓝图 Details 功能。编辑前查看 `Properties`：`Current` 是当前值，`IsSet` 区分元数据键缺失与空字符串，`Editable`/`Reason` 或 `Enable`/`Disable` 说明可执行的更改。`Enable`/`Disable` 中，`Allowed` 表示操作可执行，`NoChange` 表示请求的状态已是当前状态，`Reason` 解释限制。`Properties.NewName.Editable` 只反映当前声明能否改名；拟用的新名称仍须通过校验。这里可以读取继承变量，但 `ManageMemberVariable`（Action=Modify） 只能修改目标蓝图自己声明的变量。
2. 调用 `ManageMemberVariable`，传入 `BlueprintPath`、`Action: "Modify"`，并把现有的 `VariableName` 及需要变化的字段放入 `Args`。`DefaultValue` 修改 UE 文本格式的**变量声明默认值**；图节点 Pin 字面量用 `SetPinDefaults`，直接修改类默认值用 `SetClassDefaults`。它不会追溯覆盖已有实例的覆写值。Dirty 或刚创建的声明可以修改标记、默认值和元数据；改名、改类型要求已有成功编译基线。需要时编译蓝图；只有希望改动落盘时，才调用 `MZSH_SaveAssets`，在 `Assets` 里填该蓝图的资产路径。

以下均为完整工具参数。请把 `/Game/Blueprints/BP_Player` 和示例变量名换成自己项目中的蓝图路径和声明：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player"}
```

把上面的参数传给 `GetBlueprintOverview`，再调用 `GetBlueprintDetails`：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"MemberVariable","Name":"Health"}}
```

若 `Health` 是 `int32` 声明，下面的 `ManageMemberVariable`（Action=Modify） 调用设置默认值、实例显示、分类和 SaveGame 归档标记：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","DefaultValue":"100","bInstanceEditable":true,"bSaveGame":true,"Category":"Stats","Tooltip":"Current health"}}
```

| 字段 | 适用值或类型 | 作用 |
|---|---|---|
| `BlueprintPath`、`Args.VariableName` | 必填字符串；已有蓝图和成员名 | 路径在外层，其余修改字段在 Args 中。即使同时传 NewName，VariableName 仍是旧名称。 |
| `TypeName`、`DefaultValue`、`NewName` | `ManageMemberVariable`（Action=Add） 接受的类型语法；UE 文本默认值；非空新名称 | 修改类型、声明默认值或名称。受支持的构造引用可在完成所需的引用更新和数据损失批准后迁移到新类型；不支持的引用会阻止改类型。带 RepNotify 的变量不能通过此工具改名。无法安全更新的依赖也会阻止改名、改类型。 |
| `bInstanceEditable`、`Category`、`Tooltip` | 布尔值；分类和提示字符串 | 控制实例 Details 编辑、分类和提示。空 `Category` 恢复 Unreal 默认分类，空 `Tooltip` 删除其元数据。 |
| `bSaveGame`、`bTransient`、`bAdvancedDisplay` | 布尔值 | 分别用于 SaveGame 归档筛选、排除持久序列化、移入 Details 高级区。`bSaveGame` **不会**创建存档系统；`bTransient` 是序列化标记。 |
| `bBlueprintReadOnly`、`bPrivate` | 本蓝图声明的成员变量上的布尔值 | 限制蓝图 Set 用法或其他蓝图的访问；与 `bInstanceEditable` 相互独立。见下方访问限制示例。 |
| `UIMin`、`UIMax`、`ClampMin`、`ClampMax` | 有限数值字符串；标量 `int32`、无枚举 `byte`、`float`/`double` 或受支持的范围结构 | 设置滑块和钳制边界。下界不得大于上界，滑块与钳制区间必须有交集。 |
| `ForceUnits` | 标量数值变量上可识别的单位名称或缩写 | 只改变显示单位，不换算默认值。UE 5.4 及以上保存编辑器完整单位名称；UE 5.2/5.3 保存可识别的输入。旧版缩写升级后可能显示 None，必要时重新设置单位。 |
| `bMultiLine` | `string`/`text` 的布尔值，包含数组、集合元素和 Map 值 | 选择多行文本编辑器。 |
| `bBitmask`、`BitmaskEnum` | 布尔值和明确的 Enum 对象路径；仅标量 `int32` | 显示位掩码，可选用带 `Bitflags` 元数据且允许用作蓝图变量的 Enum。非空 `BitmaskEnum` 要求最终状态中已启用 `bBitmask`。 |
| `bDeprecated`、`DeprecationMessage` | 布尔值和字符串 | 标记声明为弃用并显示消息。非空消息要求最终状态中已启用 `bDeprecated`。 |
| `bConfig` | 原生 Config 规则允许的类型 | 设置配置属性标记；不读取或写入 ini。硬 Object 和 Interface 不允许，Class、SoftClass、SoftObject 及容器按实际类型检查。 |
| `bExposeToCinematics` | 当前 Sequencer 可动画的属性 | 设置 Interp 标记，使属性可用于 Cinematics；Sequencer 能力不可用时返回原因。 |
| `bMakeEditWidget` | Vector、Transform 及其数组；须启用 Instance Editable | 在编辑器视口中提供属性编辑控件。 |
| `bFieldNotify` | 当前蓝图类型与编译器支持的成员 | 设置 FieldNotify 声明，保留已有通知依赖；关闭时可能同时删除其他字段对它的通知依赖。 |
| `bExposeOnSpawn` | 原生生成节点支持的成员类型 | 生成节点提供变量输入；消费者更新先预览并批准，可能丢失默认值、拆分字段或连接时另需批准。 |
| `Replication` | `None`、`Replicated` 或 `RepNotify` | 修改本蓝图成员的原生复制标记；Set、Map 不能启用复制。`None` 同时清除通知关联并将条件恢复为 `COND_None`。 |
| `ReplicationCondition` | 当前引擎枚举名称，例如 `COND_OwnerOnly` | 仅在最终状态启用复制时可设置；可用值见 Details 中的 `AllowedValues`。隐藏值和 `COND_Max` 不接受。 |
| `RepNotifyFunction` | 本蓝图已有的零参数、无返回值函数名称 | `RepNotify` 可显式关联该函数；省略时保留有效关联，否则自动创建 `OnRep_<变量名>`。关闭通知会保留函数体。 |

复制变更会编译声明蓝图、必要的派生蓝图，以及实际受影响的已加载 Setter 消费者；请求需传入 `bApproveReferenceUpdates: true`，并启用自动编译。未加载的依赖会阻止修改，继承声明只能读取。`GetBlueprintDetails` 的三个复制字段同时提供声明值 `Current` 和已编译值 `Compiled`；读取 `Compiled` 前检查 `CompiledKnown`。例如，为 `Health` 启用仅拥有者通知：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","Replication":"RepNotify","ReplicationCondition":"COND_OwnerOnly","bApproveReferenceUpdates":true}}
```

这里设置变量声明；网络运行仍需 Actor 复制及相应网络配置。已关联的通知函数不能直接改名、改签名或删除，须先通过 `ManageMemberVariable`（Action=Modify） 解除关联。需要保留普通复制时改为 `Replicated`；完全关闭时改为 `None`，已有通知函数体均保留。

| 输入方式 | 结果 |
|---|---|
| 省略可选字段 | 保持现有值或元数据不变。 |
| 对布尔标记传 `false` | 清除标记。`bPrivate: false` 即使元数据存着 `"false"` 或空值，也会删除该键；可查看 Details 中的 `IsSet` 和 `Disable`。关闭 `bBitmask` 或 `bDeprecated` 不会同时删除 Enum 或消息，须另行清除。 |
| 对 `Category`、`Tooltip` 或字符串元数据字段传 `""` | 恢复默认分类或删除相应元数据键。`NewName: ""` 不会改名；`DefaultValue` 使用 UE 文本，并不是清除元数据的指令。 |

数值变量的范围修改也是一次完整的 `ManageMemberVariable`（Action=Modify） 请求：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","UIMin":"0","UIMax":"100","ClampMin":"0","ClampMax":"100"}}
```

若 `AbilityFlags` 是标量 `int32`，可传 `{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"AbilityFlags","bBitmask":true}}`。若增加 `BitmaskEnum`，必须提供自己项目中允许用于蓝图变量且带 `Bitflags` 元数据的 Enum 的实际对象路径。位掩码修改只重建受支持的本地 getter/setter 节点；外部引用、派生蓝图或不受支持的本地节点可能阻止修改。位掩码变更应与改名、改类型分开调用。

访问限制示例：先检查 Details 中的 `Properties.bBlueprintReadOnly.Enable` 和 `Properties.bPrivate.Enable`；如果两者均允许，再调用 `ManageMemberVariable`（Action=Modify）：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","bBlueprintReadOnly":true,"bPrivate":true}}
```

ReadOnly 保留蓝图读取，但阻止变量 Set 节点；它**不是深度不可变保证**。可变引用的使用者也可能阻止启用只读，而某些引擎版本中的容器操作仍可能带警告通过编译。启用 ReadOnly 会移除 `MakeEditWidget` 元数据。Private 限制声明蓝图之外的蓝图读写；现有外部引用会阻止启用私有。无法解析的引用或未加载的派生蓝图可能阻止任一访问限制。`SearchGraphNodes` 中缺少继承变量动作，并不能证明 Private 访问安全。要解除限制，使用 `{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","bBlueprintReadOnly":false,"bPrivate":false}}`。

首次开启变量的 `bDeprecated: true` 时，先用 `bDryRun: true` 查看 `EditorPropertyImpact.Warnings`，并把仍需保留的值迁移到替代变量：Unreal 不会序列化弃用属性的值，重新打开蓝图后该值可能重置。实际应用须显式传入 `bAllowPotentialDataLoss: true`；缺省或传 `false` 会拒绝整单请求，其他字段也不会应用。已开启时重复传 `true`、清除标记或只修改弃用消息，不触发这项首次开启门禁；已有的引用更新和其他数据损失批准要求仍适用。需要保留修改时，用 `{"Assets":[{"AssetPath":"/Game/Blueprints/BP_Player"}]}` 调用 `MZSH_SaveAssets`。

五个编辑器标记只接受 JSON `true`/`false`；省略字段保持原态，同值请求报告无变更且不创建事务。修改限于本蓝图声明的成员，继承或原生成员可查询。用 `GetBlueprintDetails` 查看方向是否允许：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"MemberVariable","Name":"Health"}}
```

`Properties` 中每个标记包含 `Current`（声明值）、`IsSet`（前四个标记与声明值一致；ExposeOnSpawn 表示元数据键是否存在）、`Effective`（当前编译产物中的效果，无法判断时为 `null`）、`EffectiveReason`、`Editable`，以及 `Enable`/`Disable` 的 `Allowed`、`NoChange`、`Reason`。`GetBlueprintOverview` 也返回五个声明布尔值。蓝图待编译或刚执行原生 Undo/Redo 时，`Current` 与 `Effective` 可能不同；Undo/Redo 不保证自动重编译。

若 `HandleOffset` 是 Vector，可在同一请求启用实例编辑与视口控件：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"HandleOffset","bInstanceEditable":true,"bMakeEditWidget":true}}
```

设置 `bInstanceEditable:false` 或 `bBlueprintReadOnly:true` 会清除 `MakeEditWidget`，响应会列出这项隐式修改。先检查最终组合是否允许，再提交请求。

`bExposeOnSpawn` 控制生成节点上的变量输入。先预览，再批准影响到的消费者：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","bExposeOnSpawn":true,"bInstanceEditable":true,"bDryRun":true}}
```

查看 `EditorPropertyImpact.Consumers` 中的节点、Pin 变化和 `Losses`，移除 `bDryRun` 并传 `bApproveReferenceUpdates:true` 才执行消费者更新。删除有默认值或连接的 Pin、改变不兼容的类型时，还须传 `bAllowPotentialDataLoss:true`。兼容修改保留 Pin 标识、连接和显式默认值；批准丢弃不兼容默认值后，Pin 使用新类型的原生自动默认值。已加载派生类的默认值覆写不会被声明默认值修改替换。Actor／Object 生成节点通常还要求 Instance Editable；旧 AddComponent 节点按其原生规则处理。

对已暴露的变量使用 `NewName` 时，工具会列出 `EditorPropertyImpact.RenameImpact` 和构造节点的影响。候选名冲突、无法安全处理的引用、未加载的派生类或未知重命名处理器会阻止修改。先解决具体原因，再重新预览。

改名后撤销或重做，再正常编译，可保留已加载派生类的变量覆写；后续对派生类默认值的编辑不会被这次改名覆盖。此行为限于插件当前加载期间；重载插件后，已有撤销历史中的覆写恢复不作保证。
FieldNotify 修改涉及使用它的蓝图时，先预览影响。例如 Widget 中已有的 `Health`：

```json
{"BlueprintPath":"/Game/UI/WBP_Player","Action":"Modify","Args":{"VariableName":"Health","bFieldNotify":true,"bDryRun":true}}
```

`ManageMemberVariable`（Action=Modify） 默认 `bDryRun:false`；预览不写入或编译。实际更新消费者须传 `bApproveReferenceUpdates:true`，删除通知依赖还须传 `bAllowPotentialDataLoss:true`。启用 `bAutoCompileAfterModify` 时，工具编译受影响蓝图；关闭时，声明与当前 `Effective` 可能不同，需要显式编译。工具不自动保存，需要持久保存时调用 `MZSH_SaveAssets`。

UE 5.2 的 Widget 不允许对 ReadOnly 成员启用 FieldNotify；5.2 MVVM 还需要实际注册的专用编译器，仅加载模块或类型不足以支持生成。5.3 及以上按通知接口和当前编译产物判断。相关资产未加载或引用无法确认时，请求会返回具体阻塞。UE 5.8 相关 MVVM 转换仅支持已确认的静态原生 BlueprintPure Float 函数、前向 OneTime 绑定、单个 Manual 上下文与单属性输入路径；其他标量、实例/getter、拆分 Pin、Node 或多路径转换会返回限制原因。

## 编辑函数局部变量

UE5.3–5.5 的 late-resolve 构建、UE5.6 的 late/remote-handle 构建及 UE5.7 会拒绝本节的 Modify 请求及预览；可用操作和版本限制见[作品页的“功能与 UE 版本”表](/zh/works/mcp-blueprint/)。

1. 用 `ListBlueprintMembers` 找到局部变量，复制其完整 `Target`。`FunctionGraphGuid` 标识函数图，`VarGuid` 标识声明；可选 `Name` 若提供，必须与当前名称完全一致。
2. 将资产路径放入 `BlueprintPath`，把复制的对象放入 `Target`，再提供至少一个字段：`NewName`、`TypeName`、`DefaultValue`、`Category`、`Tooltip`。例如，提供 `DefaultValue: ""` 预览清空默认值，或同时提供 `NewName: "TemporaryScore"` 和 `Category: "Calculation"` 预览改名与分类。
3. `bDryRun` 默认 `true`。预览会列出引用及可能断开的连线；`MaxResults` 为 1–100，默认 50，只限制显示行数。
4. 应用同一请求时显式设置 `bDryRun: false`、`bApproveReferenceUpdates: true`。只要提供 `TypeName`，还要设置 `bAllowPotentialDataLoss: true`。需要保存时调用 `MZSH_SaveAssets`。

省略的字段保持原值。真实改型且未提供 `DefaultValue` 时会清空默认值；相同类型不会误清。空分类恢复引擎默认分类，空提示移除提示元数据。同名成员、其他函数的同名局部变量不会随目标改名；与直接子蓝图成员冲突的新名称会被拒绝。

非空默认值支持数值、布尔、枚举、Name、字符串、安全数学结构，以及元素同样安全的 Array/Set/Map。顶层硬对象或类引用须已在内存中，并满足路径、类型和真实函数入口的访问权限；跨包私有对象会被拒绝。顶层软引用按其类型规则处理。非空 Text、嵌套对象/软引用、含对象的结构、接口或委托值，以及无法安全处理的原生结构会被拒绝。空默认值用于恢复类型初值；改名、分类和提示不会重新导入未修改的默认值。
