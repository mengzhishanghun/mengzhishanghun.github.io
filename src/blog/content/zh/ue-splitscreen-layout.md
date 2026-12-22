---
title: 修改 UE 分屏顺序以及比例
description: 通过 GameViewportClient 的 SplitscreenInfo 修改本地分屏中每个玩家画面的位置和比例。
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
lang: zh
translationKey: ue-splitscreen-layout
---

UE 自带的本地分屏可以修改每个玩家画面的位置和大小，数据都在 `UGameViewportClient` 的 `SplitscreenInfo` 里。我当时以 5.3.2 为例写的，下面的代码在 UE 5.3、5.6 和 5.9 中编译过。

## 修改三个玩家的竖向分屏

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

其中 `ThreePlayer_Vertical` 表示三玩家竖向分屏，`PlayerData` 的下标是玩家序号。四个参数分别是：

| 参数 | 含义 |
|---|---|
| `NewSizeX` | X 轴占比，0–1 |
| `NewSizeY` | Y 轴占比，0–1 |
| `NewOriginX` | X 轴开始位置，0–1 |
| `NewOriginY` | Y 轴开始位置，0–1 |

引擎默认从左到右是玩家 0、1、2。上面的代码把顺序改成了 1、0、2，也就是让玩家 0 在中间。

想改比例也是同样的方法，例如让中间的画面占一半，就把三个 `NewSizeX` 改成 0.25、0.5、0.25，起始位置相应改成 0、0.25、0.75。

## 注意

- 修改的是哪种布局，项目设置里就要启用分屏，并把三玩家分屏布局（Three Player Splitscreen Layout）选成对应的那种，否则改了看不到效果。
- 代码要在 `GameViewport` 已经创建之后执行，例如放在 `BeginPlay` 里。
