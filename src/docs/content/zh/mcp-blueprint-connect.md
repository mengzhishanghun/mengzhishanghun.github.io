---
title: 安装并连接 MCPBlueprint
type: doc
slug: mcp-blueprint-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
docPage:
  work: mcp-blueprint
  group: getting-started
  slug: connect
  order: 1
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/connect/
lang: zh
translationKey: doc:mcp-blueprint:connect
---

## 要求与安装

- 源码适配目标为 Unreal Engine 5.2+ Editor，模块声明目标平台为 Windows、macOS 和 Linux；各项功能的版本范围见[作品页的“功能与 UE 版本”表](/zh/works/mcp-blueprint/)，具体限制见对应章节。
- 支持本机 HTTP 服务的 MCP 客户端。
- 插件包必须与 Unreal Engine 的小版本完全一致。

安装：通过 Epic Games 启动器将 MCPBlueprint 安装到目标 UE 版本。插件包须与引擎小版本一致。

启用：重启目标版本的编辑器后，MCP Blueprint 默认启用并启动服务。可在“编辑 → 插件”中检查启用状态；每个引擎只需安装一次，无需在项目中另加插件声明。

## 连接 AI 客户端

MCPBlueprint 会自动启用，并在编辑器启动时自动启动本机 MCP 服务。用户不需要在每个项目中手动启用插件，也不需要向项目 `.uproject` 添加插件声明。

让你使用的 AI 客户端按照自身的 MCP 配置流程接入 MCPBlueprint，并把插件工具栏显示的端点交给它即可。统一端点为 `http://127.0.0.1:8760/mcp`，可访问已接入统一入口且已启动的同系列插件工具；蓝图工具使用 `BP_` 前缀，例如 `BP_ListBlueprints`。只连接蓝图插件时使用 `http://127.0.0.1:8760/mcp/blueprint`，工具名保持不变。配置端口被占用时，插件会从该端口起尝试最多 20 个候选端口，不回绕、不改写配置；同一编辑器内的同系列新版插件共用实际端口。不同 AI 客户端的配置格式不同，连接时请使用工具栏显示的实际地址。

多开编辑器时，可在汇总入口调用 `MZSH_ListInstances`（空参数）读取本机实例的工程路径、PID、端口和地址，再连接所需实例。连接后重新 `initialize`：直连身份在 `result._meta.mzshContext`，汇总身份在 `result._meta.mzshContexts.blueprint`。调用时可在 `params._meta.MZSHExpectedSessionId` 携带目标 `SessionId`；省略时保持原有调用方式，错误或类型不符的值会在工具执行前拒绝。这是防误投保护，不是身份认证。实例记录写在 `%LOCALAPPDATA%\MZSH\MCP\Instances`，正常退出后会清理。

多开编辑器时的连接步骤：先连汇总入口 `http://127.0.0.1:8760/mcp`，调用 `MZSH_ListInstances` 找到目标工程的端口，再用该端口重新连接并核对 `mzshContext` 中的工程路径。完整的真实项目验证流程见实际项目测试方案。

不会配置时，可以对 AI 说：“我使用的客户端是【客户端名称】，请按该客户端的 MCP 配置方式连接 http://127.0.0.1:8760/mcp/blueprint，并列出可用工具。”将客户端名称换成你实际使用的名称。

字符串 `enum` 和 `const` 值区分大小写，应使用 `tools/list` 给出的拼写。

服务器只绑定本机。浏览器风格的 `Origin` 只允许 `localhost`、`127.0.0.1` 和 `[::1]`；普通非浏览器 MCP 客户端可以省略 `Origin`。

## 快速上手

先准备一个已有蓝图的资产路径，例如 `/Game/Blueprints/BP_Player`。可以对 AI 说：“读取这个蓝图的概览，列出它的函数、成员变量和组件，不修改资产。”AI 使用 `GetBlueprintOverview`，传入 `BlueprintPath`；若路径不确定，先用 `ListBlueprints` 查找。成功后会返回父类、图表、声明与组件概览。

## 设置

打开 **项目设置 → 插件 → MCP Blueprint**：

- **Port** — 默认 `8760`，所有 MZSH MCP 插件共用，保存在 `[MZSH.MCP] Port`。修改后运行中的服务会重新选择实际端口；整个候选范围不可用时保留原入口。
- **Actual Port / Server Status** — 只读显示实际监听端口和 Running/Stopped 状态，不写入配置。
- **Auto Start** — 随编辑器启动服务器。
- **Auto Compile After Modify** — 支持的写操作完成后自动编译。
- **Request Timeout Seconds** — 普通工具超时。
- **Compile Timeout Seconds** — 编译类工具独立超时。
