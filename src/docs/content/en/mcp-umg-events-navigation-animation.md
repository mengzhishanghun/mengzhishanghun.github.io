---
title: Set Up UMG Events and Property Bindings
type: doc
slug: mcp-umg-events-navigation-animation
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:events-navigation-animation
sourceHash: 264bd345d1d7afe62883a043e6f34181e038d1025d1515017351364b8d924e74
translationStatus: translated
generatedBodyHash: 51ccfa169c9f2036ee23f6dfceb663acbe21326ab07eaca0efe98b3dbe60235b
docPage:
  work: mcp-umg
  group: features
  slug: events-navigation-animation
  order: 11
---

Configure event actions and widget property bindings.

**Supported versions**: UE 5.2–5.8.

UE 5.2–5.5 only supports standalone Widget Blueprints with a native parent class that pass the safety check. For restrictions such as inheritance and Blueprint dependencies, see [Version and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/).

**Notes**: Event actions use templates provided by the plugin. For advanced Blueprint graph editing, you can use MCPBlueprint separately; template event actions do not depend on that plugin.

**Before you start**: The widget must have the event you want to bind. Property bindings also require the widget to be exposed as a variable, the property to have a binding delegate, and the Blueprint to already contain a function with a matching signature.

**Steps**

1. Provide the WBP, the widget, and the event name, for example StartButton.OnClicked, and describe the action you want.
2. State whether to append the action or replace the entire existing execution chain. For a property binding, provide the target property and an existing function name.
3. Check the compile report, try the behavior in a running page, then save the target WBP.

> Please append PrintString to StartButton.OnClicked in /Game/UI/WBP_Menu with the message "Start", and keep the existing actions. If the same action already exists, tell me first and do not append it again. Save this WBP when done.

**Result**: The event graph contains the event and the action chain, or the widget property gets its value from an existing function at runtime.

| Tool | Description | Parameters |
|------|------|------|
| `BindWidgetEvent` | Bind a widget event | Required: `BlueprintPath`, `WidgetName`, `EventName`. |
| `UnbindWidgetEvent` | Remove a widget event binding | Required: `BlueprintPath`, `WidgetName`, `EventName`. |
| `AddEventActions` | Add event actions | Required: `BlueprintPath`, `WidgetName`, `EventName`, `Actions`. Optional: `bReplaceExisting`. |
| `SetPropertyBinding` | Set a widget property binding | Required: `BlueprintPath`, `WidgetName`, `PropertyName`. Optional: `FunctionName`, `bRemove`. |

BindWidgetEvent returns the original NodeGuid if a binding already exists. UnbindWidgetEvent deletes the event node and its execution chain, and changes nothing if the event is not bound. The `bReplaceExisting` option of AddEventActions defaults to false and appends to the end of the chain; if true, the old chain is deleted first. Creating the event node is idempotent; appending actions is not. If the report says `Partial changes remain in one transaction`, inspect the graph or use the editor's Undo to revert this call, and do not append again directly.

| Type in Actions | Other fields and allowed values |
|---|---|
| PlayAnimation | AnimationName; optional PlayMode (Forward/Reverse/PingPong), PlaybackSpeed. |
| StopAnimation | AnimationName. |
| SetVisibility | TargetWidgetName, Visibility (Visible/Collapsed/Hidden/HitTestInvisible/SelfHitTestInvisible). |
| CallFunction | FunctionName, limited to existing parameterless functions or custom events in this Blueprint. |
| PrintString | Message. |

Actions is a non-empty array and runs in order. SetPropertyBinding requires FunctionName when creating a binding; to remove one, use bRemove=true and omit the function name. The example below requires the WBP to already have a GetTitle that returns FText with a signature that meets the binding requirements, and TitleText to be exposed as a variable:

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"TitleText","PropertyName":"Text","FunctionName":"GetTitle"}
```

To remove the binding, use:

```json
{"BlueprintPath":"/Game/UI/WBP_Menu","WidgetName":"TitleText","PropertyName":"Text","bRemove":true}
```
