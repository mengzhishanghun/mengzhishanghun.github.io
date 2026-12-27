---
title: 启动并扫描项目
type: doc
slug: plugin-manager-setup
draft: false
sitePublish: true
tags:
  - UnrealEngine
  - 插件
  - 依赖分析
workIds:
  - plugin-manager
docPage:
  work: plugin-manager
  group: getting-started
  slug: setup
  order: 1
lang: zh
translationKey: doc:plugin-manager:setup
description: 把 UEPluginManager.exe 放到 .uproject 所在目录即可运行，自动识别安装版和源码版虚幻引擎，并分标签页查看项目、商城和引擎插件。
---

## 启动并识别引擎

1. 从 Release 下载 `UEPluginManager.exe`，放在目标 UE 项目的 `.uproject` 所在目录，再运行。
2. 工具通过注册表识别安装版引擎，通过 GUID 识别源码版引擎。识别出关联引擎后，打开项目、商城或引擎标签页查看扫描到的插件。
