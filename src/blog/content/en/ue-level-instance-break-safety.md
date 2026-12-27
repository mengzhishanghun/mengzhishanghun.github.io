---
title: "Batch break Level Instances in UE C++, including nested ones"
description: "Break Level Instances in a scene with C++, including nested instances exposed during the process, and examine the loop's exit conditions."
type: blog
slug: ue-level-instance-break-safety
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
translationKey: ue-level-instance-break-safety
sourceHash: "4bb033a04b8feaf03473b3a53c5fc08cd47a03b2cbb70275d3d00edf3846c9b9"
generatedBodyHash: "419af752b561a69ac513db660f75df48995cf1838aeabaa27dfb14c7c40fabb3"
translationStatus: translated
---

Break All LevelInstances
===

# Introduction

This function recursively breaks all LevelInstances in the scene.

# Implementation

```C++
UFUNCTION(BlueprintCallable, meta=(WorldContext="WorldContextObject", CallableWithoutWorldContext))  
static void BreakAllLevelInstance(UObject* WorldContextObject);
```

```C++
void UMyBlueprintFunctionLibrary::BreakAllLevelInstance(UObject* WorldContextObject)
{
	if(WorldContextObject)
	{
		TArray<AActor*> OutActor;
		bool Stop;
		do
		{
			Stop = true;
			OutActor.Empty();
			UGameplayStatics::GetAllActorsOfClass(WorldContextObject, ALevelInstance::StaticClass(), OutActor);
			for(const auto& It : OutActor)
			{
				if(ILevelInstanceInterface* LevelInstance = Cast<ILevelInstanceInterface>(It))
				{
					if(!LevelInstance || !Cast<AActor>(LevelInstance))continue;
					UE_LOG(LogTemp, Log, TEXT("BreakLevelInstance::%s"), *It->GetPathName());
					WorldContextObject->GetWorld()->GetSubsystem<ULevelInstanceSubsystem>()->BreakLevelInstance(LevelInstance, 1);
					Stop = false;
				}
			}	
		}
		while (!Stop);
	}
}
```
