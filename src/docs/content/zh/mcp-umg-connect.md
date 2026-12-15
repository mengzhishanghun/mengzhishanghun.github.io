---
title: 安装并连接 MCPUMG
type: doc
slug: mcp-umg-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
docPage:
  work: mcp-umg
  group: getting-started
  slug: connect
  order: 1
lang: zh
translationKey: doc:mcp-umg:connect
---

## 开发状态与要求

本插件仍在开发中，尚非最终版本。更多功能正在全力开发，敬请期待。

- Unreal Engine 5.2–5.8，仅限编辑器。
- 目前只在 Windows 上完成构建和运行验证；macOS 与 Linux 已声明，尚未实测。
- 可选：[MCPBlueprint](/zh/works/mcp-blueprint/docs/connect/)，用于编译、保存和高级蓝图图表编辑；事件动作模板不依赖 MCPBlueprint。

如有问题或反馈，请访问[统一联系页面](https://mzsh.me/contact/)，添加我的微信。

## 安装与启用


**安装：** 插件发售后，可在 Epic Games 启动器中将 MCPUMG 安装到所用的 UE 版本，启动器会自动放入对应引擎的插件目录。

**启用：** 在 **Edit → Plugins** 中搜索 **MCP UMG**，确认已启用；如有提示，重启编辑器。

## 连接 AI 客户端

在支持 MCP 的客户端中添加统一服务地址 `http://127.0.0.1:8760/mcp`，即可使用同一编辑器中已启动的 MZSH MCP 插件。UMG 工具在此入口使用 `UMG_` 前缀，例如 `UMG_ListWidgetBlueprints`。

只需要 MCPUMG 时，可连接 `http://127.0.0.1:8760/mcp/umg`，工具保留原名，例如 `ListWidgetBlueprints`。插件默认随编辑器启动；配置端口被占用时，依次尝试后续 19 个端口，上限为 65535。自动选择不会改写配置。

多个编辑器同时运行时，在任一汇总入口调用 `MZSH_ListInstances`，按工程路径和 PID 选择实例，再用结果中的 `port` 连接 `http://127.0.0.1:<port>/mcp` 并重新 initialize。实际端口也可在日志和设置页查看。实例记录写在 `%LOCALAPPDATA%\MZSH\MCP\Instances`，正常退出后会清理。参与共用端口的 MZSH MCP 插件都需要版本足够新，支持自动端口；较旧的插件不能保证跟随回退端口。

不会配置时，填写客户端名称和实际地址，把下面这段话发给 AI：

> 我使用【客户端名称】，需要连接 MCPUMG，服务地址是 http://127.0.0.1:8760/mcp。请按这个客户端实际支持的方式指导我配置。连接后先确认当前项目，再列出 /Game/UI 下的 Widget Blueprint。只查询，不修改或保存。

连接成功后，客户端应能显示插件工具。多个编辑器同时运行时，先核对连接时返回的项目名称、工程文件与引擎版本，再修改资产。MCPUMG 没有身份认证功能，请仅向可信客户端开放服务。

### 发现编辑器实例

`MZSH_ListInstances` 只在汇总入口 `/mcp` 提供，不使用 `UMG_` 前缀，参数为空对象 `{}`。返回的 `instances` 数组包含 `projectFile`、`projectName`、`engineVersion`、`pid`、`port`、`sessionId`、`startedAt` 和 `plugins`；其中 `port` 是实际监听端口，`plugins` 列出该实例中已启动的插件短名。

例如，选中记录的 `port` 为 `8761` 时，统一连接地址是 `http://127.0.0.1:8761/mcp`，只连接 UMG 时使用 `http://127.0.0.1:8761/mcp/umg`。连接后重新核对工程和插件会话；发现记录中的 `sessionId` 不能作为 MCPUMG 的工具调用令牌。


### 公共 MZSH_ 工具

同一编辑器里的 MZSH MCP 插件共用 11 个 `MZSH_` 工具，只出现一份，在汇总入口和 `/mcp/umg` 中都以完整名称提供：

| 类别 | 工具 | 与 MCPUMG 的关系 |
|---|---|---|
| 保存与编辑器 | `MZSH_SaveAssets`、`MZSH_OpenAsset`、`MZSH_CloseAsset` | UMG 的保存检查通过插件登记的规则加入：Widget Blueprint 有编译错误、旧版不受支持，以及图片字体包不在 `/Game` 或含有其他资产时，该包被跳过并给出原因码；`CompileBeforeSave:true` 先编译。 |
| 撤销 | `MZSH_Undo`、`MZSH_Redo` | 撤回或重做 UMG 编辑使用的 UE 原生事务；可用 `ExpectedTransactionName` 防止撤回错误的操作。 |
| 截图 | `MZSH_CaptureWidget`、`MZSH_CompareImages`、`MZSH_CaptureViewport`、`MZSH_CaptureEditor`、`MZSH_CaptureGraph`、`MZSH_CaptureThumbnail` | `MZSH_CaptureWidget` 取代 `CaptureWidgetScreenshot`，`MZSH_CompareImages` 取代 `CompareUIImages`；截图需要有渲染的编辑器，无渲染环境（NullRHI、命令行）会明确拒绝而不崩溃。UE5.2–5.5 上 `MZSH_CaptureWidget` 对继承或有蓝图依赖等不满足编辑条件的 Widget Blueprint 会拒绝，见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。 |

旧的 `SaveUIAsset`、`SaveWidgetBlueprint`、`CaptureWidgetScreenshot`、`CompareUIImages` 已移除，由上表中的公共工具取代。运行界面截图 `CaptureRuntimeWidgetScreenshot` 与临时预览工具仍由 MCPUMG 提供。

## 服务器设置

打开 **Project Settings → Plugins → MCP UMG**。

| 设置 | 作用 | 默认值与范围 |
|---|---|---|
| Port | 当前项目内所有 MZSH MCP 插件的共用配置端口，修改后服务尝试切换；候选范围均不可用时保留原入口。 | 默认 8760，范围 1024–65535。 |
| Actual Port / Server Status | 实际监听端口和运行状态，每秒更新，只读，不写入配置。 | 未运行时端口为 0。 |
| bAutoStart | 随编辑器启动服务。 | 默认 true。 |
| RequestTimeoutSeconds | 普通工具的执行等待超时，单位秒。 | 默认 30，范围 5–600。 |
| CompileTimeoutSeconds | 编译类工具的独立等待超时，单位秒。 | 默认 120，范围 30–1200。 |

## 连接到正确的项目

连接时返回的项目上下文包含 ProjectFile、ProjectName、EngineVersion、PluginVersion、ProcessId、ConfiguredPort、ActualPort、SessionId。统一入口按插件分别返回会话；多个编辑器同时运行时，先核对工程文件和版本，再修改资产。发现记录的 sessionId 与插件 SessionId 分别标识实例和插件服务，不能互相替代。

支持会话校验的客户端可沿用连接返回的 SessionId，避免把后续操作发送到另一个编辑器。会话失效时先重新确认连接目标；不要把会话字段混入工具业务参数。

旧客户端仍可不携带会话令牌。令牌用于核对目标会话，不提供身份认证。
