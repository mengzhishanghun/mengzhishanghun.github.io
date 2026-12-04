---
title: Edit World Settings
type: doc
slug: mcpworldeditor-world-settings
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpworldeditor
documentKind: product-manual
websiteRoute: /en/works/mcpworldeditor/docs/world-settings/
lang: en
translationKey: doc:mcpworldeditor:world-settings
sourceHash: 6f7917461b12220a929b9ee7d2b7c1b6518ad945817202a590c4273ad959c411
translationStatus: translated
generatedBodyHash: 489ff275b04820e251579e983a65a915da1632b4ecd4b7ce7697a9ec93b493f4
docPage:
  work: mcpworldeditor
  group: features
  slug: world-settings
  order: 5
---

## Read and edit properties

`GetWorldSettings` returns exact names and UE text values for every property currently editable on the instance. The result includes properties that still have their default values. Read-only BlueprintVisible fields cannot be edited. `SetWorldSettings` requires exact case, rejects property flags or `CanEditChange` conditions that disable editing, and pairs `PreEditChange` with `PostEditChangeProperty` inside the transaction. An import failure first restores the old value; if restoration also fails, the error reports the transaction rollback result, and a failed rollback means editor state may have changed.

Use the read result to confirm the name and record its current text value before editing. Read the same property back afterward. If rollback fails, check the value in the editor before deciding whether to send another edit.
