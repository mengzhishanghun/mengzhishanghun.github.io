---
title: UE 蓝图脚本：批量替换场景内材质
description: 用 AssetActionUtility 批量打开地图，替换所有静态网格体和贴花材质，并正确保存 .umap。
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
lang: zh
translationKey: ue-batch-replace-level-materials
---

这个脚本的目的是批量将场景内的所有 StaticMesh 材质和贴花材质替换，主要用于测试。原笔记写于 2024 年 9 月；文中的 C++ 函数后来做过修正，并在 UE 5.3、5.6 和 5.9 中编译运行过。

**它会直接改写并保存地图，使用前先确认地图已经提交到版本管理。**

## 创建脚本蓝图

创建一个继承自 `AssetActionUtility` 的蓝图。

![蓝图父类为 Asset Action Utility](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A1)

给类默认值 `Supported Classes` 添加一个 `World` 类。

![Supported Classes 中添加 World](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A2)

这样是为了只让场景能使用此脚本，其他资产不会看到本脚本。

## 主要逻辑实现

创建一个函数，名字就是“替换场景内所有材质”，勾选“在编辑器中调用”，这样才能让脚本在右键菜单里可见。函数有两个输入：静态网格体材质和贴花材质。

下面是完整的流程。先记录当前打开的地图，再遍历选中的地图逐个打开，全部处理完后回到最初的地图。

![遍历选中的 World 资产并逐个打开](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A3)

地图打开成功后，先拆开所有 Level Instance，再获取场景内的 Actor。循环结束时保存当前地图。

![拆开 Level Instance、获取 Actor 并在结束时保存](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A4)

每个 Actor 连同它的子 Actor 一起处理，分成静态网格体和贴花两路。没有填写的材质会跳过。

![收集子 Actor 并分成两路处理](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A5)

静态网格体按材质槽逐个 `Set Material`，贴花直接 `Set Decal Material`。

![替换静态网格体和贴花的材质](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A6)

## GetWorldContext 实现

![通过 Unreal Editor Subsystem 获取编辑器世界](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A7)

这个函数勾选为纯函数，其实就是 `UFUNCTION(BlueprintPure)`。

它跟正常函数的区别是没有执行引脚，每个用到它的节点执行时都会重新运行一次，而不是保存一个临时数据。这里正好需要这样：切换地图之后，拿到的始终是当前打开的世界。

## TryLoadLevel 实现

![用 Asset Editor Subsystem 打开地图](/media-occurrence/blog%3Aue-batch-replace-level-materials%3Amedia%3A8)

这个函数用来尝试加载地图。要打开的地图就是当前地图时直接返回成功，否则加载地图资产，再使用官方提供的 `AssetEditorSubsystem::OpenEditorForAssets` 打开。注意它运行的时候会阻塞程序，所以我把它放到 for 循环里也不会有影响。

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

	// 地图的扩展名是 .umap，其他资产是 .uasset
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

这里跟我最早的版本有两处不同：

- 原来固定使用 `.uasset` 扩展名。传进来的是 World 时，这样会在旁边多写出一个 `.uasset` 文件，真正的 `.umap` 没有更新。现在按包里是否含有地图来选择扩展名。
- 去掉了没有用到的 `AssetPath` 参数，所以截图里的节点比现在的函数多一个 `Asset Path` 引脚，删掉即可。

另外有两点要注意：

- 函数会去掉文件的只读属性再保存。用 Perforce 时，这等于绕过了签出，之后需要自己签出或对账（Reconcile）。想先签出再保存，可以看[UE 编辑器资产保存](</zh/blog/ue-editor-asset-saving/>)。
- 地图开启了“一个 Actor 一个文件”（World Partition 地图默认如此）时，Actor 存放在各自的外部包里，只保存地图包不会保存它们，需要另外处理这些包。

## BreakAllLevelInstance

拆开场景内所有 Level Instance 的写法和注意事项，单独写在[批量拆开 Level Instance](</zh/blog/ue-level-instance-break-safety/>)里。
