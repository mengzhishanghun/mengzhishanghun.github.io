---
title: 2026-03-18
type: doc
slug: ue-quick-start-updates-2026-03-18
draft: false
sitePublish: true
tags:
  - Changelog
workIds:
  - ue-quick-start
docPage:
  work: ue-quick-start
  group: changelog
  slug: updates-2026-03-18
  order: 79739682
lang: en
translationKey: doc:ue-quick-start:updates-2026-03-18
sourceHash: b6384cf217856f589a70343ef0e5c542cf106e6fc03592e978497e8b1090e5ea
translationStatus: translated
generatedBodyHash: 8b12cd024d7fd5aad463cc55d1ab943ca7cd85f3b38e1ad1bfac9645ddb9a6d5
---

## v1.1.0

Before compiling, the tool converts LF or CR line endings to CRLF in `.h`, `.c`, `.cpp`, `.cs`, and `.inl` files. It scans the project’s `Source/` and `ThirdParty/` directories and the `Source/` and `ThirdParty/` directories under `Plugins/`. It handles read-only files and skips those already using CRLF. If a file cannot be processed, the tool continues with the others.

Published on [GitHub Release](https://github.com/MZSH-Tools/UEQuickStart/releases/tag/v1.1.0).
