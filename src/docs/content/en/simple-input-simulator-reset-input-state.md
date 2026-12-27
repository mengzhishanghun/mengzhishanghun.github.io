---
title: Clear Simulated Input State
type: doc
slug: simple-input-simulator-reset-input-state
draft: false
sitePublish: true
tags:
  - Blueprints
  - Input simulation
workIds:
  - simple-input-simulator
lang: en
translationKey: doc:simple-input-simulator:reset-input-state
sourceHash: 0b26f6070f2bc09eeec6708ea2fffee6db7c86e7b2e05a1e8d68fd862df3d8c5
translationStatus: translated
generatedBodyHash: 24b0dea9affaf7e1273f39faa70d66cc2450aaabcc2a619875c0a41d23c7358b
docPage:
  work: simple-input-simulator
  group: features
  slug: reset-input-state
  order: 3
description: Use the Flush Pressed Keys node in Unreal Engine to clear keys that are still held down after an automated test or input replay ends or is interrupted.
---

## Clear Pressed Input

| Node               | Description                          |
|-------------------|--------------------------------------|
| `Flush Pressed Keys` | Clear all pressed keys and reset input state |

**Parameters:**
- **Player Index**: Target player controller (0 = first player)

## Cleanup After Testing or Playback

Send press and release events to the same player index. When a test, demonstration, or replay ends or is interrupted, call `FlushPressedKeys` to clear any remaining pressed keys on that player’s controller. In local multiplayer, check which player you are clearing.
