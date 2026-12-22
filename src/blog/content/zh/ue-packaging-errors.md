---
title: UE 项目和插件打包报错汇总
description: 汇总打包时的 UnrealEd 模块报错、WITH_EDITOR 用法、找不到依赖插件和 __declspec 编译错误。
type: blog
slug: ue-packaging-errors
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
translationKey: ue-packaging-errors
---

把我打包 UE 项目和插件时遇到过的几类报错放在一起，方便以后查。原笔记写于 2024 年 6 月前后，这次合并时修正了几处错误的写法。

## 打包时报 UnrealEd 相关错误

通常会给出具体调用的模块位置，说明这个模块只能在编辑器下使用。解决办法有三种。

### 办法一：删除该模块

如果只是误加的依赖，直接从 `Build.cs` 里删掉。

### 办法二：把模块类型改成 UncookedOnly

如果整个模块都只给编辑器用，在 `.uplugin` 或 `.uproject` 中将模块的 `Type` 设置为 `UncookedOnly`，打包后的游戏不会包含它：

```json
{
	"Name": "MyPluginEditor",
	"Type": "UncookedOnly",
	"LoadingPhase": "Default"
}
```

前提是运行时模块没有依赖它。

### 办法三：用 WITH_EDITOR 包裹

如果运行时模块里只有一小部分编辑器代码，将相关代码和头文件用 `WITH_EDITOR` 包裹：

```cpp
#if WITH_EDITOR
#include "Editor.h"
#endif
```

`Build.cs` 中的依赖通过 `Target.bBuildEditor` 判断：

```csharp
if (Target.bBuildEditor)
{
	PublicDependencyModuleNames.Add("UnrealEd");
}
```

注意要写 `#if WITH_EDITOR`，不要写 `#ifdef WITH_EDITOR`。这个宏在打包时也有定义，只是值为 0，用 `#ifdef` 判断永远成立，等于没有包。

只有少量编辑器代码时，我推荐这个办法。

## WITH_EDITOR 和 WITH_EDITORONLY_DATA

这两个宏都用来分割编辑器代码和游戏代码，包裹的部分在打包的时候不会打进去。

- `WITH_EDITOR` 用来包裹函数和逻辑，`UFUNCTION` 可以放在里面。
- `WITH_EDITORONLY_DATA` 用来包裹只在编辑器里使用的数据。`UPROPERTY` 只能放在这个宏里，放进 `WITH_EDITOR` 会报错：

```text
UProperties should not be wrapped by WITH_EDITOR, use WITH_EDITORONLY_DATA instead.
```

`UFUNCTION` 放在这两个宏里都可以，我在 UE 5.6 里试过都能编译。

函数声明为编辑器函数之后，就不能在普通的蓝图里调用了。我目前的解决办法是创建 `EditorUtilityActor` 等编辑器类型的蓝图，在这种类里才能调用。

## 找不到依赖插件

单独打包插件时，如果它依赖另一个插件，而那个插件只放在项目目录里，就会提示找不到。

把依赖的插件放到引擎目录的 `Engine/Plugins/Marketplace` 下即可。

## use '-fdeclspec' or '-fms-extensions' to enable support for __declspec attributes

打包插件的时候报错，原因是插件使用的第三方库头文件里直接写了 `__declspec(dllexport)` 和 `__declspec(dllimport)`，例如：

```cpp
#ifdef BSTREAMINGSDK_EXPORTS
	#define BSTREAMINGSDK_API __declspec(dllexport)
#else
	#define BSTREAMINGSDK_API __declspec(dllimport)
#endif
```

这是 Windows 上的写法，用 Clang 编译其他平台时会失败，所以需要区分编译器：

```cpp
#if defined(_MSC_VER)
	#ifdef BSTREAMINGSDK_EXPORTS
		#define BSTREAMINGSDK_API __declspec(dllexport)
	#else
		#define BSTREAMINGSDK_API __declspec(dllimport)
	#endif
#else
	#define BSTREAMINGSDK_API __attribute__((visibility("default")))
#endif
```

`Build.cs` 中只在 Windows 平台链接这个库：

```csharp
if (Target.Platform == UnrealTargetPlatform.Win64)
{
	string libPath = Path.Combine(PluginDirectory, "ThirdParty", "lib");
	PublicAdditionalLibraries.Add(Path.Combine(libPath, "BStreamingSDK.lib"));
	PublicDelayLoadDLLs.Add("BStreamingSDK.dll");
	RuntimeDependencies.Add("$(BinaryOutputDir)/BStreamingSDK.dll", Path.Combine(libPath, "BStreamingSDK.dll"));
}
```

两点说明：

- 我原来还在 `Build.cs` 里定义了 `BSTREAMINGSDK_EXPORTS=1`，这是错的。它是编译这个 DLL 本身时用的，插件只是调用它，应该走 `dllimport`。
- 改头文件只解决编译报错。这个库如果没有提供其他平台的版本，调用它的代码也要用 `PLATFORM_WINDOWS` 包起来，或者在 `.uplugin` 里限制支持的平台。
