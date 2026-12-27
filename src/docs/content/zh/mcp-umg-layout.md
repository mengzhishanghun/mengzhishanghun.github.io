---
title: 编辑 Widget 树
type: doc
slug: mcp-umg-layout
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
  slug: layout
  order: 1
lang: zh
translationKey: doc:mcp-umg:layout
description: 用 MCPUMG 创建、查询和重组 Widget Blueprint 控件树。基础功能支持 UE 5.2–5.9，继承蓝图和批量修改控件树需要 UE 5.6–5.9。
---

创建、查询和重组控件树。

**支持版本**：基础蓝图与控件树支持 UE 5.2–5.9；继承蓝图与 `ApplyWidgetTreePatch` 需要 UE 5.6–5.9。

UE 5.2–5.5 仅支持通过安全检查的独立、原生父类 Widget Blueprint；继承、蓝图依赖等限制见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

**特殊说明**：`ExportWidgetSpec` 可在 UE 5.2–5.9 导出符合版本条件的蓝图；Widget Spec 的 dry-run、整树或增量 Patch 需要 UE 5.6–5.9。保存时只处理目标 Widget Blueprint，不执行 Save All。详见[参考图到 UMG](/zh/works/mcp-umg/docs/image-to-umg/)。

**使用步骤**

1. 告诉 AI 已有 WBP 路径，或要创建的新路径；先读取当前树和可用控件类。
2. 描述目标层级、控件名称、父容器，以及重组时需要保留的子树和布局。
3. 查看修改后的层级与截图，再保存目标 WBP。整树或增量 Patch 先导出 Widget Spec 并预检。

> 请读取 /Game/UI/WBP_Menu 的控件树，在根容器下添加 StartButton 按钮，再在按钮里添加 StartLabel 文本。名称已存在时先展示现状，不要重复创建或覆盖。

**操作结果**：目标 WBP 中出现新控件或更新后的层级，保存成功后写入资产文件。

| 工具 | 说明 | 参数 |
|------|------|------|
| `ListWidgetBlueprints` | 列出 Widget Blueprint（便捷入口） | 无必填参数。可选：`PathFilter`、`MaxResults`。 |
| `GetWidgetTree` | 获取 Widget 树结构 | 必填：`BlueprintPath`。可选：`Offset`、`MaxItems`。 |
| `SearchWidgetClasses` | 搜索可用的 Widget 类 | 无必填参数。可选：`Query`、`MaxResults`。 |
| `AddWidget` | 添加 Widget | 必填：`BlueprintPath`、`WidgetClass`、`WidgetName`。可选：`ParentName`、`InsertIndex`、`bIsVariable`。 |
| `RemoveWidget` | 删除 Widget | 必填：`BlueprintPath`、`WidgetName`。 |
| `RenameWidget` | 重命名 Widget 并更新相关绑定 | 必填：`BlueprintPath`、`WidgetName`、`NewName`。 |
| `ReparentWidget` | 将 Widget 移动到新的父级 | 必填：`BlueprintPath`、`WidgetName`、`NewParentName`。可选：`InsertIndex`。 |
| `DuplicateWidget` | 复制 Widget 子树 | 必填：`BlueprintPath`、`WidgetName`。可选：`NewName`、`InsertIndex`。 |
| `WrapWidget` | 使用新的父容器包裹 Widget | 必填：`BlueprintPath`、`WidgetName`、`WrapperClass`。可选：`WrapperName`。 |
| `CreateWidgetBlueprint` | 创建 Widget Blueprint | 必填：`AssetPath`。可选：`ParentClass`、`RootWidgetClass`。 |
| `SetWidgetBlueprintSettings` | 设置 Widget Blueprint 配置 | 必填：`BlueprintPath`。可选：`DesignWidth`、`DesignHeight`、`ParentClass`、`PaletteCategory`。 |
| `GetUIDesignCapabilities` | 获取图片到 UMG 规格版本、操作和安全限制 | 无必填参数。 |
| `ExportWidgetSpec` | 导出稳定的 Widget 结构规格、revision 与 fingerprint | 必填：`BlueprintPath`。 |
| `ApplyWidgetTreePatch` | dry-run 或原子应用 Widget Spec v1 的整树/增量 Patch | 必填：`BlueprintPath`、`schemaVersion`、`expectedRevision`、`expectedFingerprint`、`dryRun`、`requestId`、`inputHash`、`operations`。 |

ListWidgetBlueprints 的 MaxResults 默认 100，超过结果上限时可缩小 PathFilter 或增加数量，它不提供 Offset 分页。GetWidgetTree 默认每页 200、最多 500 个控件；GetWidgetProperties 也使用默认 200、最多 500 的分页。SearchWidgetClasses 的 Query 可为空，MaxResults 默认 100。

CreateWidgetBlueprint 默认使用 UserWidget 父类和 CanvasPanel 根容器，实际根名称以返回值为准。AddWidget 的 bIsVariable 默认 true；只有空树可省略 ParentName。Button/Border 等单子容器只能接收一个直接子控件。ReparentWidget 的新父级与当前相同时表示重排；换父级只保留新 Slot 支持的同名布局字段，不能移动根。DuplicateWidget 不能复制根；WrapWidget 可以包裹根并转移外层布局。SetWidgetBlueprintSettings 至少提供一项设置；设计宽高为非负有限数字，0 跟随期望尺寸。普通树操作和 Patch 的依赖处理不同，不能将 RemoveWidget 的引用清理能力理解为 Patch 允许删除任意被引用节点。

## 运行时生成控件：用软加载类加接口消息代替 Expose on Spawn

Widget 蓝图在运行时由别的蓝图生成时（例如列表里逐张生成卡片），Blueprint 的 CreateWidget 只有在 Class 引脚是常量硬类时，才会展开 Expose on Spawn 变量引脚。软加载得到的 UserWidget 类没有这些引脚。若为了拿到引脚而让生成方硬引用卡片蓝图，卡片会多出引用者，结构编辑、动画和部分工具会因此被拦（见 [版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)）。

推荐的做法：

1. 新建一个蓝图接口（例如 `BPI_ShipCard`，含 `SetupCard` 函数），把需要传入的数据设为函数参数。
2. 卡片 Widget 蓝图实现该接口，在函数里写入自己的变量和控件。
3. 生成方通过软类引用加载类，调用 CreateWidget（类型为 UserWidget），再向它发送接口消息 `SetupCard`，最后 AddChild。

这样卡片蓝图没有引用者，生成方只依赖接口。如果列表控件使用 `EntryWidgetClass`，可用 `SetWidgetProperties` 直接把已编译、已保存的 Widget 蓝图生成类（`/Game/…/WBP_Entry.WBP_Entry_C`）写入；条目蓝图有未保存修改，或其依赖链又引用了列表所在蓝图时会被拒绝。
