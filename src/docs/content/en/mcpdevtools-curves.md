---
title: Create Curves and Replace Channels
type: doc
slug: mcpdevtools-curves
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpdevtools
documentKind: product-manual
websiteRoute: /en/works/mcpdevtools/docs/curves/
lang: en
translationKey: doc:mcpdevtools:curves
sourceHash: 2eb8f3d0ddfdffdb4fabe9bdb4ee2362ca12a7886238bcd75784ee275b9ab266
translationStatus: translated
generatedBodyHash: a796417243b39acc924b925986805efdaefc1b367301943cf8982f56a334505f
docPage:
  work: mcpdevtools
  group: features
  slug: curves
  order: 6
---

## Read and write

| Type | Tools | Purpose and main parameters |
|---|---|---|
| Curve | `GetCurve`, `CreateCurve`, `SetCurve` | Read or create Float, Vector, and LinearColor curves; replace selected channels using `Channels` and the corresponding complete old channels in `ExpectedValues`. Unspecified channels retain their values. |

To edit one channel in a Vector curve, read the full channel first. Send the complete replacement and the complete old channel. Leave out any channel you want to keep. Preview the change before applying it. Then read the curve again to check the edited channel and confirm the others are unchanged. Then save separately; see the [preview and save workflow](/en/works/mcpdevtools/docs/connect/).
