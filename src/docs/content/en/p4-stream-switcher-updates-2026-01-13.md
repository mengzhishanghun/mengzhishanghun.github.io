---
title: 2026-01-13
type: doc
slug: p4-stream-switcher-updates-2026-01-13
draft: false
sitePublish: true
tags:
  - Changelog
workIds:
  - p4-stream-switcher
docPage:
  work: p4-stream-switcher
  group: changelog
  slug: updates-2026-01-13
  order: 79739887
lang: en
translationKey: doc:p4-stream-switcher:updates-2026-01-13
sourceHash: 8d55df15436e55d7248d6bc8259fde6d0ecd7cb89ed687cec90942e7ca48d1ff
translationStatus: translated
generatedBodyHash: a739027ac05d3b76e7f1d54095ae7a36c988b847ab62feb0e81c1c68dbabb773
description: P4StreamSwitcher v1.1.0 keeps local changes in offline folders through reconcile, opens P4V on the current client, and fixes deletion of read-only files.
---

## v1.1.0

- When you mark a directory for offline work, the tool preserves local edits with `reconcile` and puts the differences in the default changelist.
- You can open P4V from the tool with the current client already selected.
- The tool clears the read-only attribute before deleting a file, fixing deletions that failed during Perforce sync.

Published on [GitHub Release](https://github.com/MZSH-Tools/P4StreamSwitcher/releases/tag/v1.1.0).
