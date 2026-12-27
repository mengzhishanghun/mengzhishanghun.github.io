---
title: 启用与连接世界编辑工具
type: doc
slug: mcp-world-editor-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-world-editor
docPage:
  work: mcp-world-editor
  group: getting-started
  slug: connect
  order: 1
lang: zh
translationKey: doc:mcp-world-editor:connect
---

## 适用范围

MCPWorldEditor 在 Unreal Editor 内运行 HTTP 服务，让 AI 助手创建 Actor、编辑变换与属性，并操作灯光、关卡和视口。

- UE 5.2–5.9，Win64
- 仅支持编辑器

## 配置

在 `Project Settings > Plugins > MCP World Editor` 中配置：

| 设置 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| Port | int32 | 8760 | 系列插件共用；占用时从此端口起最多尝试 20 个候选 |
| bAutoStart | bool | true | 编辑器启动时自动启动服务 |
| RequestTimeoutSeconds | int32 | 30 | 工具执行超时时间 |
| MaxRequestBodyBytes | int32 | 1048576 | 单插件入口请求体上限，修改后需重启编辑器 |
| MaxResponseBodyBytes | int32 | 8388608 | 工具结果的 UTF-8 字节预算，包含截图图片数据 |

## MCP 连接

先启动目标 Unreal Editor。默认启用 `bAutoStart`，服务会随编辑器启动。统一入口为 `http://127.0.0.1:8760/mcp`，汇总当前编辑器内已启动的同系列插件工具，本插件工具带 `WE_` 前缀；只连接本插件时用 `http://127.0.0.1:8760/mcp/worldeditor`，保留原工具名。端口被占用时，请在编辑器工具栏菜单用 **Copy Endpoint URL** 复制实际地址。

### Claude Code

将下面的 `ue-world-editor` 条目合并到项目根目录 `.mcp.json` 的 `mcpServers` 中，保留现有条目。如果工具栏显示的端口与示例不同，请换成实际地址。若希望在多个项目中使用，请通过 Claude Code 添加用户范围的 MCP 设置，由客户端写入 `~/.claude.json`。

```json
{
  "mcpServers": {
    "ue-world-editor": {
      "type": "http",
      "url": "http://127.0.0.1:8760/mcp/worldeditor"
    }
  }
}
```

### 其他 AI 客户端

Cursor、Windsurf、VS Code Copilot 等客户端的配置位置不同，请按对应客户端文档添加同一 MCP 服务地址。

## 请求校验与失败处理

服务器会在请求进入 Game Thread 前按每个工具公布的 `inputSchema` 校验必填字段、类型和未知字段。资产路径、数值范围、对象是否存在等由具体工具再校验一层。

工具请求在进入 Game Thread 前超时会被取消，可在安全确认后重试。若请求已被 Game Thread 领取，错误内容会返回 `code=timeout_execution_in_progress`、`retryable=false` 与 `stateMayHaveChanged=true`；此时操作仍可能完成，调用方必须先查询编辑器状态，不能盲目重试。

响应大小在工具执行完成后核验。若 `tools/call` 的结果超出预算，JSON-RPC 错误数据会返回 `code=response_too_large`、`retryable=false` 与 `stateMayHaveChanged=true`；这不表示工具被回滚，调用方同样必须先核验编辑器状态。

连接后先调用 MCP `tools/list`。能返回工具列表时，再从中确认所需工具和输入 schema；工具清单会随插件版本变化。

## 反馈

反馈请发送至 [mzsh.me@icloud.com](mailto:mzsh.me@icloud.com)。
