---
title: Install and Start
type: doc
slug: plugin-auto-packer-setup
draft: false
sitePublish: true
tags:
  - UnrealEngine
  - Plugins
  - Packaging
workIds:
  - plugin-auto-packer
lang: en
translationKey: doc:plugin-auto-packer:setup
sourceHash: b00a3af6d99163ecaa26d59693cd846ca474da2757b054fc3222e6128d8c56cb
translationStatus: translated
generatedBodyHash: 7c0877ff55ce5e2c433a54d7959630ebc727169804bd447d643705a72591c041
docPage:
  work: plugin-auto-packer
  group: getting-started
  slug: setup
  order: 1
description: Run PluginAutoPacker by placing UEPluginPacker.exe next to your .uproject file and double-clicking it, or start Main.py from source with Python 3.8 or later.
---

## Run the EXE

1. Download `UEPluginPacker.exe` from the Releases page
2. Place it in your Unreal project root, containing the `.uproject` file
3. Double-click `UEPluginPacker.exe` to open the GUI. You do not need to use the command line or set up a separate environment to run the EXE.

## Run from Source

1. Clone this repository
2. Install Python 3.8+ (Miniconda recommended)
3. Install dependencies and run:

```bash
conda env create -f environment.yml
conda activate UEPluginAutoPacker
pip install -r requirements.txt
python Main.py
```
