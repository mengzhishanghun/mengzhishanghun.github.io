---
title: 2026-04-18
type: doc
slug: simple-file-updater-updates-2026-04-18
draft: false
sitePublish: true
tags:
  - Changelog
workIds:
  - simple-file-updater
docPage:
  work: simple-file-updater
  group: changelog
  slug: updates-2026-04-18
  order: 79739582
lang: en
translationKey: doc:simple-file-updater:updates-2026-04-18
sourceHash: 84474253e114c6285c3ce4797c011f295b2da87b104c34c7b60dc9515d89ede6
translationStatus: translated
generatedBodyHash: aba2c6c9262158edbdcb21f0328add9282f7569e904f7efd501c74fccdaa80e4
---

## v1.0.1

Fixed a crash when the Windows Chinese console printed symbols such as `✔` and `❌`. The default GBK code page could not encode them, which could interrupt syncing after the first download. This release uses UTF-8 for standard output and standard error.

Published on [GitHub Release](https://github.com/MZSH-Tools/SimpleFileUpdater/releases/tag/v1.0.1).
