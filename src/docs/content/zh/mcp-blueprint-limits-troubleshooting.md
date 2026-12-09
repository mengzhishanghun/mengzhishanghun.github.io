---
title: 当前限制与故障排查
type: doc
slug: mcp-blueprint-limits-troubleshooting
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
docPage:
  work: mcp-blueprint
  group: reference
  slug: limits-troubleshooting
  order: 2
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/limits-troubleshooting/
lang: zh
translationKey: doc:mcp-blueprint:limits-troubleshooting
---

## 当前限制

- 模块声明面向 Windows、macOS 和 Linux Editor，不提供 Runtime/Shipping 模块；功能适配范围见[作品页的“功能与 UE 版本”表](/zh/works/mcp-blueprint/)。
- 暂无“调用任意 Blueprint 函数并返回运行结果”的通用工具。
- 信号生命周期工具只修改普通蓝图自有声明；继承、接口、覆盖或签名驱动的事件须回到来源修改。分发器仅支持原生空默认值，具体调用值用 `SetPinDefaults` 设置。
- 某些 Blueprint Action 无法安全处理时，工具会直接拒绝操作。
- 截图需要真实初始化的 Blueprint Graph Editor 控件。

## 故障排查

- **无法连接：** 使用工具栏显示的实际端点，并检查共用端口是否被其他程序占用；配置端口被占用时会自动尝试后续 19 个端口，全部不可用时无法新建监听。
- **找不到工具：** 刷新 `tools/list`，不要依赖旧缓存。
- **写入被拒绝：** 阅读所有 blocker 和批准参数要求，重试前重新读取目标。
- **编译失败：** 获取编译诊断，根据真实蓝图错误修复后再保存。
- **图表结果异常：** 对比前后的 `GetGraphDetail`，适用时执行 Undo。
- **插件提示重建：** 安装与引擎小版本完全匹配的包。
- **项目中找不到插件：** 核对插件是否安装在该引擎的 `Engine/Plugins/Marketplace`；不要用添加项目依赖的方式绕过。
- **UE 5.5 提示项目文件过期，原因是已安装的 MCPBlueprint 不在项目描述符中：** 选择 **Not Now（暂不）**。引擎插件仍会自动加载；选择 **Update（更新）** 会把 MCPBlueprint 写入项目 `.uproject`，形成当前安装模式明确要避免的项目侧依赖。
