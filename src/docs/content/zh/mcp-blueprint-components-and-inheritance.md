---
title: 管理蓝图组件与附着层级
type: doc
slug: mcp-blueprint-components-and-inheritance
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
  slug: components-and-inheritance
  order: 10
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/components-and-inheritance/
lang: zh
translationKey: doc:mcp-blueprint:components-and-inheritance
---

## 组件与类默认值

组件查询使用 `ReadComponents`，外层必填 `BlueprintPath`、`Mode`、`Args`。`Mode=List` 的 `Args` 只接受 `Offset`、`MaxResults`，保留本地、原生和继承 SCS 列表的独立分页；`Mode=Properties` 还要求 `ComponentName`，可配对提供 `DeclaringBlueprintPath`、`ComponentGuid`。属性值使用 UE 文本，返回有界的父默认值比较和本地整条覆盖记录状态。

结构编辑使用 `ManageComponent`，外层必填 `BlueprintPath`、`Action`、`Args`。`Add` 的 `Args` 使用 `ComponentClass`、`ComponentName` 和可选 `ParentComponentName`；`Rename`、`Duplicate` 使用 `ComponentName`、`NewName`；`Reparent` 使用 `ComponentName`、`NewParentName`；`Remove`、`SetRoot` 使用 `ComponentName`。属性写入继续使用独立的 `SetComponentProperties`。

结构操作只编辑本地 SCS 组件。添加时指定组件类和唯一名称，附着父级必须是 SceneComponent；重命名更新原有成员引用，新名称须唯一。删除会提升子组件，有引用、无法安全恢复或未核定的派生蓝图时拒绝。重设父级不能形成循环，实际本地根组件改用 `SetRoot`；`SetRoot` 不能替换继承或原生根组件。复制保留模板属性和原父级，实际本地根组件不能复制。这些操作不自动保存。

添加、重命名、复制、重设父级、设置根组件、修改模板属性或删除组件前，先读取当前组件层级。类默认值工具读取或修改支持的 Blueprint 默认值，不会把实例值冒充为类默认值。

## `SetComponentProperties`：改 SCS 模板，不改实例

先用 `ReadComponents`（Mode=List）找到 `ComponentName`，用 `ReadComponents`（Mode=Properties）查看属性。把 `Properties` 作为“属性名 → UE 文本值”映射，例如 `RelativeLocation: \"(X=0,Y=0,Z=50)\"`。修改继承 SCS 组件时，还要复制成对的 `DeclaringBlueprintPath` 和 `ComponentGuid`。实际变化只在目标蓝图按需创建覆盖，祖先模板不是写入目标。

传入 `ResetProperties` 可从最近且已核验的父模板恢复指定属性，例如在继承组件身份参数中加入 `"ResetProperties":["RelativeLocation"]`。其他属性覆盖保留。恢复属性不等于要求删除整条覆盖记录；正常编译时，UE 可能剔除已经不再需要的记录。本地 SCS 模板不支持 Reset。

两个 setter 都支持 `bDryRun:true`，校验并预览 `Changes`，不创建事务、handler 或模板，不编译、不保存。`Properties` 与 `ResetProperties` 至少有一项非空；属性名不能重复，也不能同时出现在两处。原有只传 `Properties` 的调用仍可使用。继承编辑／Reset 路径不支持配置属性、实例化子对象、固定数组、原生默认子对象及不可继承编辑的模板。本地模板和 CDO 的 dry-run 也不支持配置属性与实例化子对象。`ComponentTags` 这类动态数组按一个完整属性使用 UE 文本值。

工具编辑目标默认值，不主动传播到已有后代默认值或已放置实例；UE 正常通知和编译仍可能产生编辑器自身的关联更新。关闭自动编译，或 Undo/Redo 使目标变脏后，应正常编译，再调用继承查询或编辑。工具不自动保存，需要落盘时另调 `MZSH_SaveAssets`。

## `ReadComponents`（Mode=Properties）：读取继承 SCS 模板

`ReadComponents`（Mode=List）返回独立分页的 `InheritedSCSComponents` 列表。每行给出声明蓝图 `DeclaringBlueprintPath`、`ComponentGuid`、组件 `Name`、有效 `TemplatePath` 和来源蓝图 `SourceBlueprintPath`；`TemplateSource` 为 `Declaration` 或 `Override`。读取子蓝图时复制该声明身份：

```json
{"BlueprintPath":"/Game/MyActorChild","Mode":"Properties","Args":{"ComponentName":"InheritedRoot","DeclaringBlueprintPath":"/Game/MyActorParent","ComponentGuid":"11111111-2222-3333-4444-555555555555"}}
```

GUID 使用 `ReadComponents`（Mode=List）实际返回的值。两个可选身份字段必须成对提供；不提供时仍读取本地 SCS 模板。继承读取要求已有编译成功的目标及一致的祖先链，返回最近已有覆盖或原始声明的有效值，并注明来源。缺少生成状态、GUID 歧义、owner／模板不一致时返回原因，需另行修复。查询不创建 CDO、handler 或覆盖模板。`SetComponentProperties` 使用相同的成对身份选择继承目标。

`PropertyMetadata` 返回有界的 `ParentDefaultValue`、`bDiffersFromParent`、`bCanReset` 和 Reset 不可用原因，`ParentTemplatePath` 标明比较来源。`bHasLocalOverrideRecord` 表示整条本地记录是否存在；属性值相等不能证明记录不存在。返回值不提供逐属性覆盖标记。
