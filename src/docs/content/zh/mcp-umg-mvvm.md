---
title: 配置 MVVM 上下文与绑定
type: doc
slug: mcp-umg-mvvm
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
  slug: mvvm
  order: 15
lang: zh
translationKey: doc:mcp-umg:mvvm
---

MVVM 配置需要 UE 5.6–5.9，并且项目已启用对应插件。可用性查询、启用方式和使用步骤见[配置 CommonUI 控件与输入](/zh/works/mcp-umg/docs/commonui/#使用步骤)。

## MVVM

`GetMVVMView` 读取一个 Widget Blueprint 已有的 Context 和 Binding。它只读取，不会创建或修改 MVVM 数据。

`AddMVVMViewModelContext` 为现有 Widget Blueprint 添加一个真实 ViewModel Context。`BlueprintPath`、`ViewModelClass` 和 `CreationType` 均为必填项；`CreationType` 只能是 `Manual` 或 `CreateInstance`。

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "ViewModelClass": "/Game/UI/VM/BP_InventoryViewModel.BP_InventoryViewModel_C",
  "CreationType": "CreateInstance"
}
```

ViewModel 类必须实现 `NotifyFieldValueChanged`，是当前有效的具体非 Widget 类，并允许请求的创建策略。该工具不会保存资产；添加后可用 `GetMVVMView` 检查 Context，再按需要显式编译和保存。

`ValidateMVVMBinding` 是只读预检，不会增删或修改 Binding。它只验证一个直接、类型完全一致的 `OneTime` 属性关系：来源可以是 ViewModel Context 或 Widget，目标必须是现有 Widget 的公开可写运行时属性。

```json
{
  "BlueprintPath": "/Game/UI/WBP_Inventory",
  "SourceType": "ViewModel",
  "SourceName": "InventoryViewModel",
  "SourceProperty": "Title",
  "DestinationWidgetName": "TitleText",
  "DestinationProperty": "Text",
  "BindingMode": "OneTime"
}
```

函数、嵌套路径、静态数组、转换函数、隐式转换、私有或 EditorOnly 属性，以及通知驱动的绑定模式不在本验证器范围内。

### MVVM 增强工具

UE 5.6–5.9 另提供 `GetMVVMViewDetails`、`ValidateMVVMBindingAdvanced`、`SetMVVMBinding`、`RemoveMVVMBinding`、`UpdateMVVMViewModelContext`、`RemoveMVVMViewModelContext`。先读取现有 Context、Binding 的 GUID 与 fingerprint，再用只读验证器检查完整路径。`SetMVVMBinding` 新建时省略 `BindingId`；更新时同时给出 `BindingId` 和当前 `ExpectedFingerprint`。`SourcePath`、`DestinationPath` 是按顺序列出字段名的非空数组，不能写成点分字符串。

```json
{"BlueprintPath":"/Game/UI/WBP_Inventory","SourceType":"ViewModel","SourceName":"InventoryViewModel","SourcePath":["Title"],"DestinationWidgetName":"TitleText","DestinationPath":["Text"],"BindingMode":"OneTime"}
```

增强工具支持 `OneTime`、`OneWay` 与原生 `TwoWay`。通知驱动模式需要实际 FieldNotify 描述符；`TwoWay` 两端还须可读可写、类型相同。在受支持的 UE 版本中，原生编译器不接受 **TwoWay 与转换函数同时使用**，因此工具会在写入前拒绝。单向绑定可用 `SourceToDestinationConversion` 指向已有、已加载、单参数的有效转换 `UFunction`；只填该字段，不提供反向转换。写工具会编译并在失败时尝试 Undo，但不保存资产。`RemoveMVVMBinding` 必填 `BindingId` 和 `ExpectedFingerprint`；更新或删除 Context 需精确 `ViewModelId` 与期望旧值。删除被绑定引用的 Context 时，`CascadeBindingIds` 必须恰好列出全部依赖 Binding ID，否则拒绝。最后按需要显式保存该 Widget Blueprint。

在 UE 5.7 中，手动 ViewModel Context 的 `OneWay` 绑定从 `Nested.Label` 指向文本控件的 `Text` 属性时，来源可从对象 A 变为 null，再恢复为对象 B：恢复时读取 B 的当前值，B 后续的 FieldNotify 继续更新界面，A 的通知不再更新界面。该行为仅限上述路径与配置；其他路径、项目设置和引擎版本的恢复行为不能据此推定。`GetUIFrameworkCapabilities.ModelViewViewModel.EnhancedModule.BindingLimits.DynamicObjectSourceNotifications` 返回当前引擎的 `EngineSupported`、`Reason` 和 `RequiresNativePathValidation`；机制受支持不表示所有路径与设置都已验证。

## 工具参数

| 工具 | 说明 | 参数 |
|------|------|------|
| `GetMVVMView` | 读取 Widget Blueprint 的 MVVM Context 与 Binding | 必填：`BlueprintPath`。 |
| `ValidateMVVMBinding` | 只读验证一个直接的 OneTime MVVM 属性关系 | 必填：`BlueprintPath`、`SourceType`、`SourceName`、`SourceProperty`、`DestinationWidgetName`、`DestinationProperty`、`BindingMode`。 |
| `AddMVVMViewModelContext` | 添加受支持的 MVVM ViewModel Context | 必填：`BlueprintPath`、`ViewModelClass`、`CreationType`。 |

| 工具 | 说明 | 参数 |
|------|------|------|
| `GetMVVMViewDetails` | 读取 Context、Binding 的详细信息及 fingerprint | 必填：`BlueprintPath`。 |
| `ValidateMVVMBindingAdvanced` | 只读预检完整属性路径、绑定模式与转换函数 | 必填：`BlueprintPath`、`SourceType`、`SourceName`、`SourcePath`、`DestinationWidgetName`、`DestinationPath`、`BindingMode`。可选：`SourceToDestinationConversion`。 |
| `SetMVVMBinding` | 新建或精确更新 MVVM Binding | 必填：`BlueprintPath`、`SourceType`、`SourceName`、`SourcePath`、`DestinationWidgetName`、`DestinationPath`、`BindingMode`。可选：`BindingId`、`ExpectedFingerprint`、`SourceToDestinationConversion`。 |
| `RemoveMVVMBinding` | 按 Binding ID 与预期 fingerprint 删除绑定 | 必填：`BlueprintPath`、`BindingId`、`ExpectedFingerprint`。 |
| `UpdateMVVMViewModelContext` | 按 GUID 更新既有 ViewModel Context | 必填：`BlueprintPath`、`ViewModelId`、`ExpectedName`、`ExpectedCreationType`。可选：`NewName`、`CreationType`。 |
| `RemoveMVVMViewModelContext` | 按 GUID 删除 Context 并精确处理依赖绑定 | 必填：`BlueprintPath`、`ViewModelId`、`ExpectedName`。可选：`CascadeBindingIds`。 |
