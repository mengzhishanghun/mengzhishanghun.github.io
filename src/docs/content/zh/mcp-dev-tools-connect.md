---
title: 启用与连接开发工具
type: doc
slug: mcp-dev-tools-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-dev-tools
docPage:
  work: mcp-dev-tools
  group: getting-started
  slug: connect
  order: 1
lang: zh
translationKey: doc:mcp-dev-tools:connect
---

## 启用与配置

MCPDevTools 在 Unreal Editor 中通过 HTTP MCP 提供资产查询与编辑、工程流程，以及编辑器控制与诊断（支持 UE 5.2–5.9，Win64）。在 MCP 客户端填入编辑器日志中的实际地址，连接后用 `tools/list` 确认当前实例提供哪些工具。

将 `Plugins/MCPDevTools` 放入项目的 `Plugins` 目录，在 `.uproject` 的 `Plugins` 数组启用 `MCPDevTools`。打开编辑器后，可在 **Project Settings → Plugins → MCPDevTools** 设置端口和自动启动。统一入口为 `http://127.0.0.1:8760/mcp`，本插件工具带 `DT_` 前缀；单插件入口为 `http://127.0.0.1:8760/mcp/devtools`，保留原工具名。默认端口 `8760` 由系列插件共用，被占用时从配置端口起最多尝试 20 个候选，以实际地址为准。

## 预览写入与显式保存

1. 先调用相应的 `Get...` 工具读取当前完整值；不确定类型或字段时调用 `GetAssetTypeSchema`。创建操作先保持默认 `bDryRun=true`，确认路径、类或模式后，再设置 `bDryRun=false`。
2. 修改操作把读取结果中的完整旧值放入相应 `Expected...` 参数，并提交新值。先做默认 dry-run，再设置 `bDryRun=false`。冲突或字段无效时操作会拒绝；创建或修改后资产在内存中为 dirty。
3. 确认编辑结果后单独调用 `SaveAsset` 写入该资产包。工具不会自动签出、覆盖已有创建路径，或连带保存引用资产。

| 类型 | 工具 | 用途与主要参数 |
|---|---|---|
| 保存 | `SaveAsset` | 用 `AssetPath` 显式保存一个受支持的 `/Game` 独立资产包；不会连带保存引用资产或自动签出只读文件。 |

## 使用范围

除资产工具外，本插件还提供 PIE 控制、控制台命令、工程打包、C++ 类与工程文件、工程设置与 ini 等工具，各自的参数和限制以当前实例的 `tools/list` 为准。插件没有身份认证功能，请仅向可信客户端开放服务。
