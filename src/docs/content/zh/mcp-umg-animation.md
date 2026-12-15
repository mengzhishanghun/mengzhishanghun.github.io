---
title: 编辑 UMG 动画
type: doc
slug: mcp-umg-animation
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
docPage:
  work: mcp-umg
  group: features
  slug: animation
  order: 13
lang: zh
translationKey: doc:mcp-umg:animation
---

动画编辑支持 UE 5.2–5.8。先告诉 AI 要操作的 WBP、动画、控件及期望的时间和值；已有动画先读取，避免覆盖无关轨道或关键帧。

> 请在 /Game/UI/WBP_Menu 创建 Intro 动画，让 StartButton 的透明度在 0 到 0.3 秒由 0 变为 1，使用 Linear 插值。如果 Intro 已存在，先列出轨道与关键帧，不覆盖。完成后先展示结果，不自动保存。

UE 5.2–5.5 仅支持通过安全检查的独立、原生父类 Widget Blueprint；继承、嵌套蓝图控件、用户定义结构体和互相引用会被拒绝，单向的类型引用不再拦截动画编辑（编辑后不自动编译，状态为 `Skipped`，需要用 MCPBlueprint 的 `CompileBlueprint` 编译），详见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。

UE 5.2–5.5 不会为材质动画自动加载画刷资源；先准备已加载、就绪且类型匹配的资源。动画采样截图仍需要 UE 5.6–5.8，见[临时预览](/zh/works/mcp-umg/docs/preview-runtime/)。

## 创建、读取与删除动画

1. 用 ListAnimations 读取当前动画，Offset 默认 0，MaxResults 默认 50、最多 100；继续读取后续页，轨道概览被截断时再用 GetAnimationDetail。
2. 新动画用 CreateAnimation，必填 BlueprintPath、唯一 AnimationName；LengthSeconds 默认 1，必须为大于 0 的有限数字。
3. 添加轨道并查看结果，最后按需要调用 MZSH_SaveAssets 保存。

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","LengthSeconds":0.3}
```

该参数用于 CreateAnimation。随后用 AddAnimationTrack 添加淡入轨道：

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"StartButton","PropertyPath":"RenderOpacity","Keys":[{"Time":0,"Value":0,"Interp":"Linear"},{"Time":0.3,"Value":1,"Interp":"Linear"}]}
```

DeleteAnimation 使用 BlueprintPath 与 AnimationName。删除仍被图表引用的动画时，会返回 ReferencingNodeGuids 和警告；需要删除或重新绑定这些节点，否则蓝图会编译失败。工具不会自动修复相关业务图表。

## 通用属性轨道

`AddAnimationTrack`、`SetAnimationKeys` 和 `RemoveAnimationTrack` 按目标对象的真实属性解析 `PropertyPath`。TargetKind 默认为 `"Widget"`；设置为 `"Slot"` 时，属性属于该控件当前的 PanelSlot，例如 HorizontalBoxSlot 的 `Padding`。可选的 `SlotWidgetName` 必须与当前槽对象名称一致。根 Widget 没有槽；控件重挂到另一槽后，旧绑定会被拒绝，需要先修复旧绑定。

| 属性类型 | `Value` 格式 |
|---|---|
| `float` | 有限数字，例如 ProgressBar 的 `Percent` |
| `double` | 有限数字，保留 double 精度 |
| `int32` | -2147483648 至 2147483647 的整数；阶梯插值，省略 `Interp` 或使用 `Constant`，不得携带切线字段 |
| 独立 2/3/4 维向量 | 完整的 `{X,Y}`、`{X,Y,Z}` 或 `{X,Y,Z,W}`，不得缺项、多项或使用单个数字 |
| `bool` | `true` 或 `false` |
| `uint8` | 0 至 255 的整数 |
| 以 `uint8` 存储的枚举 | 该属性实际枚举中的名称，例如 `Visibility` 的 `Hidden` |
| `FLinearColor`、`FColor`、`FSlateColor` | `{R,G,B,A}`，颜色分量使用线性浮点值；`A` 可省略，默认 1 |
| `FMargin` | `{Left,Top,Right,Bottom}`，四项都必填 |
| `FWidgetTransform` 分量 | `.Translation`、`.Scale`、`.Shear` 使用 `{X,Y}` 或同时作用于两轴的单个数字；`.Angle` 使用角度数字 |

路径可包含固定结构体字段，并使用实际属性名称保存。数组、集合、映射、固定数组、跨 UObject 路径、废弃属性，以及 `int32`、`uint8` 以外的整数属性不受支持。属性还必须有可用的播放更新路线：匹配的引擎访问器、原生 setter、签名兼容的 `Set<Property>`，或可安全直接写入的 `Interp` 字段。嵌套字段若会误用根对象的同名 setter，或绕过父属性的刷新逻辑，会被拒绝。仅有可写字段不代表它能用于动画。

向量类型按真实反射结构区分：float 使用 `FVector2f`、`FVector3f`、`FVector4f`；double 使用 `FVector2D`、`FVector`、`FVector4`，以及显式的 `FVector3d`、`FVector4d`。float 分量必须在 float 可表示范围内，double 分量必须有限。已有向量轨道、区段和通道的维数必须与属性一致；已有整数通道若启用线性插值，也会被拒绝，不会自动修复。

对没有原生 setter 或完整路径访问器、且名称以小写 `b` 开头的 bool 属性，只要存在 `Set` 加完整属性名或去掉 `b` 后名称的任一种函数，就会拒绝普通 setter 路线，以避免不同引擎版本产生不同播放行为；两种函数均不存在时，才可按 `Interp` 字段规则直接写入。大写 `B` 不作前缀处理，例如 `Busy` 对应 `SetBusy`，并检查其签名。

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"Progress","PropertyPath":"Percent","Keys":[{"Time":0,"Value":0},{"Time":1,"Value":1,"Interp":"Linear"}]}
```

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"Progress","TargetKind":"Slot","PropertyPath":"Padding","Keys":[{"Time":0,"Value":{"Left":0,"Top":0,"Right":0,"Bottom":0}},{"Time":1,"Value":{"Left":20,"Top":0,"Right":20,"Bottom":0}}]}
```

先用 `AddAnimationTrack` 创建轨道；随后用同一目标与路径调用 `SetAnimationKeys`。`bReplaceAll` 默认 `true`，替换目标通道的键；设为 `false` 时合并键。`FWidgetTransform` 的四个分量共用一个父轨道，替换某分量时保留其他分量的键；用任一分量路径调用 `RemoveAnimationTrack` 会删除整个父轨道。原有 `RenderTransform` 分量和 CanvasPanelSlot 的 `LayoutData.Offsets` 路径继续可用。

同一绑定中的完整属性路径必须唯一。重复轨道、类型或枚举不一致、多区段及不兼容通道会在修改前被拒绝。

UE 5.4 和 UE 5.5 另有一条限制：同一个动画里不能同时存在 Enum 轨道和原始 `uint8` 轨道。引擎在这两个版本播放这种组合时会触发 MovieScene 断言并崩溃，所以 `AddAnimationTrack` 会在修改前拒绝创建后加入的那一种，并提示先删除另一种轨道。UE 5.2、5.3、5.6–5.8 不受此限制。Add、Set、Remove 支持 Undo/Redo，均不保存资产；完成编辑后请显式保存蓝图。

`DuplicateAnimation` 深拷贝源动画的 MovieScene、轨道和 Widget 绑定，源动画不变；新名称必须唯一。`SetAnimationPlaybackRange` 以秒设置 `[StartSeconds, EndSeconds)`，所有参数先验证后在一个事务中写入。两者均只标脏，不保存。

`SetAnimationKeys` 的 Cubic 键可使用 `TangentMode`（`Auto`、`User`、`Break`）和有限数值 `ArriveTangent`、`LeaveTangent`；Linear 或 Constant 携带切线会被拒绝，且不修改资产。

`GetAnimationDetail` 同时返回 Cubic 键的切线模式与入/出切线。`Auto` 由引擎计算切线；手工斜率请使用 `User` 或 `Break`。切线必须是 JSON 数字且在 float 可表示范围内。

`GetAnimationDetail` 使用 `DoubleChannels` 和 `IntegerChannels` 返回相应通道，向量轨道另含 `Dimensions`；这些通道与其他轨道共用分页额度。

`GetAnimationDetail` 还分页返回绑定 GUID、轨道/区段索引及 Float、Double、Integer、Bool、Byte 通道的键详情。先用它确定精确位置，再用 `EditAnimationKeys` 删除、清空或平移一个通道中的键。请求需要 `BindingGuid`、`WidgetName`（Slot 绑定另传 `SlotWidgetName`）、`TrackIndex`、`SectionIndex`、`ChannelType` 和 `ChannelIndex`。`Operation` 为 `Delete`、`Clear` 或 `Shift`；用整数 tick 帧数组 `Frames`，或同时给出含端点的 `StartSeconds`、`EndSeconds` 选择键。`Clear` 不带选择器时清空整个通道；`Shift` 还需 `ShiftSeconds`，目标不得碰撞现有键或超出播放范围。

`bDryRun` 默认 `true`，返回本次区段的 `Fingerprint` 和受影响键数。实际应用时传 `bDryRun:false` 与该值作为 `ExpectedFingerprint`；过期指纹会被拒绝。修改后蓝图仍需显式保存。

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","SourceAnimationName":"FadeIn","NewAnimationName":"FadeInFast"}
```

`RenameAnimation` 使用 `BlueprintPath`、现有 `AnimationName` 和唯一的 `NewAnimationName` 重命名动画；新名称不能与控件、其他动画或蓝图成员冲突。若父类原生 `BindWidgetAnim` 或 `BindWidgetAnimOptional` 属性使用旧名称，或有已知外部资产引用该 Widget Blueprint，工具会拒绝重命名；图表字符串引脚含旧动画名时也会拒绝，需要先人工复核这些依赖。重命名后仍需显式保存。

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"FadeIn","NewAnimationName":"FadeInFast"}
```

## 材质参数轨道

AddAnimationTrack、SetAnimationKeys 和 RemoveAnimationTrack 的 TrackKind 可设为 MaterialParameter。此时 TargetKind 必须为 Widget，PropertyPath 指向控件上的直接 FSlateBrush 属性，例如 Image 的 Brush；画刷已引用 UI 域材质，材质中已有指定名称和类型的参数。

还须提供 ParameterName 和 ParameterType（Scalar 或 Vector）。Scalar 的 Value 为有限数字，Vector 使用有限的线性色彩对象 `{R,G,B,A}`。以下示例要求已有 LogoImage，其 Brush 材质存在标量参数 Reveal；用于 AddAnimationTrack：

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","WidgetName":"LogoImage","TrackKind":"MaterialParameter","PropertyPath":"Brush","ParameterName":"Reveal","ParameterType":"Scalar","Keys":[{"Time":0,"Value":0,"Interp":"Linear"},{"Time":0.3,"Value":1,"Interp":"Linear"}]}
```

SetAnimationKeys 使用同样的目标及材质字段编辑已有轨道，bReplaceAll 默认 true；RemoveAnimationTrack 使用同样的材质定位字段删除指定参数。工具不创建材质或不存在的参数。临时预览另有材质实例复制条件，见[临时预览](/zh/works/mcp-umg/docs/preview-runtime/)。

## 事件轨道

先在该 WBP 中准备唯一、无用户参数的 Custom Event，例如 OnIntroMarker。用 AddAnimationTrack 的 TrackKind=Event、PropertyPath=Event 添加动画根事件轨道；Keys 中只使用 Time 和字符串 Value，Value 为已有自定义事件名，不接受插值或切线。

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","TrackKind":"Event","PropertyPath":"Event","Keys":[{"Time":0.25,"Value":"OnIntroMarker"}]}
```

此操作不需要 WidgetName。若存在多个根事件轨道、多区段或非 trigger 区段，会拒绝修改；两个键也不能量化到同一动画帧。

SetAnimationKeys 用同样定位方式编辑已有事件轨道，bReplaceAll 默认 true、替换事件键，false 合并。RemoveAnimationTrack 使用 BlueprintPath、AnimationName、TrackKind=Event、PropertyPath=Event 删除唯一根事件轨道。事件在正常播放时可执行项目逻辑；临时预览会移除事件轨道，不用于执行这些事件。

## 精确编辑事件关键帧

`GetAnimationDetail` 的 `RootTracks` 返回动画根轨道，包含事件轨道各区段的 `EventChannels`、`ChannelIndex`、键的 `Frame` 和 `Time`，以及可用的事件名称、端点 GUID 和编译状态。`TrackIndex` 是根轨道列表中的原始索引，不能按事件轨道过滤后重新编号。`Bindings` 中的轨道与 `RootTracks` 共用 `Offset`、`MaxItems` 和 `NextOffset`；`ContextOnly:true` 的父对象仅用于定位当前页的子项。

编辑根事件通道时，显式传入 `TrackScope:"Root"` 和 `ChannelType:"Event"`，并使用返回的 `TrackIndex`、`SectionIndex`、`ChannelIndex`。请求中不得出现 `BindingGuid`、`WidgetName` 或 `SlotWidgetName`，空字符串也不允许。省略 `TrackScope` 时仍使用 `Binding`，支持 Float、Double、Integer、Bool、Byte 通道及绑定地址。

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","AnimationName":"Intro","TrackScope":"Root","TrackIndex":0,"SectionIndex":0,"ChannelType":"Event","ChannelIndex":0,"Operation":"Shift","StartSeconds":0.25,"EndSeconds":0.25,"ShiftSeconds":0.25,"bDryRun":true}
```

这个请求选择 0.25 秒处的事件并预览将其平移到 0.5 秒。应用时将同一请求中的 `bDryRun` 改为 `false`，并将返回的 `Fingerprint` 填入 `ExpectedFingerprint`。若轨道或区段被替换、地址重排、播放范围或区段内容发生变化，请重新预览。

`Delete` 删除所选事件；`Clear` 不带选择器时清空该事件通道。`Frames` 使用整数 tick 帧，时间范围包含两个端点。平移目标不能与未选中的键碰撞，也不能超出播放范围。编辑保留剩余事件的端点和 payload，支持 Undo/Redo；工具不会保存资产，请在确认结果后显式保存蓝图。

## 工具参数

| 工具 | 说明 | 参数 |
|------|------|------|
| `ListAnimations` | 列出全部动画 | 必填：`BlueprintPath`。可选：`Offset`、`MaxResults`。 |
| `GetAnimationDetail` | 获取动画详情 | 必填：`BlueprintPath`、`AnimationName`。可选：`Offset`、`MaxItems`。 |
| `CreateAnimation` | 创建动画 | 必填：`BlueprintPath`、`AnimationName`。可选：`LengthSeconds`。 |
| `DeleteAnimation` | 删除动画 | 必填：`BlueprintPath`、`AnimationName`。 |
| `AddAnimationTrack` | 添加动画轨道 | 必填：`BlueprintPath`、`AnimationName`、`PropertyPath`、`Keys`。可选：`WidgetName`、`TargetKind`、`SlotWidgetName`、`TrackKind`、`ParameterName`、`ParameterType`。 |
| `RemoveAnimationTrack` | 删除精确指定的属性轨道、材质参数或根事件轨道 | 必填：`BlueprintPath`、`AnimationName`、`PropertyPath`。可选：`WidgetName`、`TargetKind`、`SlotWidgetName`、`TrackKind`、`ParameterName`、`ParameterType`。 |
| `SetAnimationKeys` | 设置动画关键帧 | 必填：`BlueprintPath`、`AnimationName`、`PropertyPath`、`Keys`。可选：`WidgetName`、`TargetKind`、`SlotWidgetName`、`TrackKind`、`ParameterName`、`ParameterType`、`bReplaceAll`。 |
| `DuplicateAnimation` | 复制动画、轨道及 Widget 绑定 | 必填：`BlueprintPath`、`SourceAnimationName`、`NewAnimationName`。 |
| `SetAnimationPlaybackRange` | 以秒设置动画播放区间 | 必填：`BlueprintPath`、`AnimationName`、`StartSeconds`、`EndSeconds`。 |
| `EditAnimationKeys` | 预演并精确删除、清空或平移选定关键帧 | 必填：`BlueprintPath`、`AnimationName`、`TrackIndex`、`SectionIndex`、`ChannelType`、`ChannelIndex`、`Operation`。可选：`BindingGuid`、`WidgetName`、`SlotWidgetName`、`TrackScope`、`Frames`、`StartSeconds`、`EndSeconds`、`ShiftSeconds`、`ExpectedFingerprint`、`bDryRun`。 |
| `RenameAnimation` | 重命名现有动画 | 必填：`BlueprintPath`、`AnimationName`、`NewAnimationName`。 |
