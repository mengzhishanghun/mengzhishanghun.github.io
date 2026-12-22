---
title: UE 常见小问题：一句话解决
description: 整理 13 个 UE 使用中的小问题和解决办法，包括蓝图打不开、鼠标无法移动、编辑器黑屏闪烁、HLOD 模糊等。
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
lang: zh
translationKey: ue-quick-fixes
---

这是我平时用 UE 时随手记的一些小问题，每条都是当时遇到、当时解决的。原笔记写于 2024 年 8 月前后，不同引擎版本的菜单位置可能有变化。

## 1. Simulate Physics 置灰不能点击

检查模型是否缺少简单碰撞。

## 2. 鼠标点击 Actor 失效

先查看 PlayerController 中是否开启了接受点击（Enable Click Events），否则不会捕获到点击。

## 3. 蓝图打不开

重置窗口布局即可。

![在编辑器的窗口菜单中重置布局](/media-occurrence/blog%3Aue-quick-fixes%3Amedia%3A1)

## 4. BlueprintFunctionLibrary 中的函数在蓝图里不显示

```cpp
UFUNCTION(BlueprintCallable, meta = (WorldContext = "WorldContextObject", CallableWithoutWorldContext))
static void RespawnAtPlayerStartTag(UObject* WorldContextObject, const FString& PlayerStartTag);
```

如果不显示，多半是加了 `meta = (WorldContext = "WorldContextObject")`，而当前蓝图拿不到世界上下文。在后面添加 `CallableWithoutWorldContext` 即可。

## 5. HLOD 在网络服务器上模糊

运行指令：

```text
wp.Runtime.HLOD 0
```

这样可以直接关闭 HLOD。

## 6. 鼠标一直闪回屏幕中央，无法移动

因为鼠标被捕获了，可以通过切屏尝试解除捕获，或者按默认快捷键 Shift+F1 弹出鼠标。

## 7. 打开 .uproject 文件报错 Failed To Launch Editor

看看引擎目录下的 `UnrealEditor.exe` 是不是设置了以管理员身份运行，如果是，取消就行。

## 8. N 卡打开 UE 编辑器不断黑屏闪烁

首先声明，我不确定大家是不是都是这个问题导致的，我只把我的解决办法说出来，大家自己尝试。

我是因为换了个 4K 144Hz 显示器才发现这个问题。一开始以为是开了 HDR 的原因，结果不是，后面一步一步调试才发现是开了 G-Sync。解决办法其实也很简单，关闭 G-Sync 就行。当然如果你经常打游戏，也可以在 NVIDIA 控制面板的 3D 程序设置中选择 `UnrealEditor.exe`，将监视器技术设置为固定刷新。

## 9. Media Player 打开视频有声音没画面

我遇到时，项目的默认 RHI 是 DX12，在项目设置里把默认 RHI 改成 Default 后就正常了。

对应的 `DefaultEngine.ini` 修改，把：

```ini
[/Script/WindowsTargetPlatform.WindowsTargetSettings]
DefaultGraphicsRHI=DefaultGraphicsRHI_DX12
```

改成：

```ini
[/Script/WindowsTargetPlatform.WindowsTargetSettings]
DefaultGraphicsRHI=DefaultGraphicsRHI_Default
```

修改后需要重启编辑器。其他视频播放问题可以看[这篇 Media 视频播放问题汇总](</zh/blog/ue-media-player-fixes/>)。

## 10. Lumen 已启用，但无法获得硬件追踪数据

打开 `DefaultEngine.ini`，在 `[SystemSettings]` 中添加：

```ini
[SystemSettings]
r.DistanceFields.SupportEvenIfHardwareRayTracingSupported=1
```

## 11. Level Sequence 录制只有开始帧和结束帧，没有中间帧

在录制器中找到 Reduce Keys，将它的勾去掉，这样就不会减少关键帧。

## 12. UObject 子类蓝图中不能调用 BlueprintFunctionLibrary 中的函数

在这个 UObject 类的 `UCLASS` 中添加 `meta = (ShowWorldContextPin)`。

这是因为这个类不能正确提供上下文，所以需要上下文的函数会被隐藏，通过这个标记能够强制显示上下文引脚。想让 UObject 自己提供上下文，可以看[解决 UObject 蓝图缺少上下文的问题](</zh/blog/ue-uobject-blueprint-world-context/>)。

## 13. 在 Object 蓝图中调用蓝图函数库，引发其他 Object 蓝图父类丢失、无法打开

看一下调用蓝图函数库的蓝图是不是在哪里有硬引用，比如 `TSubclassOf`。如果有，改成软引用，比如 `TSoftClassPtr`。

按我当时的判断，硬引用会让引擎在构建这个蓝图时把被引用的类也一起加载、构建默认对象，加载顺序不对就会出错。
