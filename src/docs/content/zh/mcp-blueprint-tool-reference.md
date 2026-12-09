---
title: 工具总表与参数速查
type: doc
slug: mcp-blueprint-tool-reference
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
docPage:
  work: mcp-blueprint
  group: reference
  slug: tool-reference
  order: 1
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/tool-reference/
lang: zh
translationKey: doc:mcp-blueprint:tool-reference
---

## 39 个工具逐项功能总表

普通编辑工具只标脏，不会静默保存；需要保留改动时使用 `MZSH_SaveAssets`。下表说明每个工具的用途和用户需要注意的边界。

| 工具 | 具体功能 | 必要注意事项 |
|---|---|---|
| `ListBlueprints` | 分页查找项目中的 Blueprint 资产。 | 大型项目请用 `PathFilter` 和分页缩小范围。 |
| `GetBlueprintOverview` | 查看蓝图的父类、图、变量、组件和接口概览；成员变量包含 `VarGuid`、声明标记和 Details 元数据。 | 需要提供准确的 `BlueprintPath`；元数据的 `IsSet` 字段区分未设置与空字符串。 |
| `GetBlueprintDetails` | 查询已实现的成员变量、自定义事件、函数、本地宏及类设置的声明属性与编辑限制。 | 成员变量使用 `Target.Kind: "MemberVariable"`、`Name` 和可选 `VarGuid`；自定义事件使用 `Target.Kind: "CustomEvent"` 和 `NodeGuid`；函数使用 `Target.Kind: "Function"`、`Name` 和 `ListBlueprintMembers` 返回的 `FunctionGraphGuid`。宏使用 `Target.Kind: "Macro"`、`Name` 和 `GetGraphDetail` 返回的 `GraphGuid`；类设置使用 `Target: {"Kind":"ClassSettings"}`。`bRequireLoaded: true` 要求精确匹配已加载的蓝图；默认允许加载资产。`CoverageComplete: false` 表示尚未覆盖全部 Details 功能。 |
| `ListBlueprintMembers` | 分页查看函数、事件、分发器和局部变量。 | 大型蓝图请使用分页。 |
| `GetGraphDetail` | 查看指定图的节点、Pin、连线和布局信息。 | 可用 `GraphName` 限定目标图。 |
| `SearchGraphNodes` | 按英文动作名查找可创建的节点。 | 后续创建节点时只能使用返回的 `SpawnerId`。成员变量的读写见[“变量节点的 SpawnerId”](/zh/works/mcp-blueprint/docs/graphs/)。 |
| `FindBlueprintReferences` | 定位本蓝图声明在图表中的节点使用点。 | 支持成员变量、函数、宏、自定义事件和分发器；结果按图与节点 GUID 稳定分页。 |
| `ManageTimeline` | Action 为 Create、Settings、AddTrack、SetKeys、RemoveTrack、Remove。 | Args 必填 TimelineName；轨道操作另需 TrackName。保留连接、派生类及曲线保护，不自动保存。 |
| `GetTimeline` | 读取 Timeline、播放设置、轨道和关键帧。 | `MaxKeys` 限制每通道返回量；不编译、不修改。 |
| `CreateUserDefinedType` | 按 Kind 创建用户定义 Struct 或 Enum。 | 使用 AssetPath；不自动保存，已有活动事务时拒绝。Struct 的初始字段可原生撤销；Enum 创建本身不增加撤销记录，两者都不能通过 Undo 删除资产。 |
| `GetUserDefinedType` | 按 Kind 和 AssetPath 分页读取用户定义类型。 | Struct 返回字段与稳定 GUID，Enum 返回条目、数值和显示名；Kind 不符时拒绝。 |
| `ModifyUserDefinedStruct` | 添加、调整或删除 Struct 字段。 | 先使用 `bDryRun`；可能造成数据丢失时必须显式批准。 |
| `ModifyUserDefinedEnum` | 添加、调整或删除 Enum 条目。 | 先使用 `bDryRun`；改变序列化含义时必须显式批准。 |
| `ManageMemberVariable` | 按 Action 添加、修改或移除成员变量，操作参数放入 Args。 | Modify 保留预览、引用更新与数据损失许可；带 RepNotify 的变量不能改名。Remove 默认拒绝引用，bForce 只删除本地引用，外部引用始终阻止删除。 |
| `ManageMacro` | 创建、重命名、修改签名、修改详情或移除宏，支持普通蓝图与宏库。 | 使用 Action 和 Args；GraphGuid、PinId、默认预览及引用批准按具体操作填写。 |
| `ManageFunction` | 创建、重命名、修改签名、修改声明详情或删除函数；使用 Action 和 Args。 | Rename、Signature 及 Details 声明修改默认预览；签名沿用稳定 PinId，实际执行保留引用与损失许可，不自动保存。UE5.3–5.6 上仅在父类句柄尚未解析时，Signature 与 Details 才会安全拒绝并返回 `AssociationGap`。 |
| `ManageSignal` | 创建、重命名、编辑签名或移除 CustomEvent/EventDispatcher，CustomEvent 另支持 Details。 | 使用 Args.Target 的操作要求外层 Kind 与 Args.Target.Kind 一致；签名及 CustomEvent 删除默认预览，Dispatcher 删除直接执行。 |
| `AddEventNode` | 添加受支持的事件节点。 | 需指定蓝图和事件类型。 |
| `AddBoundEvent` | 为 Actor 组件或 Level Blueprint 中的 Actor 添加绑定事件。 | 目标必须能被解析；UMG WidgetTree 事件使用 MCPUMG。 |
| `ManageLocalVariable` | 添加、修改或删除指定函数的局部变量；Add/Remove 使用函数名与变量名。 | Modify 使用稳定 Target 并默认预览；执行保留引用与损失许可，Remove 拒绝仍被引用的局部变量，不自动保存。 |
| `ManageNodePin` | 用 `Action=Add/Remove` 增减动态节点 Pin。 | `Args` 中必填 `NodeGuid`；Add 可选 `Count`（1–50，默认 1），Remove 必填 `PinName`。必需或已连接 Pin 会被拒绝。 |
| `ManageInterface` | 用 `Action=Add/Remove` 管理接口实现。 | `Args.InterfacePath` 指定接口。Add 幂等；Remove 要求完整类路径、保留实现体，拒绝移除继承接口。 |
| `ModifyClassSettings` | 编辑普通蓝图的十项原生类设置，包括展示文字、构造脚本选项、隐藏分类、属性 GUID 的 Cook 策略、抽象类、弃用及编译模式。 | 先查询各字段的 `Editable` 和 `Reason`。类标志与编译模式要求目标及依赖已加载；支持 `bDryRun` 预览，不修改实例默认值。 |
| `ApplyGraphPatch` | 在一次原生事务中创建、连线、断线、删除、移动节点，设置默认值并布局。 | 先搜索节点；支持 dry-run；合计最多 60 个操作。失败时尝试只回滚本次事务；检查 RolledBack、bRollbackVerified 与 ChangesMayRemain，恢复未确认时停止编辑。 |
| `SetPinDefaults` | 修改现有节点输入 Pin 的字面量。 | 已连线的输入 Pin 在运行时会忽略字面量。 |
| `FormatGraph` | 用 `Balanced`、`Straight`、`Compact` 或 `Flow` 整理图表布局。 | 支持 dry-run 和布局范围；`Flow` 可按区域加注释框，其他样式可选 reroute。 |
| `AddCommentBox` | 添加原生 Comment Box。 | 必填 NodeGuids 和 Title 指定目标节点及标题，可选颜色、字号与边距，通过 dry-run 预览边界。 |
| `ReadComponents` | Mode=List 读取组件树和各类分页列表；Mode=Properties 读取组件模板属性。 | Args 放分页或组件身份；继承属性读取需同时提供 DeclaringBlueprintPath 与 ComponentGuid，不创建覆盖记录。 |
| `ManageComponent` | Action 为 Add、Rename、Remove、Reparent、SetRoot、Duplicate。 | 原组件名、父组件名和新名称放入 Args；结构编辑限本地 SCS，保留根节点与层级保护，不自动保存。 |
| `SetComponentProperties` | 修改本地或指定继承 SCS 模板默认值，恢复继承属性。 | 支持 `Properties`、`ResetProperties`、`bDryRun`；实际修改需要编辑器事务。 |
| `GetClassDefaults` | 分页查看 CDO 默认值及父默认值比较。 | 返回 UE 文本值和 Reset 可用性；大型属性集请分页。 |
| `SetClassDefaults` | 修改蓝图 CDO 默认值，恢复继承属性。 | 支持 `Properties`、`ResetProperties`、`bDryRun`；属性名区分大小写，实际编辑需要原生事务。 |
| `CreateBlueprint` | 创建受支持类型的 Blueprint 资产。 | 指定资产路径和父类；BlueprintKind 可选 Normal（默认）、MacroLibrary、Interface 或 FunctionLibrary；创建后不会自动保存。 |
| `ReparentBlueprint` | 更改 Blueprint 类的父类。 | 先使用 `bDryRun`；层级或接口冲突可能需要 `bAllowPotentialDataLoss`。 |
| `CompileBlueprint` | 编译指定蓝图并返回诊断。 | 用于处理编辑器报告的错误或警告。 |
| `ReloadBlueprintFromDisk` | 用磁盘版本替换当前内存中的 Blueprint。 | 默认 dry-run；应用会丢弃未保存改动并重置 Undo/Redo，须显式批准。 |
| `DeleteAsset` | 删除普通蓝图、接口、函数库、宏库、用户定义结构体或枚举。 | 磁盘删除不可撤销；引用、Undo 历史和单资产包保护仍生效。其他领域类型返回 `AssetDomainMismatch` 并提示 MCPDevTools。 |
| `TransformAsset` | 按 Action 重命名、移动或复制资产，目标为 Args.NewAssetPath。 | Rename 保留重定向，Duplicate 生成独立副本；保留各操作原有类型限制，拒绝覆盖目标，完成后按需显式保存。 |
| `CaptureGraphScreenshot` | 截取已打开蓝图图表的 PNG。 | 先 `MZSH_OpenAsset`，图表控件必须已初始化；全图、节点聚焦、固定视口与图区域模式每次只选一种。 |

## 工具参数速查

`BlueprintPath` 是目标蓝图的内容路径，`AssetPath` 是创建或读取用户定义类型的资产路径。`GraphName` 限定图表；`NodeGuid`、`FunctionGraphGuid`、`GraphGuid`、`VarGuid` 与 `PinId` 应从对应读取结果取得。分页使用 `Offset` 与 `MaxResults`，图表还可单独限制节点与 Pin 页。文本默认值和属性值使用 UE 文本格式。

下表列出全部 39 个插件工具的外层字段。合并工具的 `Args` 随 `Action` 或 `Mode` 变化，只传当前分支允许的字段；具体字段、默认值与批准要求见对应章节及客户端显示的工具定义。`ManageSignal` 的 `Kind` 还区分 CustomEvent 和 EventDispatcher。`bDryRun` 的默认值因操作而异，不要把所有编辑都当成预览。

| 工具 | 外层必填字段 | 外层可选字段 |
|---|---|---|
| `AddBoundEvent` | `BlueprintPath`、`TargetKind`、`EventName` | `ComponentName`、`ActorName` |
| `AddCommentBox` | `BlueprintPath`、`NodeGuids`、`Title` | `GraphName`、`Color`、`FontSize`、`Padding`、`MoveMode`、`bDryRun` |
| `AddEventNode` | `BlueprintPath`、`EventName` | 无 |
| `ApplyGraphPatch` | `BlueprintPath`、`Patch` | `GraphName`、`bDryRun`、`bSkipCompile`、`LayoutScope`、`LayoutStyle`、`bInsertReroutes`、`MaxRerouteNodes` |
| `CaptureGraphScreenshot` | `BlueprintPath` | `GraphName`、`NodeGuid`、`bZoomToFit`、`ViewLocation`、`Zoom`、`GraphRect`、`bClearSelection`、`Width`、`Height`、`SavePath`、`bOverwrite` |
| `CompileBlueprint` | `BlueprintPath` | `bWarningsAsErrors` |
| `CreateBlueprint` | `AssetPath`、`ParentClassPath` | `BlueprintKind` |
| `CreateUserDefinedType` | `AssetPath`、`Kind` | 无 |
| `DeleteAsset` | `BlueprintPath` | `bForce` |
| `FindBlueprintReferences` | `BlueprintPath`、`MemberKind`、`MemberName` | `MaxResults`、`Offset` |
| `FormatGraph` | `BlueprintPath` | `GraphName`、`NodeGuids`、`LayoutScope`、`LayoutStyle`、`bDryRun`、`bInsertReroutes`、`MaxRerouteNodes`、`bAddCommentBoxes`、`bReplaceCommentBoxes`、`bSplitSharedPureNodes`、`bLocalParameterGets` |
| `GetBlueprintDetails` | `BlueprintPath`、`Target` | `bRequireLoaded` |
| `GetBlueprintOverview` | `BlueprintPath` | `Offset`、`MaxResults` |
| `GetClassDefaults` | `BlueprintPath` | `Offset`、`MaxResults` |
| `GetGraphDetail` | `BlueprintPath` | `GraphName`、`MaxNodes`、`Offset`、`PinOffset`、`MaxPinsPerNode` |
| `GetTimeline` | `BlueprintPath` | `MaxKeys` |
| `GetUserDefinedType` | `AssetPath`、`Kind` | `Offset`、`MaxResults` |
| `ListBlueprintMembers` | `BlueprintPath` | `MemberKind`、`Offset`、`MaxResults` |
| `ListBlueprints` | 无 | `PathFilter`、`ParentClassFilter`、`MaxResults`、`Offset` |
| `ManageComponent` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ManageFunction` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ManageInterface` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ManageLocalVariable` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ManageMacro` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ManageMemberVariable` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ManageNodePin` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ManageSignal` | `BlueprintPath`、`Action`、`Args`、`Kind` | 无 |
| `ManageTimeline` | `BlueprintPath`、`Action`、`Args` | 无 |
| `ModifyClassSettings` | `BlueprintPath` | `bDryRun`、`DisplayName`、`Description`、`Category`、`bRunConstructionScriptOnDrag`、`bRunConstructionScriptInSequencer`、`HideCategories`、`ShouldCookPropertyGuidsValue`、`bGenerateAbstractClass`、`bDeprecate`、`CompileMode` |
| `ModifyUserDefinedEnum` | `EnumPath`、`Operation` | `EnumeratorIndex`、`TargetIndex`、`DisplayName`、`bAllowSerializedValueSemanticChange`、`bDryRun`、`MaxResults` |
| `ModifyUserDefinedStruct` | `StructPath`、`Operation` | `FieldGuid`、`Name`、`TypeName`、`DefaultValue`、`bAllowPotentialDataLoss`、`bDryRun`、`MaxResults` |
| `ReadComponents` | `BlueprintPath`、`Mode`、`Args` | 无 |
| `ReloadBlueprintFromDisk` | `BlueprintPath` | `bDryRun`、`bDiscardUnsavedChanges`、`bAcknowledgeUndoHistoryReset`、`bReopenEditor` |
| `ReparentBlueprint` | `BlueprintPath`、`NewParentClassPath` | `bAllowPotentialDataLoss`、`bDryRun` |
| `SearchGraphNodes` | `BlueprintPath`、`Query` | `GraphName`、`TargetClass`、`MaxResults`、`Offset` |
| `SetClassDefaults` | `BlueprintPath` | `Properties`、`ResetProperties`、`bDryRun` |
| `SetComponentProperties` | `BlueprintPath`、`ComponentName` | `DeclaringBlueprintPath`、`ComponentGuid`、`Properties`、`ResetProperties`、`bDryRun` |
| `SetPinDefaults` | `BlueprintPath`、`NodeGuid`、`PinDefaults` | 无 |
| `TransformAsset` | `BlueprintPath`、`Action`、`Args` | 无 |

`SetClassDefaults` 和 `SetComponentProperties` 至少提供非空 `Properties` 或 `ResetProperties`，名称不能重复或交叉。`ModifyClassSettings` 只接受列出的设置字段，省略字段保持原值。`AddBoundEvent` 还需按 `TargetKind` 提供 `ComponentName` 或 `ActorName`。`GetBlueprintDetails.Target`、声明编辑的 `Args.Target` 和各 `Operation` 有各自的条件必填字段，不能只满足外层字段就执行。

## 合并入口参数

`ManageMemberVariable` 必填 `BlueprintPath`、`Action` 和 `Args`。`Action` 为 `Add`、`Modify`、`Remove`，原操作参数放入 `Args`。`Modify` 保留 `bDryRun`（默认 false）、`bApproveReferenceUpdates` 和 `bAllowPotentialDataLoss`；`Remove` 保留 `bForce`（默认 false）。跨操作字段会被拒绝。

`TransformAsset` 必填 `BlueprintPath`、`Action` 和 `Args.NewAssetPath`。`Rename` 移动原资产，`Duplicate` 创建独立副本；目标冲突时拒绝。两者保留各自支持的资产类型与返回字段。

`CreateUserDefinedType` 使用 `Kind: "Struct"` 或 `"Enum"` 与 `AssetPath`。`GetUserDefinedType` 使用相同身份字段，可传 `Offset`（默认 0）和 `MaxResults`（默认 50，范围 1 至 100）。返回 `Kind` 及对应的 `Fields` 或 `Entries`，保留 GUID 和分页信息；Kind 与真实类型不符时拒绝。两种修改工具继续分别使用 StructPath 和 EnumPath。

`MZSH_OpenAsset` 对所有资产类型都要求能够渲染的编辑器和有效 Slate 渲染器。Commandlet、NullRHI 或未初始化 Slate 的环境由通用工具在调用窗口 API 前拒绝，错误文本以 `AssetEditorUnavailable` 开头并附环境状态。`MZSH_CloseAsset` 对未打开的资产直接返回 `bWasOpen=false`。`RenderOffScreen` 不会使 NullRHI 获得渲染能力。

## 局部变量与函数合并入口

`ManageLocalVariable` 必填 `BlueprintPath`、`Action` 和 `Args`。`Action` 为 `Add`、`Modify`、`Remove`。Add/Remove 使用 `Args.FunctionName` 和 `Args.VariableName`，Add 还需要 `TypeName`；删除只作用于指定函数。Modify 使用原有 `Args.Target`，包含 `Kind: "LocalVariable"`、`FunctionGraphGuid` 和 `VarGuid`，至少提供 NewName、TypeName、DefaultValue、Category、Tooltip 中一项。默认 `bDryRun=true`；实际修改要求 `bApproveReferenceUpdates=true`，提供 TypeName 时还要求 `bAllowPotentialDataLoss=true`。错误或陈旧 GUID 拒绝修改。

`ManageFunction` 使用相同外层结构。Action 为 Create、Rename、Signature、Details、Remove，原操作参数全部放入 Args，各分支的参数不能混用。Rename 和 Signature 默认预览，实际执行要求显式引用批准；Signature 保留 FunctionName、FunctionGraphGuid、Operation 及现有参数 PinId，损失许可沿用原操作要求。Details 保留 Function Target、元数据修改及 Pure/Const/Exec 声明分支；声明修改默认预览。Create 和 Remove 保留原执行行为。所有操作均不自动保存。

## 宏与信号合并入口

`ManageMacro` 必填 `BlueprintPath`、`Action`、`Args`。Action 为 Create、Rename、Signature、Details、Remove。Create 使用 MacroName 和可选 Inputs/Outputs；其余操作保留各自的 Macro Target、GraphGuid、PinId、Operation 或元数据字段。Rename、Signature、Remove 保持默认预览，实际修改仍要求引用批准；Details 沿用原直接修改行为。连接的参数与未加载引用仍会阻止相应修改。普通蓝图和 MacroLibrary 保留各自原有编译行为，工具不自动保存。

`ManageSignal` 额外必填 Kind，取值为 CustomEvent 或 EventDispatcher。Create 的 Args 分别使用 EventName 或 DispatcherName，可带 Inputs；CustomEvent 可指定 GraphName。Rename 的 Args.Target.Kind 必须与外层 Kind 一致，默认预览，执行要求 bDryRun=false 和 bApproveReferenceUpdates=true；稳定声明、调用与绑定身份沿用原保护。Details 仅限 CustomEvent，使用原 NodeGuid Target 和 bCallInEditor、弃用、Replication、可靠性等字段；不支持 Dispatcher Details 或 RPC。Signature 的 Args 使用对应 Target、Operation 和 PinId，保留默认值、顺序及引用门禁；现有 handler 签名不自动迁移。Remove 对 CustomEvent 使用 Target，默认预览；对 EventDispatcher 使用 DispatcherName 和可选 DeclarationGuid，直接安全删除。两类删除均须先显式移除真实调用和绑定引用。

## 通用工具（MZSH_）

名称以 `MZSH_` 开头的工具由同系列 MZSH MCP 插件共用，不属于某一个插件。统一入口和蓝图直连入口都提供它们，名称不加 `BP_`；`MZSH_ListInstances` 只在统一入口提供。它们在 UE5.2–5.8 上可用。

| 工具 | 用途 | 参数 |
|---|---|---|
| `MZSH_SaveAssets` | 保存资产。 | `Assets`（`AssetPath` 列表，最多 100 项）或 `AllDirty` 二选一；可选 `DryRun`、`CompileBeforeSave` |
| `MZSH_OpenAsset` | 在对应编辑器中打开资产。 | `AssetPath` |
| `MZSH_CloseAsset` | 关闭资产的全部编辑器，未保存的改动留在内存。 | `AssetPath` |
| `MZSH_Undo`、`MZSH_Redo` | 通过引擎原生事务缓冲区撤销或重做最近一次编辑器事务，等同 Ctrl+Z、Ctrl+Y，覆盖任一插件的写入。 | 可选 `ExpectedTransactionName`，须与下一笔事务标题完全一致，否则不执行 |
| `MZSH_CaptureViewport` | 截取当前关卡编辑器视口。 | 可选 `FileName` |
| `MZSH_CaptureEditor` | 截取已打开资产编辑器的可见页签。 | `AssetPath`；可选 `FileName` |
| `MZSH_CaptureGraph` | 截取资产编辑器中当前显示的节点图，见[“截取图表”](/zh/works/mcp-blueprint/docs/graph-screenshots/)。 | `AssetPath`；可选 `GraphName`（仅蓝图资产）、`FileName` |
| `MZSH_CaptureThumbnail` | 用引擎缩略图渲染器输出资产缩略图。 | `AssetPath`；可选 `Width`、`Height`（64–1024，默认 256）、`FileName` |
| `MZSH_CaptureWidget` | 离屏渲染 Widget Blueprint（控件蓝图），属于 UMG 场景，蓝图编辑本身用不到。 | `AssetPath`；可选 `Width`、`Height`、`WidgetName`、`FileName` |
| `MZSH_CompareImages` | 比较两张本地 PNG/JPEG，返回差异指标和热力图。 | `ReferencePath`、`CandidatePath`；可选 `PixelThreshold`、`IgnoreRects` 等 |
| `MZSH_ListInstances` | 列出本机运行中的编辑器实例及其地址，仅统一入口。 | 空参数 |

截图类工具提供 `FileName` 时，PNG 写入工程的 `Saved/MZSHMCP/Captures`，不覆盖已有文件，也不再返回图像；省略时直接返回图像。截图需要真实渲染的编辑器，Commandlet 和 NullRHI 环境会拒绝。

### 保存（MZSH_SaveAssets）

参数只有 `Assets`（`{ "AssetPath": ... }` 列表）或 `AllDirty: true`（保存所有 Dirty 内容包，关卡除外）二选一、`DryRun`（只检查并列出将写入的包，不编译、不写盘）和 `CompileBeforeSave`（先编译蓝图，有编译错误的不保存）。示例：

```json
{"Assets":[{"AssetPath":"/Game/Blueprints/BP_Player"}],"CompileBeforeSave":true}
```

蓝图规则由本插件登记：关卡蓝图拒绝保存（原因码 `LevelBlueprint`，请经 World Editor 保存关卡）；状态为编译错误的蓝图拒绝保存（原因码 `BlueprintCompileErrors`）；未编译但无错误的蓝图允许保存，需要时用 `CompileBeforeSave`。引擎内容、关卡、嵌套对象、只读文件和源码管理中被他人签出的文件，以及 PIE、保存中、垃圾回收和事务进行中，由通用工具统一拒绝。Struct 和 Enum 同样可以保存。

返回逐包结果：`Status`（`Saved`、`WouldSave`、`Skipped`、`Failed`）、`ReasonCode`、`Reason`、`bWasDirty`、`bWritten`、`bStillDirty`、`bCompiled`，以及 `SavedCount`、`WouldSaveCount`、`SkippedCount`、`FailedCount`。
