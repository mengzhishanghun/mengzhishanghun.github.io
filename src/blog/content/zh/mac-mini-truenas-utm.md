---
title: Mac mini 搭建 TrueNAS 系统踩坑
description: 在 Mac mini M4 上用 UTM 安装 TrueNAS SCALE 时，镜像版本、显卡和虚拟系统盘的设置。
type: blog
slug: mac-mini-truenas-utm
categoryId: blog-041baf3756ee
categoryName: 随笔
categoryOrder: 5
order: 0
status: 已发布
featured: false
date: 2026-12-22
draft: false
sitePublish: true
tags: []
workIds: []
lang: zh
translationKey: mac-mini-truenas-utm
---

记录我在 Mac mini 上用虚拟机安装 TrueNAS 时踩的几个坑。原笔记写于 2025 年 6 月，只代表当时的版本和我的环境。

## 环境说明

- Mac mini M4，16G 内存，256G 硬盘
- 用 Homebrew 安装 UTM，再通过 TrueNAS 镜像文件安装系统
- 给 NAS 分配 128G 空间、4 核心和 4G 内存

目标是将 NAS 打造成家用影音存储器以及我的代码管理器。

## 踩坑记录

### 下载 ISO

我最后用的是 TrueNAS SCALE Dragonfish 24.04.1。当时试新版时，用 Mac mini 的存储空间做虚拟系统盘会报错，我查到的原因是新版取消了 `dm_mod` 支持，换回这个版本就正常了。

### 显卡选择

UTM 默认不会选择 QXL，需要手动改。注意是下图里的这个 QXL，选错打不开。

![模拟显卡选择 Spice QXL GPU (primary, vga compatible)](/media-occurrence/blog%3Amac-mini-truenas-utm%3Amedia%3A1)

### 虚拟系统盘设置

系统创建的虚拟驱动器不是 VirtIO 接口，需要手动修改成下图这样，否则打不开。

![虚拟驱动器的接口选择 VirtIO](/media-occurrence/blog%3Amac-mini-truenas-utm%3Amedia%3A2)
