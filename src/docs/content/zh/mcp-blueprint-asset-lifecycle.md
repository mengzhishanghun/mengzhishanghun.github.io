---
title: 创建、编译与管理蓝图资产
type: doc
slug: mcp-blueprint-asset-lifecycle
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
docPage:
  work: mcp-blueprint
  group: features
  slug: asset-lifecycle
  order: 1
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/asset-lifecycle/
lang: zh
translationKey: doc:mcp-blueprint:asset-lifecycle
---

## 资产生命周期

资产工具可以创建、复制、重命名、重设父类、编译、打开、关闭、重载、删除和保存支持的蓝图资产。

- 磁盘重载默认 dry-run，丢弃内存状态前必须显式批准。
- 破坏性删除比普通图修改具有更严格的 Undo/Redo 和 Package 安全要求。
