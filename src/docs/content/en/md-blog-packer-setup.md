---
title: Install and Start
type: doc
slug: md-blog-packer-setup
draft: false
sitePublish: true
tags:
  - Markdown
  - Images
workIds:
  - md-blog-packer
lang: en
translationKey: doc:md-blog-packer:setup
sourceHash: 6de5bdd5b9925c2dafe8fac4530a772a65b4273b47f953c289b0c8f5c015f360
translationStatus: translated
generatedBodyHash: 1229be19ca12d6a00e219c6e6eae345b03767e3ceb6b23ea7740a829a37c5170
docPage:
  work: md-blog-packer
  group: getting-started
  slug: setup
  order: 1
---

## Create the Conda Environment

To run from source, open a terminal in the directory that contains `environment.yml` and create the Conda environment with this command.

```bash
# 用 environment.yml 创建 conda 环境
conda env create -f environment.yml
```

## Start the Tool

Double-click `MDBlogPacker.exe` to open the GUI. When running from source, launch `Main.py` without arguments to open the GUI, or pass arguments to use command-line mode.
