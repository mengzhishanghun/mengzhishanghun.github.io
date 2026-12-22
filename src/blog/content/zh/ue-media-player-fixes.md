---
title: UE Media 视频播放问题一文解决
description: 解决 UE Media Player 播放 HAP 编码的 MOV、切换视频残留上一帧、循环播放不从 0 开始、打开后播放失败等问题。
type: blog
slug: ue-media-player-fixes
categoryId: ue
categoryName: UE
categoryOrder: 0
order: 0
status: 已发布
featured: false
date: 2026-12-22
draft: false
sitePublish: true
tags: []
workIds: []
lang: zh
translationKey: ue-media-player-fixes
---

这是我用 UE 的 Media Player 播放视频时遇到的几个问题和解决办法。原笔记写于 2024 年 8 月前后，用的是 UE 5.3。

## MOV 播放

MOV 只是一个容器，能不能播放要看里面的编码。我遇到的是 HAP 编码的 MOV，引擎默认播放不了，需要启用 HAP Media 和 HAP Decoder for Electra 这两个插件：

![在插件列表中启用 HAP 相关的两个插件](/media-occurrence/blog%3Aue-media-player-fixes%3Amedia%3A1)

启用后重启编辑器。

## 解决视频播放一帧残留

切换视频时，画面上会残留上一个视频的最后一帧。

### 第一步：自动清理

在 MediaTexture 中勾选 Auto Clear，并且将 Clear Color 的 A 通道设置为 0。

![勾选 Auto Clear 并把 Clear Color 的 A 设为 0](/media-occurrence/blog%3Aue-media-player-fixes%3Amedia%3A2)

然后在使用它的材质中，将混合模式修改为 Masked。

![材质混合模式改为 Masked](/media-occurrence/blog%3Aue-media-player-fixes%3Amedia%3A3)

将 MediaTexture 的 A 通道连接到 Opacity Mask 即可。

![A 通道连接 Opacity Mask](/media-occurrence/blog%3Aue-media-player-fixes%3Amedia%3A4)

### 我的猜测

以下是 UE 5.3 的代码截图：

![MediaTexture 清理时对比清理颜色](/media-occurrence/blog%3Aue-media-player-fixes%3Amedia%3A5)

当勾选自动清理后，会检测清理颜色是否不同，再以清理颜色清理纹理，这里的纹理当然是指 MediaTexture。`CurrentClearColor` 断点显示为 0，0，0，1（断点很频繁，不能准确保证）。

当把清理颜色的 A 设置为 0 时，MediaTexture 在清理后的透明度就是 0，所以需要在材质中将 A 连接到 Opacity Mask。这样清理时画面是透明的，也就看不到上一个视频的最后一帧。

### 第二步：更新资源

后来发现这个办法还是无法完全消除残留，又研究了一下，发现 MediaTexture 有个 `UpdateResource` 函数对蓝图开放：

![MediaTexture 对蓝图开放的 UpdateResource 函数](/media-occurrence/blog%3Aue-media-player-fixes%3Amedia%3A6)

所以要想完全消除残留还有一步：在关闭或打开 Media 的时候，给 MediaTexture 执行 `Update Resource`。

![Close 之后调用 Update Resource](/media-occurrence/blog%3Aue-media-player-fixes%3Amedia%3A7)

开心 o(\*￣▽￣\*)ブ 完结散花！

## 修复视频循环播放时不会从 0 开始的问题

我当时用默认播放器循环播放时，有时不是从 0 开始。启用引擎自带的 Electra Player 插件，用它来播放后解决。

## Open Source 后直接 Play 失败

调用太快，视频还没有加载出来。`Open Source` 只是开始打开，返回成功不代表已经可以播放。有两种处理办法：

- 绑定 Media Player 的 `On Media Opened`，在打开成功后再执行 `Play`。
- 勾选 Media Player 的 `Play On Open`，让它打开后自动播放。

加延迟也能碰巧解决，但视频大小和硬盘速度不同，需要的时间也不同，还是用事件更可靠。

## 有声音没画面

我遇到过一次，跟默认 RHI 设为 DX12 有关，解决办法记录在[UE 常见小问题](</zh/blog/ue-quick-fixes/>)的第 9 条。
