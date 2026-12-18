---
title: 版本与安全边界
type: doc
slug: mcp-umg-version-safety
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
docPage:
  work: mcp-umg
  group: reference
  slug: version-safety
  order: 1
lang: zh
translationKey: doc:mcp-umg:version-safety
---

本教程对应 `0.1.0` 版。以运行中编辑器返回的工具列表和操作错误为准，不能只看目录里的文件或文档判断已加载功能。插件模块声明 Windows、macOS 和 Linux，macOS 与 Linux 尚未验证。

## UE 5.2–5.5 的基础功能

旧版不是仅查询模式。以下入口已开放，但蓝图内容读取、创建、修改、编译、保存与截图仍须符合各自的安全条件。

| 功能 | 工具 |
|---|---|
| 资产与能力查询 | `ListWidgetBlueprints`、`SearchWidgetClasses`、`GetUIDesignCapabilities`、`GetUIFrameworkCapabilities` |
| 基础蓝图与控件树 | `CreateWidgetBlueprint`、`GetWidgetTree`、`AddWidget`、`RemoveWidget`、`RenameWidget`、`ReparentWidget`、`DuplicateWidget`、`WrapWidget`、`SetWidgetBlueprintSettings`、`ExportWidgetSpec` |
| 属性、布局与导航 | `GetWidgetProperties`、`SetWidgetProperties`、`SetSlotProperties`、`SetWidgetLayout`、`GetWidgetNavigation`、`SetWidgetNavigation` |
| 样式、主题与批量修改 | `SetWidgetStyle`、`ApplyWidgetTheme`、`ExportWidgetTheme`、`BatchSetWidgetProperties` |
| 动画 | `CreateAnimation`、`ListAnimations`、`GetAnimationDetail`、`AddAnimationTrack`、`SetAnimationKeys`、`EditAnimationKeys`、`RemoveAnimationTrack`、`DeleteAnimation`、`DuplicateAnimation`、`RenameAnimation`、`SetAnimationPlaybackRange` |
| 事件与绑定 | `BindWidgetEvent`、`UnbindWidgetEvent`、`AddEventActions`、`SetPropertyBinding` |
| 素材导入 | `ImportUITexture`、`ImportUIFont` |
| 运行截图与基础读取 | `CaptureRuntimeWidgetScreenshot`、`InspectWidgetLayout`、`InspectWidgetHitTest`、`ListRuntimeWidgets`、`InspectWidgetRuntime` |

查询能力或导出规格不表示对应高级写工具在旧版可用。基础读取也不发送运行时输入；`InteractWithWidget`、列表及下拉框控制仍需要 UE 5.6–5.9。

## 蓝图适用条件

UE 5.2–5.5 的基础编辑面向独立、原生父类 Widget Blueprint，例如以 `/Script/UMG.UserWidget` 为父类、仅含原生 UMG 控件的独立界面。

- 不能使用蓝图父类、蓝图派生类或嵌套的蓝图控件类。
- 与其他蓝图的引用、反向引用或用户定义结构体依赖会触发保护；可用性不能只看目标的父类。保护按操作分级：
  - 动画类工具（创建、删除、复制、重命名动画，添加、移除轨道，设置与编辑关键帧，修改播放范围）与控件结构编辑同级：已加载的单向类型引用（例如变量类型指向另一个 WBP 的类、被 PlayerController 单向硬引用）不再拦截；继承、蓝图控件嵌套、用户定义结构体和互相引用仍拒绝。这类编辑完成后不会触发蓝图编译，结果里的编译状态为 `Skipped`，需要再用 MCPBlueprint 的 `CompileBlueprint` 编译保存。
  - `SetWidgetNavigation`（非 `dryRun`）按值修改处理，只要求没有已加载的派生蓝图。
  - `SetWidgetProperties` 修改 `bIsVariable` 会增删生成类的成员，与控件结构编辑同级：单向引用不拦截，继承、蓝图控件嵌套、用户定义结构体和互相引用仍拒绝。改动生效后若编译不安全会跳过编译，`CompileStatus` 为 `Skipped`，改动已在内存中，不要重复执行，用 MCPBlueprint 的 `CompileBlueprint` 或在编辑器里编译后再保存。修改其他属性仍按值修改处理。
  - `RenameWidget` 仍要求没有任何依赖关系的蓝图：5.2–5.5 的重命名不替换变量引用，放宽有数据风险。
  - 图表中使用引擎自带宏库（`/Engine/` 下的宏库，如 StandardMacros 的 ForEachLoop、ForLoop）的宏实例节点不再算蓝图依赖；项目内的宏库仍会拦截结构编辑。
  - 从图表删除的节点在垃圾回收前仍留在内存中，不再被当作引用关系；被拒绝时，错误信息会带出造成拦截的对象路径或依赖方蓝图路径。
- 尚未加载的资产须先通过包版本、父类和依赖检查；无法确认这些条件时会在加载前拒绝。高版本保存的资产不能因此在低版本打开。
- 资产正在索引、加载、编译，或类与模板状态尚未就绪时，先等对应编辑器操作完成，再按错误提示处理。
- 已加载不等于可以编辑或编译；加载资产不能解除继承与依赖限制。针对内容读取的 `dryRun` 也不是绕过加载检查的方式。

`ListWidgetBlueprints` 只列出资产元数据，不加载蓝图。需要处理继承、组件或复杂依赖时，请使用 UE 5.6–5.9，并通过版本控制分支隔离引擎升级，不把高版保存的资产覆盖回低版工程。

## 旧版资源与属性

结构化样式、主题和直接对象引用只使用已加载、就绪且类型匹配的受支持资源。顶层文本按字面字符串写入；含对象引用或本地化文本的复合属性文本不受支持。具体写法见[路径、属性与保存约定](/zh/works/mcp-umg/docs/editing-saving/)。

UE 5.4 和 UE 5.5 的动画限制：同一动画里不能同时有 Enum 轨道和原始 `uint8` 轨道，`AddAnimationTrack` 会拒绝形成这种组合（详见[动画与关键帧](/zh/works/mcp-umg/docs/animation/)）。

新纹理和字体可以导入；保存和设计截图改用公共工具 `MZSH_SaveAssets`、`MZSH_CaptureWidget`，它们按路径载入资产，不再因“尚未加载”而拒绝。UE 5.2–5.5 上 `MZSH_CaptureWidget` 仍会先做上面的蓝图适用条件检查，继承或有依赖的蓝图会被拒绝。纹理覆盖要求当前版本标识，尚未加载的已有目标不会被当作新资产覆盖。步骤见[UI 资源导入](/zh/works/mcp-umg/docs/import-ui-fonts/)。

## UE 5.6–5.9 的高级功能

以下功能需要 UE 5.6–5.9，并仍受对应功能自身的前置条件限制：

- 继承蓝图、`ApplyWidgetTreePatch` 的正式执行与 `dryRun`。
- Named Slot、嵌套实例编辑、列表条目类配置与组件提取；仅复制来源也不例外。
- `CaptureWidgetPreview` 与 `CaptureWidgetPreviewMatrix`，包括动画时间采样。
- 运行时输入、列表与下拉框控制，以及操作查询、取消。
- `InspectWidgetPerformance`、Slate CPU 采样与 Trace。
- CommonUI 配置及控制、MVVM 基础与增强操作；仍需相应原生插件。

这些限制不会改变 UE 自身的 Undo/Redo 行为，也不会修复已经损坏的编辑器会话。
