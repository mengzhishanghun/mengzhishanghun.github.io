---
title: "Creating Dynamic Enums in UE C++"
description: "Read enum entries from Project Settings and write them into a UEnum from an engine subsystem, so Blueprints can use them directly, including in packaged builds."
type: blog
slug: ue-cpp-dynamic-enum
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
translationKey: ue-cpp-dynamic-enum
sourceHash: f7e7e59568047ccb23d281b04f1e5fad19f65406736d8967b37800543e70c4e9
generatedBodyHash: f78053201e99e7f1d1efc6f561ca7508fc25d9bc02464009d20b4986810e91c8
translationStatus: translated
---

Some enums need to be configured by designers in the editor, yet you still want to use them as ordinary enums in Blueprints. The approach is to declare only the enum's name in C++, read the actual values from Project Settings, and write them in at startup. The original note was written in August 2024. This time I put it together as code that compiles as is, and ran it in UE 5.3, 5.6 and 5.9.

## Step 1: declare the enums

```cpp
UENUM(BlueprintType)
enum class EDrivingMode : uint8
{
	None UMETA(DisplayName = "None")
};

UENUM(BlueprintType)
enum class EDrivingStatus : uint8
{
	None UMETA(DisplayName = "None")
};
```

As above, declare the enum names first, with only a `None` entry inside.

## Step 2: configure the enums

Add the `DeveloperSettings` module in `Build.cs`:

```csharp
PublicDependencyModuleNames.AddRange(new string[] { "DeveloperSettings" });
```

```cpp
UCLASS(config = Game, defaultconfig)
class MYPROJECT_API UMyDrivingTestSettings : public UDeveloperSettings
{
	GENERATED_BODY()
public:
	UPROPERTY(config, EditAnywhere, BlueprintReadOnly, Category = "Enum")
	TArray<FString> DrivingModeEnum;

	UPROPERTY(config, EditAnywhere, BlueprintReadOnly, Category = "Enum")
	TArray<FString> DrivingStatusEnum;
};
```

After compiling, the two arrays appear in Project Settings, where you fill in the enum values. The configuration is saved in `DefaultGame.ini`. For more on custom configuration, see [Custom Configuration with DeveloperSettings](</en/blog/ue-developer-settings/>).

## Step 3: process the enums in an engine subsystem

I started with the editor subsystem `UEditorSubsystem`, but it does not exist after packaging. After testing packaged builds, I switched to the engine subsystem `UEngineSubsystem`, and packaging needed no further changes.

```cpp
UCLASS()
class MYPROJECT_API UMyDrivingTestSubsystem : public UEngineSubsystem
{
	GENERATED_BODY()
public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

private:
	static void DynamicInitEnum(UEnum* DynamicEnum, const TArray<FString>& EnumArray, bool AddNone = true);

#if WITH_EDITOR
	void OnSettingChanged(UObject* Object, FPropertyChangedEvent& PropertyChangedEvent);
	FDelegateHandle SettingChangedHandle;
#endif
};
```

```cpp
void UMyDrivingTestSubsystem::DynamicInitEnum(UEnum* DynamicEnum, const TArray<FString>& EnumArray, bool AddNone)
{
	if (DynamicEnum == nullptr) return;
	TArray<TPair<FName, int64>> EnumNameArray;
	int64 CurEnumIndex = 0;
	if (AddNone)
	{
		EnumNameArray.Emplace(FName(*DynamicEnum->GenerateFullEnumName(TEXT("None"))), CurEnumIndex++);
	}
	for (const FString& It : EnumArray)
	{
		if (It.IsEmpty()) continue;
		EnumNameArray.Emplace(FName(*DynamicEnum->GenerateFullEnumName(*It)), CurEnumIndex++);
	}
	DynamicEnum->SetEnums(EnumNameArray, DynamicEnum->GetCppForm());
}
```

> From UE 5.8 on, this form of `SetEnums` produces a deprecation warning, although it still compiles and runs for now. In 5.8 and later you can use `DynamicEnum->SetEnums(EnumNameArray, DynamicEnum->GetCppForm(), DynamicEnum->GetUnderlyingType(), EEnumFlags::None, UEnum::EAddMaxKeyIfMissing::Yes)` instead.

`DynamicInitEnum` is the core of creating a dynamic enum. It overwrites the previous enum entries directly. Engine subsystems are initialized when the engine starts, before any game Blueprint runs, so the enums work normally in Blueprints.

## Step 4: initialize and respond to setting changes

```cpp
void UMyDrivingTestSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);

	UMyDrivingTestSettings* Settings = GetMutableDefault<UMyDrivingTestSettings>();
	DynamicInitEnum(StaticEnum<EDrivingMode>(), Settings->DrivingModeEnum);
	DynamicInitEnum(StaticEnum<EDrivingStatus>(), Settings->DrivingStatusEnum);

#if WITH_EDITOR
	SettingChangedHandle = Settings->OnSettingChanged().AddUObject(this, &UMyDrivingTestSubsystem::OnSettingChanged);
#endif
}

void UMyDrivingTestSubsystem::Deinitialize()
{
#if WITH_EDITOR
	if (UObjectInitialized())
	{
		GetMutableDefault<UMyDrivingTestSettings>()->OnSettingChanged().Remove(SettingChangedHandle);
	}
#endif
	Super::Deinitialize();
}

#if WITH_EDITOR
#define DYNAMIC_INIT_ENUM_ON_CHANGE(EnumType, EnumName) \
	if (PropertyChangedEvent.GetPropertyName() == GET_MEMBER_NAME_CHECKED(UMyDrivingTestSettings, EnumName)) \
	{ \
		DynamicInitEnum(StaticEnum<EnumType>(), Settings->EnumName); \
	}

void UMyDrivingTestSubsystem::OnSettingChanged(UObject* Object, FPropertyChangedEvent& PropertyChangedEvent)
{
	const UMyDrivingTestSettings* Settings = GetDefault<UMyDrivingTestSettings>();
	DYNAMIC_INIT_ENUM_ON_CHANGE(EDrivingMode, DrivingModeEnum);
	DYNAMIC_INIT_ENUM_ON_CHANGE(EDrivingStatus, DrivingStatusEnum);
}

#undef DYNAMIC_INIT_ENUM_ON_CHANGE
#endif
```

`OnSettingChanged` only exists in the editor, so all of this has to be wrapped in `WITH_EDITOR`, or packaging will fail to compile.

To add another dynamic enum, change three places: declare the enum, add an array to the settings, and add one line each to `Initialize` and `OnSettingChanged`.

## Notes

- The added entries do not exist in C++. To test for them in C++, cast to `int32`. Values follow the order in the configuration: `None` is 0 and each later entry adds 1.
- The engine automatically appends a `_MAX` entry. Skip it when iterating over the enum.
- The enum is based on `uint8`, so do not configure more than 255 entries.
- Do not casually rename or reorder entries that are already in use, or previously saved values may no longer match.
