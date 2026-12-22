---
title: "Writing Elegant UE C++ Code"
description: "Choosing between soft and hard references, instancing a UObject in the Details panel, CollapseCategories, and handling functions that lack a world context."
type: blog
slug: ue-cpp-editor-friendly-properties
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
translationKey: ue-cpp-editor-friendly-properties
sourceHash: 68d2147f665992e19fa853bec5b6b34d338059d3b355f35e89984550f0cc2acf
generatedBodyHash: 3b008972733d61c44c69c27d8613cbf3065d49a9ac27e345b44d3e3e4d6b5a78
translationStatus: translated
---

These are a few patterns I often use when writing UE C++, mostly to make classes easier to work with in the editor and in Blueprints. I started the original note in March 2024, and the declarations here have been compiled in UE 5.3, 5.6 and 5.9.

## Use soft and hard references flexibly

You can declare a class type with `TSubclassOf` and an object with `TObjectPtr`, but these are hard references.

For soft references, consider `TSoftObjectPtr` and `TSoftClassPtr`:

- `TSoftObjectPtr` is generally used for loading assets. It can replace `TObjectPtr` when you do not want the asset to load along with its owner.
- `TSoftClassPtr` is generally used for loading classes. Loading it gives you a `UClass*`, and it can replace `TSubclassOf`.

A soft reference only stores a path, so it has to be loaded before use, for example with `LoadSynchronous()` or through asynchronous loading.

## Instance a UObject and configure it in the Details panel

Add `EditInlineNew` to the class's `UCLASS`:

```cpp
UCLASS(NotBlueprintable, BlueprintType, EditInlineNew, CollapseCategories, Abstract)
class UMyTask_Base : public UObject
{
	GENERATED_BODY()
};
```

Where the class is referenced, add `Instanced` to the `UPROPERTY`. Do not forget `EditAnywhere`, or it cannot be edited:

```cpp
UPROPERTY(EditAnywhere, Category = "Task")
bool EnableBranch = false;

UPROPERTY(EditAnywhere, Instanced, Category = "Task", meta = (EditConditionHides, EditCondition = "EnableBranch"))
TObjectPtr<UMyTask_Base> SuccessTask;
```

The base class is marked `Abstract`, so the drop-down list offers its subclasses. `EditCondition` together with `EditConditionHides` shows this property only after `EnableBranch` is ticked.

## Add CollapseCategories to the class

`CollapseCategories` hides the categories that the class's properties belong to, so the whole configuration looks like one piece.

## Call static functions that need a world context from a UObject Blueprint

There are two ways.

### Add ShowWorldContextPin to the class's UCLASS

```cpp
UCLASS(Blueprintable, meta = (ShowWorldContextPin))
class UMyObject : public UObject
{
	GENERATED_BODY()
};
```

### Add CallableWithoutWorldContext to the static function's UFUNCTION

```cpp
UFUNCTION(BlueprintCallable, Category = "Game", meta = (WorldContext = "WorldContextObject", CallableWithoutWorldContext))
static void RespawnAtPlayerStartTag(UObject* WorldContextObject, const FString& PlayerStartTag);
```

The first applies to every Blueprint of that class, and the second only to that one function. If you can change the class itself, you can also have it override `GetWorld`; see [Fixing Missing Context in UObject Blueprints](</en/blog/ue-uobject-blueprint-world-context/>).
