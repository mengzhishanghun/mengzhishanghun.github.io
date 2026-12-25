---
title: 3D Model Viewer
description: Open a 3D model online and check its triangle count, size, materials and textures before importing it into UE.
type: page
slug: tool-model-viewer
draft: false
sitePublish: true
websiteCoverUrl: /media/covers/tools/model-viewer-20261224.webp
lang: en
translationKey: tool-model-viewer
sourceHash: c4fb66a27e4b3920fc31da9f737ba16420c72815bb03039f72ad74fc552d0dd3
translationStatus: translated
generatedBodyHash: 624a07fc6b84bc0965ce051eb73dfe3a5a7e05ce78bddbe5bbd107004b0fc95e
---

## How to use

1. Drop in a model, or click to choose files. A GLB is a single file. For glTF, select the `.bin` and texture files too; for OBJ, select the `.mtl` and texture files too.
2. Drag to rotate, scroll to zoom and right-drag to pan. On a phone, use one finger to rotate and two to zoom.
3. See the triangle count, size and check results on the right. To keep a picture, click "Save screenshot".

## FAQ

### Why can't I open an FBX file?

The viewer currently supports GLB, glTF, OBJ and STL. Export FBX files to GLB first, using Blender or similar software.

### Why is the size different from my modeling software?

glTF always uses meters, which are shown here in centimeters. OBJ and STL don't store units, so you see the numbers from the file.

### What if the model is lying on its side?

Some software treats the Z axis as up. Tick "Model is Z-up" to stand the model upright. The original file isn't changed.
