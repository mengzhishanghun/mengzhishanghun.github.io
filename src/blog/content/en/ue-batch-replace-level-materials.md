---
title: "UE Blueprint script: batch replace materials in a level"
description: "Use an AssetActionUtility to open levels in batches, replace every static mesh and decal material, and save the .umap correctly."
type: blog
slug: ue-batch-replace-level-materials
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
translationKey: ue-batch-replace-level-materials
sourceHash: 3b48566b4b19cba91947a926aef2c0c64bff1838ed06237b63ef5c4092d2fd2f
generatedBodyHash: adfca955aa15fb11a2232dd1b5428652b2c081b89e67d81ee71e1ca892410d75
translationStatus: translated
---

This script replaces all StaticMesh materials and decal materials in a level in one go. I mainly use it for testing. The original note was written in September 2024; the C++ functions in it were corrected later, and I compiled and ran them in UE 5.3, 5.6 and 5.9.

**It modifies and saves levels directly, so make sure they are already submitted to version control before you use it.**

## Create the script Blueprint

Create a Blueprint that inherits from `AssetActionUtility`.

![Asset Action Utility as the Blueprint parent class](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A1)

In the class defaults, add a `World` class to `Supported Classes`.

![World added to Supported Classes](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A2)

This makes the script available only on levels. It will not appear on other assets.

## Main logic

Create a function whose name means “Replace all materials in the level” (it is in Chinese in the screenshots), and enable Call In Editor, which is what makes it show up in the right-click menu. It takes two inputs: the static mesh material and the decal material.

Here is the full flow. It first records the level that is currently open, then opens the selected levels one by one, and returns to the original level when everything is done.

![Looping through the selected World assets and opening each one](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A3)

Once a level is open, it breaks all Level Instances and then gets the Actors in the level. When the loop ends, it saves the current level.

![Breaking Level Instances, getting Actors and saving at the end](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A4)

Each Actor is processed together with its child Actors, in two branches: static meshes and decals. A material that was left empty is skipped.

![Collecting child Actors and processing them in two branches](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A5)

Static meshes call `Set Material` on each material slot, and decals simply call `Set Decal Material`.

![Replacing static mesh and decal materials](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A6)

## Implementing GetWorldContext

![Getting the editor world through Unreal Editor Subsystem](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A7)

This function is marked as pure, which is the same as `UFUNCTION(BlueprintPure)`.

Unlike a normal function it has no execution pins, and it runs again each time a node that uses it executes instead of storing a temporary value. That is exactly what is needed here: after switching levels, it always returns the world that is currently open.

## Implementing TryLoadLevel

![Opening a level with Asset Editor Subsystem](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A8)

This function tries to load a level. If the requested level is already the current one, it returns success right away. Otherwise it loads the level asset and opens it with the engine's `AssetEditorSubsystem::OpenEditorForAssets`. This call blocks while it runs, which is why it is safe to put it in a for loop.

## LoadAsset

```cpp
UFUNCTION(BlueprintCallable, Category = "Asset")
static UObject* LoadAsset(UClass* AssetClass, const FString& AssetPath);
```

```cpp
UObject* UMyBlueprintFunctionLibrary::LoadAsset(UClass* AssetClass, const FString& AssetPath)
{
	if (AssetClass == nullptr || AssetPath.IsEmpty()) return nullptr;
	return StaticLoadObject(AssetClass, nullptr, *AssetPath);
}
```

## SaveLoadedAsset

```cpp
UFUNCTION(BlueprintCallable, Category = "Asset")
static bool SaveLoadedAsset(UObject* AssetObject);
```

```cpp
#include "HAL/PlatformFileManager.h"
#include "Misc/PackageName.h"
#include "UObject/Package.h"
#include "UObject/SavePackage.h"

bool UMyBlueprintFunctionLibrary::SaveLoadedAsset(UObject* AssetObject)
{
	if (!AssetObject) return false;
	UPackage* Package = AssetObject->GetPackage();
	if (!Package || Package == GetTransientPackage()) return false;

	Package->FullyLoad();
	Package->SetDirtyFlag(true);

	// Maps use the .umap extension; other assets use .uasset
	const FString Extension = Package->ContainsMap() ? FPackageName::GetMapPackageExtension() : FPackageName::GetAssetPackageExtension();
	const FString PackageFileName = FPackageName::LongPackageNameToFilename(Package->GetName(), Extension);

	IPlatformFile& PlatformFile = FPlatformFileManager::Get().GetPlatformFile();
	if (PlatformFile.FileExists(*PackageFileName))
	{
		PlatformFile.SetReadOnly(*PackageFileName, false);
	}

	FSavePackageArgs SavePackageArgs;
	SavePackageArgs.TopLevelFlags = RF_Standalone;
	return UPackage::SavePackage(Package, AssetObject, *PackageFileName, SavePackageArgs);
}
```

There are two differences from my first version:

- It used to hard-code the `.uasset` extension. When a World was passed in, that wrote an extra `.uasset` file next to the level and left the real `.umap` unchanged. The extension is now chosen by whether the package contains a map.
- I removed the unused `AssetPath` parameter, so the node in the screenshot has one more `Asset Path` pin than the current function. Just delete it.

Two more things to watch for:

- The function clears the file's read-only attribute before saving. With Perforce this bypasses the checkout, so you need to check the file out or reconcile it afterwards. To check out before saving, see [Saving Unreal editor assets](</en/blog/ue-editor-asset-saving/>).
- When a level uses One File Per Actor (the default for World Partition levels), Actors live in their own external packages. Saving only the level package does not save them, so those packages have to be handled separately.

## BreakAllLevelInstance

How to break every Level Instance in a level, and what to watch for, is covered separately in [Breaking Level Instances in batches](</en/blog/ue-level-instance-break-safety/>).
