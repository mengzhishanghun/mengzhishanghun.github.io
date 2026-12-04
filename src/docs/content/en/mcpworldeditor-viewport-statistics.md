---
title: Toggle Viewport Statistics
type: doc
slug: mcpworldeditor-viewport-statistics
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpworldeditor
documentKind: product-manual
websiteRoute: /en/works/mcpworldeditor/docs/viewport-statistics/
lang: en
translationKey: doc:mcpworldeditor:viewport-statistics
sourceHash: 779850eb69d6f829faaddb78d31d9b6be1312e87f3f3358ea6d49514adcecc08
translationStatus: translated
generatedBodyHash: 00b1641dc0262577bdcc9694d165224fc50108b170d0b5f68b7b9671f2b46a53
docPage:
  work: mcpworldeditor
  group: features
  slug: viewport-statistics
  order: 21
---

## Run allowlisted console commands

`ExecuteConsoleCommand` accepts only the seven approved `stat` commands. It calls `GEngine->Exec` and returns an error if the engine does not handle the command. Unreal `stat` commands toggle their viewport statistic display, so repeating one may turn the display off; they are not side-effect-free measurements. `Handled=true` in a successful result only means that the current engine instance accepted the command, not that the display is necessarily enabled. Some commands produce no text output.

Check whether the statistic is already visible before you run the command. After the call, look at the viewport. If you received no text output, check the display before sending the command again.
