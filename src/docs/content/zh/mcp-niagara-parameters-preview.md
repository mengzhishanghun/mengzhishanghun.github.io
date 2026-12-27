---
title: 编辑 Niagara 用户参数
type: doc
slug: mcp-niagara-parameters-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-niagara
docPage:
  work: mcp-niagara
  group: features
  slug: parameters-preview
  order: 6
lang: zh
translationKey: doc:mcp-niagara:parameters-preview
---

## User Parameter 编辑

`AddUserParameter` 以撤销事务添加 float、int、bool、Vector、Vector2、Vector4、Color 值参数，以及 Texture、StaticMesh、Material 对象参数，并发送 System PostEditChange。`SetSystemParameters` 每次原子写入 1–64 个现有值参数：所有名称和值预校验并保存旧值后才提交；JSON 布尔值会按 Niagara 的 `FNiagaraBool` 表示写入。`RemoveUserParameter` 按唯一名称执行与 UE 5.8 External 相同的公开 exposed-parameter 删除语义。

先读取 System 的用户参数，按名称和类型确认目标。新建时用添加工具；已有参数要改值时，使用设置工具。对象参数通过 `SetSystemParameters` 传资产路径赋值，空字符串或 `None` 清除，类型不符或资产不存在会整批拒绝。数据接口不走值接口，用 `GetDataInterface` 查看、`SetDataInterface` 修改（静态网格、骨骼网格、浮点与颜色曲线、Grid2D、Grid3D、RenderTarget2D）。

删除参数不会改写图引用，调用者应另行更新引用。要改名时用 `RenameUserParameter`：新名字会同步到系统和发射器图里的链接输入、渲染器绑定、模拟阶段的数据接口绑定以及参数元数据，一次撤销全部还原；新名字已存在时拒绝。改名后建议再运行 `CompileSystem`。
