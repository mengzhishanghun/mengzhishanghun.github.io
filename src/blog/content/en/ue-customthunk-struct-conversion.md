---
title: "UE Blueprint Generic Conversion: Any Struct to and from Bytes and Json"
description: "Write Blueprint functions that accept any struct with CustomThunk and CustomStructureParam, with code for converting to and from Bytes and Json."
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
lang: en
translationKey: ue-customthunk-struct-conversion
sourceHash: 62c82f5460d8932a5ad972d8db9f1047de3c4c65e5c155618f4fe609e790ec37
generatedBodyHash: 93b2d26741e5fc920ceb60923180951871d48c91ad5f1053b68bc6fa1bceb323
translationStatus: translated
---

Generic conversion lets one Blueprint function accept a struct of any type. It takes a few macros to tell Blueprints how to read the parameters. The original note was written in August 2024 and checked in UE 5.3 at the time. This time I fixed two problems in it, then compiled it again and got the round-trip conversions working in UE 5.3, 5.6 and 5.9.

## What you need

First, declare `CustomThunk` in the `UFUNCTION`, which means you implement how the parameters are read.

Next, declare `CustomStructureParam = "ParameterName"` in the meta to state which parameters are generic and need converting.

Write every parameter to be converted as `int32`, or `TArray<int32>` for an array. This is only a placeholder; the actual type comes from the pin connected in the Blueprint. Arrays use a different meta, `ArrayParm`. The examples below only cover structs.

Most importantly, declare a function with `DECLARE_FUNCTION(execFunctionName)`, then implement it in the cpp file with `DEFINE_FUNCTION(ClassName::execFunctionName)`.

## How the implementation works

The implementation keeps advancing `Stack` and reads `MostRecentProperty` and `MostRecentPropertyAddress`, which are the variable's type and its address.

`Stack` must be advanced in the order the parameters are declared. For parameters of ordinary types, you can use macros such as `P_GET_TARRAY` and `P_GET_TARRAY_REF`, which get a variable and a reference respectively. There are many similar macros, covering most common types.

After all parameters have been read, write `P_FINISH`. The code between `P_NATIVE_BEGIN` and `P_NATIVE_END` is the actual implementation.

## Convert any struct to and from Bytes

Definitions in the header:

```cpp
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void StructToBytes(const int32& StructReference, TArray<uint8>& Bytes);
DECLARE_FUNCTION(execStructToBytes);
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void BytesToStruct(int32& StructReference, const TArray<uint8>& Bytes);
DECLARE_FUNCTION(execBytesToStruct);
```

Implementation in the cpp file:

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

Compared with the original, `StructToBytes` now calls `Bytes.Reset()` before writing, so existing content in the array does not get mixed into the result.

**This pair is only suitable for purely numeric structs**, such as `int32`, `float` and `FVector`. It copies memory directly. If the struct contains an `FString`, a `TArray` or an object pointer, only memory addresses are copied. Saving those to disk or sending them to another machine is meaningless, and restoring them may crash. For such structs use the Json version below, or see [Blueprint generic struct serialization](</en/blog/ue-blueprint-struct-serialization/>).

## Convert any struct to and from a Json string

First add this to `Build.cs`:

```csharp
PublicDependencyModuleNames.AddRange(new string[] { "Json", "JsonUtilities" });
```

Definitions in the header:

```cpp
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void StructToJsonObjectString(const int32& StructReference, FString& JSONString);
DECLARE_FUNCTION(execStructToJsonObjectString);
UFUNCTION(BlueprintPure, CustomThunk, Category = "Convert", meta = (CustomStructureParam = "StructReference"))
static void JsonObjectStringToStruct(int32& StructReference, const FString& JSONString);
DECLARE_FUNCTION(execJsonObjectStringToStruct);
```

Implementation in the cpp file:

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

The original `JsonObjectStringToStruct` used `TJsonWriter` and `Serialize` by mistake. That wrote an empty object into the string and never read the content passed in. It now reads with `TJsonReader` and `Deserialize`. If the input is not valid Json, the struct is left unchanged.
