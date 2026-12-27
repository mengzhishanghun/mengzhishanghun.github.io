---
title: Edit the Widget Tree
type: doc
slug: mcp-umg-layout
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:layout
sourceHash: ce85bb28f38c9dfa6213efb970db79efbab4ad0dfef587a3a7cb5288bcaa8338
translationStatus: translated
generatedBodyHash: 01cd5a6820dfb0ae6e4d9e2acd2716eb73b6a1958f34cc2bcd4efe7c4f416d71
docPage:
  work: mcp-umg
  group: features
  slug: layout
  order: 1
description: Create, query, and rearrange Widget Blueprint widget trees with MCPUMG. Basic tools support UE 5.2 to 5.9; inherited blueprints and tree patches need UE 5.6 to 5.9.
---

Create, query, and restructure the widget tree.

**Supported versions**: Basic Blueprints and the widget tree support UE 5.2–5.9. Inherited Blueprints and `ApplyWidgetTreePatch` require UE 5.6–5.9.

UE 5.2–5.5 supports only standalone Widget Blueprints with a native parent class that pass the safety checks. See [Versions and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/) for limits such as inheritance and Blueprint dependencies.

**Notes**: `ExportWidgetSpec` can export Blueprints that meet the version conditions on UE 5.2–5.9. Widget Spec dry-run, whole-tree Patch, and incremental Patch require UE 5.6–5.9. Saving processes only the target Widget Blueprint and does not run Save All. See [Reference Image to UMG](/en/works/mcp-umg/docs/image-to-umg/) for details.

**Steps**

1. Tell the AI the existing WBP path, or the new path to create. Have it read the current tree and the available widget classes first.
2. Describe the target hierarchy, widget names, parent container, and the subtrees and layouts to keep when restructuring.
3. Check the modified hierarchy and screenshot, then save the target WBP. For whole-tree or incremental Patch, export the Widget Spec and run a preflight check first.

> Please read the widget tree of /Game/UI/WBP_Menu, add a StartButton button under the root container, and then add a StartLabel text inside the button. If a name already exists, show the current state first and do not create duplicates or overwrite.

**Result**: The new widgets or the updated hierarchy appear in the target WBP, and are written to the asset file after a successful save.

| Tool | Description | Parameters |
|------|------|------|
| `ListWidgetBlueprints` | List Widget Blueprints (convenience entry) | No required parameters. Optional: `PathFilter`, `MaxResults`. |
| `GetWidgetTree` | Get the widget tree structure | Required: `BlueprintPath`. Optional: `Offset`, `MaxItems`. |
| `SearchWidgetClasses` | Search available widget classes | No required parameters. Optional: `Query`, `MaxResults`. |
| `AddWidget` | Add a widget | Required: `BlueprintPath`, `WidgetClass`, `WidgetName`. Optional: `ParentName`, `InsertIndex`, `bIsVariable`. |
| `RemoveWidget` | Remove a widget | Required: `BlueprintPath`, `WidgetName`. |
| `RenameWidget` | Rename a widget and update related bindings | Required: `BlueprintPath`, `WidgetName`, `NewName`. |
| `ReparentWidget` | Move a widget to a new parent | Required: `BlueprintPath`, `WidgetName`, `NewParentName`. Optional: `InsertIndex`. |
| `DuplicateWidget` | Duplicate a widget subtree | Required: `BlueprintPath`, `WidgetName`. Optional: `NewName`, `InsertIndex`. |
| `WrapWidget` | Wrap a widget in a new parent container | Required: `BlueprintPath`, `WidgetName`, `WrapperClass`. Optional: `WrapperName`. |
| `CreateWidgetBlueprint` | Create a Widget Blueprint | Required: `AssetPath`. Optional: `ParentClass`, `RootWidgetClass`. |
| `SetWidgetBlueprintSettings` | Set Widget Blueprint configuration | Required: `BlueprintPath`. Optional: `DesignWidth`, `DesignHeight`, `ParentClass`, `PaletteCategory`. |
| `GetUIDesignCapabilities` | Get the image-to-UMG spec version, operations, and safety limits | No required parameters. |
| `ExportWidgetSpec` | Export a stable widget structure spec, revision, and fingerprint | Required: `BlueprintPath`. |
| `ApplyWidgetTreePatch` | dry-run or atomically apply a whole-tree or incremental Patch of Widget Spec v1 | Required: `BlueprintPath`, `schemaVersion`, `expectedRevision`, `expectedFingerprint`, `dryRun`, `requestId`, `inputHash`, `operations`. |

The MaxResults of ListWidgetBlueprints defaults to 100. When the result limit is exceeded, narrow PathFilter or increase the count. It does not provide Offset paging. GetWidgetTree returns 200 widgets per page by default, up to 500. GetWidgetProperties also uses paging with a default of 200 and a maximum of 500. The Query of SearchWidgetClasses can be empty, and its MaxResults defaults to 100.

CreateWidgetBlueprint uses the UserWidget parent class and a CanvasPanel root container by default. The actual root name is whatever the return value says. The bIsVariable of AddWidget defaults to true. ParentName can be omitted only for an empty tree. Single-child containers such as Button and Border accept only one direct child widget. When the new parent of ReparentWidget is the same as the current one, it means reordering. When changing parents, only layout fields with the same name that the new Slot supports are kept, and the root cannot be moved. DuplicateWidget cannot duplicate the root. WrapWidget can wrap the root and transfers the outer layout. SetWidgetBlueprintSettings requires at least one setting. The design width and height are non-negative finite numbers, and 0 follows the desired size. Ordinary tree operations and Patch handle dependencies differently. Do not read the reference cleanup ability of RemoveWidget as Patch allowing the removal of any referenced node.

## Runtime-Spawned Widgets: Use a Soft Class Load plus an Interface Message Instead of Expose on Spawn

When a Widget Blueprint is spawned at runtime by another Blueprint (for example, spawning cards one by one in a list), Blueprint's CreateWidget expands the Expose on Spawn variable pins only when the Class pin is a constant hard class. A UserWidget class obtained through a soft load has no such pins. If the spawner hard-references the card Blueprint to get the pins, the card gains a referencer, and structural edits, animations, and some tools are blocked as a result (see [Versions and Safety Boundaries](/en/works/mcp-umg/docs/version-safety/)).

Recommended approach:

1. Create a Blueprint interface (for example `BPI_ShipCard`, with a `SetupCard` function) and make the data to pass in function parameters.
2. The card Widget Blueprint implements the interface and writes its own variables and widgets in the function.
3. The spawner loads the class through a soft class reference, calls CreateWidget (type UserWidget), sends it the interface message `SetupCard`, and finally calls AddChild.

This way the card Blueprint has no referencers, and the spawner depends only on the interface. If a list widget uses `EntryWidgetClass`, you can use `SetWidgetProperties` to write the generated class of a compiled and saved Widget Blueprint (`/Game/…/WBP_Entry.WBP_Entry_C`) directly. It is rejected if the entry Blueprint has unsaved changes, or if its dependency chain references the Blueprint that contains the list.
