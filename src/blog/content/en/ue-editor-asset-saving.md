---
title: "Saving UE editor assets in C++: checkout, dirty state and save results"
description: "The complete SaveLoadedAsset declaration and implementation, including package dirty flags, path conversion and save results. Distinguishes read-only file attributes from Perforce checkout permissions."
type: blog
slug: ue-editor-asset-saving
categoryId: ue
categoryName: UE
categoryOrder: 0
order: 0
status: Published
featured: false
date: 2026-10-13
draft: false
sitePublish: true
tags: []
workIds: []
lang: en
translationKey: ue-editor-asset-saving
sourceHash: "cde7c8ed68c02292a12cd0d6731c4f5fec0c58092c6fc2937765eeb96ea7791b"
generatedBodyHash: "3049ef36c2b5044b925341194c62e32e50621beb1a56bc35ae8c1ce3962e86b3"
translationStatus: translated
---

Asset Saving
===

# Introduction


Automatic saving of custom assets

Before saving, the read-only status of read-only files is removed. Designed for Perforce to prevent crashes caused by assets being unwritable

# Implementation

```C++
UFUNCTION(BlueprintCallable)  
static bool SaveLoadedAsset(UObject* AssetObject, FString AssetPath);
```

```C++
bool UMyBlueprintFunctionLibrary::SaveLoadedAsset(UObject* AssetObject, FString AssetPath)
{
	if(!AssetObject || AssetPath.IsEmpty())return false;
	UPackage* Package = AssetObject->GetPackage();
	if(!Package)
	{
		Package = CreatePackage(*AssetPath);	
	}
	
	if(Package)
	{
		Package->FullyLoad();
		Package->SetDirtyFlag(true);
		FAssetRegistryModule::AssetCreated(AssetObject);
		const FString PackageFileName = FPackageName::LongPackageNameToFilename(Package->GetPathName(), FPackageName::GetAssetPackageExtension());
		IPlatformFile& PlatformFile = FPlatformFileManager::Get().GetPlatformFile();
		PlatformFile.SetReadOnly(*PackageFileName, false);
		FSavePackageArgs SavePackageArgs;
		return UPackage::SavePackage(Package, AssetObject, *PackageFileName, SavePackageArgs);
	}
	
	return false;
}
```
