# 在线工具的第三方代码

| 文件 | 来源 | 许可证 |
|---|---|---|
| `three-viewer.js` | three 0.188.0（含 meshopt 解码器和 fflate 0.8.4），入口 `three-viewer.entry.mjs` | MIT |
| `draco/draco_decoder.js` | three 0.188.0 附带的 Draco glTF 解码器，原样复制 | Apache-2.0 |
| `png-worker.js` | upng-js 2.1.0、pako 1.0.11，入口 `png-worker.entry.mjs` | MIT；MIT AND Zlib |
| `marked.js` | marked 17.0.6，入口 `marked.entry.mjs` | MIT |

许可证全文在 `attachments/other/licenses/online-tools-third-party.txt`，随网站发布到 `/licenses/online-tools-third-party.txt`。

更新时在仓库外的临时目录安装上述版本和 esbuild 0.25，把入口文件复制过去后执行：

```bash
npx esbuild three-viewer.entry.mjs --bundle --minify --format=esm --target=es2022 --legal-comments=eof --outfile=three-viewer.js
npx esbuild png-worker.entry.mjs --bundle --minify --format=iife --target=es2022 --define:process.env.NODE_ENV='"production"' --outfile=png-worker.js
npx esbuild marked.entry.mjs --bundle --minify --format=esm --target=es2022 --legal-comments=eof --outfile=marked.js
```

产物变动后，同步更新 `src/build/resources.json` 里的哈希。
