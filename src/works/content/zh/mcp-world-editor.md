---
title: MCPWorldEditor
description: 通过 MCP 让 AI 查看和编辑 Unreal Engine 关卡，支持 Actor、体积灯光、导航构建、数据层和关卡实例。
type: work
slug: mcp-world-editor
categoryId: ue-plugins
categoryName: UE插件
categoryOrder: 0
order: 24
status: 最终测试中
workInfo:
  channels:
    - kind: docs
      href: /zh/works/mcp-world-editor/docs/connect/
featured: false
draft: false
sitePublish: true
tags:
  - Actor、关卡、地形与视口
  - MCP 系列
coverAlt: MCPWorldEditor封面
websiteCoverUrl: /media/covers/works/mcp-world-editor-20261101.webp
lang: zh
translationKey: mcp-world-editor
---

## 作品简介

MCPWorldEditor 是一款 Unreal Engine 编辑器插件。启用后，它在本机提供 MCP 服务，支持 MCP 的 AI 客户端可以按你的自然语言要求查看和编辑关卡。

你可以让 AI 查询场景、摆放和整理 Actor、放置体积和灯光、检查地图并构建导航，编辑样条、数据层和关卡实例。大多数场景编辑走 UE 原生事务，可以用 Ctrl+Z 撤销；生成文件的操作（如合并网格）撤销后，新文件仍留在磁盘上。

[启用并连接 MCPWorldEditor](/zh/works/mcp-world-editor/docs/connect/)

## 主要功能

插件提供 81 个工具，另有 11 个与同系列插件共用的 `MZSH_` 通用工具。实际可用的工具和参数以编辑器会话的 `tools/list` 为准。

### 关卡

创建、打开、复制和保存关卡，复制支持 World Partition 关卡；读取和修改可写的 World Settings 属性。

[查看保存文档](/zh/works/mcp-world-editor/docs/save-level-packages/) · [查看 World Settings 文档](/zh/works/mcp-world-editor/docs/world-settings/)

### Actor 与组件

查询、创建、复制、替换、删除 Actor，增删组件和附加关系；把多个静态网格 Actor 合并成一个新静态网格，或归组为 ISM/HISM 实例。

[查看 Actor 文档](/zh/works/mcp-world-editor/docs/actors/) · [查看组件文档](/zh/works/mcp-world-editor/docs/actor-components/) · [查看编组与附加文档](/zh/works/mcp-world-editor/docs/actor-hierarchy/)

### 摆放、体积与灯光

对齐、贴地、阵列摆放，批量替换材质和静态网格引用，测量包围盒与距离，管理文件夹、Layer 和编组；放置 11 种盒状体积，创建和调整灯光，一次搭好基础室外光照。

### 检查与构建

地图检查，预览并构建导航，选择光照构建品质；World Partition 的导航数据、HLOD 和关卡转换在子进程中运行。

[查看地图检查文档](/zh/works/mcp-world-editor/docs/maps/) · [查看导航文档](/zh/works/mcp-world-editor/docs/navigation/) · [查看灯光构建文档](/zh/works/mcp-world-editor/docs/lighting-build/)

### 大型场景

流送关卡、World Partition 区域加载、数据层、关卡实例和 Packed Level Actor Blueprint、非植被实例化网格、样条与样条网格。

[查看流送关卡文档](/zh/works/mcp-world-editor/docs/streaming-levels/) · [查看区域加载文档](/zh/works/mcp-world-editor/docs/world-partition-regions/) · [查看数据层文档](/zh/works/mcp-world-editor/docs/streamed-world/) · [查看关卡实例文档](/zh/works/mcp-world-editor/docs/level-instances/) · [查看实例化网格文档](/zh/works/mcp-world-editor/docs/instanced-meshes/) · [查看样条文档](/zh/works/mcp-world-editor/docs/actor-splines/)

### 视口与截图

控制视口相机与渲染模式，用 `MZSH_CaptureViewport` 截取视口画面。

[查看视口文档](/zh/works/mcp-world-editor/docs/editor-viewport/)

本插件不提供地形、植被和 PCG 编辑，也不控制 PIE 运行。

## 功能与 UE 版本

下表中打勾的版本均做过验证；“仅编译”表示该功能在该版本只通过了编译，没有实际运行。

| 功能 | 简介 | UE 5.2 | UE 5.3 | UE 5.4 | UE 5.5 | UE 5.6 | UE 5.7 | UE 5.8 | UE 5.9 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 关卡管理与保存 | 创建、打开、复制和查询关卡（复制支持 World Partition 关卡，会临时加载全部 Actor），查看关卡蓝图，保存当前关卡；其他资产的保存使用通用工具 `MZSH_SaveAssets`。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅¹ | ✅ | ✅ |
| Actor 与组件 | 查询 Actor 详情及组件的精确对象路径、完整类型路径，创建、复制、替换、合并（合并为一个新静态网格并可烘焙为单一材质，或按相同网格归组为 ISM/HISM 实例）和删除 Actor，编辑附加关系，增删组件。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 变换、属性与摆放 | 编辑变换、属性、标签、可见性和碰撞，执行对齐、贴地与阵列摆放。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 常用体积 | 创建盒状的后期处理、阻挡、触发、导航边界、音频、光照重要性、物理、伤害、KillZ、剔除距离和导航修改体积，指定尺寸、位置与旋转。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 场景引用批量替换 | 在指定 Actor 的组件与材质槽中，精确替换材质或静态网格引用。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 包围盒与距离测量 | 查询世界轴对齐包围盒、组合范围、枢轴距离和包围盒最短间距。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 视口与截图 | 读取和调整相机、视口类型及渲染模式，聚焦 Actor；视口截图使用通用工具 `MZSH_CaptureViewport`。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 灯光与世界设置 | 创建和调整灯光，读取和编辑可写的 World Settings 属性。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 室外光照套件 | 一次搭好日光、天空大气、天空光、高度雾，可选体积云与后期处理体积，并分项读写常用属性。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 地图检查、导航与光照构建 | 检查地图，预览并构建已加载可见区域的导航，查询路径，选择光照构建品质，在有渲染环境时构建反射捕获；World Partition 世界的导航数据、HLOD 与普通关卡转换在子进程中构建，并跟踪构建状态。反射捕获在 Null RHI 下、分区构建在缺少对应引擎构建器时明确拒绝。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 静态光照实际构建 | 用 `BuildLighting` 运行 Lightmass，跟踪状态并应用结果（BuiltData）；需要渲染 RHI，Null RHI、关卡强制无预计算光照或工程禁用静态光照时拒绝。 | ✅ | 仅编译 | 仅编译 | 仅编译 | 仅编译 | 仅编译 | 仅编译 | ✅ |
| 材质与资产 | 查询资产，设置 Actor 材质、动态参数和静态网格。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 流送关卡与区域加载 | 管理流送关卡，移动 Actor，加载和卸载 World Partition 区域。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 数据层（Data Layer） | 查询和创建数据层，分配 Actor，管理层级、可见性和加载状态。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 关卡实例（Level Instance） | 创建和编辑关卡实例，提交或丢弃编辑，展开实例并生成 Packed Level Actor Blueprint。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 实例化网格 | 查询和编辑非植被 ISM/HISM 实例，在实例化网格与 Actor 之间转换。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 普通样条与样条网格 | 读取样条数据，增删和调整控制点，编辑样条网格。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Actor 组织 | 查询和选择 Actor，管理文件夹、Layer 与编组。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 编辑器控制 | 射线检测；撤销与重做使用通用工具 `MZSH_Undo`、`MZSH_Redo`。编辑器状态、PIE 控制和控制台命令由 MCPDevTools 提供。 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

¹ UE 5.7 复制 World Partition 关卡在一次长时间整批测试中出现过一次编辑器会话丢失，之后未能复现，原因未定。

## 使用流程

1. **连接 AI 客户端。** 安装匹配引擎版本的插件，把 MCP 地址交给客户端。
2. **查询并定位目标。** 让 AI 读取关卡和 Actor，确定要改的对象。
3. **预览、修改并核对。** 批量操作先预览再执行，用视口截图核对效果。
4. **保存。** 关卡用 `SaveLevel` 保存，其他资产用 `MZSH_SaveAssets` 保存。

## 已知限制

- 目标不明确、对象只读或锁定、引擎条件不满足时，工具会拒绝执行并说明原因。
- UE 5.2 创建数据层需要已有的 DataLayerAsset。
- UE 5.2 和 5.3 用 D3D12 离屏启动编辑器时，引擎可能报 SwapChain4 ensure（不启用本系列插件也会出现）；这两个版本的渲染功能以 D3D11 完成全量验收，D3D12 下另补跑了渲染用例。
- 反射捕获构建需要渲染环境。
- macOS 与 Linux 的构建和运行尚未验证，插件模块只面向 Win64。

## 安装与连接

安装：插件上架后，通过 Epic Games 启动器将 MCPWorldEditor 安装到匹配的 Unreal Engine 版本。

启用：重启编辑器后，插件默认启用并启动本机 MCP 服务。统一入口为 `http://127.0.0.1:8760/mcp`，汇总同一编辑器中已启动的同系列插件工具，本插件工具使用 `WE_` 前缀；只连接本插件时用 `http://127.0.0.1:8760/mcp/worldeditor`，工具保留原名。端口被占用时，服务会自动尝试后续端口，实际地址以编辑器工具栏显示为准。

插件只在编辑器中运行，不会进入打包后的游戏，不依赖第三方库，也不连接任何云服务。AI 客户端需要自备。

## 支持

如有问题或反馈，请使用[统一联系页面](https://mzsh.me/contact/)。
