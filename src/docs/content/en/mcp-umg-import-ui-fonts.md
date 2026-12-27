---
title: Import UI Images and Fonts
type: doc
slug: mcp-umg-import-ui-fonts
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
lang: en
translationKey: doc:mcp-umg:import-ui-fonts
sourceHash: 3b1501ca0323bd42205674530cf994e330adbcf88587508bc718dd82f9225b49
translationStatus: translated
generatedBodyHash: 6ab8dd4ae80e09e92e97c50cdf3f3bbe1ca7078a64ce4b568e5b3c7eb5e14be3
docPage:
  work: mcp-umg
  group: features
  slug: import-ui-fonts
  order: 10
description: Import local PNG or JPEG images and TTF or OTF fonts into Unreal Engine as Texture2D, FontFace, and UFont assets, then use them in UMG. UE 5.2 to 5.9.
---

Import images and fonts, and save UI assets.

**Supported versions**: UE 5.2–5.9.

**Notes**: Images accept local PNG/JPEG, and fonts accept local TTF/OTF. Import includes budget and overwrite checks. Saving only handles the specified Texture2D, FontFace, or UFont asset packages. For texture size and save parameters, see below. For font styles, see [Common widget styles](/en/works/mcp-umg/docs/widget-styles/#text-and-rich-text-limits).

**Before you start**: The source file is on the computer running UE and uses an absolute path. Images are PNG/JPEG, fonts are TTF/OTF, and the target uses a /Game asset path.

**Steps**

1. Provide the source file and the new asset path, and state whether overwriting an existing texture is allowed.
2. Use the texture or font path returned by the import in styles. For text, use FontPath. FontFacePath cannot be used directly.
3. Save the asset and the WBP that references it separately. If the font bSave is not enabled, save the FontFace and its companion UFont separately.

> Import D:/UI/Logo.png on the computer running UE to /Game/UI/Textures/T_Logo, without overwriting existing assets. After it succeeds, tell me the asset path and the revision identifier. Do not save or modify any screen yet.

**Result**: The image becomes a UI Texture2D. The font returns FontFacePath and the FontPath used for text styles.

| Tool | Description | Parameters |
|------|------|------|
| `ImportUITexture` | Imports a UI Texture2D from a local PNG/JPEG, checking the file, pixel limits, and overwrite conditions | Required: `SourceFile`, `AssetPath`. Optional: `bSRGB`, `bOverwrite`, `ExpectedRevision`. |
| `ImportUIFont` | Imports a paired FontFace and UFont asset from a local TTF/OTF | Required: `SourceFile`, `AssetPath`. Optional: `bSave`. |
| `MZSH_SaveAssets` | Public tool: exactly saves the asset packages listed in `Assets`, including imported Texture2D, FontFace, and UFont | See [Path, property, and save conventions](/en/works/mcp-umg/docs/editing-saving/). |

ImportUITexture defaults to bSRGB=true and bOverwrite=false, and does not save automatically. Overwriting requires the current ExpectedRevision. The source file of ImportUIFont is at most 64 MiB, both the FontFace and the companion UFont targets must be new packages, and bSave defaults to false. Automatic saving runs on the two packages in turn, and there is no guarantee that both succeed.

## Import and save a texture

The SourceFile of `ImportUITexture` is the absolute PNG/JPEG path on the computer running UE, and AssetPath is a new path under /Game that includes the asset name. The source file must be larger than 0 and at most 32 MiB. Each side is at most 8192 pixels, the total is at most 33,554,432 pixels, and the decoded size is at most 128 MiB. bSRGB defaults to true and bOverwrite defaults to false.

```json
{"SourceFile":"D:/UI/Logo.png","AssetPath":"/Game/UI/Textures/T_Logo","bSRGB":true,"bOverwrite":false}
```

Import does not save. To overwrite, you must explicitly provide bOverwrite=true and the texture's current ExpectedRevision.

Save the texture with `MZSH_SaveAssets`:

```json
{"Assets":[{"AssetPath":"/Game/UI/Textures/T_Logo"}]}
```


## Import and save limits on UE 5.2–5.5

New textures and fonts can be imported. Supported resources can be saved exactly after import. `MZSH_SaveAssets` loads assets by path. Overwriting a texture still requires `bOverwrite:true` and the current `ExpectedRevision`. On older versions, an existing target that is not yet loaded is rejected and is not treated as a new asset to overwrite.

A successful import does not mean all resource packages have been saved. A font consists of a FontFace and its companion UFont. Check the result of each package, then save. Do not import again to the same path.
