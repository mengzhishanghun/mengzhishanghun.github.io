---
title: Frequently Asked Questions
type: doc
slug: mcp-umg-faq
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:faq
sourceHash: beccb48083ba364190f98ac82ce01105ed39ad29d642cbd1cb79d059666d2aec
translationStatus: translated
generatedBodyHash: 948a0252cf1468ac478be79b64b39d864ba4ebe94bf7755dc2e8e00d5db3a602
docPage:
  work: mcp-umg
  group: reference
  slug: faq
  order: 3
description: "Fixes for common MCPUMG problems: failed connections, different tool lists, missing widgets or properties, occupied containers, expired instance tokens, and revision conflicts."
---

| Symptom or message | What to do |
|---|---|
| Connection fails, or connects to a different project | Check that the plugin is enabled, and compare the actual address in the toolbar or LogMCPUMG with the client configuration. The port may increment, so first verify the project, project file, and engine version returned by the connection. |
| The tool list differs from the tutorial | Check the installed version, the connection target, and the optional modules. A running editor does not load an updated plugin automatically; restart the target editor after updating. Restarting cannot supply tools that are missing from the installed package itself. |
| Widget or property does not exist | Use GetWidgetTree/GetWidgetProperties to read the exact name, type, and SlotType, and handle the specific error; do not guess fields. |
| Single-child container is already occupied | Button/Border can have only one direct child widget. When you need multiple children, first decide whether to add a panel container; do not delete the existing content directly. |
| Preflight check succeeds but the layout is still wrong | dryRun does not run Slate layout; check the screenshot, and check actual clipping, text overflow, and hit testing in the running UI. Unverified does not mean passed. |
| Temporary preview reports the Blueprint is not ready | CaptureWidgetPreview/Matrix requires a successful compile and UpToDate. Compile in the editor first; when you are sure you want to save, you can compile and save with MZSH_SaveAssets (`CompileBeforeSave:true`). |
| Runtime instance not found or token invalid | Confirm that the target UI is displayed in PIE/Game in the editor that loaded the plugin. After a PIE restart or widget rebuild, get the instance token again; do not use InstanceIndex in place of it for write operations that require a token. |
| ComboBox returns PopupOpen or a state conflict | Check the popup, options, and callback conditions. After the popup closes and the state is stable, get the Snapshot again, use a new RequestId for the new action, and do not retrigger a callback whose state is unclear. |
| revision/fingerprint conflict | Re-read first and understand the external change, then prepare a new request. After changing a Patch's dryRun to false, you must also recompute inputHash with the new parameters. |
| Event action reports a partial change | Check the graph and the compile report, and if needed undo this transaction with the editor's Undo; do not treat the error as zero changes and simply append again. |
| Save fails or Windows Error 32 | Check LogSavePackage and the specific file error. Error 32 means a sharing violation, and another process may be holding the file; first confirm the holder and the project, release the lock, then save precisely, and do not overwrite the file directly. |
| Patch succeeds but save fails | Keep the current editor and check the in-memory state, fix the specific compile, read-only, or file lock problem, then save. Do not use Save All or repeat the Patch to bypass the error. |
| Patch recovery cannot be confirmed and blocks saving | Stop further changes and saves for that package and keep the error; check the in-memory and on-disk versions, then choose reload or restart recovery, and do not switch to a different save method to bypass the protection. |
| Request times out | If the message says it was canceled before execution, you can retry after the editor becomes idle; if it says execution has started and may still complete, check the target state first to avoid duplicate writes. |
| CommonUI/MVVM unavailable | Use the capability query to tell apart not installed, not enabled, not loaded, and missing enhanced module. The enhanced module ships with the plugin; it registers tools only on UE 5.6–5.9 and requires the native ModelViewViewModel plugin to be available. |
| Trace is still cleaning up or was discarded | Query the operation's TraceStatus, file byte count, and cleanup state. Output that exceeded the limit or was canceled is not kept, and a file whose closure is unconfirmed is not treated as a usable result. |
| Basic operation on UE 5.2–5.5 is rejected | First confirm the target is a standalone Blueprint with a native parent class that passes the dependency checks, and handle the specific error. Inheritance, nested components, and advanced tree Patch require UE 5.6–5.9; do not bypass the rejection by loading manually or switching tools. See [Version and safety boundaries](/en/works/mcp-umg/docs/version-safety/). |
| Legacy style or property reports the resource is unavailable | First import the resource, or load a type-matching resource in the editor; use structured styles instead of composite property text. See [Property format](/en/works/mcp-umg/docs/editing-saving/). |
| Trace or MVVM tools not found on UE 5.2–5.5 | These tools require UE 5.6–5.9. Before using them, see the usage conditions in the [Trace guide](/en/works/mcp-umg/docs/widget-performance/#performance-sampling-and-trace) and the [MVVM guide](/en/works/mcp-umg/docs/mvvm/#mvvm). |
