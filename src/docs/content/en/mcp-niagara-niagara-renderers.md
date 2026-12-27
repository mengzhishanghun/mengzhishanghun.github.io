---
title: Replace and Configure Niagara Renderers
type: doc
slug: mcp-niagara-niagara-renderers
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-niagara
lang: en
translationKey: doc:mcp-niagara:niagara-renderers
sourceHash: 099e7d52038c556d3daa20af4b4a4f8a46cc45026b2cb411b56ad7976b92bd45
translationStatus: translated
generatedBodyHash: a93423e05ef1fb58c70a99e0422bd39f805c5280827e4baba28bd5dda1e6a210
docPage:
  work: mcp-niagara
  group: features
  slug: niagara-renderers
  order: 5
---

## Renderer types and properties

Inspect the target system first. Confirm that the emitter name is unique and check its current renderers. To change the type, use `SetRendererType`; it replaces up to 64 renderers on an unambiguously named emitter in one undo transaction. The new renderer is created before old entries are removed, so construction failure preserves the existing configuration. The UE 5.2+ common public types are Sprite, Mesh, Ribbon, Light, Decal, and Component; newer-only Volume support is not exposed unconditionally.

To add or remove a single renderer, use `AddRenderer` to append one (up to 64 per emitter) or `RemoveRenderer` to remove one by `RendererIndex`; both can be undone. `SetRendererType` replaces the whole set with one new renderer and is not an append tool. Replace the static mesh list of a Mesh Renderer with `SetMeshRendererMeshes`.

`SetRendererProperties` atomically writes 1–64 properties per call. Every name and value is first validated on a temporary renderer, then committed together with per-property PostEditChange notifications so binding rebuilds and required compile invalidation occur. Editable scalar, enum, string, name, struct, plain-data array, and type-compatible material-reference properties are supported, along with a few single object references such as the cutout texture and component type. Delegates, maps, sets, other object references, transient, deprecated, and non-editable properties are rejected. If you only need to change one renderer’s properties, find its `RendererIndex` in the current list. The index must be non-negative. After changing the type, read the system again before selecting a renderer. The input schema lists the same limits on enum values, counts, and types.
