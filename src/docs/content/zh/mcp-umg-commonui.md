---
title: 配置 CommonUI 控件与输入
type: doc
slug: mcp-umg-commonui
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
  slug: commonui
  order: 14
lang: zh
translationKey: doc:mcp-umg:commonui
---

CommonUI 与 MVVM 的配置、绑定与运行控制需要 UE 5.6–5.8。`GetUIFrameworkCapabilities` 在 UE 5.2–5.8 可查询能力；查询入口可见不表示低版本开放这些配置或控制操作。各项功能的使用条件见对应章节。

## 使用步骤

1. 告诉 AI 要使用的框架和 WBP 路径，先查询当前能力，不自动启用项目插件。
2. 配置设计态字段时先预检；运行控制先读取实际实例。MVVM 增强操作先读取准确 GUID 与旧值。
3. 明确修改范围后执行，设计态资产另行保存。配置输入引用不代表完整输入链已经可用。

> 请只查询当前 CommonUI、原生 MVVM 和 MVVM 增强模块状态，说明哪些操作可用。不要启用插件、修改资产或控制运行实例。

MCPUMG 可在项目已经启用 CommonUI 或 ModelViewViewModel（MVVM）时使用对应工具。先调用 `GetUIFrameworkCapabilities` 查看每个框架的状态：`NotInstalled`、`InstalledDisabled`、`EnabledNotLoaded` 或 `Available`。该查询不会改变项目、模块或资产状态。

若要使用可选框架，请由项目负责人按项目需要手动启用插件并重启编辑器；MCPUMG 不会代为启用插件或加载已禁用模块。

`GetUIFrameworkCapabilities.ModelViewViewModel.State` 只描述原生 MVVM；`EnhancedModule.OptInModuleDeclared`、`ModuleLoaded`、`CanWriteBindingsNow` 与 `AvailabilityReason` 才描述 `MCPUMGMVVM` 增强模块。基础版即使原生 MVVM 状态为 `Available`，也不提供完整 Binding 写入。`MCPUMGMVVM` Editor 模块随插件发布，MCPUMG 的插件描述文件声明了它和引擎自带的 `ModelViewViewModel` 插件依赖，启用 MCPUMG 时一并启用；6 个增强工具只在 UE 5.6–5.8 注册。以运行中编辑器的 `tools/list` 为准。

## CommonUI

`ConfigureCommonUIWidget` 只修改指定 Widget Blueprint 树里的现有实例。参数为 `BlueprintPath`、`WidgetName`、`Properties`，可选 `dryRun` 可在不修改资产前检查完整请求。

```json
{
  "BlueprintPath": "/Game/UI/WBP_Menu",
  "WidgetName": "ConfirmButton",
  "Properties": {"bIsLocked": "True"},
  "dryRun": true
}
```

支持的控件及字段范围如下：

| 控件 | 可配置内容 |
| --- | --- |
| CommonButtonBase | Style、锁定/选择/切换行为、点击/触摸/按键方式和传统 TriggeringInputAction |
| CommonActivatableWidget | Back、自动激活、焦点/模态，以及激活/停用可见性 |
| CommonTextBlock | Style、ScrollStyle、MobileFontSizeMultiplier |

工具只接受通过控件家族白名单、编辑条件和可编辑性检查的字段；不会调用 CommonUI 函数、修改 Style 默认对象、配置 Enhanced Input、启用插件或自动保存。

`ConfigureCommonUIInput` 可对现有 CommonUI Widget 的白名单输入字段做 `dryRun`，再写入既有持久资产引用。按控件类型，支持 `CommonButtonBase.TriggeringEnhancedInputAction`、`CommonActivatableWidget.InputMapping`/`InputMappingPriority`，以及 `CommonActionWidget.EnhancedInputAction`/`InputActions`；参数为 `BlueprintPath`、`WidgetName`、非空 `Properties` 和可选 `dryRun`。它只校验字段与资产引用，返回的 `InputChainStatus: NotVerifiedByAssetConfiguration` 不表示整条输入链已经可用。

运行时用 `ListRuntimeWidgets` 取得令牌后，`InspectCommonUI` 可读取实例或指定 `WidgetName`；`ControlCommonUI` 的 `Action` 可为 `Activate`、`Deactivate`、`Push`、`Remove`。`Push` 需要容器 `WidgetName` 与已编译的 `WidgetClassPath`；`Remove` 使用当前堆叠目标的 `TargetToken`。操作现有实例，不会保存 Widget Blueprint；参见[运行时交互与诊断](/zh/works/mcp-umg/docs/runtime-diagnostics/)。

## 工具参数

| 工具 | 说明 | 参数 |
|------|------|------|
| `GetUIFrameworkCapabilities` | 读取可用的 CommonUI 与 MVVM 操作 | 无必填参数。 |
| `ConfigureCommonUIWidget` | 配置一个受支持的既有 CommonUI Widget 实例 | 必填：`BlueprintPath`、`WidgetName`、`Properties`。可选：`dryRun`。 |
| `InspectCommonUI` | 检查运行中的 CommonUI Widget | 必填：`RuntimeInstanceToken`。可选：`WidgetName`。 |
| `ControlCommonUI` | 激活、停用、压入或移除受支持的运行中 CommonUI Widget | 必填：`RuntimeInstanceToken`、`Action`。可选：`WidgetName`、`WidgetClassPath`、`TargetToken`。 |
| `ConfigureCommonUIInput` | 配置白名单内既有 CommonUI 输入资产引用 | 必填：`BlueprintPath`、`WidgetName`、`Properties`。可选：`dryRun`。 |
