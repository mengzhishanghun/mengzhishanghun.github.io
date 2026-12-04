---
title: Compile Materials and Review Diagnostics
type: doc
slug: mcpmaterial-material-compilation
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpmaterial
documentKind: product-manual
websiteRoute: /en/works/mcpmaterial/docs/material-compilation/
lang: en
translationKey: doc:mcpmaterial:material-compilation
sourceHash: 36c0cf704ed98531f6b7ecca4971443ab6d12e4ee4c14aded7030d5f383afa53
translationStatus: translated
generatedBodyHash: 39dd09253e29fa449518b7855a8078c17fff90930cb8cfeb70ef920e6d3b2275
docPage:
  work: mcpmaterial
  group: features
  slug: material-compilation
  order: 5
---

## Compilation results

`CompileMaterial` accepts a Material or MaterialInstanceConstant in `AssetPath`. Inspect `CompileStatus` (`Success` or `Error`) and the `Errors` array before saving.

| Result field | Meaning |
| --- | --- |
| `AssetPath` | The requested path, preserved as supplied. |
| `AssetType` | `Material` or `MaterialInstanceConstant`, identifying the requested asset. |
| `ResourceOwnerPath` | The actual compiled resource owner's full object path, such as `/Game/Materials/MI_Example.MI_Example`. |

An instance with a static permutation compiles its own resource. An instance without one uses its effective parent resource, which can belong to a parent material or an ancestor instance; `ResourceOwnerPath` reports that owner. Close both the requested asset's editor and its resource owner's editor before compiling. A missing resource returns `CompileStatus: "Error"`, a nonempty `Errors` array, and an empty `ResourceOwnerPath`. An instance without a complete shader map also reports an error.

If compilation fails, start with the error array. When compiling an instance, also check whether the resource owner path points to a parent asset. Address the errors and compile again before following the [material asset saving guide](/en/works/mcpmaterial/docs/material-assets/).
