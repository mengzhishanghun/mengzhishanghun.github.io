---
title: Current Limits and Troubleshooting
type: doc
slug: mcp-blueprint-limits-troubleshooting
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
lang: en
translationKey: doc:mcp-blueprint:limits-troubleshooting
sourceHash: 2eefc96fc763253fe35e25b6917a74a04a13e1d7f78aca4e80d76860b4f56627
translationStatus: translated
generatedBodyHash: f4661ae35f67d1dc6f1923743c90e2d9bddc5a73e65e3a908282af2935f3d9df
docPage:
  work: mcp-blueprint
  group: reference
  slug: limits-troubleshooting
  order: 2
description: What MCPBlueprint does not cover, and how to handle failed connections, missing tools, rejected writes, compile errors, rebuild prompts, and the UE 5.5 project file warning.
---

## Current limits

- The module declares support for the Windows, macOS, and Linux Editor. It does not provide a Runtime/Shipping module. For feature coverage, see the ["Features and UE versions" table on the work page](/en/works/mcp-blueprint/).
- There is no general tool yet for "call any Blueprint function and return the run result".
- The signal lifecycle tools modify only declarations owned by a regular Blueprint. Events that are inherited, from interfaces, overridden, or driven by a signature must be changed at their source. Dispatchers support only native empty defaults. Set concrete call values with `SetPinDefaults`.
- When a Blueprint Action cannot be handled safely, the tool rejects the operation outright.
- Screenshots need a truly initialized Blueprint Graph Editor widget.

## Troubleshooting

- **Cannot connect:** Use the actual endpoint shown in the toolbar, and check whether another program occupies the shared port. When the configured port is occupied, the tool automatically tries the next 19 ports. If all are unavailable, it cannot start a new listener.
- **Tool not found:** Refresh `tools/list`. Do not rely on an old cache.
- **Write rejected:** Read all blockers and approval parameter requirements, and re-read the target before retrying.
- **Compile failed:** Get the compile diagnostics, fix the real Blueprint errors, and then save.
- **Unexpected graph result:** Compare `GetGraphDetail` before and after, and run Undo where applicable.
- **Plugin asks for a rebuild:** Install the package that exactly matches the engine minor version.
- **Plugin not found in the project:** Check that the plugin is installed in that engine's `Engine/Plugins/Marketplace`. Do not work around it by adding a project dependency.
- **UE 5.5 reports that the project file is out of date because the installed MCPBlueprint is not in the project descriptor:** Choose **Not Now**. The engine plugin still loads automatically. Choosing **Update** writes MCPBlueprint into the project `.uproject`, which creates a project-side dependency that the current installation model explicitly avoids.
