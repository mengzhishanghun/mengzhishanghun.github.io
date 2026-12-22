---
title: UE 蓝图泛型转换：任意结构体与 Bytes、Json 互转
description: 用 CustomThunk 和 CustomStructureParam 编写接收任意结构体的蓝图函数，附 Bytes 与 Json 转换代码。
type: blog
slug: ue-customthunk-struct-conversion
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
translationKey: ue-customthunk-struct-conversion
---

泛型转换可以让一个蓝图函数接收任意类型的结构体，需要用一些宏来告诉蓝图怎么取参数。原笔记写于 2024 年 8 月，当时在 UE 5.3 验证过；这次修正了其中两处问题，重新在 UE 5.3、5.6 和 5.9 中编译并跑通了来回转换。

## 需要哪些东西

首先在 `UFUNCTION` 中声明 `CustomThunk`，表示参数怎么取由自己实现。

其次在 meta 中声明 `CustomStructureParam = "参数名"`，表明哪几个参数是泛型，需要转换。

需要转换的参数一律写成 `int32`，如果是数组就是 `TArray<int32>`。这只是占位，实际类型由蓝图里连接的引脚决定。数组用的 meta 是 `ArrayParm`，跟结构体不同，下面的例子只讲结构体。

最主要的是，声明时用 `DECLARE_FUNCTION(exec函数名)` 声明一个函数，然后在 cpp 中用 `DEFINE_FUNCTION(类名::exec函数名)` 实现。

## 实现的过程

实现时要不断推进 `Stack`，然后获取 `MostRecentProperty` 和 `MostRecentPropertyAddress`，它们分别是变量类型和变量地址。

推进 `Stack` 必须按照参数的声明顺序。对于普通类型的参数，可以直接用 `P_GET_TARRAY`、`P_GET_TARRAY_REF` 这类宏，它们分别获取变量和引用。相似的宏还有很多，基本上常用类型都有。

参数取完之后写 `P_FINISH`，最后 `P_NATIVE_BEGIN` 和 `P_NATIVE_END` 包裹的就是真正的实现代码。

## 任意结构体与 Bytes 的转换

头文件中的定义：

```cpp
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void StructToBytes(const int32& StructReference, TArray<uint8>& Bytes);
DECLARE_FUNCTION(execStructToBytes);
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void BytesToStruct(int32& StructReference, const TArray<uint8>& Bytes);
DECLARE_FUNCTION(execBytesToStruct);
```

cpp 文件的实现：

```cpp
DEFINE_FUNCTION(UMyBlueprintFunctionLibrary::execStructToBytes)
{
	Stack.StepCompiledIn<FStructProperty>(nullptr);
	const FStructProperty* StructProperty = CastFieldChecked<FStructProperty>(Stack.MostRecentProperty);
	const void* StructPtr = Stack.MostRecentPropertyAddress;

	P_GET_TARRAY_REF(uint8, Bytes);
	P_FINISH;
	P_NATIVE_BEGIN;
	Bytes.Reset();
	Bytes.Append(static_cast<const uint8*>(StructPtr), StructProperty->Struct->GetStructureSize());
	P_NATIVE_END;
}

DEFINE_FUNCTION(UMyBlueprintFunctionLibrary::execBytesToStruct)
{
	Stack.StepCompiledIn<FStructProperty>(nullptr);
	const FStructProperty* StructProperty = CastFieldChecked<FStructProperty>(Stack.MostRecentProperty);
	void* StructPtr = Stack.MostRecentPropertyAddress;

	P_GET_TARRAY(uint8, Bytes);
	P_FINISH;
	P_NATIVE_BEGIN;
	FMemory::Memcpy(StructPtr, Bytes.GetData(), FMath::Min(StructProperty->Struct->GetStructureSize(), Bytes.Num()));
	P_NATIVE_END;
}
```

跟原来相比，`StructToBytes` 在写入前加了 `Bytes.Reset()`，避免数组里原有的内容混进结果。

**这一组只适合纯数值的结构体**，例如 `int32`、`float`、`FVector`。它是直接拷贝内存，如果结构体里有 `FString`、`TArray` 或者对象指针，拷贝到的只是内存地址，存盘或者发到别的机器上都没有意义，还原时还可能崩溃。这类结构体请用下面的 Json，或者看[在蓝图中实现数据序列化与字节转换](</zh/blog/ue-blueprint-struct-serialization/>)。

## 任意结构体与 Json 字符串的转换

先在 `Build.cs` 中加入：

```csharp
PublicDependencyModuleNames.AddRange(new string[] { "Json", "JsonUtilities" });
```

头文件中的定义：

```cpp
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void StructToJsonObjectString(const int32& StructReference, FString& JSONString);
DECLARE_FUNCTION(execStructToJsonObjectString);
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void JsonObjectStringToStruct(int32& StructReference, const FString& JSONString);
DECLARE_FUNCTION(execJsonObjectStringToStruct);
```

cpp 文件的实现：

```cpp
#include "JsonObjectConverter.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"

DEFINE_FUNCTION(UMyBlueprintFunctionLibrary::execStructToJsonObjectString)
{
	Stack.StepCompiledIn<FStructProperty>(nullptr);
	const FStructProperty* StructProperty = CastFieldChecked<FStructProperty>(Stack.MostRecentProperty);
	const void* StructPtr = Stack.MostRecentPropertyAddress;

	P_GET_PROPERTY_REF(FStrProperty, JSONString);
	P_FINISH;

	P_NATIVE_BEGIN;
	FJsonObjectConverter::UStructToJsonObjectString(StructProperty->Struct, StructPtr, JSONString, 0, 0);
	P_NATIVE_END;
}

DEFINE_FUNCTION(UMyBlueprintFunctionLibrary::execJsonObjectStringToStruct)
{
	Stack.StepCompiledIn<FStructProperty>(nullptr);
	const FStructProperty* OutStructProperty = CastFieldChecked<FStructProperty>(Stack.MostRecentProperty);
	void* StructPtr = Stack.MostRecentPropertyAddress;

	P_GET_PROPERTY(FStrProperty, JSONString);
	P_FINISH;

	P_NATIVE_BEGIN;
	TSharedPtr<FJsonObject> JsonObject;
	const TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(JSONString);
	if (FJsonSerializer::Deserialize(Reader, JsonObject) && JsonObject.IsValid())
	{
		FJsonObjectConverter::JsonObjectToUStruct(JsonObject.ToSharedRef(), OutStructProperty->Struct, StructPtr);
	}
	P_NATIVE_END;
}
```

原来的 `JsonObjectStringToStruct` 误用了 `TJsonWriter` 和 `Serialize`，这样是把空对象写进字符串，并没有读取传进来的内容。现在改成用 `TJsonReader` 和 `Deserialize` 读取，传进来的不是合法 Json 时，结构体保持不变。
