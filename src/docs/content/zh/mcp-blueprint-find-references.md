---
title: 在蓝图内查找引用
type: doc
slug: mcp-blueprint-find-references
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
  slug: find-references
  order: 15
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/find-references/
lang: zh
translationKey: doc:mcp-blueprint:find-references
---

## 在蓝图内查找引用

可以对 AI 说：“找出当前角色蓝图里所有使用 Health 变量的节点，列出图名和节点 GUID。”

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","MemberKind":"Variable","MemberName":"Health","MaxResults":50,"Offset":0}
```

`MemberKind` 可选 `Variable`、`Function`、`Macro`、`CustomEvent` 或 `EventDispatcher`。`MemberName` 必须对应本蓝图自己的声明。结果包含 `DeclarationGuid`、`TotalReferences`、`References`，以及 `HasMore`、可选的 `NextOffset`；每个使用点提供 `GraphName`、`GraphGuid`、`NodeGuid` 和 `NodeClass`。`MaxResults` 范围为 1–100，默认 50。

查询包含函数内部的递归调用，排除声明节点，也不会把同名局部变量或其他蓝图的同名成员当成目标。它只定位本蓝图内部的节点引用，不搜索继承或原生成员、局部变量、Pin 字面量和任意文本，也不提供跨资产引用审计。查询不编译、不编辑图表、不保存资产。
