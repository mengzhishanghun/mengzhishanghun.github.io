---
title: MCPUMG
description: 通过 MCP 让 AI 创建与编辑 Unreal Engine 的 UMG 界面，支持控件树、布局、样式、动画、资源导入与截图。
type: work
slug: mcp-umg
categoryId: ue-plugins
categoryName: UE插件
categoryOrder: 0
order: 23
workInfo:
  channels:
    - kind: sale
      href: https://www.fab.com/listings/e26d49f9-ae57-41ff-bc57-0a3cd7e63f4e
    - kind: docs
      href: /zh/works/mcp-umg/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - Widget 树、属性与动画
  - MCP 系列
coverAlt: MCPUMG封面
websiteCoverUrl: /media/covers/works/mcp-umg-20261101.webp
lang: zh
translationKey: mcp-umg
---

## 作品简介

MCPUMG 是一款 Unreal Engine 编辑器插件。启用后，它在本机提供 MCP 服务，兼容 MCP 的 AI 客户端可以按你的自然语言要求搭建和修改项目里的 UMG 界面。

你可以让 AI 创建 Widget 蓝图、摆放控件、调整布局和样式、制作动画、给按钮接上事件，改完后截图核对效果；也可以让它检查正在运行的界面，读取控件状态、布局溢出和点击命中路径。大多数编辑走 UE 原生事务，可以撤销。编辑只把资产标为已修改，不会自动保存，什么时候保存由你决定。

演示视频及截图中的界面由 AI 通过 MCPUMG 搭建，蓝图逻辑通过 MCPBlueprint 编排，图片素材由 GPT 生成；画面录自 Unreal Engine 编辑器和实际运行效果。

[安装并连接 MCPUMG](/zh/works/mcp-umg/docs/connect/) · [快速上手](/zh/works/mcp-umg/docs/quick-start/)

## 主要功能

UMG 工具在 UE 5.2–5.5 共 46 个，UE 5.6–5.9 共 74 个，另有 11 个与同系列插件共用的 `MZSH_` 通用工具。实际可用的工具和参数以编辑器会话的 `tools/list` 为准。

### 搭建控件树

创建 Widget 蓝图，添加、移动、包裹、复制、改名和删除控件，读取完整控件树。UE 5.6–5.9 还能编辑继承蓝图，一次提交控件树批量补丁，或按参考图搭出界面骨架。

[查看控件树文档](/zh/works/mcp-umg/docs/layout/) · [查看参考图搭建文档](/zh/works/mcp-umg/docs/image-to-umg/)

### 属性、布局、样式与主题

修改控件属性、插槽布局和焦点导航，统一设置按钮、文本、进度条等常用控件的样式，导出和套用主题，按规则批量修改属性。图片和字体可以直接导入为 UI 资源。

[查看属性与布局文档](/zh/works/mcp-umg/docs/properties-layout/) · [查看样式文档](/zh/works/mcp-umg/docs/widget-styles/) · [查看主题文档](/zh/works/mcp-umg/docs/widget-themes/) · [查看资源导入文档](/zh/works/mcp-umg/docs/import-ui-fonts/)

### 动画、事件与绑定

创建动画，添加轨道和关键帧，调整播放区间；给按钮等控件接上事件动作，配置属性绑定。

[查看动画文档](/zh/works/mcp-umg/docs/animation/) · [查看事件与绑定文档](/zh/works/mcp-umg/docs/events-navigation-animation/)

### 组件复用

UE 5.6–5.9 可以配置 Named Slot 和嵌套控件，把一段控件树提取成可复用的组件。

[查看组件文档](/zh/works/mcp-umg/docs/components-styles/) · [查看组件提取文档](/zh/works/mcp-umg/docs/component-extraction/)

### 截图、预览与运行检查

截取设计界面或运行中的界面，比较两张截图；检查布局溢出、点击命中路径，读取运行中控件的实时状态。UE 5.6–5.9 还能生成多状态预览矩阵、向运行界面发送输入，并采样 Slate CPU 和捕获 Trace。

[查看临时预览文档](/zh/works/mcp-umg/docs/preview-runtime/) · [查看多状态预览文档](/zh/works/mcp-umg/docs/state-preview/) · [查看截图文档](/zh/works/mcp-umg/docs/screenshots/) · [查看结构诊断文档](/zh/works/mcp-umg/docs/layout-inspection/) · [查看运行时交互文档](/zh/works/mcp-umg/docs/runtime-diagnostics/) · [查看性能诊断文档](/zh/works/mcp-umg/docs/widget-performance/)

### CommonUI 与 MVVM

UE 5.6–5.9 可以配置 CommonUI 控件并控制运行中的实例，读取 MVVM 的 Context、添加 ViewModel、编辑和预检 Binding。

[查看 CommonUI 文档](/zh/works/mcp-umg/docs/commonui/) · [查看 MVVM 文档](/zh/works/mcp-umg/docs/mvvm/)

## 实际效果

主菜单样式示例：标题、背景与圆角按钮的组合样式。

![主菜单样式示例](/media-occurrence/work%3Amcp-umg%3Amedia%3A1)

同一个 `StartButton` 的禁用状态预览，按钮和文字一起变灰：

![StartButton 禁用状态](/media-occurrence/work%3Amcp-umg%3Amedia%3A2)

## 功能与 UE 版本

| 功能 | 简介 | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 | UE 5.9 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 统一连接与实例发现 | 汇总同一编辑器的工具，发现并选择多个编辑器实例。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 蓝图资产查询 | 按目录列出 Widget 蓝图资产，不加载蓝图。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 基础蓝图与控件树 | 创建和编辑独立、原生父类的 Widget 蓝图。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 继承蓝图与高级树补丁 | 编辑继承蓝图，批量应用控件树补丁。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| 属性、布局与导航 | 编辑基础控件属性、插槽布局与导航。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 样式、主题与批量修改 | 配置基础样式、复用已加载资源并批量修改属性。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 组件复用 | 配置命名插槽、嵌套控件与组件提取。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| 动画与关键帧 | 编辑独立蓝图的动画、轨道、关键帧和播放区间。UE5.4、UE5.5 上同一动画不能同时有 Enum 轨道和原始 uint8 轨道（引擎播放该组合会崩溃，创建时被拒绝）。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 事件与属性绑定 | 配置独立蓝图的事件动作和控件属性绑定。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| UI 资源导入 | 导入图片、字体，并用 `MZSH_SaveAssets` 保存 UI 资产。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 基础截图与图像比较 | 截取独立蓝图或已有运行界面，并比较图像。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 多状态预览 | 采样动画与不同状态，生成预览截图矩阵。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| 运行实例读取 | 列出已有运行实例，读取控件的实时状态。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 运行时界面交互 | 向已有界面发送输入，控制列表与下拉框。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| 布局与缓存命中读取 | 读取设计元数据，检查已有界面的布局与缓存命中路径。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 控件树复杂度诊断 | 统计控件类型、数量和层级。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| Slate CPU 与 Trace | 采样控件 CPU 事件并捕获原生 Trace。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| CommonUI 适配 | 配置既有控件并控制运行中实例。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| MVVM 基础适配 | 读取 Context，添加 ViewModel 并预检绑定。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |
| MVVM 增强 | 编辑 Context 与支持的 Binding 路径；MCPUMGMVVM 模块随插件发布。 | — | — | — | — | ✅ | ✅ | ✅ | ✅ |

UE 5.2–5.5 只编辑通过安全检查的独立、原生父类 Widget 蓝图，继承、蓝图控件嵌套、用户定义结构体和互相引用会被拒绝，详见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

## 使用流程

1. **连接 AI 客户端。** 安装匹配引擎版本的插件，把 MCP 地址交给客户端。
2. **读取并定位目标。** 列出 Widget 蓝图，读取控件树和属性，确定要改的控件。
3. **修改并截图核对。** 让 AI 增改控件、样式、动画或事件，截图对比效果，有问题再调整。
4. **编译与保存。** 在编辑器里检查结果，用 `MZSH_SaveAssets` 保存需要保留的改动。

## 安装与连接

安装：插件发售后，通过 Epic Games 启动器将 MCPUMG 安装到匹配的 Unreal Engine 版本。

启用：重启编辑器后，插件默认启用并启动本机 MCP 服务，不需要在项目里添加插件声明。统一入口为 `http://127.0.0.1:8760/mcp`，汇总同一编辑器中已启动的同系列插件工具，UMG 工具使用 `UMG_` 前缀；只连接本插件时用 `http://127.0.0.1:8760/mcp/umg`，工具保留原名。配置端口被占用时，服务自动尝试后续 19 个端口，不改写配置。实际端口见日志、设置页的只读状态或汇总工具 `MZSH_ListInstances`，实例记录位于 `%LOCALAPPDATA%\MZSH\MCP\Instances`。多个编辑器可同时运行；连接发现结果中的目标地址后，重新 initialize 并核对工程、PID 和会话。

两个入口都提供 11 个同系列插件共用的 `MZSH_` 通用工具（`MZSH_SaveAssets`、`MZSH_OpenAsset`、`MZSH_CloseAsset`、`MZSH_Undo`、`MZSH_Redo`、`MZSH_CaptureWidget`、`MZSH_CompareImages`、`MZSH_CaptureViewport`、`MZSH_CaptureEditor`、`MZSH_CaptureGraph`、`MZSH_CaptureThumbnail`），名称不加 `UMG_` 前缀：保存用 `MZSH_SaveAssets`，设计截图用 `MZSH_CaptureWidget`，图像比较用 `MZSH_CompareImages`。UE 5.2–5.5 上 `MZSH_CaptureWidget` 对继承或有蓝图依赖的 Widget Blueprint 会拒绝。

平台：模块在 `.uplugin` 中声明 Win64、Mac、Linux 三个 Editor 平台。目前只在 Windows 上完成构建和运行验证，macOS 与 Linux 已声明、未实测。

## 支持

如有问题或反馈，请使用[统一联系页面](https://mzsh.me/contact/)。
