---
title: "How to fix missing Lumen GI across three views in UE5"
description: "Increase the maximum view count from two to three in a UE 5.3 source build to address missing Lumen GI in a three-screen scene. Screenshots mark seven source changes; the engine must be rebuilt."
type: blog
slug: ue53-multiview-gi
categoryId: ue
categoryName: UE
categoryOrder: 0
order: 0
status: Published
featured: false
date: 2026-10-13
draft: false
sitePublish: true
tags:
  - Lumen
  - Multiple views
  - UE 5.3
lang: en
translationKey: ue53-multiview-gi
sourceHash: "b69fe3d0011caa5c3202cf3bbad2d083d007391bd2747bf292a523da211459e9"
translationStatus: translated
generatedBodyHash: "4c74508b6d95981f84f123ce0954f14e13be03b00a94d6fd6386aa235411ca9b"
---

How to Fix Missing GI in Multiple Views
===

You must modify the source code here because the value is hardcoded. Changes to a non-source build will have no effect.

Using UE5.3 as an example:

The following example changes the maximum number of views from 2 to 3. There are seven places to modify in total.
![](</media-occurrence/blog%3Aue53-multiview-gi%3Amedia%3A1>)
