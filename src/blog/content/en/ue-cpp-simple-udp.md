---
title: "Creating a Simple UDP Connection in UE C++"
description: "Send and receive UDP data from Blueprints with FUdpSocketBuilder, FUdpSocketSender and FUdpSocketReceiver, with complete code for closing and releasing the socket."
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
lang: en
translationKey: ue-cpp-simple-udp
sourceHash: ec43770e8540d26ac70a85e682c11efac13e2cbd2cc2ecfb7471e95436ad3ab6
generatedBodyHash: a99baedf0a4fdcd3f4f5e41230df854886dd3aeaf18d2e3ab6645f6de6c0e6b9
translationStatus: translated
---

With the engine's own `FUdpSocketBuilder`, `FUdpSocketSender` and `FUdpSocketReceiver`, you can quickly build a UDP object that sends and receives data and works in Blueprints. The original note was written in August 2024. This time I added the closing and release code, then compiled the complete code and actually sent and received data with it in UE 5.3, 5.6 and 5.9.

## Module dependencies

Add this to `Build.cs`:

```csharp
PublicDependencyModuleNames.AddRange(new string[] { "Sockets", "Networking" });
```

## Create the socket

```cpp
Socket = FUdpSocketBuilder(UDPName)
	.AsReusable()
	.AsNonBlocking()
	.BoundToEndpoint(Ipv4)
	.WithSendBufferSize(1024 * 1024)
	.WithReceiveBufferSize(1024 * 1024);
```

`FUdpSocketBuilder` is a UDP socket builder, so you can create the socket with it directly. For BufferSize I usually use 1024\*1024.

## Create the sender

```cpp
SocketSender = new FUdpSocketSender(Socket, *(UDPName + TEXT("_Sender")));
```

It takes two parameters: the socket and a name. To send data, just call `Send` with the target IP and port.

## Create the receiver

```cpp
SocketReceiver = new FUdpSocketReceiver(Socket, FTimespan::FromMilliseconds(100), *(UDPName + TEXT("_Receiver")));
```

The receiver takes three parameters: the socket, the wait time and a name. It creates a thread to handle receiving, so after data arrives you need to return to the GameThread before broadcasting the delegate.

By the time execution returns to the game thread, the object may already have been garbage collected. The original code captured `this` directly; it now uses a weak reference and checks that the object still exists before broadcasting.

## Close and release

The receiver and the sender each have their own thread, and both use the same socket. So the order is to delete the receiver and sender first (their destructors stop the threads), then close and destroy the socket. The same steps have to run when the object is destroyed, or the port will stay occupied.

## Complete code

`UDPHandle.h`:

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

`UDPHandle.cpp`:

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
	// Stop the receiver and sender threads before closing the socket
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

## Things to watch for

- The object must be referenced by a variable, or it will be garbage collected, and the socket will be closed along with it.
- To receive data from other machines, pass `0.0.0.0` as the IP to `OpenSocket`. With `127.0.0.1` you only receive data from the local machine.
- UDP guarantees neither delivery nor order. If you need them, handle them in your own protocol.
