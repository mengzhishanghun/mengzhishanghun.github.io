---
title: "Common UE Problems: One-Line Fixes"
description: "Thirteen small UE problems and how to fix them, including Blueprints that will not open, a mouse that cannot move, a flickering black editor and blurry HLOD."
type: blog
slug: ue-quick-fixes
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
translationKey: ue-quick-fixes
sourceHash: 7ee2b2c28762910c0bfc5bcd7c4089427f1b9568e7c93e254a66c07bd87f353f
generatedBodyHash: 871f5cc369db1708e2166728cdfa6f472fabd2b235698eb914cea8c00fbe75e2
translationStatus: translated
---

These are small problems I jotted down while using UE, each one written when I ran into it and solved it. The original notes were written around August 2024, and menu locations may differ between engine versions.

## 1. Simulate Physics is greyed out

Check whether the mesh is missing simple collision.

## 2. Clicking an Actor does nothing

First check whether Enable Click Events is turned on in the PlayerController. Without it, clicks are not captured.

## 3. A Blueprint will not open

Reset the window layout.

![Resetting the layout from the editor's Window menu](/media-occurrence/blog%3Aue-quick-fixes%3Amedia%3A1)

## 4. A BlueprintFunctionLibrary function does not show up in Blueprints

```cpp
UFUNCTION(BlueprintCallable, meta = (WorldContext = "WorldContextObject", CallableWithoutWorldContext))
static void RespawnAtPlayerStartTag(UObject* WorldContextObject, const FString& PlayerStartTag);
```

If it does not show up, the likely reason is that it has `meta = (WorldContext = "WorldContextObject")` and the current Blueprint cannot get a world context. Add `CallableWithoutWorldContext` after it.

## 5. HLOD is blurry on a network server

Run this command:

```text
wp.Runtime.HLOD 0
```

This turns HLOD off directly.

## 6. The mouse keeps jumping back to the center of the screen

The mouse has been captured. Try switching to another window to release it, or press the default shortcut Shift+F1 to free the mouse.

## 7. Opening a .uproject file reports Failed To Launch Editor

Check whether `UnrealEditor.exe` in the engine directory is set to run as administrator. If it is, turn that off.

## 8. The screen keeps going black and flickering in the UE editor with an NVIDIA card

First of all, I am not sure everyone's problem has the same cause. I am only sharing what worked for me, so try it for yourself.

I only noticed this after switching to a 4K 144Hz monitor. At first I thought HDR was the cause, but it was not. Debugging step by step, I found that it was G-Sync. The fix is simple: turn G-Sync off. If you play games often, you can instead go to the program settings under 3D settings in the NVIDIA Control Panel, select `UnrealEditor.exe`, and set the monitor technology to fixed refresh.

## 9. Media Player opens a video with sound but no picture

When I ran into this, the project's default RHI was DX12. Changing the default RHI to Default in Project Settings fixed it.

In `DefaultEngine.ini`, this corresponds to changing:

```ini
[/Script/WindowsTargetPlatform.WindowsTargetSettings]
DefaultGraphicsRHI=DefaultGraphicsRHI_DX12
```

to:

```ini
[/Script/WindowsTargetPlatform.WindowsTargetSettings]
DefaultGraphicsRHI=DefaultGraphicsRHI_Default
```

Restart the editor after the change. For other video playback problems, see [Fixing UE Media Video Playback Problems](</en/blog/ue-media-player-fixes/>).

## 10. Lumen is enabled but has no hardware tracing data

Open `DefaultEngine.ini` and add this under `[SystemSettings]`:

```ini
[SystemSettings]
r.DistanceFields.SupportEvenIfHardwareRayTracingSupported=1
```

## 11. A Level Sequence recording only has the first and last frames

Find Reduce Keys in the recorder and untick it, so that keyframes are not reduced.

## 12. A UObject subclass Blueprint cannot call BlueprintFunctionLibrary functions

Add `meta = (ShowWorldContextPin)` to the `UCLASS` of that UObject class.

The class cannot provide a proper context, so functions that need one are hidden. This flag forces the context pin to be shown. To have the UObject provide the context itself, see [Fixing Missing Context in UObject Blueprints](</en/blog/ue-uobject-blueprint-world-context/>).

## 13. Calling a function library from an Object Blueprint makes other Object Blueprints lose their parent class and fail to open

Check whether the Blueprint that calls the function library has a hard reference somewhere, such as `TSubclassOf`. If so, change it to a soft reference such as `TSoftClassPtr`.

My judgement at the time was that, with a hard reference, the engine also loads the referenced class and builds its default object while building this Blueprint, and errors occur when the loading order is wrong.
