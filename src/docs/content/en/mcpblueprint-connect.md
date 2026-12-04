---
title: Install and Connect MCPBlueprint
type: doc
slug: mcpblueprint-connect
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcpblueprint
documentKind: product-manual
websiteRoute: /en/works/mcpblueprint/docs/connect/
lang: en
translationKey: doc:mcpblueprint:connect
sourceHash: b552ef11774af37eda92c769523374fe4f13729a922b45961214c11932a4e1a7
translationStatus: translated
generatedBodyHash: 52e9c6df4cc322fea232cd1c9e6ec65df51a286dfee3b67a43214b62c4cf3036
docPage:
  work: mcpblueprint
  group: getting-started
  slug: connect
  order: 1
---

## Requirements and installation

- Unreal Engine 5.2+ Editor on Windows, macOS, or Linux.
- An MCP client that supports a local HTTP server.
- A package matching the exact Unreal Engine minor version.

Install once per engine:

```text
<UE_5.x>/Engine/Plugins/Marketplace/MCPBlueprint/
```

MCPBlueprint is an optional editor tool installed with the engine. Its `.uplugin` uses `Installed=true` and `EnabledByDefault=true`. Do not copy it into every project or add MCPBlueprint to a project's `.uproject`. Restart the editor for the corresponding engine version after replacing the plugin package.

## Connect an AI client

MCPBlueprint enables itself automatically. With Auto Start enabled, its local MCP server starts with the editor. You do not need to enable it manually in each project or add a plugin declaration to the project's `.uproject`.

Add a local HTTP service in your AI client’s MCP settings, using the endpoint in the plugin toolbar. The default endpoint is `http://127.0.0.1:8766/mcp`. If the configured port is occupied, MCPBlueprint tries up to nine subsequent ports. Use the configuration format your client expects.

The MCP client normally handles `initialize` and `tools/list` automatically. `ping` is for troubleshooting and does not need to be run manually for every session.

The server binds only to the local machine. Browser-style `Origin` values are limited to `localhost`, `127.0.0.1`, and `[::1]`; ordinary non-browser MCP clients can omit `Origin`.

## Settings

Open **Project Settings → Plugins → MCP Blueprint**:

- **Port**: defaults to `8766`; if occupied, tries up to nine subsequent ports.
- **Auto Start**: starts the server with the editor.
- **Auto Compile After Modify**: compiles automatically after supported writes.
- **Request Timeout Seconds**: timeout for ordinary tools.
- **Compile Timeout Seconds**: separate timeout for compilation tools.

## Read and edit your first Blueprint

After connecting, find an asset with `ListBlueprints` and pass its exact `BlueprintPath` to `GetBlueprintOverview`. To change logic, identify the target graph and follow the [graph editing workflow](/en/works/mcpblueprint/docs/graphs/) to preview the edit. Ordinary edits mark the asset dirty. Compilation does not save the asset. Address any compiler diagnostics, then call `SaveAsset` to keep the changes.

## Choose the tool for the object you want to edit

- For declaration defaults, see [variables](/en/works/mcpblueprint/docs/variables/). For literals on node input pins, see [graph editing](/en/works/mcpblueprint/docs/graphs/). For Entry and Result parameters, see [function signatures](/en/works/mcpblueprint/docs/members-and-types/).
- For Actor Blueprint component templates or attachments, see [components](/en/works/mcpblueprint/docs/components-and-inheritance/). For generated-class defaults, see [class defaults](/en/works/mcpblueprint/docs/class-defaults/). To change the Blueprint parent class, see [class inheritance](/en/works/mcpblueprint/docs/class-inheritance/).

## Troubleshoot connections and plugin loading

- **Cannot connect:** use the actual endpoint in the toolbar; the configured port may be occupied.
- **Missing tool:** refresh `tools/list` instead of relying on an old cache.
- **Plugin requests a rebuild:** install a package matching the exact engine minor version.
- **Plugin missing from the project:** check that it is installed under that engine's `Engine/Plugins/Marketplace`. Do not work around this by adding a project dependency.
- **UE 5.5 reports an outdated project file because the installed MCPBlueprint is absent from the project descriptor:** choose **Not Now**. The engine plugin still loads automatically. **Update** adds MCPBlueprint to the project's `.uproject`, creating the project-side dependency this installation model explicitly avoids.

- Supports Windows, macOS, and Linux Editor; no Runtime/Shipping module is provided.
