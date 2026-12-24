---
title: 模型查看器
description: 在线打开 3D 模型，查看面数、尺寸、材质和贴图，导入 UE 前先检查一遍。
type: page
slug: tool-model-viewer
draft: false
sitePublish: true
websiteCoverUrl: /media/covers/tools/model-viewer-20261224.webp
lang: zh
translationKey: tool-model-viewer
---

## 使用说明

1. 拖入模型，或点击选择文件。GLB 只需要一个文件；glTF 请连同 `.bin` 和贴图一起选中，OBJ 请连同 `.mtl` 和贴图一起选中。
2. 拖动旋转，滚轮缩放，右键平移。手机上用单指旋转、双指缩放。
3. 在右侧查看面数、尺寸和检查结果。需要留图时，点击“保存截图”。

## 常见问题

### 为什么不能打开 FBX？

目前支持 GLB、glTF、OBJ 和 STL。FBX 请先用 Blender 等软件导出为 GLB。

### 尺寸为什么和建模软件里不一样？

glTF 固定以米为单位，这里换算成厘米显示。OBJ 和 STL 不记录单位，只显示文件里的数值。

### 模型躺倒了怎么办？

有些软件以 Z 轴朝上。勾选“模型以 Z 轴朝上”即可摆正，不会改动原文件。
