---
title: 用 UE C++ 创建简单 UDP
description: 用 FUdpSocketBuilder、FUdpSocketSender 和 FUdpSocketReceiver 实现蓝图可用的 UDP 收发，附完整的关闭和释放代码。
type: blog
slug: ue-cpp-simple-udp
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
translationKey: ue-cpp-simple-udp
---

用引擎自带的 `FUdpSocketBuilder`、`FUdpSocketSender` 和 `FUdpSocketReceiver`，可以很快搭出一个能在蓝图里使用的 UDP 收发对象。原笔记写于 2024 年 8 月，这次补上了关闭和释放的部分，完整代码在 UE 5.3、5.6 和 5.9 中编译并实际收发过。

## 模块依赖

在 `Build.cs` 中加入：

```csharp
PublicDependencyModuleNames.AddRange(new string[] { "Sockets", "Networking" });
```

## 创建套接字

```cpp
Socket = FUdpSocketBuilder(UDPName)
	.AsReusable()
	.AsNonBlocking()
	.BoundToEndpoint(Ipv4)
	.WithSendBufferSize(1024 * 1024)
	.WithReceiveBufferSize(1024 * 1024);
```

通过 `FUdpSocketBuilder` 这个 UDP 套接字创建器直接创建即可，BufferSize 我通常用 1024\*1024。

## 创建发送器

```cpp
SocketSender = new FUdpSocketSender(Socket, *(UDPName + TEXT("_Sender")));
```

这里需要两个参数：套接字和名字。调用的时候直接用 `Send` 就行，但是要指定目标 IP 和端口。

## 创建接收器

```cpp
SocketReceiver = new FUdpSocketReceiver(Socket, FTimespan::FromMilliseconds(100), *(UDPName + TEXT("_Receiver")));
```

接收器创建需要三个参数：套接字、等待时间、名字。它会创建一个线程来处理接收，所以收到信息后要回到 GameThread 再去广播委托。

回到主线程时，对象可能已经被回收了。原来的写法直接捕获 `this`，现在改成弱引用，广播前先检查对象还在不在。

## 关闭和释放

接收器和发送器各自带有线程，都在使用同一个套接字。所以关闭顺序是先删除接收器和发送器（析构时会停掉线程），最后再关闭并销毁套接字。对象销毁时也要走一遍，否则端口会一直被占用。

## 完整代码

`UDPHandle.h`：

```cpp
#pragma once
#include "CoreMinimal.h"
#include "UObject/Object.h"
#include "UDPHandle.generated.h"

class FSocket;
class FUdpSocketSender;
class FUdpSocketReceiver;

DECLARE_LOG_CATEGORY_EXTERN(LogUDP, Log, All);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(FUDPRecv, const TArray<uint8>&, Data, const FString&, IP, int32, Port);

UCLASS(BlueprintType)
class MYPROJECT_API UUDPHandle : public UObject
{
	GENERATED_BODY()
public:
	UPROPERTY(BlueprintAssignable)
	FUDPRecv UDPRecv;

	UFUNCTION(BlueprintCallable, Category = "UDP")
	bool OpenSocket(const FString& UDPName, const FString& IP, int32 Port);

	UFUNCTION(BlueprintCallable, Category = "UDP")
	void SendData(const TArray<uint8>& Data, const FString& IP, int32 Port) const;

	UFUNCTION(BlueprintCallable, Category = "UDP")
	void CloseSocket();

	virtual void BeginDestroy() override;

private:
	FSocket* Socket = nullptr;
	FUdpSocketSender* SocketSender = nullptr;
	FUdpSocketReceiver* SocketReceiver = nullptr;
};
```

`UDPHandle.cpp`：

```cpp
#include "UDPHandle.h"
#include "Async/Async.h"
#include "Common/UdpSocketBuilder.h"
#include "Common/UdpSocketReceiver.h"
#include "Common/UdpSocketSender.h"
#include "Sockets.h"
#include "SocketSubsystem.h"

DEFINE_LOG_CATEGORY(LogUDP);

bool UUDPHandle::OpenSocket(const FString& UDPName, const FString& IP, int32 Port)
{
	CloseSocket();

	FIPv4Endpoint Ipv4;
	if (!FIPv4Endpoint::Parse(FString::Printf(TEXT("%s:%d"), *IP, Port), Ipv4))
	{
		UE_LOG(LogUDP, Error, TEXT("Invalid Endpoint!"));
		return false;
	}

	Socket = FUdpSocketBuilder(UDPName)
		.AsReusable()
		.AsNonBlocking()
		.BoundToEndpoint(Ipv4)
		.WithSendBufferSize(1024 * 1024)
		.WithReceiveBufferSize(1024 * 1024);
	if (Socket == nullptr || Socket->GetSocketType() != SOCKTYPE_Datagram)
	{
		UE_LOG(LogUDP, Error, TEXT("Socket Build Fail!"));
		CloseSocket();
		return false;
	}

	SocketSender = new FUdpSocketSender(Socket, *(UDPName + TEXT("_Sender")));

	SocketReceiver = new FUdpSocketReceiver(Socket, FTimespan::FromMilliseconds(100), *(UDPName + TEXT("_Receiver")));
	TWeakObjectPtr<UUDPHandle> WeakThis(this);
	SocketReceiver->OnDataReceived().BindLambda([WeakThis](const FArrayReaderPtr& DataPtr, const FIPv4Endpoint& Endpoint)
	{
		TArray<uint8> Data;
		Data.AddUninitialized(DataPtr->TotalSize());
		DataPtr->Serialize(Data.GetData(), DataPtr->TotalSize());

		const FString SenderIP = Endpoint.Address.ToString();
		const int32 SenderPort = Endpoint.Port;

		AsyncTask(ENamedThreads::GameThread, [WeakThis, Data, SenderIP, SenderPort]()
		{
			if (UUDPHandle* Handle = WeakThis.Get())
			{
				Handle->UDPRecv.Broadcast(Data, SenderIP, SenderPort);
			}
		});
	});
	SocketReceiver->Start();
	return true;
}

void UUDPHandle::SendData(const TArray<uint8>& Data, const FString& IP, int32 Port) const
{
	FIPv4Endpoint Endpoint;
	if (SocketSender && FIPv4Endpoint::Parse(FString::Printf(TEXT("%s:%d"), *IP, Port), Endpoint))
	{
		const TSharedRef<TArray<uint8>, ESPMode::ThreadSafe> Sender = MakeShared<TArray<uint8>, ESPMode::ThreadSafe>(Data);
		SocketSender->Send(Sender, Endpoint);
	}
}

void UUDPHandle::CloseSocket()
{
	// 先停接收和发送线程，再关套接字
	delete SocketReceiver;
	SocketReceiver = nullptr;

	delete SocketSender;
	SocketSender = nullptr;

	if (Socket)
	{
		Socket->Close();
		ISocketSubsystem::Get(PLATFORM_SOCKETSUBSYSTEM)->DestroySocket(Socket);
		Socket = nullptr;
	}
}

void UUDPHandle::BeginDestroy()
{
	CloseSocket();
	Super::BeginDestroy();
}
```

## 使用时要注意

- 对象需要被变量引用住，否则会被垃圾回收，回收时套接字也会一起关闭。
- 要接收其他机器发来的数据，`OpenSocket` 的 IP 填 `0.0.0.0`，填 `127.0.0.1` 只能收到本机的数据。
- UDP 不保证送达，也不保证顺序，需要的话得自己在协议里处理。
