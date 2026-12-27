---
title: 截取材质预览
type: doc
slug: mcp-material-material-preview
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-material
docPage:
  work: mcp-material
  group: features
  slug: material-preview
  order: 2
lang: zh
translationKey: doc:mcp-material:material-preview
---

## 预览尺寸与输出

先用材质列表定位目标材质或材质实例，再调用 `MZSH_CaptureThumbnail` 获取材质球预览。`Width`、`Height` 默认各 256，范围 64–1024；以图像内容返回的 PNG 不得超过 8 MiB。传 `FileName` 时改为写入 `Saved/MZSHMCP/Captures`，只接受纯文件名，不覆盖已有文件。

预览需要可用的图形渲染环境，NullRHI 下返回 `RenderUnavailable`。预览用于看画面，若要判断能否保存这次修改，仍要查看编译结果。
