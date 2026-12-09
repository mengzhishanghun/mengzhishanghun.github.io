---
title: 接口与函数库
type: doc
slug: mcp-blueprint-interfaces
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
  slug: interfaces
  order: 7
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/interfaces/
lang: zh
translationKey: doc:mcp-blueprint:interfaces
---

## 创建接口与函数库

可以对 AI 说：“创建一个伤害接口，为它添加带返回值的查询函数，再让角色蓝图实现这个接口。”

使用 `CreateBlueprint` 创建接口时，传入 `BlueprintKind="Interface"`，父类固定为 `/Script/CoreUObject.Interface`。创建函数库时，使用 `BlueprintKind="FunctionLibrary"`，父类固定为 `/Script/Engine.BlueprintFunctionLibrary`。随后用 `ManageFunction`（Action=Create） 添加函数；函数库中的函数由 UE 按静态函数创建。接口实现和消息调用继续使用 `ManageInterface`（Action=Add）、`ManageFunction` 的 `Action="Create"`、`Args.OverrideParentFunction`、`SearchGraphNodes` 和 `ApplyGraphPatch`。最后显式调用 `MZSH_SaveAssets` 保存接口、函数库和消费蓝图。资产创建本身不支持通过 Undo 删除资产；后续声明与图表编辑使用各自的原生事务。

下图是函数库 `BPFL_Temple` 里的 `GradeFor`：输入分数，用局部变量 `G` 记下评级后返回。其他蓝图可以直接调用这个函数，不需要目标对象。

![函数库中的 GradeFor 函数](/media-occurrence/doc%3Amcp-blueprint%3Ainterfaces%3Amedia%3A1)

蓝图实现接口后，接口里带返回值的函数会出现在蓝图的函数列表中，可以像普通函数一样编辑图表。下图是 `BP_Interactable` 实现的 `Interact`，默认直接返回。

![实现接口函数 Interact](/media-occurrence/doc%3Amcp-blueprint%3Ainterfaces%3Amedia%3A2)

要移除当前蓝图直接实现的接口，先从 `GetBlueprintOverview` 的 `Interfaces` 复制完整接口类路径，再调用 `ManageInterface`（Action=Remove）：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Receiver","Action":"Remove","Args":{"InterfacePath":"/Game/Interfaces/BPI_Signal.BPI_Signal_C"}}
```

工具保留接口函数体，将已实现的接口事件转换为保留连线的本地 Custom Event，并编译修改。接口消息在移除后不再向该蓝图分发；保留的函数和事件可作为本地实现调用。继承接口须到声明它的父蓝图修改，短名称和非接口类路径会被拒绝。目标接口已不在当前蓝图中时返回无变化。此操作只提供保留实现体模式，不保存资产；需要持久化时再调用 `MZSH_SaveAssets`。
