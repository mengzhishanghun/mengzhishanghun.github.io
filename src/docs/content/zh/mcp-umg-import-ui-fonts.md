---
title: 导入 UI 图片与字体
type: doc
slug: mcp-umg-import-ui-fonts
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
  slug: import-ui-fonts
  order: 10
lang: zh
translationKey: doc:mcp-umg:import-ui-fonts
description: 把本地 PNG、JPEG 图片和 TTF、OTF 字体导入虚幻项目，生成 Texture2D、FontFace 与 UFont 并用到 UMG 界面，适用 UE 5.2–5.9。
---

导入图片、字体并保存 UI 资产。

**支持版本**：UE 5.2–5.9。

**特殊说明**：图片接受本地 PNG/JPEG，字体接受本地 TTF/OTF。导入包含预算与覆盖校验；保存只处理指定的 Texture2D、FontFace 或 UFont 资产包。纹理的大小与保存参数见下文；字体样式见[通用控件样式](/zh/works/mcp-umg/docs/widget-styles/#文本与富文本限制)。

**使用前准备**：源文件位于运行 UE 的电脑，使用绝对路径；图片为 PNG/JPEG，字体为 TTF/OTF，目标使用 /Game 资产路径。

**使用步骤**

1. 提供源文件和新资产路径，明确是否允许覆盖已有纹理。
2. 将导入返回的纹理或字体路径用于样式；文字使用 FontPath，不能直接使用 FontFacePath。
3. 分别保存素材和引用它的 WBP。未启用字体 bSave 时，分别保存 FontFace 与配套 UFont。

> 请把运行 UE 的电脑上的 D:/UI/Logo.png 导入到 /Game/UI/Textures/T_Logo，不覆盖已有资产。成功后告诉我资产路径和版本标识，先不保存或修改界面。

**操作结果**：图片成为 UI Texture2D；字体返回 FontFacePath 与用于文字样式的 FontPath。

| 工具 | 说明 | 参数 |
|------|------|------|
| `ImportUITexture` | 从本地 PNG/JPEG 导入 UI Texture2D，检查文件与像素限制及覆盖条件 | 必填：`SourceFile`、`AssetPath`。可选：`bSRGB`、`bOverwrite`、`ExpectedRevision`。 |
| `ImportUIFont` | 从本地 TTF/OTF 导入配套的 FontFace 与 UFont 资产 | 必填：`SourceFile`、`AssetPath`。可选：`bSave`。 |
| `MZSH_SaveAssets` | 公共工具：精确保存 `Assets` 中列出的资产包，包括导入的 Texture2D、FontFace 和 UFont | 见[路径、属性与保存约定](/zh/works/mcp-umg/docs/editing-saving/)。 |

ImportUITexture 默认 bSRGB=true、bOverwrite=false，不自动保存；覆盖要求当前 ExpectedRevision。ImportUIFont 的源文件最多 64 MiB，FontFace 和配套 UFont 两个目标都必须是新包，bSave 默认 false；自动保存按两个包依次执行，不保证同时成功。

## 导入并保存纹理

`ImportUITexture` 的 SourceFile 是运行 UE 的电脑上的绝对 PNG/JPEG 路径，AssetPath 是 /Game 下包含资产名的新路径。源文件须大于 0、最多 32 MiB；每边最多 8192 像素、总像素最多 33,554,432，解码后最多 128 MiB。bSRGB 默认 true，bOverwrite 默认 false。

```json
{"SourceFile":"D:/UI/Logo.png","AssetPath":"/Game/UI/Textures/T_Logo","bSRGB":true,"bOverwrite":false}
```

导入不会保存。需要覆盖时，必须显式提供 bOverwrite=true 和该纹理当前的 ExpectedRevision。

使用 `MZSH_SaveAssets` 保存该纹理：

```json
{"Assets":[{"AssetPath":"/Game/UI/Textures/T_Logo"}]}
```


## UE 5.2–5.5 的导入与保存限制

新纹理和字体可以导入；导入后的受支持资源可以精确保存；`MZSH_SaveAssets` 按路径载入资产。覆盖纹理仍须 `bOverwrite:true` 和当前 `ExpectedRevision`；旧版遇到尚未加载的已有目标时会拒绝，不会将它当作新资产覆盖。

导入成功不等于所有资源包都已保存。字体包含 FontFace 与配套 UFont，逐包核对结果后保存；不要重复导入到同名路径。
