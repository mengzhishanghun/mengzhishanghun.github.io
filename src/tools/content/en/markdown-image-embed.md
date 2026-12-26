---
title: Markdown Image Embedder
description: Write local images straight into a Markdown file, or export a web page or ZIP. Choose a folder once and images are found from the links, with no upload.
type: page
slug: tool-markdown-image-embed
draft: false
sitePublish: true
websiteCoverUrl: /media/covers/tools/markdown-image-embed-20261226.webp
lang: en
translationKey: tool-markdown-image-embed
sourceHash: 9d63aaa56397fefc9f38235f12d9d204e8940dcd09a72f449bd371953b4cd076
translationStatus: translated
generatedBodyHash: e57066612dc7a36a10aad8fac765ebe5bc160ac44b417f89ff24802c40625ea3
---

## How to use

1. Open the folder that holds your notes, such as an entire Obsidian vault. If the images are in a different folder, choose a parent folder that contains both.
2. Click a note in the list, or drop an `.md` file onto the page. The tool follows the links in the note to find its images.
3. Copy or download the result. Images that can't be found are marked, and you can choose them one by one.

It supports `![alt](image.png)`, `![[image.png]]`, reference-style links and `<img>` tags. Image syntax inside code blocks is left alone.

## FAQ

### Is the whole folder uploaded?

No. The browser lists the file names in the folder first. When you open a note, it reads only the images that note uses, and everything happens on your computer. If the browser's prompt says "upload" or "view files", that is its standard wording for reading a folder.

### Do I have to choose the folder again next time?

Chrome and Edge on a computer remember the last folder, so at most you click "Allow" once when you come back. Click "Close" to make the browser forget it. Firefox and Safari can't remember folders, so you need to choose it each time.

### What is the difference between the three downloads?

- Markdown: the images are stored inside the file. There is only one file, so no images go missing when you send it to someone.
- Web page: opens directly in a browser, which suits people who don't use Markdown.
- ZIP: the Markdown file plus an images folder, for further editing or importing into another note app.

### Can I turn embedded images back into files?

Yes. Open an `.md` file that already has embedded images and download the ZIP. The images become separate files again and the links are updated to match.

### Why is the file larger?

Images grow by about a third when they are written as text. If a note has many images, you can limit the longest side, and the images are compressed to WebP. Animated images and SVGs are kept as they are, and so is any image that would get larger after compression.

### Why don't the images show after I paste into another platform?

Some platforms filter out embedded images. Typora, VS Code and Obsidian display them, but GitHub doesn't. For platforms that don't support them, upload the images from the ZIP separately.

### What happens to web images?

Their original links are kept by default. If you tick "Embed web images too", your browser downloads them directly from the sites that host them. When a site doesn't allow this, the image is marked and its link is kept.

### Do formulas and diagrams work in the web page?

Not yet. Formulas and Mermaid diagrams appear as their source text, and links between notes keep only their text.
