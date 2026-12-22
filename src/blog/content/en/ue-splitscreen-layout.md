---
title: "Changing the Order and Proportions of UE Split Screen"
description: "Change the position and proportions of each player's view in local split screen through SplitscreenInfo on GameViewportClient."
type: blog
slug: ue-splitscreen-layout
categoryId: ue
categoryName: UE
categoryOrder: 0
order: 0
status: 已发布
featured: false
date: 2026-12-22
draft: false
sitePublish: true
tags: []
workIds: []
lang: en
translationKey: ue-splitscreen-layout
sourceHash: dc217139c989fbaec48db2f24bc9ec83fb792677dd827356fb60a67a712e6654
generatedBodyHash: 5c54fea5e6ac79a5853537dfd8953ed2c7c9aecf1b5534506700f93635f7e8d3
translationStatus: translated
---

UE's built-in local split screen lets you change the position and size of each player's view. The data is in `SplitscreenInfo` on `UGameViewportClient`. I originally wrote this using 5.3.2 as the example, and the code below has been compiled in UE 5.3, 5.6 and 5.9.

## Change the vertical split for three players

```cpp
#include "Engine/Engine.h"
#include "Engine/GameViewportClient.h"

if (GEngine && GEngine->GameViewport)
{
	constexpr float OneOverThree = 1.f / 3.f;
	constexpr float TwoOverThree = 2.f / 3.f;
	auto& PlayerData = GEngine->GameViewport->SplitscreenInfo[ESplitScreenType::ThreePlayer_Vertical].PlayerData;
	PlayerData[1] = FPerPlayerSplitscreenData(OneOverThree, 1.0f, 0.0f, 0.0f);
	PlayerData[0] = FPerPlayerSplitscreenData(OneOverThree, 1.0f, OneOverThree, 0.0f);
	PlayerData[2] = FPerPlayerSplitscreenData(OneOverThree, 1.0f, TwoOverThree, 0.0f);
}
```

`ThreePlayer_Vertical` is the vertical split for three players, and the index into `PlayerData` is the player number. The four parameters are:

| Parameter | Meaning |
|---|---|
| `NewSizeX` | Share of the X axis, 0–1 |
| `NewSizeY` | Share of the Y axis, 0–1 |
| `NewOriginX` | Start position on the X axis, 0–1 |
| `NewOriginY` | Start position on the Y axis, 0–1 |

By default the engine shows players 0, 1 and 2 from left to right. The code above changes the order to 1, 0, 2, which puts player 0 in the middle.

Proportions are changed the same way. To give the middle view half the screen, for example, change the three `NewSizeX` values to 0.25, 0.5 and 0.25, and the start positions to 0, 0.25 and 0.75.

## Notes

- Split screen must be enabled in Project Settings, and Three Player Splitscreen Layout must be set to the layout you are changing, or you will not see any effect.
- The code has to run after `GameViewport` has been created, for example in `BeginPlay`.
