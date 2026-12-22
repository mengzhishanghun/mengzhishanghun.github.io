---
title: 用 UE C++ 创建动态枚举
description: 从项目设置读取枚举项，在引擎子系统中写入 UEnum，让蓝图直接使用，打包后同样有效。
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
lang: zh
translationKey: ue-cpp-dynamic-enum
---

有些枚举需要策划在编辑器里配置，又想在蓝图里当成普通枚举使用。做法是 C++ 里只声明枚举的名字，具体的值从项目设置里读取，启动时再写进去。原笔记写于 2024 年 8 月，这次整理成了一份可以直接编译的代码，在 UE 5.3、5.6 和 5.9 中运行过。

## 第一步，声明枚举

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

如上，先要声明枚举的名字，里面只放一个 `None`。

## 第二步，配置枚举

在 `Build.cs` 中加入 `DeveloperSettings` 模块：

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

编译后在项目设置里就能看到这两个数组，把枚举的值填进去即可。配置保存在 `DefaultGame.ini` 中。自定义配置的更多用法见[自定义配置 DeveloperSettings](</zh/blog/ue-developer-settings/>)。

## 第三步，在引擎子系统中处理枚举

我一开始用的是编辑器子系统 `UEditorSubsystem`，但它在打包后不存在。经过打包实验，换成引擎子系统 `UEngineSubsystem` 之后，打包不需要再修改。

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

> UE 5.8 起，上面这种 `SetEnums` 写法会有弃用警告（目前仍可编译运行）。5.8 及以上可以换成 `DynamicEnum->SetEnums(EnumNameArray, DynamicEnum->GetCppForm(), DynamicEnum->GetUnderlyingType(), EEnumFlags::None, UEnum::EAddMaxKeyIfMissing::Yes)`。

`DynamicInitEnum` 是创建动态枚举的核心，它会直接覆盖之前的枚举。引擎子系统在引擎启动时就初始化，早于游戏里的蓝图运行，所以枚举可以在蓝图中正常使用。

## 第四步，初始化并响应设置修改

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

`OnSettingChanged` 只在编辑器里存在，所以这部分都要用 `WITH_EDITOR` 包起来，否则打包会编译失败。

想增加新的动态枚举，需要改三个地方：声明枚举，在设置里加一个数组，再在 `Initialize` 和 `OnSettingChanged` 里各加一行。

## 注意

- C++ 里没有这些新增的枚举项，要在 C++ 中判断，可以强转为 `int32` 使用。值按配置里的顺序排列，`None` 是 0，后面依次加 1。
- 引擎会自动在最后补一个 `_MAX` 项，遍历枚举时要跳过它。
- 枚举基于 `uint8`，不要配置超过 255 项。
- 已经在用的枚举项不要随意改名或调整顺序，否则之前保存的值可能对不上。
