---
title: 解决开启 Clash 后无法正确 Git Push 的问题
description: 开着 Clash 仍然无法 git push 时，给 Git 设置 http.proxy，附临时使用和取消的方法。
type: blog
slug: git-push-clash-proxy
categoryId: git
categoryName: Git
categoryOrder: 1
order: 0
status: 已发布
featured: false
date: 2026-12-22
draft: false
sitePublish: true
tags: []
workIds: []
lang: zh
translationKey: git-push-clash-proxy
---

开着 Clash，浏览器访问 GitHub 正常，`git push` 却一直失败。这是因为 Clash 设置的是系统代理，而 Git 不会自动使用它。

这里只需要把 Git 的全局代理设置为系统代理的端口即可。原笔记写于 2024 年 8 月，环境是 Windows。

## 查看代理

首先打开系统的网络代理设置。

![Windows 代理设置中的地址和端口](/media-occurrence/blog%3Agit-push-clash-proxy%3Amedia%3A1)

如图得知，我的代理地址和端口是 `127.0.0.1:7897`，你的端口以自己电脑上显示的为准。

## 设置 Git 全局代理

打开 Git Bash，输入下列指令：

```bash
git config --global http.proxy http://127.0.0.1:7897
```

`https://` 开头的仓库地址也走这一项。我以前还会加一条 `https.proxy`，后来查了 Git 的配置项，并没有这个名字，写了也不起作用。

使用全局的好处是，它不会记录在项目的 `.git` 目录里，不同项目不用重复设置。其他设备如果也有代理问题，设置那台设备自己的全局代理即可。

## 只想临时用一次

```bash
git -c http.proxy=http://127.0.0.1:7897 push
```

## 取消代理

关掉 Clash 之后，如果没有取消这项设置，Git 会连不上代理而报错。取消的指令是：

```bash
git config --global --unset http.proxy
```

## 注意

这项设置只对 `http://` 和 `https://` 的远端地址有效。如果远端是 `git@github.com:...` 这种 SSH 地址，它不走 `http.proxy`，需要在 SSH 那边单独配置。可以用 `git remote -v` 查看自己用的是哪一种。
