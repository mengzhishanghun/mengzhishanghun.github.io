---
title: 批量修改控件属性
type: doc
slug: mcp-umg-batch-migration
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
  slug: batch-migration
  order: 5
lang: zh
translationKey: doc:mcp-umg:batch-migration
---

此功能用于把相同的普通属性修改应用到多个界面，支持 UE 5.2–5.9。

UE 5.2–5.5 仅支持通过安全检查的独立、原生父类 Widget Blueprint；继承、蓝图依赖等限制见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

## 使用步骤

1. 告诉 AI 需要修改的 WBP 路径、控件名和字段，让它先读取当前值，并分别调用 `ExportWidgetSpec` 取得最新 fingerprint。
2. 让 AI 准备明确的 Targets，先预检，确认每个目标后再执行。
3. 查看逐 WBP 的处理结果，再分别保存需要保留的修改。

> 请读取 /Game/UI/WBP_Menu 和 /Game/UI/WBP_Options，把两个界面的 TitleText.RenderOpacity 批量改为 0.9。先导出各自的最新 fingerprint 并预检，展示修改范围，等我确认后再执行；不要更改布局或自动保存。

## 参数示例

以下参数用于 `BatchSetWidgetProperties`。两个 expectedFingerprint 必须分别替换为对应 WBP 的当前导出值，不可混用。

```json
{
  "dryRun": true,
  "Targets": [
    {"BlueprintPath":"/Game/UI/WBP_Menu","expectedFingerprint":"替换为Menu当前fingerprint","WidgetName":"TitleText","Properties":{"RenderOpacity":"0.9"}},
    {"BlueprintPath":"/Game/UI/WBP_Options","expectedFingerprint":"替换为Options当前fingerprint","WidgetName":"TitleText","Properties":{"RenderOpacity":"0.9"}}
  ]
}
```

预检成功后，保持 Targets 不变，将 dryRun 改为 false 执行。期间资产若发生变化，先重新读取、核对变化并预检，不跳过指纹检查。

## 结果与限制

`BatchSetWidgetProperties` 默认 `dryRun:true`。每个目标均须提供 `ExportWidgetSpec` 返回的 `expectedFingerprint`；任一指纹过期、目标重复或属性非法时，整个请求零改动。最多 16 个 WBP、256 个控件。

实际执行按 WBP 分别建立 Undo 事务，不自动编译或保存，也不修改 Slot、父子关系或控件结构。写入后若发现字段结果不符，整体返回错误，并逐包报告 `Applied`、`Failed` 或 `NotAttempted`；已经修改的包不会自动跨包回滚，可分别使用编辑器 Undo。全部目标本来已相同时报告 `NoChange`，不建立事务或产生未保存修改。

## 工具参数

| 工具 | 说明 | 参数 |
|------|------|------|
| `BatchSetWidgetProperties` | 预检并批量应用多个 Widget Blueprint 的属性改动 | 必填：`Targets`。可选：`dryRun`。 |
