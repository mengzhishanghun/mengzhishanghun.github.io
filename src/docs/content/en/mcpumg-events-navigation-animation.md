---
title: Set Up UMG Event Logic
type: doc
slug: mcpumg-events-navigation-animation
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpumg
documentKind: product-manual
websiteRoute: /en/works/mcpumg/docs/events-navigation-animation/
lang: en
translationKey: doc:mcpumg:events-navigation-animation
sourceHash: f28015ed81ed11f66a142067cf58a102a0d71e6df60174dbc18a284568e1b8c6
translationStatus: translated
generatedBodyHash: 681ccb1fb4ba147f5855203223074e752d7ef2b45b7b11f16b91f70f36600b93
docPage:
  work: mcpumg
  group: features
  slug: events-navigation-animation
  order: 10
---

## Event nodes and interaction logic

First identify the event and the change you expect when it fires. For example, to add a click action to an existing button, provide the Widget Blueprint path, the button name, and the action you want. Configure a property binding separately with `SetPropertyBinding`.

Once you have the Widget Blueprint and widget, bind the event with `BindWidgetEvent`, then use `AddEventActions` to set what it does when it fires. To remove the binding, use `UnbindWidgetEvent`. For advanced graph operations, [connect MCPBlueprint](/en/works/mcpblueprint/docs/connect/) first.

| Tool | Purpose |
| --- | --- |
| BindWidgetEvent | Bind widget event |
| UnbindWidgetEvent | Remove a widget event binding |
| AddEventActions | Add event actions |
| SetPropertyBinding | Set a widget property binding |

To check live interactions, open the target page in PIE and [inspect its runtime instance](/en/works/mcpumg/docs/runtime-diagnostics/). See [focus navigation](/en/works/mcpumg/docs/navigation/) for focus rules, and [UMG animations](/en/works/mcpumg/docs/animation/) for timelines and keys.
