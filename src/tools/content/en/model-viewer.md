---
title: 3D Model Viewer
description: "Open GLB, glTF, FBX, OBJ and STL models online to check triangle count, size, materials and textures, play animations and view the skeleton before importing into UE."
type: page
slug: tool-model-viewer
draft: false
sitePublish: true
websiteCoverUrl: /media/covers/tools/model-viewer-20261224.webp
lang: en
translationKey: tool-model-viewer
sourceHash: c4db368d5fba5a644f896a0645d0f9b9655e20468d68b4f1b8f80d0a74449d33
translationStatus: translated
generatedBodyHash: 186688194e63b374cdf7fd683885e91a0641d4ac47594dc6c4fbc75bfd939456
---

## How to use

1. Drop in a model, or click to choose files. A GLB is a single file. For glTF, FBX and OBJ, select the textures and other companion files too, including the `.bin` for glTF and the `.mtl` for OBJ.
2. Drag to rotate, scroll to zoom and right-drag to pan. On a phone, use one finger to rotate and two to zoom.
3. If the model has animations, a playback bar appears below the view, where you can switch animations, move through the timeline and change the speed. If it has bones, you can tick "Show skeleton" on the right.
4. See the triangle count, size and check results on the right. To keep a picture, click "Save screenshot".

## FAQ

### What if the animation and the model are separate files?

Drop them in together, or drop the model first and then the animation. If the bone names match, the animation is added to the current model, and you can add several at once. Use FBX animations with FBX models, and glTF animations with GLB or glTF models.

### Can I view an animation file without a model?

Yes. The skeleton is shown and played on its own.

### Why do FBX colors look different from my modeling software?

FBX mainly stores colors, opacity and basic textures, and most complex materials from modeling software don't carry over. Use this viewer mainly to check the shape, animation and size. The final look depends on your engine.

### Why is the size different from my modeling software?

glTF always uses meters and FBX records its own unit. Both are converted to centimeters here. OBJ and STL don't store units, so you see the numbers from the file.

### What if the model is lying on its side?

Some software treats the Z axis as up. Tick "Model is Z-up" to stand the model upright. The original file isn't changed.
