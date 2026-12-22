---
title: "Common Packaging Errors in UE Projects and Plugins"
description: "UnrealEd module errors, how to use WITH_EDITOR, missing dependency plugins, and __declspec compile errors when packaging UE projects and plugins."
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
lang: en
translationKey: ue-packaging-errors
sourceHash: 0b5d66aa948c5ab6ff15c12356537330822d76db003ba02515c22bcce262bd82
generatedBodyHash: 986f42d06795dcb8e7d71440b194423e36c68a2cf654321c5227778a9020abe6
translationStatus: translated
---

I put together the kinds of errors I have run into when packaging UE projects and plugins, so they are easy to look up later. The original notes were written around June 2024, and I corrected a few mistakes while merging them.

## UnrealEd errors when packaging

The message usually names the module where the call is made and says that this module can only be used in the editor. There are three ways to fix it.

### Option 1: remove the module

If the dependency was simply added by mistake, delete it from `Build.cs`.

### Option 2: change the module type to UncookedOnly

If the whole module is only for the editor, set its `Type` to `UncookedOnly` in the `.uplugin` or `.uproject` file. The packaged game will not include it:

```json
{
	"Name": "MyPluginEditor",
	"Type": "UncookedOnly",
	"LoadingPhase": "Default"
}
```

This requires that no runtime module depends on it.

### Option 3: wrap the code in WITH_EDITOR

If only a small part of a runtime module is editor code, wrap that code and its headers in `WITH_EDITOR`:

```cpp
#if WITH_EDITOR
#include "Editor.h"
#endif
```

For the dependency in `Build.cs`, check `Target.bBuildEditor`:

```csharp
if (Target.bBuildEditor)
{
	PublicDependencyModuleNames.Add("UnrealEd");
}
```

Write `#if WITH_EDITOR`, not `#ifdef WITH_EDITOR`. The macro is still defined when packaging, only with a value of 0, so `#ifdef` is always true and the wrapping does nothing.

When there is only a little editor code, this is the option I recommend.

## WITH_EDITOR and WITH_EDITORONLY_DATA

Both macros separate editor code from game code, and what they wrap is left out when packaging.

- `WITH_EDITOR` wraps functions and logic. A `UFUNCTION` can go inside it.
- `WITH_EDITORONLY_DATA` wraps data used only in the editor. A `UPROPERTY` can only go inside this one; putting it in `WITH_EDITOR` gives an error:

```text
UProperties should not be wrapped by WITH_EDITOR, use WITH_EDITORONLY_DATA instead.
```

A `UFUNCTION` can go inside either macro. I tried both in UE 5.6 and both compiled.

Once a function is declared as an editor function, ordinary Blueprints can no longer call it. My current solution is to create an editor-type Blueprint such as `EditorUtilityActor`, since only these classes can call it.

## Dependency plugin not found

When you package a plugin on its own and it depends on another plugin that exists only in the project directory, the build reports that it cannot be found.

Put the dependency plugin under `Engine/Plugins/Marketplace` in the engine directory.

## use '-fdeclspec' or '-fms-extensions' to enable support for __declspec attributes

This error appears when packaging a plugin because the header of a third-party library it uses contains `__declspec(dllexport)` and `__declspec(dllimport)` directly, for example:

```cpp
#ifdef BSTREAMINGSDK_EXPORTS
	#define BSTREAMINGSDK_API __declspec(dllexport)
#else
	#define BSTREAMINGSDK_API __declspec(dllimport)
#endif
```

This is the Windows form, and it fails when Clang compiles for other platforms. So the compilers have to be told apart:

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

In `Build.cs`, link the library only on Windows:

```csharp
if (Target.Platform == UnrealTargetPlatform.Win64)
{
	string libPath = Path.Combine(PluginDirectory, "ThirdParty", "lib");
	PublicAdditionalLibraries.Add(Path.Combine(libPath, "BStreamingSDK.lib"));
	PublicDelayLoadDLLs.Add("BStreamingSDK.dll");
	RuntimeDependencies.Add("$(BinaryOutputDir)/BStreamingSDK.dll", Path.Combine(libPath, "BStreamingSDK.dll"));
}
```

Two notes:

- I also used to define `BSTREAMINGSDK_EXPORTS=1` in `Build.cs`, which was wrong. That is for compiling the DLL itself. The plugin only calls it, so it should use `dllimport`.
- Changing the header only fixes the compile error. If the library has no version for other platforms, the code that calls it also needs to be wrapped in `PLATFORM_WINDOWS`, or the supported platforms need to be limited in the `.uplugin` file.
