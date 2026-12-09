---
title: MCPBlueprint
description: 通过 MCP 连接 AI 工具，编辑 Unreal Engine 蓝图、管理成员与组件，并获取编译反馈。
type: work
slug: mcp-blueprint
categoryId: ue-plugins
categoryName: UE插件
categoryOrder: 0
order: 18
status: 在售
workInfo:
  channels:
    - kind: sale
      href: https://www.fab.com/listings/22073900-edb6-456b-b840-753db7205713
    - kind: docs
      href: /zh/works/mcp-blueprint/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - 蓝图发现、编辑与编译反馈
  - MCP 系列
docIds:
  - mcp-blueprint-connect
  - mcp-blueprint-workflow
  - mcp-blueprint-asset-lifecycle
  - mcp-blueprint-graphs
  - mcp-blueprint-graph-screenshots
  - mcp-blueprint-variables
  - mcp-blueprint-members-and-types
  - mcp-blueprint-events-dispatchers
  - mcp-blueprint-interfaces
  - mcp-blueprint-user-defined-structs
  - mcp-blueprint-user-defined-enums
  - mcp-blueprint-components-and-inheritance
  - mcp-blueprint-class-defaults
  - mcp-blueprint-class-inheritance
  - mcp-blueprint-timelines
  - mcp-blueprint-macros
  - mcp-blueprint-find-references
  - mcp-blueprint-tool-reference
  - mcp-blueprint-limits-troubleshooting
coverAlt: MCPBlueprint封面
websiteCoverUrl: /media/covers/works/mcp-blueprint-20261101.webp
lang: zh
translationKey: mcp-blueprint
---

## 作品简介

MCPBlueprint 是一款 Unreal Engine 编辑器插件。启用后，它在本机提供 MCP 服务，兼容 MCP 的 AI 客户端可以按你的自然语言要求读取和修改项目里的蓝图。

你可以让 AI 查找蓝图、理解图表结构、创建节点和连线，维护变量、函数、宏、事件、分发器、接口、Timeline、组件、结构体和枚举；改完后编译并读取带节点定位的错误和警告，再整理布局、添加注释框，截图核对结果。大多数编辑走 UE 原生事务，可以撤销。普通编辑只把资产标为已修改，不会自动保存，什么时候保存由你决定。

演示视频中的小游戏由 AI 通过 MCPBlueprint 编排蓝图逻辑，画面来自 Unreal Engine 实际运行效果。

[安装并连接 MCPBlueprint](/zh/works/mcp-blueprint/docs/connect/) · [在 Fab 购买](https://www.fab.com/listings/22073900-edb6-456b-b840-753db7205713)

## 主要功能

当前版本提供 39 个蓝图工具，另有 11 个与同系列插件共用的 `MZSH_` 通用工具。实际可用的工具和参数以编辑器会话的 `tools/list` 为准。

### 查找与管理蓝图资产

按路径查找蓝图，读取父类、图表、变量、组件和接口概览。可以创建普通蓝图、函数库和宏库，复制、改名、删除和重载资产，打开或关闭蓝图编辑器，编译并读取结构化诊断。磁盘重载和删除有额外的影响检查与批准要求。

[查看资产管理文档](/zh/works/mcp-blueprint/docs/asset-lifecycle/)

### 编辑节点、连线与图表布局

读取图表中的节点、Pin、连线和位置，搜索当前可创建的节点，再批量增删节点、连线、断线，设置未连接输入 Pin 的默认值。整理图表时可以选择 `Balanced`、`Straight`、`Compact` 或 `Flow` 布局，`Flow` 还能给每个事件区域套上注释框。截图工具可以截取全图、聚焦节点或指定区域。

[查看图表编辑文档](/zh/works/mcp-blueprint/docs/graphs/) · [查看图表截图文档](/zh/works/mcp-blueprint/docs/graph-screenshots/)

### 管理变量、函数与宏

添加、修改和删除成员变量与函数局部变量，调整类型、默认值、分类、提示文字等声明属性。创建、改名和删除函数，增删或修改函数参数；涉及调用点时先分析影响，再按要求批准。宏可以在普通蓝图或宏库中创建、修改、改名和删除。

[查看变量文档](/zh/works/mcp-blueprint/docs/variables/) · [查看函数文档](/zh/works/mcp-blueprint/docs/members-and-types/) · [查看宏文档](/zh/works/mcp-blueprint/docs/macros/)

### 事件、分发器、接口与 Timeline

创建自定义事件和组件事件，声明事件分发器并生成调用、绑定和解绑节点。创建接口资产，为蓝图实现或移除接口。Timeline 支持 Float、Vector、LinearColor 和 Event 轨道及关键帧编辑。还可以按本蓝图的声明查找变量、函数、宏、事件和分发器的使用位置。

[查看事件与分发器文档](/zh/works/mcp-blueprint/docs/events-dispatchers/) · [查看接口与函数库文档](/zh/works/mcp-blueprint/docs/interfaces/) · [查看 Timeline 文档](/zh/works/mcp-blueprint/docs/timelines/) · [查看引用查找文档](/zh/works/mcp-blueprint/docs/find-references/)

### 用户定义 Struct 与 Enum

创建和读取用户定义 Struct，增删字段、改名、改类型和默认值；创建和读取用户定义 Enum，新增、改显示名、删除和移动枚举项。修改前可以预检引用影响，可能丢失数据或改变已有序列化值含义的操作需要明确批准。

[查看 Struct 文档](/zh/works/mcp-blueprint/docs/user-defined-structs/) · [查看 Enum 文档](/zh/works/mcp-blueprint/docs/user-defined-enums/)

### 组件、类默认值与继承关系

读取 Actor 蓝图的组件树，增删、复制和重命名本地组件，调整附着父级和根组件，修改组件模板属性。类默认值工具修改蓝图生成类的默认属性，包括可编辑的继承属性；类设置工具读取和修改显示名、分类、抽象类等原生设置。更改蓝图父类使用独立工具预检和执行。

[查看组件文档](/zh/works/mcp-blueprint/docs/components-and-inheritance/) · [查看类默认值与类设置文档](/zh/works/mcp-blueprint/docs/class-defaults/) · [查看父类文档](/zh/works/mcp-blueprint/docs/class-inheritance/)

## 实际效果

下图是一个守卫 AI 的 `Think` 函数：先判断游戏阶段，再按 `E_GuardState` 枚举分成巡逻、追击、返回三个分支，每个分支都在各自的注释框里。

![守卫 AI 状态机的完整函数图](/media-occurrence/work%3Amcp-blueprint%3Amedia%3A1)

用 `FormatGraph` 的 `Flow` 布局整理后的玩家控制器事件图，每个按键事件、Event Tick 和 Enter 各占一个注释框：

![FormatGraph 整理后的事件图](/media-occurrence/work%3Amcp-blueprint%3Amedia%3A2)

Timeline 驱动门板升起：`Open` 事件播放 `Rise`，每帧用 `Alpha` 乘以高度后设置门板位置。

![Timeline 驱动门板升起](/media-occurrence/work%3Amcp-blueprint%3Amedia%3A3)

## 功能与 UE 版本

| 功能 | 简介 | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 蓝图发现与读取 | 查找蓝图，读取成员、图表、节点、Pin 与声明细节。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 普通蓝图与继承 | 创建普通蓝图，调整父类与类设置。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 变量与默认值 | 编辑成员变量、局部变量、元数据及类默认值。 | ✅ | 局部 Modify 受限 | 局部 Modify 受限 | 局部 Modify 受限 | 局部 Modify 受限 | 局部 Modify 受限 | ✅ |
| 函数创建、改名和删除 | 创建、改名和删除函数。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 函数签名与细节编辑 | 编辑签名、参数与细节。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 事件与分发器 | 维护自定义事件、组件事件和分发器，创建调用、绑定及解绑节点。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 蓝图接口 | 创建接口资产，为蓝图实现接口并添加接口事件和调用节点。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 函数库与宏库 | 创建库资产，编辑函数和宏，生成对应调用节点。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 图表编辑 | 搜索可用节点，批量增删、连线、断线和编辑 Pin。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Timeline | 创建、读取和删除 Timeline，维护播放设置、Float/Vector/Color/Event 轨道、关键帧与事件输出。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 节点布局与注释 | 添加注释框，移动节点并自动整理图表。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 蓝图内部引用 | 按本蓝图声明定位变量、函数、宏、事件和分发器的节点使用点。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Actor 蓝图组件 | 增删、复制和重命名组件，维护层级、根组件及模板默认值。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 编译诊断 | 编译蓝图，读取结构化错误、警告和关联节点。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 用户定义结构体 | 创建、查询和编辑结构体字段、类型与默认值。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 用户定义枚举查询与预览 | 创建和读取枚举，预览枚举项修改及引用影响。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 用户定义枚举编辑 | 在引用与数据语义门禁下修改枚举项。 | ✅ | ✅ | ✅ | ✅ | ✅ | 受原生撤销限制 | 受原生撤销限制 |
| 蓝图资产操作 | 显式保存、重载、复制、改名与删除蓝图资产；复制和删除也支持用户定义结构体、枚举。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 蓝图编辑器窗口 | 打开和关闭指定蓝图的资产编辑器。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 图表截图 | 截取全图、节点、固定视口或指定图区域。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

UE5.2–5.8 均支持修改函数签名和函数详情（`ManageFunction` 的 Signature、Details，含预览）。UE5.3–5.6 上，只有父类的内部句柄尚未解析（UE5.6 启用 remote object handle 时同样）时，才会安全拒绝并返回 `AssociationGap`。创建、改名和删除函数不受影响。

UE5.3–5.5 启用 late object handle resolution，或 UE5.6 启用 late/remote object handle 时，`ManageLocalVariable` 的 Modify（含预览）返回 `EngineVersionLimitation`，因为这些版本没有可直接复用的非解析 `SuperStruct` 读取接口。局部变量仍可添加、读取和删除；修改请求在编辑规划与事务前拒绝，详情返回 `Editable=false` 及原因。

UE5.7 的驻留子对象可能仍指向已标记 Garbage 的组件 Outer，无法安全完成编译关联闭包，因此该版本同样拒绝局部 Modify（含预览），详情返回 `Editable=false`。Add、Remove 和读取保持原能力；不会跳过不安全对象或强制 GC 来放行修改。

平台：模块在 `.uplugin` 中声明 Win64、Mac、Linux 三个 Editor 平台。目前只在 Windows 上完成构建和运行验证，macOS 与 Linux 已声明、未实测。

## 使用流程

1. **连接 AI 客户端。** 安装匹配引擎版本的插件，把 MCP 端点交给客户端。
2. **读取并定位目标。** 查找蓝图，读取概览和图表细节，确定要修改的资产、节点或成员。
3. **预检后应用修改。** 工具支持时先用 dry-run 查看影响范围与限制；涉及引用更新或数据变化时，按要求明确批准。
4. **检查、编译与保存。** 在编辑器中检查结果，读取编译反馈，修正问题后显式保存需要保留的改动。

## 安装与连接

安装：通过 Epic Games 启动器将 MCPBlueprint 安装到匹配的 Unreal Engine 版本。

启用：重启编辑器后，插件默认启用并启动本机 MCP 服务，无需向用户项目添加插件声明。统一入口为 `http://127.0.0.1:8760/mcp`，汇总已接入统一入口且已启动的同系列插件工具，蓝图工具使用 `BP_` 前缀，例如 `BP_ListBlueprints`。单插件入口 `http://127.0.0.1:8760/mcp/blueprint` 保留工具名。配置端口由各插件设置页共用，默认 8760；被占用时自动尝试后续 19 个端口，不改写配置。同一编辑器内的同系列新版插件共用实际端口。连接时以工具栏显示的实际地址为准；汇总工具 `MZSH_ListInstances` 可发现本机运行实例，实例记录位于 `%LOCALAPPDATA%\MZSH\MCP\Instances`。

除 39 个蓝图工具外，两个入口还提供 11 个同系列插件共用的 `MZSH_` 通用工具（`MZSH_SaveAssets`、`MZSH_OpenAsset`、`MZSH_CloseAsset`、`MZSH_Undo`、`MZSH_Redo`、`MZSH_CaptureViewport`、`MZSH_CaptureEditor`、`MZSH_CaptureGraph`、`MZSH_CaptureThumbnail`、`MZSH_CaptureWidget`、`MZSH_CompareImages`），名称不加 `BP_` 前缀。保存蓝图用 `MZSH_SaveAssets`，打开和关闭编辑器窗口用 `MZSH_OpenAsset`、`MZSH_CloseAsset`。macOS 与 Linux 的构建和运行尚未验证。

## 购买与文档

插件已在 [Fab 商品页](https://www.fab.com/listings/22073900-edb6-456b-b840-753db7205713)发售。首次使用请从[安装并连接 MCPBlueprint](/zh/works/mcp-blueprint/docs/connect/)开始。

使用文档按功能组织，包含资产与图表、成员与类型、类结构、参考等内容。每篇说明对应功能的使用方法、必要参数和限制。

## 支持

如有问题或反馈，请使用[统一联系页面](https://mzsh.me/contact/)。
