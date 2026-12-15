---
title: 快速上手
type: doc
slug: mcp-umg-quick-start
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
docPage:
  work: mcp-umg
  group: getting-started
  slug: quick-start
  order: 2
lang: zh
translationKey: doc:mcp-umg:quick-start
---

先列出已有界面资产，再读取目标控件树。以下基础操作支持 UE 5.2–5.8；UE 5.2–5.5 请使用独立、原生父类且通过安全检查的蓝图，具体条件见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。没有现成界面时，可以直接使用下方创建示例。

1. 打开目标 UE 工程，确认插件已启用，并连接 AI 客户端。
2. 将下面这段话发给 AI：

   > 请列出 /Game/UI 下的 Widget Blueprint。我选定其中一个后，读取它的控件树，告诉我根容器、按钮和文本控件的名称。只查看，不修改或保存。

3. 选中返回的资产路径，让 AI 读取控件树。内容目录不是 `/Game/UI` 时，替换为实际目录；没有已有界面时，可使用后面的完整创建示例。
4. 需要修改时，明确资产路径、控件名称、目标效果与保存范围。例如：

   > 请先读取 /Game/UI/WBP_Menu 中 TitleText 的 Text 和 RenderOpacity，再把文字改为“主菜单”、透明度改为 1。只修改这两个属性，展示设计截图后保存这个 Widget Blueprint。

上述修改要求目标控件实际存在，且目标字段可写；AI 应先读取属性，不按界面上显示的中文标签猜字段名。

查询参数示例，分别用于 `ListWidgetBlueprints` 和 `GetWidgetTree`：

```json
{"PathFilter":"/Game/UI","MaxResults":20}
```

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","Offset":0,"MaxItems":200}
```


## 创建一个带点击消息的按钮界面

此例支持 UE 5.2–5.8，无需可选框架、自定义类或素材；UE 5.2–5.5 使用插件默认的原生 UserWidget 父类，并保持资产独立。先确认 `/Game/UI/WBP_MCPMenu` 不存在；已有同名资产时换一个新路径，并替换下文所有 AssetPath/BlueprintPath。

可以把这段需求发给 AI：

> 请创建 /Game/UI/WBP_MCPMenu，使用 CanvasPanel 根容器。在实际根容器下添加 StartButton，按钮里添加 StartLabel，文字为“开始”。按钮位于左上角 40、80，大小 240×64；OnClicked 追加一条 PrintString，消息为“开始”。同名资产已存在就停止。按步骤创建，展示 1280×720 设计截图，最后只保存这个 WBP。不要创建游戏运行实例或修改关卡。

以下按顺序展示工具参数。部分步骤直接修改内存，没有统一的预览开关。

1. **CreateWidgetBlueprint：创建资产。**

```json
{"AssetPath":"/Game/UI/WBP_MCPMenu","RootWidgetClass":"CanvasPanel"}
```

2. **GetWidgetTree：查看根名称。** 创建结果中的 RootWidget 也提供根名称。后续假设它是 RootCanvasPanel；实际不同时替换第 3 步的 ParentName。

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu"}
```

3. **AddWidget：添加按钮，再添加文字。** Button 只接收一个直接子控件。

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetClass":"Button","WidgetName":"StartButton","ParentName":"RootCanvasPanel"}
```

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetClass":"TextBlock","WidgetName":"StartLabel","ParentName":"StartButton"}
```

4. **SetWidgetProperties：设置文字。**

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartLabel","Properties":{"Text":"开始"}}
```

5. **SetWidgetLayout：预检布局。** 确认成功后，保持其余字段不变，将 dryRun 改为 false 执行。

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartButton","dryRun":true,"Layout":{"canvas":{"anchors":{"min":{"x":0,"y":0},"max":{"x":0,"y":0}},"offsets":{"left":40,"top":80,"right":240,"bottom":64},"alignment":{"x":0,"y":0},"autoSize":false,"zOrder":0}}}
```

6. **BindWidgetEvent：建立点击事件。** 此步只创建事件节点，不发送点击。

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartButton","EventName":"OnClicked"}
```

7. **AddEventActions：追加消息动作。** 本例只调用一次；重复追加会重复打印。

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartButton","EventName":"OnClicked","Actions":[{"Type":"PrintString","Message":"开始"}],"bReplaceExisting":false}
```

8. **MZSH_CaptureWidget：查看设计结果。** 需要时自动编译；报告编译错误时先处理，不继续保存。

```json
{"AssetPath":"/Game/UI/WBP_MCPMenu","Width":1280,"Height":720}
```

9. **MZSH_SaveAssets：保存这个 WBP。** `CompileBeforeSave` 让工具先编译，编译失败则不写盘。

```json
{"Assets":[{"AssetPath":"/Game/UI/WBP_MCPMenu"}],"CompileBeforeSave":true}
```

内容浏览器中会出现该 WBP，设计器中可见“开始”按钮，事件图中包含 OnClicked 与 PrintString。设计截图不会执行点击。需要体验行为时，由项目逻辑创建并显示该界面，再在运行页面中点击。
