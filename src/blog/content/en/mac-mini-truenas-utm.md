---
title: "Pitfalls Installing TrueNAS on a Mac mini"
description: "Image version, display card and virtual system disk settings for installing TrueNAS SCALE with UTM on a Mac mini M4."
type: blog
slug: mac-mini-truenas-utm
categoryId: blog-041baf3756ee
categoryName: Notes
categoryOrder: 5
order: 0
status: 已发布
featured: false
date: 2026-12-22
draft: false
sitePublish: true
tags: []
workIds: []
lang: en
translationKey: mac-mini-truenas-utm
sourceHash: 82e86fed20c4f7096b00ab3d63a18b715e8d1c57e520441dfb4dc7e4691e98c9
generatedBodyHash: bec672280c381c600725bdd4c54176780e94321d4d58bdac13baf1e30047c7a0
translationStatus: translated
---

These are the pitfalls I hit when installing TrueNAS in a virtual machine on a Mac mini. The original note was written in June 2025 and only reflects the versions and environment I had then.

## Environment

- Mac mini M4 with 16 GB of memory and a 256 GB drive
- UTM installed with Homebrew, then the system installed from a TrueNAS image file
- 128 GB of storage, 4 cores and 4 GB of memory assigned to the NAS

The goal was to use the NAS as home media storage and to manage my code.

## Pitfalls

### Downloading the ISO

I ended up using TrueNAS SCALE Dragonfish 24.04.1. When I tried a newer version at the time, using the Mac mini's storage as the virtual system disk caused an error. From what I found, the newer version had dropped `dm_mod` support. Going back to this version fixed it.

### Choosing the display card

UTM does not select QXL by default, so you have to change it manually. Make sure it is the QXL entry shown below; the system will not open with the wrong one.

![Spice QXL GPU (primary, vga compatible) selected as the emulated display card](/media-occurrence/blog%3Amac-mini-truenas-utm%3Amedia%3A1)

### Virtual system disk

The virtual drive created by default does not use the VirtIO interface. Change it as shown below, or the system will not open.

![VirtIO selected as the virtual drive interface](/media-occurrence/blog%3Amac-mini-truenas-utm%3Amedia%3A2)
