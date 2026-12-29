---
title: Manage Member and Local Variables
type: doc
slug: mcp-blueprint-variables
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-blueprint
lang: en
translationKey: doc:mcp-blueprint:variables
sourceHash: a3e81a9b82089780fe28cb43a6b462beae69743419b70f09b2ef063d4538b383
translationStatus: translated
generatedBodyHash: 94d1902c70dc69bab2074b657adfb707b4173c408c1301893d46d3337bce4792
docPage:
  work: mcp-blueprint
  group: features
  slug: variables
  order: 4
---

- The variable tools manage types, defaults, Category, Tooltip, and safe deletion.

- Local variable operations need the function graph and variable declaration identifiers.

## `ManageMemberVariable`: member variable declarations

1. Call `GetBlueprintOverview` with `BlueprintPath` to find the variables **declared by this Blueprint** and their `VarGuid`. Then call `GetBlueprintDetails` with `Target.Kind: "MemberVariable"` and the variable `Name`, and optionally the `VarGuid`. `CoverageComplete: false` means the call currently returns the declaration properties of the implemented target types and does not yet cover all Blueprint Details features. Before editing, check `Properties`: `Current` is the current value, `IsSet` distinguishes a missing metadata key from an empty string, and `Editable`/`Reason` or `Enable`/`Disable` describe the changes you can make. In `Enable`/`Disable`, `Allowed` means the operation can be performed, `NoChange` means the requested state is already the current state, and `Reason` explains the restriction. `Properties.NewName.Editable` only reflects whether the current declaration can be renamed. The new name you intend to use must still pass validation. You can read inherited variables here, but `ManageMemberVariable` (Action=Modify) can modify only variables declared by the target Blueprint itself.
2. Call `ManageMemberVariable` with `BlueprintPath` and `Action: "Modify"`, and put the existing `VariableName` and the fields to change into `Args`. `DefaultValue` changes the **variable declaration default** in UE text format. Use `SetPinDefaults` for graph node pin literals, and `SetClassDefaults` to change class defaults directly. It does not retroactively overwrite override values on existing instances. A Dirty or newly created declaration can change flags, defaults, and metadata. Renaming and changing the type require an existing successful compile baseline. Compile the Blueprint if needed. Call `MZSH_SaveAssets` only when you want the change written to disk, and put the asset path of this Blueprint in `Assets`.

All of the following are complete tool parameters. Replace `/Game/Blueprints/BP_Player` and the example variable names with the Blueprint path and declarations in your own project:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player"}
```

Pass the parameters above to `GetBlueprintOverview`, then call `GetBlueprintDetails`:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"MemberVariable","Name":"Health"}}
```

If `Health` is an `int32` declaration, the following `ManageMemberVariable` (Action=Modify) call sets the default value, instance visibility, category, and the SaveGame archive flag:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","DefaultValue":"100","bInstanceEditable":true,"bSaveGame":true,"Category":"Stats","Tooltip":"Current health"}}
```

| Field | Applicable value or type | Effect |
|---|---|---|
| `BlueprintPath`, `Args.VariableName` | Required strings; an existing Blueprint and member name | The path is in the outer layer, and the other change fields go in Args. Even if you also pass NewName, VariableName is still the old name. |
| `TypeName`, `DefaultValue`, `NewName` | The type syntax accepted by `ManageMemberVariable` (Action=Add); a UE text default; a nonempty new name | Changes the type, the declaration default, or the name. Supported constructor references can migrate to the new type after the required reference updates and data loss approval are complete. Unsupported references block the type change. A variable with RepNotify cannot be renamed through this tool. Dependencies that cannot be updated safely also block renaming and type changes. |
| `bInstanceEditable`, `Category`, `Tooltip` | A boolean; category and tooltip strings | Controls instance Details editing, the category, and the tooltip. An empty `Category` restores Unreal's default category, and an empty `Tooltip` deletes its metadata. |
| `bSaveGame`, `bTransient`, `bAdvancedDisplay` | Booleans | Used for SaveGame archive filtering, excluding the variable from persistent serialization, and moving it to the Details advanced section, respectively. `bSaveGame` does **not** create a save system, and `bTransient` is a serialization flag. |
| `bBlueprintReadOnly`, `bPrivate` | Booleans on member variables declared by this Blueprint | Restricts Blueprint Set usage or access from other Blueprints. Independent of `bInstanceEditable`. See the access restriction example below. |
| `UIMin`, `UIMax`, `ClampMin`, `ClampMax` | Finite numeric strings; scalar `int32`, `byte` without an enum, `float`/`double`, or supported range structs | Sets the slider and clamp bounds. A lower bound must not exceed its upper bound, and the slider and clamp ranges must overlap. |
| `ForceUnits` | A recognized unit name or abbreviation on a scalar numeric variable | Changes only the display unit and does not convert the default value. UE 5.4 and later save the editor's full unit name. UE 5.2/5.3 save recognized input. After an upgrade, legacy abbreviations may display as None, so set the unit again if needed. |
| `bMultiLine` | A boolean for `string`/`text`, including array and set elements and Map values | Selects the multi-line text editor. |
| `bBitmask`, `BitmaskEnum` | A boolean and an explicit Enum object path; scalar `int32` only | Displays a bitmask. You can optionally use an Enum that has `Bitflags` metadata and is allowed as a Blueprint variable. A nonempty `BitmaskEnum` requires `bBitmask` to be enabled in the final state. |
| `bDeprecated`, `DeprecationMessage` | A boolean and a string | Marks the declaration as deprecated and shows the message. A nonempty message requires `bDeprecated` to be enabled in the final state. |
| `bConfig` | Types allowed by the native Config rules | Sets the config property flag. It does not read or write ini files. Hard Object and Interface are not allowed. Class, SoftClass, SoftObject, and containers are checked by their actual type. |
| `bExposeToCinematics` | Properties that Sequencer can currently animate | Sets the Interp flag so that the property is available to Cinematics. If the Sequencer capability is unavailable, the reason is returned. |
| `bMakeEditWidget` | Vector, Transform, and arrays of them; Instance Editable must be enabled | Provides a property edit control in the editor viewport. |
| `bFieldNotify` | Members supported by the current Blueprint type and compiler | Sets the FieldNotify declaration and keeps existing notification dependencies. Turning it off may also remove other fields' notification dependencies on it. |
| `bExposeOnSpawn` | Member types supported by the native spawn node | The spawn node provides a variable input. Preview the consumer updates and approve them first. Approval is also required separately if default values, split fields, or connections may be lost. |
| `Replication` | `None`, `Replicated`, or `RepNotify` | Changes the native replication flags of this Blueprint's member. Set and Map cannot enable replication. `None` also clears the notification association and resets the condition to `COND_None`. |
| `ReplicationCondition` | A current engine enum name, such as `COND_OwnerOnly` | Can be set only when replication is enabled in the final state. See `AllowedValues` in Details for the available values. Hidden values and `COND_Max` are not accepted. |
| `RepNotifyFunction` | The name of an existing function in this Blueprint with no parameters and no return value | `RepNotify` can explicitly associate this function. If you omit it, a valid existing association is kept. Otherwise `OnRep_<VariableName>` is created automatically. Turning off notification keeps the function body. |

A replication change compiles the declaring Blueprint, the necessary derived Blueprints, and the loaded Setter consumers that are actually affected. The request must pass `bApproveReferenceUpdates: true` and automatic compilation must be enabled. Unloaded dependencies block the change, and an inherited declaration can only be read. The three replication fields of `GetBlueprintDetails` provide both the declared value `Current` and the compiled value `Compiled`. Check `CompiledKnown` before you read `Compiled`. For example, to enable owner-only notification for `Health`:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","Replication":"RepNotify","ReplicationCondition":"COND_OwnerOnly","bApproveReferenceUpdates":true}}
```

This sets the variable declaration. Network operation still needs Actor replication and the corresponding network configuration. An associated notification function cannot be renamed, have its signature changed, or be deleted directly. First remove the association through `ManageMemberVariable` (Action=Modify). To keep plain replication, change to `Replicated`. To turn it off completely, change to `None`. Existing notification function bodies are kept in all cases.

| Input | Result |
|---|---|
| Omit an optional field | Keeps the existing value or metadata unchanged. |
| Pass `false` for a boolean flag | Clears the flag. `bPrivate: false` deletes the key even if the metadata stores `"false"` or an empty value. Check `IsSet` and `Disable` in Details. Turning off `bBitmask` or `bDeprecated` does not also delete the Enum or message, so clear them separately. |
| Pass `""` for `Category`, `Tooltip`, or a string metadata field | Restores the default category or deletes the corresponding metadata key. `NewName: ""` does not rename. `DefaultValue` uses UE text and is not an instruction to clear metadata. |

A range change on a numeric variable is also one complete `ManageMemberVariable` (Action=Modify) request:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","UIMin":"0","UIMax":"100","ClampMin":"0","ClampMax":"100"}}
```

If `AbilityFlags` is a scalar `int32`, you can pass `{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"AbilityFlags","bBitmask":true}}`. If you add `BitmaskEnum`, you must provide the actual object path of an Enum in your own project that is allowed for Blueprint variables and has `Bitflags` metadata. A bitmask change rebuilds only supported local getter/setter nodes. External references, derived Blueprints, or unsupported local nodes may block the change. Make bitmask changes in a separate call from renaming and type changes.

Access restriction example: first check `Properties.bBlueprintReadOnly.Enable` and `Properties.bPrivate.Enable` in Details. If both are allowed, call `ManageMemberVariable` (Action=Modify):

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","bBlueprintReadOnly":true,"bPrivate":true}}
```

ReadOnly keeps Blueprint reads but blocks variable Set nodes. It is **not a deep immutability guarantee**. Users of a mutable reference may also block enabling ReadOnly, and in some engine versions container operations may still compile with a warning. Enabling ReadOnly removes the `MakeEditWidget` metadata. Private restricts reads and writes from Blueprints other than the declaring Blueprint. Existing external references block enabling Private. Unresolvable references or unloaded derived Blueprints may block either access restriction. The absence of inherited variable actions in `SearchGraphNodes` does not prove that Private access is safe. To remove the restrictions, use `{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","bBlueprintReadOnly":false,"bPrivate":false}}`.

When you turn on `bDeprecated: true` for a variable for the first time, first use `bDryRun: true` to check `EditorPropertyImpact.Warnings`, and migrate any values you still need to a replacement variable: Unreal does not serialize the value of a deprecated property, so the value may reset after you reopen the Blueprint. To apply it for real, you must explicitly pass `bAllowPotentialDataLoss: true`. If it is omitted or `false`, the whole request is rejected and no other fields are applied. Passing `true` again when it is already on, clearing the flag, or changing only the deprecation message does not trigger this first-enable gate. Existing reference update and other data loss approval requirements still apply. To keep the change, call `MZSH_SaveAssets` with `{"Assets":[{"AssetPath":"/Game/Blueprints/BP_Player"}]}`.

The five editor flags accept only JSON `true`/`false`. An omitted field keeps its state, and a request with the same value reports no change and does not create a transaction. Changes are limited to members declared by this Blueprint, and inherited or native members can be queried. Use `GetBlueprintDetails` to check whether a direction is allowed:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Target":{"Kind":"MemberVariable","Name":"Health"}}
```

Each flag in `Properties` contains `Current` (the declared value), `IsSet` (for the first four flags it matches the declared value; for ExposeOnSpawn it indicates whether the metadata key exists), `Effective` (the effect in the current compiled output, or `null` when it cannot be determined), `EffectiveReason`, `Editable`, and the `Allowed`, `NoChange`, and `Reason` of `Enable`/`Disable`. `GetBlueprintOverview` also returns the five declared booleans. When the Blueprint is pending compilation or has just run a native Undo/Redo, `Current` and `Effective` may differ. Undo/Redo does not guarantee an automatic recompile.

If `HandleOffset` is a Vector, you can enable instance editing and the viewport widget in the same request:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"HandleOffset","bInstanceEditable":true,"bMakeEditWidget":true}}
```

Setting `bInstanceEditable:false` or `bBlueprintReadOnly:true` clears `MakeEditWidget`, and the response lists this implicit change. Check whether the final combination is allowed before you submit the request.

`bExposeOnSpawn` controls the variable inputs on spawn nodes. Preview first, then approve the affected consumers:

```json
{"BlueprintPath":"/Game/Blueprints/BP_Player","Action":"Modify","Args":{"VariableName":"Health","bExposeOnSpawn":true,"bInstanceEditable":true,"bDryRun":true}}
```

Check the nodes, pin changes, and `Losses` in `EditorPropertyImpact.Consumers`. Consumer updates run only after you remove `bDryRun` and pass `bApproveReferenceUpdates:true`. Deleting pins that have defaults or connections, or changing to an incompatible type, also requires `bAllowPotentialDataLoss:true`. A compatible change keeps the pin identity, connections, and explicit defaults. After you approve discarding an incompatible default, the pin uses the native automatic default of the new type. Default overrides in loaded derived classes are not replaced by a declaration default change. Actor/Object spawn nodes usually also require Instance Editable. Legacy AddComponent nodes follow their native rules.

When you use `NewName` on an exposed variable, the tool lists `EditorPropertyImpact.RenameImpact` and the impact on construction nodes. A conflicting candidate name, a reference that cannot be handled safely, an unloaded derived class, or an unknown rename handler blocks the change. Resolve the specific cause, then preview again.

After you undo or redo a rename and then compile normally, variable overrides in loaded derived classes are kept. Later edits to derived class defaults are not overwritten by this rename. This behavior holds only while the plugin remains loaded. After the plugin is reloaded, restoring overrides from the existing undo history is not guaranteed.
When a FieldNotify change involves Blueprints that use the variable, preview the impact first. For example, for an existing `Health` in a Widget:

```json
{"BlueprintPath":"/Game/UI/WBP_Player","Action":"Modify","Args":{"VariableName":"Health","bFieldNotify":true,"bDryRun":true}}
```

`ManageMemberVariable` (Action=Modify) defaults to `bDryRun:false`. A preview does not write or compile. To actually update consumers, pass `bApproveReferenceUpdates:true`, and to delete notification dependencies, also pass `bAllowPotentialDataLoss:true`. When `bAutoCompileAfterModify` is enabled, the tool compiles the affected Blueprints. When it is off, the declaration and the current `Effective` value may differ, and you need to compile explicitly. The tool does not save automatically. Call `MZSH_SaveAssets` when you need to save persistently.

In UE 5.2, a Widget does not allow FieldNotify on a ReadOnly member. UE 5.2 MVVM also needs an actually registered dedicated compiler, and merely loading the module or type is not enough to support generation. UE 5.3 and later decide based on the notification interface and the current compiled output. When the related assets are not loaded or the references cannot be confirmed, the request returns the specific blocker. The related MVVM conversion in UE 5.8 supports only confirmed static native BlueprintPure Float functions, forward OneTime bindings, a single Manual context, and single-property input paths. Other scalars, instance/getter conversions, split pins, nodes, or multi-path conversions return the reason for the limit.

## Edit function local variables

UE5.2–5.9 all support the modifications in this section. On UE5.3 and later, if an internal handle of a related class is not yet resolved (on UE5.6 with remote object handles enabled, the parent class chain is always treated as unresolved), Modify requests and previews are safely rejected before any write, returning `AssociationGap`. For version support, see [the "Features and UE versions" table on the work page](/en/works/mcp-blueprint/).

1. Use `ListBlueprintMembers` to find the local variable and copy its complete `Target`. `FunctionGraphGuid` identifies the function graph, and `VarGuid` identifies the declaration. If you provide the optional `Name`, it must match the current name exactly.
2. Put the asset path in `BlueprintPath`, put the copied object in `Target`, and provide at least one field: `NewName`, `TypeName`, `DefaultValue`, `Category`, `Tooltip`. For example, provide `DefaultValue: ""` to preview clearing the default value, or provide both `NewName: "TemporaryScore"` and `Category: "Calculation"` to preview a rename and category change.
3. `bDryRun` defaults to `true`. The preview lists references and wires that may be broken. `MaxResults` is 1–100, defaults to 50, and only limits the number of displayed rows.
4. To apply the same request, explicitly set `bDryRun: false` and `bApproveReferenceUpdates: true`. Whenever you provide `TypeName`, also set `bAllowPotentialDataLoss: true`. Call `MZSH_SaveAssets` when you need to save.

Omitted fields keep their original values. A real type change without a `DefaultValue` clears the default value, and an identical type does not clear it by mistake. An empty category restores the engine default category, and an empty tooltip removes the tooltip metadata. Same-named members and same-named local variables in other functions are not renamed along with the target. A new name that conflicts with a member of a direct child Blueprint is rejected.

Nonempty defaults support numbers, booleans, enums, Name, strings, safe math structs, and Array/Set/Map whose elements are equally safe. A top-level hard object or class reference must already be in memory and must satisfy the path, type, and access permission of the actual function entry. Cross-package private objects are rejected. A top-level soft reference follows the rules of its type. A nonempty Text, nested object/soft references, structs containing objects, interface or delegate values, and native structs that cannot be handled safely are rejected. An empty default restores the initial value of the type. Renaming and changing the category or tooltip do not re-import an unmodified default.
