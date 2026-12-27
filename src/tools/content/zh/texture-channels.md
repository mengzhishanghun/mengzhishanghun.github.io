---
title: 贴图通道工具
description: 在线合并或拆分贴图的 RGBA 通道，生成 ORM 贴图，转换 DirectX 与 OpenGL 法线。
type: page
slug: tool-texture-channels
draft: false
sitePublish: true
websiteCoverUrl: /media/covers/tools/texture-channels-20261224.webp
lang: zh
translationKey: tool-texture-channels
---

## 使用说明

- **合并通道**：给 R、G、B 分别选择图片。没有图片的通道会填入固定值，0 是黑色，255 是白色。
- **拆分通道**：选择一张贴图，把每个通道存成单独的灰度图。
- **法线转换**：翻转绿色通道，在 DirectX 和 OpenGL 两种法线之间转换。

## 常见问题

### ORM 是什么？

ORM 把三张灰度图放进一张贴图：R 是环境光遮蔽，G 是粗糙度，B 是金属度。这样材质可以少采样两张贴图。

### 手里是光泽度贴图，能当粗糙度用吗？

光泽度和粗糙度正好相反。把图片放进 G 通道后，勾选“反相”即可。

### 支持 16 位贴图吗？

可以读取，但会按 8 位保存。需要保留 16 位精度的高度图等贴图，请不要用这个工具处理。
