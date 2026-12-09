---
title: Timeline 动画与事件
type: doc
slug: mcp-blueprint-timelines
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
  slug: timelines
  order: 13
documentKind: product-manual
websiteRoute: /zh/works/mcp-blueprint/docs/timelines/
lang: zh
translationKey: doc:mcp-blueprint:timelines
---

## Timeline 动画与事件

可以对 AI 说：“在角色蓝图里创建一个开门 Timeline，用 Float 轨道在两秒内从 0 变化到 1，并在一秒处增加事件输出。”请提供目标蓝图路径，例如 `/Game/Blueprints/BP_Door`。

先编译普通 Actor 蓝图，再用 `ManageTimeline`（Action=Create） 在事件图中创建 Timeline。`ManageTimeline`（Action=AddTrack） 支持 `Float`、`Vector`、`LinearColor` 和 `Event`。用 `ManageTimeline`（Action=SetKeys） 设置该轨道的完整关键帧数组；它会替换原有关键帧，传空数组则清空。所有写操作必填 `BlueprintPath`、`Action` 和 `Args`，原操作参数放入 `Args`。

下图中，`Open` 事件播放名为 `Rise` 的 Timeline，`Update` 每帧执行一次，用 Float 轨道输出的 `Alpha` 乘以 `RiseHeight` 算出高度，再设置门板位置。

![Timeline 驱动门板升起](/media-occurrence/doc%3Amcp-blueprint%3Atimelines%3Amedia%3A1)

以下参数用 SetKeys 为 Float 轨道写入两个关键帧：

```json
{"BlueprintPath":"/Game/Blueprints/BP_Door","Action":"SetKeys","Args":{"TimelineName":"DoorMotion","TrackName":"Alpha","Keys":[{"Time":0,"Values":[0]},{"Time":2,"Values":[1]}]}}
```

`Values` 按轨道类型分别包含 1 个数值、XYZ 三个数值或 RGBA 四个数值；事件轨道使用空数组，并由 `Time` 决定触发时刻。`Interpolation` 可选 `Linear`（默认）、`Constant` 或 `Auto`。时间不能为负数，转为 UE 的单精度时间后不能重复。每次最多提交 1024 个关键帧，时间上限为 1000000 秒。

事件轨道会增加同名执行输出 Pin；通过 `ApplyGraphPatch` 连接后续逻辑。`ManageTimeline`（Action=Settings） 可修改 `Length`、`LengthMode`（`TimelineLength` 或 `LastKeyFrame`）、`bLoop`、`bAutoPlay`、`bReplicated` 和 `bIgnoreTimeDilation`。省略的设置保持原值。`GetTimeline` 返回当前蓝图的 Timeline、节点 GUID、轨道和关键帧；`MaxKeys` 默认 100，最大 1024，超出时返回 `TotalKeys` 和 `bTruncated`。

Timeline 编辑使用原生 Undo/Redo，完成后编译并标脏。撤销或重做后，如需继续编辑，先调用 `CompileBlueprint`；最后用 `MZSH_SaveAssets` 保存。Color 轨道保留 UE 默认的黑白关键帧，写入新数组时会整体替换。关键帧写入只接受对应轨道类型的标准内嵌曲线；曲线被其他轨道或 Timeline 共用时会拒绝写入，避免同时改变其他轨道。独立曲线资产请交给 MCPDevTools。查询返回 `CurveError` 时，该轨道的曲线未能完整读取，不能将空的 `Channels` 当作零关键帧。

删除轨道或 Timeline 前，先断开对应 Pin 的连接；删除 Timeline 还须移除本蓝图及其他蓝图中的变量引用。共享曲线和删除引用检查无法完整核对相关蓝图时会拒绝操作，先加载相关资产再重试。创建时若无法核对未加载的子蓝图，或同名成员会影响子蓝图，也会拒绝操作；加载相关子蓝图并解决名称冲突后重试。已有派生蓝图时不允许删除父蓝图的 Timeline。工具最多创建 32 个 Timeline，每个最多 32 个轨道。

存在待编译请求时，Timeline 编辑会拒绝继续，不替用户清空或执行这些请求。编辑后发生错误时，只有返回 `bRolledBack=true` 才表示恢复已经验证；返回 `bRolledBack=false` 时，先停止编辑，核对目标内容并处理待编译请求，再读取资产决定下一步。不能把错误响应当作“资产没有改变”。
