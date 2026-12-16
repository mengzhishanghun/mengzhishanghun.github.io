---
title: Enable SimpleUDP
type: doc
slug: simple-udp-enable-plugin
draft: false
sitePublish: true
tags:
  - UDP
workIds:
  - simple-udp
lang: en
translationKey: doc:simple-udp:enable-plugin
sourceHash: b30df25ccab28ae358a4a381f6364a399f5269d8f177a62bda75d0dc79598899
translationStatus: translated
generatedBodyHash: d4392af8664526f71d52b37c3a4de5036b35075b73dd80b99de0177fdd534e51
docPage:
  work: simple-udp
  group: getting-started
  slug: enable-plugin
  order: 1
---

## Compatibility

- Unreal Engine 5.2–5.9
- Version 1.2.0

## Interface language

Open **Edit → Project Settings**, select the SimpleUDP settings page, and set **Language** to **English** or **Chinese**. English is the default. Available user-facing UI, tooltips, notifications, and functional logs update immediately without restarting the editor. Public API names and module startup/shutdown logs remain in English.

## Enable the plugin

Configure the channels after enabling the plugin. A receive channel needs a local listening endpoint; a send channel needs a destination. In Blueprint, use the corresponding channel name when binding a receiver or sending data.

Once enabled, the plugin runs through its `GameInstanceSubsystem`. You don’t need to write startup or shutdown code.

[Configure send and receive channels in Project Settings](/en/works/simple-udp/docs/channels/)

![SimpleUDP receive and send channel settings](/media-occurrence/doc%3Asimple-udp%3Aenable-plugin%3Amedia%3A1)

Configure receive and send channels separately in Simple UDP Settings. Check the channel documentation when filling in listening and destination addresses.
