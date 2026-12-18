---
title: Batch-edit Widget Properties
type: doc
slug: mcp-umg-batch-migration
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:batch-migration
sourceHash: 264dca39a70ae746a5c8f6e12b30e537bb0faa5d3cb4b7ccacc1c3580d57fdce
translationStatus: translated
generatedBodyHash: 78f703d76b3f2b6e52879e5f630f0c12c3eb951e90cfc51eef2752de98a5b19a
docPage:
  work: mcp-umg
  group: features
  slug: batch-migration
  order: 5
---

This feature applies the same ordinary property change to multiple screens. It supports UE 5.2–5.9.

UE 5.2–5.5 only supports standalone Widget Blueprints with a native parent class that pass the safety checks. For limits such as inheritance and Blueprint dependencies, see [Versions and safety boundaries](/en/works/mcp-umg/docs/version-safety/).

## Steps

1. Tell the AI the WBP paths, widget names, and fields to change. Have it read the current values first and call `ExportWidgetSpec` separately for each WBP to get the latest fingerprint.
2. Have the AI prepare explicit Targets, run a preflight check first, and execute only after you confirm each target.
3. Review the per-WBP results, then save the changes you want to keep, one WBP at a time.

> Read /Game/UI/WBP_Menu and /Game/UI/WBP_Options, and change TitleText.RenderOpacity to 0.9 in both screens as a batch. First export each one's latest fingerprint and run a preflight check, show me the scope of the change, and execute only after I confirm. Do not change the layout or save automatically.

## Parameter example

The following parameters are for `BatchSetWidgetProperties`. The two expectedFingerprint values must each be replaced with the current exported value of the corresponding WBP. Do not mix them up.

```json
{
  "dryRun": true,
  "Targets": [
    {"BlueprintPath":"/Game/UI/WBP_Menu","expectedFingerprint":"replace with the current Menu fingerprint","WidgetName":"TitleText","Properties":{"RenderOpacity":"0.9"}},
    {"BlueprintPath":"/Game/UI/WBP_Options","expectedFingerprint":"replace with the current Options fingerprint","WidgetName":"TitleText","Properties":{"RenderOpacity":"0.9"}}
  ]
}
```

After the preflight check succeeds, keep Targets unchanged and set dryRun to false to execute. If an asset changes in the meantime, read it again, check the change, and run the preflight check again. Do not skip the fingerprint check.

## Results and limits

`BatchSetWidgetProperties` defaults to `dryRun:true`. Every target must provide the `expectedFingerprint` returned by `ExportWidgetSpec`. If any fingerprint is stale, any target is duplicated, or any property is invalid, the whole request makes zero changes. The limit is 16 WBPs and 256 widgets.

Execution creates a separate undo transaction for each WBP. It does not compile or save automatically, and it does not modify slots, parent-child relationships, or widget structure. If a field result does not match after writing, the whole call returns an error and reports `Applied`, `Failed`, or `NotAttempted` for each package. Packages that were already modified are not rolled back across packages automatically. Use the editor's Undo on each one separately. If all targets already have the same values, `NoChange` is reported, and no transaction is created and no unsaved changes are produced.

## Tool parameters

| Tool | Description | Parameters |
|------|------|------|
| `BatchSetWidgetProperties` | Runs a preflight check and applies property changes to multiple Widget Blueprints in a batch | Required: `Targets`. Optional: `dryRun`. |
