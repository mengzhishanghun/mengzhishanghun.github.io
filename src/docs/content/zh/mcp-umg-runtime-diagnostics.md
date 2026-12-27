---
title: 检查运行时实例与交互
type: doc
slug: mcp-umg-runtime-diagnostics
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
docPage:
  work: mcp-umg
  group: features
  slug: runtime-diagnostics
  order: 19
lang: zh
translationKey: doc:mcp-umg:runtime-diagnostics
description: 在 PIE 或游戏运行时列出 UMG 界面实例、读取实时状态，并操作输入框、列表和下拉框。操作类工具需要 UE 5.6–5.9，不会保存控件蓝图。
---

检查已有界面，操作输入、列表与下拉框。

**支持版本**：输入、列表、下拉框、操作查询与取消需要 UE 5.6–5.9。`ListRuntimeWidgets` 与 `InspectWidgetRuntime` 的基础读取支持 UE 5.2–5.9，并遵守[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

**特殊说明**：需要已有运行实例及有效会话令牌。列表层级是观察结果；ComboBox 仅支持 ComboBoxString，选择前须关闭弹窗并遵守回调限制。

**使用前准备**：目标页面已在加载 MCPUMG 的编辑器 PIE/Game 会话中显示；只打开 WBP 设计器不能获得运行实例。

## 使用步骤

1. 告诉 AI WBP 路径，列出实例并确认目标窗口与玩家。
2. 先读取实时状态，再指定输入、选择或滚动内容。每个新动作使用新的 RequestId。
3. 返回 OperationId 时查询最终状态；PIE 重启或控件重建后重新取实例令牌。

> 请找到 /Game/UI/WBP_Inventory 的运行实例，展示 ItemList 快照及当前选择。我选定条目后再执行选择；暂不发送点击或改变运行状态。

**操作结果**：得到实时状态，或对指定实例执行输入、选择、展开与滚动；不会保存 WBP。

| 工具 | 说明 | 参数 |
|------|------|------|
| `ListRuntimeWidgets` | 为同类运行中 Widget 实例签发短期令牌 | 必填：`BlueprintPath`。可选：`Offset`、`MaxItems`。 |
| `InspectWidgetRuntime` | 读取命名的运行中 Widget 或分页 WidgetTree | 必填：`RuntimeInstanceToken`。可选：`WidgetName`、`Offset`、`MaxItems`。 |
| `GetRuntimeOperation` | 查询运行时操作的进度与结果 | 必填：`OperationId`。 |
| `CancelRuntimeOperation` | 请求取消尚未完成的运行时操作 | 必填：`OperationId`。 |
| `InteractWithWidget` | 向运行中 Widget 发送限定范围的点击、滚轮、文本、拖动、拖放或导航输入 | 必填：`RuntimeInstanceToken`、`WidgetName`、`Action`、`RequestId`。可选：`Text`、`Direction`、`Device`、`DropWidgetName`、`WheelDelta`、`EndX`、`EndY`。 |
| `ControlWidgetList` | 查看或修改运行中列表的选择、展开与滚动 | 必填：`RuntimeInstanceToken`、`ListName`、`Action`。可选：`IncludeHierarchy`、`RequestId`、`ItemToken`、`TargetWidgetName`。 |
| `ControlWidgetComboBox` | 读取 ComboBoxString 选项和选择状态，或在弹窗关闭时原生选择选项；须遵守回调限制 | 必填：`RuntimeInstanceToken`、`WidgetName`、`Action`。可选：`Offset`、`Limit`、`RequestId`、`OptionText`、`OptionIndex`。 |

## 运行实例与读取

这些工具操作已经存在的 PIE/Game `UUserWidget` 实例。先运行目标页面，再用 `ListRuntimeWidgets` 的 `BlueprintPath` 查找实例；返回的 `Instances[].RuntimeInstanceToken` 绑定当前 Widget、World、会话和本地玩家。PIE 重启或 Widget 重建后重新取令牌。接受 `InstanceIndex` 的只读工具仍可用索引定位实例；要求运行时令牌的工具不能用索引代替。令牌用于定位，不是身份认证。

```json
{"BlueprintPath":"/Game/UI/WBP_Inventory","Offset":0,"MaxItems":32}
```

`InspectWidgetRuntime` 使用 `RuntimeInstanceToken` 读取命名子控件（`WidgetName`），或用 `Offset`、`MaxItems` 分页读取运行中 WidgetTree；`MaxItems` 默认 100，最大 200。实际输入操作前，先检查目标控件和窗口状态。

## 输入、列表与操作编号

`InteractWithWidget` 必填 `RuntimeInstanceToken`、精确 `WidgetName`、`Action` 和调用者生成的 `RequestId`。`Action` 为 `Click`、`Wheel`、`Text`、`Drag`、`DragDrop` 或 `Navigate`；分别按需要提供 `WheelDelta`、`Text`、归一化终点 `EndX`/`EndY`、`DropWidgetName`，或 `Direction` 与可选 `Device`。文本限制为 1–128 个可打印 BMP 字符；此工具不提供 IME、控制字符或剪贴板输入。输入作用于目标运行时窗口，执行前请确认它正是要操作的页面。

`ControlWidgetList` 必填 `RuntimeInstanceToken`、`ListName` 和 `Action`。先用 `Action: "Snapshot"` 取得列表项 `ItemToken`；随后可 `Select`、`AddSelection`、`Deselect`、`ClearSelection`、`ScrollIntoView`、`Expand`、`Collapse`，或对 ScrollBox 使用 `ScrollWidgetIntoView` 与 `TargetWidgetName`。除 `Snapshot` 外，修改操作需要 `RequestId`；ListView/TileView/TreeView 的条目操作除 `Snapshot`、`ClearSelection` 外需要快照中的 `ItemToken`；ScrollBox 的 `ScrollWidgetIntoView` 使用 `TargetWidgetName`，不需要 ItemToken。

默认 TreeView 快照包含根项和当前已生成条目对应的子项。根项的 `Index` 保留根列表索引；子项为 `Index: -1`、`IdentitySource: "GeneratedEntry"`。先展开父项，等待页面刷新后再取 Snapshot，即可对已生成子项选择、滚动、展开或折叠。子项滚出生成范围、被折叠回收或移除后，旧令牌可能失效，需要重新取快照；刷新期间不能用旧条目映射操作子项。`GeneratedItemsStatus: "RefreshPending"` 时快照只提供根项。隐藏、未生成子项及父子关系仍未知，`TreeHierarchy` 返回 `Unknown`；Snapshot 不会主动展开树或调用子级 getter。

要读取折叠、未生成条目的层级，在 TreeView 的 `Snapshot` 请求中加入布尔参数 `IncludeHierarchy: true`。默认值为 `false`，ListView 和 TileView 不支持开启，其他 Action 不接受这个字段。读取会同步调用树的子级 getter，不主动展开树、选择条目或生成界面。

```json
{"RuntimeInstanceToken":"<token>","ListName":"QuestTree","Action":"Snapshot","IncludeHierarchy":true}
```

成功时，`TreeHierarchy` 为 `ObservedTraversal`，`Hierarchy` 包含 `Scope: "ProviderReturnedItems"`、`Consistency: "ObservedTraversal"`、`Complete: true`、有序 `RootIds` 和 `Nodes`。每个节点提供 `NodeId`、`ParentId`、`ChildIds`、`ChildIndex`、`Depth`、`ItemName`、`ItemClass`；根的 `ParentId` 为 null、`Depth` 为 0，根的 `ChildIndex` 表示根列表顺序。子级顺序采用 getter 的返回顺序。`NodeId` 只在本次结果中标识节点，不能作为 `ItemToken` 用于选择、展开或其他操作。`Items` 的身份范围仍是根项与当前已生成条目。

getter 应按正常只读查询约定返回子项。结果描述本次遍历观察到的层级，不保证整棵树在同一时刻的原子状态。最多读取 2048 个唯一节点、深度 64；遇到空项、无效项、环、重复节点或多父关系会失败。遍历以约 100 ms 为时间预算，在调用子项查询前后及处理节点时检查；正在执行的单次查询不能被中断，因此不能保证请求一定在该时限内结束。读取期间令牌、控件树、目标列表、根顺序或已缓存的 Slate 身份变化，以及重入读取，都会终止请求；失败不会签发新的 ItemToken。getter 的只读约定由项目实现遵守。

## 运行时导航

`Navigate` 支持原生 Wrap 循环导航和 Custom 导航，方向包括 `Next`、`Previous` 和上下左右，`Device` 可选 `Keyboard` 或 `Gamepad`。目标须位于令牌的原控件树和原窗口内。Wrap 的循环范围由实际生效的导航规则决定；方向键 Wrap 要求静态规则与本次回调确定的边界一致，且源路径不包含导航模拟元数据，不满足时会拒绝。

Custom 业务委托及其绑定对象须从调用开始到原生 UMG 完成返回值转换始终有效，非空返回的 `UWidget` 也须在此期间保持有效。不支持在此过程中销毁这些对象或通过 GC 使其失效。委托只调用一次；目标须可见、启用并可聚焦。返回 null，或目标不满足原树、原窗口及上述焦点条件时，操作失败，不回退到自动导航。CustomBoundary 及硬件/CommonUI 输入处理不受支持。回调中换树、重建 Slate、改变源路径或预期焦点、撤销令牌都会使操作失败或失效，并清理该工具的虚拟焦点。

## 查询与取消操作

每个新动作使用新的 `RequestId`；仅在重试完全相同的请求时复用。参数冲突的复用会被拒绝。启动后返回 `OperationId` 的工具可用 `GetRuntimeOperation` 查询 `Status`、`Data` 和错误；状态可能是 `Pending`、`Completed`、`Failed`、`Cancelled`、`TimedOut`、`Invalidated`，过期或未知编号返回 `Unknown`。`CancelRuntimeOperation` 只接受仍在等待的 `OperationId`。取消可能仍需清理，`bCleanupPending` 表示尚未确认最终状态；继续查询直至结束。已完成结果只短暂保留，不应把 `OperationId` 当永久记录。

## ComboBoxString

`ControlWidgetComboBox` 只支持运行中的 `UComboBoxString`。传入 `RuntimeInstanceToken`、`WidgetName` 和 `Action: "Snapshot"`，读取选项、`OptionCount`、`SelectedText`、`SelectedIndex` 和 `IsOpen`。`Offset` 默认 0，`Limit` 默认 64，最大 128；用 `NextOffset` 和 `bHasMore` 翻页。选项与当前选择的文本最多返回 4096 个字符，截断时带对应标记。Snapshot 不创建 Slate，也不打开或关闭弹窗。

```json
{"RuntimeInstanceToken":"<token>","WidgetName":"BallType","Action":"Snapshot","Offset":0,"Limit":32}
```

`Select` 必须提供 `RequestId`，并且只提供 `OptionText` 或 `OptionIndex` 中的一个。文本按大小写精确匹配，重复文本会被拒绝；索引须为非负整数。Select 要求弹窗在请求时和执行时都处于关闭状态，打开时返回 `PopupOpen`，不会替调用者关闭。选择同项返回 `NoChange`，不额外广播；同标签不同索引的转换，包括仅大小写不同的标签，均不受支持。清空当前选择后重选原标签，也可能被原生字符串判等跳过委托；工具会在调用前拒绝这类转换。选项在排队后发生变化时，请重新读取 Snapshot 并使用新的 `RequestId`。Select 最多处理 2048 项，每项最多 4096 个字符，合计最多 65536 个字符，超限会拒绝。

```json
{"RuntimeInstanceToken":"<token>","WidgetName":"BallType","Action":"Select","RequestId":"choose-butterfly-1","OptionText":"蝴蝶"}
```

调用 Select 前须确认回调满足以下前提：同步 `FieldNotify` 回调不重入修改当前选择或选项；选择和内容生成回调不直接或间接清空选项、销毁或重建所属实例或目标控件，也不释放或重建其 Slate 资源。这些场景不受支持，插件无法预检任意回调，也不能保证违反前提的原生调用安全返回。普通 `OnSelectionChanged` 在这些前提内可改选或清空当前选择，工具按安全返回后的实际状态报告结果。

结果中的 `CallbackContract` 会重复说明这些前提。`Backend: "NativeUMG"`、`SelectionType: "Direct"` 表示原生语义选择，不代表鼠标点击或 Slate 弹窗点击。工具不会注入全局输入，只在选定实例及窗口范围内操作。用 `GetRuntimeOperation` 查询最终结果；状态预检错误也会记录在操作中。`bNativeCallIssued` 只表示原生调用已发出；回调改变最终状态或使令牌失效时不报告选择成功，不重试委托，也不回滚业务副作用。运行时选择没有 Undo。


运行时操作不会保存 Widget Blueprint，也不能作为资产编辑式的 Undo 撤销。
