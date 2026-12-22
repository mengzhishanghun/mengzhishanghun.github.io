---
title: "Fixing Git Push Failures While Clash Is Running"
description: "What to do when git push still fails with Clash turned on: set http.proxy for Git, use it for a single command, or remove it again."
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
lang: en
translationKey: git-push-clash-proxy
sourceHash: eadbedbbb528212ca2722c6228aac1e1bd32624d6bd5465ea697e12ad6988898
generatedBodyHash: 756c9107e93d8f5dcc2d7aa0f542ced76a7f06ba9d4379df32112dbc33928a80
translationStatus: translated
---

With Clash on, GitHub opened fine in my browser, but `git push` kept failing. Clash sets the system proxy, and Git does not pick that up automatically.

The fix is to point Git's global proxy at the same port as the system proxy. My original note dates from August 2024 and was written on Windows.

## Find the proxy address

First, open the network proxy settings in Windows.

![Address and port in the Windows proxy settings](/media-occurrence/blog%3Agit-push-clash-proxy%3Amedia%3A1)

As shown, my proxy address and port are `127.0.0.1:7897`. Use whatever port your own computer shows.

## Set the global Git proxy

Open Git Bash and run:

```bash
git config --global http.proxy http://127.0.0.1:7897
```

Repository addresses starting with `https://` use this setting too. I used to add an `https.proxy` entry as well, but when I later checked Git's configuration options, no such name existed, so it had no effect.

The advantage of a global setting is that it is not stored in the project's `.git` directory and does not need to be repeated for each project. If another device has the same proxy problem, set the global proxy on that device.

## Use the proxy only once

```bash
git -c http.proxy=http://127.0.0.1:7897 push
```

## Remove the proxy

If you close Clash without removing this setting, Git will report an error because it cannot reach the proxy. To remove it:

```bash
git config --global --unset http.proxy
```

## Note

This setting only applies to `http://` and `https://` remotes. An SSH remote such as `git@github.com:...` does not use `http.proxy` and has to be configured on the SSH side. Run `git remote -v` to see which kind you have.
