// 在线工具共用的页面操作：选文件、下载、提示、读取图片。
import { decodeTga } from 'tools/lib';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const t = JSON.parse($('script[data-tool-text]').textContent);
export const fill = (s, values) => s.replace(/\{(\w+)\}/g, (_, k) => values[k]);
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k in node && k !== 'list') node[k] = v; else node.setAttribute(k, v);
  node.append(...children.filter((c) => c != null));
  return node;
}
export function download(blob, name) {
  const url = URL.createObjectURL(blob), link = el('a', { href: url, download: name });
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
const message = $('[data-message]');
export function say(text, bad = false) { message.textContent = text || ''; message.hidden = !text; message.classList.toggle('w', bad); }
// 刷新后浏览器可能保留上次的选择，用这两个函数回到默认值。
export const initial = (n) => n.type === 'checkbox' ? n.defaultChecked : n.tagName === 'SELECT' ? ([...n.options].find((o) => o.defaultSelected) || n.options[0]).value : n.defaultValue;
export const restore = (n) => { if (n.type === 'checkbox') n.checked = initial(n); else n.value = initial(n); };
export const nextFrame = () => new Promise((done) => setTimeout(done, 30));

// 选择按钮和拖放区域共用一个文件选择框。
export function onFiles(zone, input, buttons, handle) {
  for (const button of buttons) button.addEventListener('click', () => input.click());
  input.addEventListener('change', () => { const files = [...input.files]; input.value = ''; if (files.length) handle(files); });
  zone.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer.types.includes('Files')) zone.classList.add('over'); });
  zone.addEventListener('dragleave', (e) => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('over'); });
  zone.addEventListener('drop', async (e) => { if (!e.dataTransfer.types.includes('Files')) return; e.preventDefault(); e.stopPropagation(); zone.classList.remove('over'); const files = await dropped(e.dataTransfer); if (files.length) handle(files); });
}
// 拖入的文件夹展开成里面的文件。条目必须在事件结束前取出。
async function dropped(data) {
  const files = [...data.files], entries = [...data.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean), list = [];
  if (!entries.some((n) => n.isDirectory)) return files;
  // 读不了的跳过，其余照常加入。
  const skip = () => {}, walk = async (entry) => {
    if (entry.name.startsWith('.')) return;
    if (entry.isFile) { list.push(await new Promise((done, fail) => entry.file(done, fail))); return; }
    const reader = entry.createReader();
    // 每次最多返回 100 项，读到空为止。
    for (let some; (some = await new Promise((done, fail) => reader.readEntries(done, fail))).length;) for (const one of some) await walk(one).catch(skip);
  };
  for (const entry of entries) await walk(entry).catch(skip);
  return list;
}
// 拖到区域外时不让浏览器直接打开文件，以免丢失当前内容。
for (const type of ['dragover', 'drop']) window.addEventListener(type, (e) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); });

export async function decode(file) {
  try { return await createImageBitmap(file); } catch (_) { throw new Error('decode'); }
}
export function canvasOf(source, width, height, background) {
  const canvas = el('canvas', { width, height }), ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  if (background) { ctx.fillStyle = background; ctx.fillRect(0, 0, width, height); }
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(source, 0, 0, width, height);
  return canvas;
}
export const toBlob = (canvas, type, quality) => new Promise((done, fail) => canvas.toBlob((blob) => blob && blob.type === type ? done(blob) : fail(new Error(blob ? 'encode-type' : 'canvas')), type, quality));

// 读取未经透明度处理的像素：先交给 WebGL，再原样读回。
export async function readPixels(file) {
  if (/\.tga$/i.test(file.name)) return decodeTga(new Uint8Array(await file.arrayBuffer()));
  let bitmap;
  try { bitmap = await createImageBitmap(file, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (_) { throw new Error('decode'); }
  const { width, height } = bitmap, gl = el('canvas', { width: 1, height: 1 }).getContext('webgl');
  if (!gl) throw new Error('webgl');
  try {
    if (Math.max(width, height) > Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE))) throw new Error('too-large');
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('webgl');
    const data = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    if (gl.getError()) throw new Error('webgl');
    return { width, height, data };
  } finally { bitmap.close(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
export const errorText = (error) => t.errors[error?.message] || t.errors.other;
