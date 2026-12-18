---
title: Quick Start
type: doc
slug: mcp-umg-quick-start
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:quick-start
sourceHash: 1defe2957aa17eeb172a37626a28ad04f615b38f2d556a3413a0dd1daa036343
translationStatus: translated
generatedBodyHash: 33f39d3daadfaf03a98276a0cbfda7416909bc204a8eeef36da435da11a2daea
docPage:
  work: mcp-umg
  group: getting-started
  slug: quick-start
  order: 2
---

List the existing UI assets first, then read the target widget tree. The basic operations below support UE 5.2–5.9. On UE 5.2–5.5, use a standalone Blueprint with a native parent class that passes the safety checks. See [Versions and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/) for the exact conditions. If there is no existing UI, you can use the creation example below directly.

1. Open the target UE project, confirm the plugin is enabled, and connect the AI client.
2. Send the following message to the AI:

   > Please list the Widget Blueprints under /Game/UI. After I pick one, read its widget tree and tell me the names of the root container, buttons, and text widgets. View only. Do not modify or save anything.

3. Select a returned asset path and have the AI read the widget tree. If your content directory is not `/Game/UI`, replace it with the actual directory. If there is no existing UI, use the full creation example later on.
4. When you need to make changes, state the asset path, widget names, target result, and save scope. For example:

   > First read the Text and RenderOpacity of TitleText in /Game/UI/WBP_Menu, then change the text to "Main Menu" and the opacity to 1. Modify only these two properties, show a design screenshot, and then save this Widget Blueprint.

The change above requires that the target widget actually exists and the target field is writable. The AI should read the properties first and should not guess field names from the Chinese labels shown in the UI.

Query parameter examples, for `ListWidgetBlueprints` and `GetWidgetTree` respectively:

```json
{"PathFilter":"/Game/UI","MaxResults":20}
```

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","Offset":0,"MaxItems":200}
```


## Create a Button UI with a Click Message

This example supports UE 5.2–5.9 and needs no optional framework, custom class, or asset. On UE 5.2–5.5, it uses the plugin's default native UserWidget parent class and keeps the asset standalone. First confirm that `/Game/UI/WBP_MCPMenu` does not exist. If an asset with the same name exists, use a new path and replace every AssetPath/BlueprintPath below.

You can send this request to the AI:

> Please create /Game/UI/WBP_MCPMenu with a CanvasPanel root container. Under the actual root container, add StartButton, and inside the button add StartLabel with the text "Start". Place the button at 40, 80 in the top-left corner, with size 240×64. OnClicked appends one PrintString with the message "Start". If an asset with the same name already exists, stop. Create it step by step, show a 1280×720 design screenshot, and finally save only this WBP. Do not create a game runtime instance or modify the level.

The tool parameters are shown below in order. Some steps modify memory directly and have no unified preview switch.

1. **CreateWidgetBlueprint: create the asset.**

```json
{"AssetPath":"/Game/UI/WBP_MCPMenu","RootWidgetClass":"CanvasPanel"}
```

2. **GetWidgetTree: view the root name.** RootWidget in the creation result also provides the root name. The steps below assume it is RootCanvasPanel. If it differs, replace ParentName in step 3.

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu"}
```

3. **AddWidget: add the button, then add the text.** A Button accepts only one direct child widget.

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetClass":"Button","WidgetName":"StartButton","ParentName":"RootCanvasPanel"}
```

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetClass":"TextBlock","WidgetName":"StartLabel","ParentName":"StartButton"}
```

4. **SetWidgetProperties: set the text.**

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartLabel","Properties":{"Text":"Start"}}
```

5. **SetWidgetLayout: preflight check the layout.** After it succeeds, keep the other fields unchanged and set dryRun to false to execute.

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartButton","dryRun":true,"Layout":{"canvas":{"anchors":{"min":{"x":0,"y":0},"max":{"x":0,"y":0}},"offsets":{"left":40,"top":80,"right":240,"bottom":64},"alignment":{"x":0,"y":0},"autoSize":false,"zOrder":0}}}
```

6. **BindWidgetEvent: create the click event.** This step only creates the event node. It does not send a click.

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartButton","EventName":"OnClicked"}
```

7. **AddEventActions: append the message action.** Call it only once in this example. Appending again prints the message again.

```json
{"BlueprintPath":"/Game/UI/WBP_MCPMenu","WidgetName":"StartButton","EventName":"OnClicked","Actions":[{"Type":"PrintString","Message":"Start"}],"bReplaceExisting":false}
```

8. **MZSH_CaptureWidget: view the design result.** It compiles automatically when needed. If a compile error is reported, fix it first and do not continue to save.

```json
{"AssetPath":"/Game/UI/WBP_MCPMenu","Width":1280,"Height":720}
```

9. **MZSH_SaveAssets: save this WBP.** `CompileBeforeSave` makes the tool compile first, and nothing is written to disk if compilation fails.

```json
{"Assets":[{"AssetPath":"/Game/UI/WBP_MCPMenu"}],"CompileBeforeSave":true}
```

The WBP appears in the Content Browser, the "Start" button is visible in the Designer, and the event graph contains OnClicked and PrintString. The design screenshot does not execute clicks. To try the behavior, have project logic create and display this UI, then click it in the running page.
