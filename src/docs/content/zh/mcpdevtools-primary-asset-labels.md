---
title: 创建并编辑 PrimaryAssetLabel
type: doc
slug: mcpdevtools-primary-asset-labels
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpdevtools
docPage:
  work: mcpdevtools
  group: features
  slug: primary-asset-labels
  order: 3
documentKind: product-manual
websiteRoute: /zh/works/mcpdevtools/docs/primary-asset-labels/
lang: zh
translationKey: doc:mcpdevtools:primary-asset-labels
---

## 读取与写入

| 类型 | 工具 | 用途与主要参数 |
|---|---|---|
| PrimaryAssetLabel | `GetPrimaryAssetLabel`、`CreatePrimaryAssetLabel`、`SetPrimaryAssetLabel` | 读取原生标签、创建新标签，或用 `Properties` 与 `ExpectedValues` 修改可编辑字段；派生 bundle 数据只读。 |

修改已有标签时，先读当前字段，再在 `Properties` 填入要改的值，按字段提供对应的 `ExpectedValues`。预检通过后执行，再读一次标签确认结果。标签读回的规则只能用来核对当前资产设置；Cook 结果、实际 Chunk 产出和非空 ExplicitBlueprints 的行为尚未确认。

创建或修改前先预览，确认后单独保存；见[预览和保存规则](/zh/works/mcpdevtools/docs/connect/)。
