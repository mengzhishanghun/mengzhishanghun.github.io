---
title: Find and Edit Animation Notifies
type: doc
slug: mcpanimation-animation-notifies
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpanimation
documentKind: product-manual
websiteRoute: /en/works/mcpanimation/docs/animation-notifies/
lang: en
translationKey: doc:mcpanimation:animation-notifies
sourceHash: 2b39789cb54c3df13e329c5440711456973f57696410b9011eb78afe267a42cc
translationStatus: translated
generatedBodyHash: cc4243c8161d7109f5bd9fa2a6621b7bcf38abb07d43073475972871b4199168
docPage:
  work: mcpanimation
  group: features
  slug: animation-notifies
  order: 4
---

## Find classes and edit notifies

| Tool | Purpose |
|---|---|
| `ListNotifyClasses` | Discover native and Blueprint AnimNotify/AnimNotifyState classes. |

| Tool | Purpose |
|---|---|
| `AddNotify` / `RemoveNotify` | Add or remove a notify on an AnimSequence or Montage. |

Before adding a notify, find the class with `ListNotifyClasses` and check whether the destination is an AnimSequence or a Montage. Before removing one, locate it in the asset’s details. After the edit, check the notify list on that same asset.

For paths, transactions, and saving, see how to [open and save animation assets](/en/works/mcpanimation/docs/find-assets/).
