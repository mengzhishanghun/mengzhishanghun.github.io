---
title: 2025-06-22
type: doc
slug: plugin-auto-packer-updates-2025-06-22
draft: false
sitePublish: true
tags:
  - Changelog
workIds:
  - plugin-auto-packer
docPage:
  work: plugin-auto-packer
  group: changelog
  slug: updates-2025-06-22
  order: 79749378
lang: en
translationKey: doc:plugin-auto-packer:updates-2025-06-22
sourceHash: 006649ea58dbd71070d19f8e18dc8701185f31702693a1937746552c2b5f0e62
translationStatus: translated
generatedBodyHash: e1fc60cc0356d7e5db83c7e935f1b0ad0cdc6c2c639cd9b16cf7edbaa5bc90c8
---

## v1.1.2

Fixed a bug that could insert a BOM on the second line when adding a copyright notice. This encoding error could cause `GENERATED_BODY` to be skipped. The packer checks for a BOM and preserves the source encoding. It skips `ThirdParty` when adding copyright notices.

Published on [GitHub Release](https://github.com/MZSH-Tools/UEPluginAutoPacker/releases/tag/v1.1.2).
