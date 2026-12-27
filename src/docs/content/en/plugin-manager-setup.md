---
title: Start and Scan a Project
type: doc
slug: plugin-manager-setup
draft: false
sitePublish: true
tags:
  - UnrealEngine
  - Plugins
  - Dependency Analysis
workIds:
  - plugin-manager
lang: en
translationKey: doc:plugin-manager:setup
sourceHash: 6d8a9cf21c839e4c3e2dd9d3deace04945320ba85ec69e6ceb241a4e1d16714d
translationStatus: translated
generatedBodyHash: a264e4a8f48215aba45ab3d7157210b25f59a63205ce427f4c19cd5ad054a385
docPage:
  work: plugin-manager
  group: getting-started
  slug: setup
  order: 1
description: Place UEPluginManager.exe next to your .uproject file and run it. It detects installed and source builds of Unreal Engine and lists project, marketplace, and engine plugins.
---

## Start and Detect the Engine

1. Download `UEPluginManager.exe` from Release, place it next to the target project’s `.uproject` file, and run it.
2. The tool detects installed engines through the registry and source builds by their GUID. Once it finds the associated engine, open the Project, Marketplace, or Engine tab to see the plugins it found.
