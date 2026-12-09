---
title: 读取与修改类默认值和类设置
type: doc
slug: mcp-blueprint-class-defaults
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
  slug: class-defaults
  order: 11
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/class-defaults/
lang: zh
translationKey: doc:mcp-blueprint:class-defaults
---

## `SetClassDefaults`：改 CDO，可覆盖继承属性

使用 `GetClassDefaults` 找到可编辑且大小写敏感的反射属性名及 UE 文本值。`PropertyMetadata` 给出父值、差异、Reset 可用性和拒绝原因，`ParentDefaultPath` 标明来源。`SetClassDefaults` 可传 `Properties` 修改值，也可传 `ResetProperties` 从当前 CDO 原型恢复继承属性。只在目标蓝图声明、父类没有对应属性的字段不能这样恢复；Reset 不支持配置属性和实例化子对象。

例如 `{"BlueprintPath":"/Game/MyActorChild","ResetProperties":["InheritedNumber"],"bDryRun":true}` 可预览继承整数的恢复结果，检查后去掉 `bDryRun` 执行。集合和预览规则与[前述组件 setter](/zh/works/mcp-blueprint/docs/components-and-inheritance/)相同。CDO 修改为以后创建的目标类实例提供默认值，不主动更新已有后代默认值或已放置实例。修改后回读，按需编译，再单独保存。

## 读取蓝图类设置

普通蓝图可用 `GetBlueprintDetails` 与 `Target: {"Kind":"ClassSettings"}` 读取 12 项原生类设置。该 Target 只接受 `Kind`，不要附加成员名称或 GUID。每个字段返回原始值 `Current`、JSON 类型 `Type`、参数约束 `Schema`，以及 `Editable` 和 `Reason`。编辑前先检查这两个能力字段，原生属性限制和蓝图上下文可能使字段只读。`CoverageComplete` 保持 `false`。

以下十项支持通过 `ModifyClassSettings` 编辑：

| 字段 | 输入类型 | 用途 |
|------|----------|------|
| `DisplayName` | 字符串 | 蓝图显示名。 |
| `Description` | 字符串 | 蓝图描述。 |
| `Category` | 字符串 | 蓝图分类。 |
| `bRunConstructionScriptOnDrag` | 布尔值 | Actor 拖动时的构造脚本选项，仅适用于 Actor 蓝图。 |
| `bRunConstructionScriptInSequencer` | 布尔值 | Sequencer 中的构造脚本选项，仅适用于 Actor 蓝图。 |
| `HideCategories` | 字符串数组 | 类 Details 中要隐藏的分类；最多 1000 项，每项最多 1024 个字符。 |
| `ShouldCookPropertyGuidsValue` | `"No"`、`"Yes"` 或 `"Inherit"` | 蓝图属性 GUID 的 Cook 策略。 |
| `bGenerateAbstractClass` | 布尔值 | 是否生成抽象类；更改前必须没有相关非 CDO 实例。 |
| `bDeprecate` | 布尔值 | 是否弃用蓝图；受父类、子类声明及现存实例限制。 |
| `CompileMode` | `"Default"`、`"Development"` 或 `"FinalRelease"` | 原生编译模式；须启用编辑器设置 `bAllowExplicitImpureNodeDisabling`，工具不会修改该设置。 |

`bGenerateConstClass` 和 `BlueprintNamespace` 返回实际值及只读原因。`NamespaceInventory` 另给出原始 `BlueprintNamespace`、排序后的 `ImportedNamespaces`，以及按当前默认设置推导的 `ResolvedNamespace`、`DefaultImports` 和 `ExplicitNonDefaultImports`；推导值不代表已打开蓝图编辑器的实际导入上下文。Namespace 和 Imports 暂不支持写入。父类和接口分别使用 `ReparentBlueprint`、`ManageInterface`（Action=Add） 与 `ManageInterface`（Action=Remove）。

请求包含抽象类、弃用或编译模式时，必须使用精确路径，且目标已加载。实际更改还要求完整依赖已经加载且就绪；循环依赖、未加载的相关蓝图或预检后发生的身份变化会阻止写入。抽象类和弃用变更会拒绝相关非 CDO 实例，包括派生实例、模板及 Skeleton／关联旧生成类的实例。父类已弃用时不能修改子类的弃用选项；如果编译会把未请求修改的子蓝图自身弃用值从 false 写成 true，整次请求也会被拒绝。

查询默认允许加载目标资产。需要避免入口加载时，传入 `bRequireLoaded: true`，并使用完整长包路径或蓝图对象路径。目标必须已经加载且就绪；短名称、模糊匹配和未加载目标会被拒绝。对已加载的类设置，查询本身不编译、不创建 CDO，也不读取实例默认值。例如，资产已经加载时可调用：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","Target":{"Kind":"ClassSettings"},"bRequireLoaded":true}
```

调用 `ModifyClassSettings` 时直接传入 `BlueprintPath` 和至少一个可编辑字段，不需要 `Target`。省略字段保留原值；空字符串或空数组清除对应内容，空格和换行按原样保存。布尔字段只接受 JSON `true` 或 `false`。未知字段、错误类型或任何不可编辑字段都会拒绝整次请求，不会只应用其中的有效字段。

传入 `bDryRun: true` 可预览拟更改的字段和输入值，不应用属性更改、不创建写入事务、不主动编译。仅包含原七项字段的预览仍可能加载目标；包含抽象类、弃用或编译模式的请求会拒绝未加载目标。响应中的 `bWouldChange` 表示是否会产生更改，`ChangedFields` 列出差异字段。下面的示例适用于 Actor 蓝图：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","bDryRun":true,"DisplayName":"Signal Receiver","bRunConstructionScriptOnDrag":false,"HideCategories":["Rendering","Input"],"ShouldCookPropertyGuidsValue":"Inherit"}
```

确认预览后，将 `bDryRun` 设为 `false` 或省略它，再提交同一组字段。相同值请求不创建事务或编译。实际更改会编译蓝图，但不保存资产；需要持久化时调用 `MZSH_SaveAssets`。

原生 Undo／Redo 会恢复蓝图声明值。显示名和隐藏分类等生成类元数据在下一次编译时重建；需要检查这些派生结果时，先编译蓝图。
