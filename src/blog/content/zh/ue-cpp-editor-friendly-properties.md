---
title: 怎样优雅地编写 UE C++ 代码
description: 软引用和硬引用的选择、在属性面板里实例化 UObject、CollapseCategories，以及处理缺少世界上下文的函数。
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
lang: zh
translationKey: ue-cpp-editor-friendly-properties
---

记录几个我写 UE C++ 时常用的写法，主要是让类在编辑器和蓝图里更好用。原笔记从 2024 年 3 月开始记录，文中的声明在 UE 5.3、5.6 和 5.9 中编译过。

## 灵活使用软引用和硬引用

声明类类型可以使用 `TSubclassOf`，类对象使用 `TObjectPtr`，但这是硬引用。

如果要使用软引用，可以考虑 `TSoftObjectPtr` 和 `TSoftClassPtr`，其中：

- `TSoftObjectPtr` 一般用于资源加载，不想随着拥有者一起加载时，可以代替 `TObjectPtr`。
- `TSoftClassPtr` 一般用于类的加载，加载后得到的是 `UClass*`，可以代替 `TSubclassOf`。

软引用只记录路径，使用前要先加载，例如调用 `LoadSynchronous()` 或者走异步加载。

## 如何实例化一个 UObject 并在属性面板中配置

在类的 `UCLASS` 中添加 `EditInlineNew`：

```cpp
UCLASS(NotBlueprintable, BlueprintType, EditInlineNew, CollapseCategories, Abstract)
class UMyTask_Base : public UObject
{
	GENERATED_BODY()
};
```

在引用类的时候，在 `UPROPERTY` 中添加 `Instanced`，当然别忘了 `EditAnywhere`，不然无法编辑：

```cpp
UPROPERTY(EditAnywhere, Category = "Task")
bool EnableBranch = false;

UPROPERTY(EditAnywhere, Instanced, Category = "Task", meta = (EditConditionHides, EditCondition = "EnableBranch"))
TObjectPtr<UMyTask_Base> SuccessTask;
```

基类标了 `Abstract`，所以下拉列表里选到的是它的子类。`EditCondition` 配合 `EditConditionHides` 可以让这一项只在勾选 `EnableBranch` 之后才显示。

## 类属性后加 CollapseCategories

`CollapseCategories` 的作用是不显示类内属性的所属分类，这样看着整个配置就是一体的感觉。

## 如何在 UObject 蓝图中调用需要世界上下文的静态函数

有两个方法。

### 在类的 UCLASS 中添加 ShowWorldContextPin

```cpp
UCLASS(Blueprintable, meta = (ShowWorldContextPin))
class UMyObject : public UObject
{
	GENERATED_BODY()
};
```

### 在静态函数的 UFUNCTION 中添加 CallableWithoutWorldContext

```cpp
UFUNCTION(BlueprintCallable, Category = "Game", meta = (WorldContext = "WorldContextObject", CallableWithoutWorldContext))
static void RespawnAtPlayerStartTag(UObject* WorldContextObject, const FString& PlayerStartTag);
```

前一种对这个类的所有蓝图生效，后一种只对这一个函数生效。如果能改类本身，也可以让它重写 `GetWorld`，见[解决 UObject 蓝图缺少上下文的问题](</zh/blog/ue-uobject-blueprint-world-context/>)。
