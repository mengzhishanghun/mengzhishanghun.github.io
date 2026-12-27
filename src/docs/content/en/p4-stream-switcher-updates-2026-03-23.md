---
title: 2026-03-23
type: doc
slug: p4-stream-switcher-updates-2026-03-23
draft: false
sitePublish: true
tags:
  - Changelog
workIds:
  - p4-stream-switcher
docPage:
  work: p4-stream-switcher
  group: changelog
  slug: updates-2026-03-23
  order: 79739677
lang: en
translationKey: doc:p4-stream-switcher:updates-2026-03-23
sourceHash: 4104b5a3c9636612166c6065538590660824ddbf91ff7d9f47a44b5df9e4e098
translationStatus: translated
generatedBodyHash: fc906413e9c25d37272d2bbfe34b79b2061ac10fbd0be04cf72bbd273ba5c79b
description: P4StreamSwitcher v1.5.0 infers root folders from matching branches, adds workspace deletion, progress display, and line ending options, and fixes endless sync retries.
---

## v1.5.0

- If there is no cache, the tool infers the most common root from existing workspaces on the same-named stream. The new Delete Workspace button removes the workspace from the server and clears its local cache.
- `sync -k` and `reconcile` show live counts of processed files. The general settings now include a line-ending option that defaults to `win`. At startup, the tool corrects the setting for all workspaces.
- Fixed detection of an empty stream and stopped `NeedSync` from retrying indefinitely after a failed sync. The tool also handles cases where `reconcile` finds no differences or `have` finds no files on the client. Switching to an existing workspace no longer overwrites a manually selected directory.

Published on [GitHub Release](https://github.com/MZSH-Tools/P4StreamSwitcher/releases/tag/v1.5.0).
