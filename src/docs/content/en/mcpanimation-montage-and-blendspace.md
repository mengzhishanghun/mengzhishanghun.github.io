---
title: Create Montages and Edit Sections
type: doc
slug: mcpanimation-montage-and-blendspace
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpanimation
documentKind: product-manual
websiteRoute: /en/works/mcpanimation/docs/montage-and-blendspace/
lang: en
translationKey: doc:mcpanimation:montage-and-blendspace
sourceHash: 1979d55295fb669977958f43360462ab27bd030b9a4df749700da10189c27ce2
translationStatus: translated
generatedBodyHash: eb8a111ad9f0cc29dab4e4e632354e4ae804c5287c3cbe8bdc03cc35b2ff5f5c
docPage:
  work: mcpanimation
  group: features
  slug: montage-and-blendspace
  order: 3
---

## Find, create, and edit montages

| Tool | Purpose |
|---|---|
| `ListMontages` / `GetMontageDetail` | Discover Montages and read sections, slots, segments, notifies, and blend settings. |

| Tool | Purpose |
|---|---|
| `CreateMontage` | Create a Montage from an AnimSequence. |
| `AddMontageSection` / `SetMontageSection` / `RemoveMontageSection` | Manage Montage sections. |

For an existing Montage, get its path from the list and use the details to locate the section. To create one, find the source AnimSequence, then call `CreateMontage`. After adding, changing, or removing a section, read the details again to check that you edited the intended section.

For paths, transactions, and saving, see how to [open and save animation assets](/en/works/mcpanimation/docs/find-assets/).
