---
title: Texture Channel Tool
description: "Merge or split texture RGBA channels online, make ORM textures, and convert between DirectX and OpenGL normal maps."
type: page
slug: tool-texture-channels
draft: false
sitePublish: true
websiteCoverUrl: /media/covers/tools/texture-channels-20261224.webp
lang: en
translationKey: tool-texture-channels
sourceHash: b128f6652441a3d5219f4f2315582c70b8afc4dae7864c9535a79f6bbaf6b19e
translationStatus: translated
generatedBodyHash: c1734a92672dd1b587aaa2242659e336a936e141eb0d91312078167837e6019a
---

## How to use

- **Merge channels**: Choose an image for each of R, G and B. Channels without an image are filled with a fixed value, where 0 is black and 255 is white.
- **Split channels**: Choose a texture to save each channel as a separate grayscale image.
- **Convert normals**: Flip the green channel to switch between DirectX and OpenGL normals.

## FAQ

### What is ORM?

ORM stores three grayscale images in one texture: R is ambient occlusion, G is roughness and B is metallic. This saves the material two texture samples.

### Can I use a glossiness map as roughness?

Glossiness is the exact opposite of roughness. Put the image in the G channel and tick "Invert".

### Are 16-bit textures supported?

They can be read, but are saved as 8-bit. Don't use this tool for height maps or other textures that need to keep 16-bit precision.
