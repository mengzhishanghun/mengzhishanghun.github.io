// 图片处理：所有标签共用一份图片和顺序。设置对全部图片生效，只有裁剪与旋转按单张保存。
import { adjustPixels, baseName, buildPdf, centerCrop, cropRatio, dragCrop, fitSize, formatSize, imageType, isAnimated, jpegInfo, noEdit, orientedSize, pageLayout, planImage, pngColors, stripLayout, stripMetadata, turn, uniqueNames, zip } from 'tools/lib';
import { $, $$, canvasOf, decode, download, el, errorText, fill, initial, nextFrame, onFiles, restore, say, t, toBlob } from 'tools/page';

const app = $('.app'), items = [], fields = Object.fromEntries($$('[data-f]').map((n) => [n.dataset.f, n]));
const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }, whole = { x: 0, y: 0, w: 1, h: 1 };
let current = null, tab = app.dataset.tab, round = 0, timer = 0, busy = false, dragged = null, logo = null, view = null;

// Safari 不能把图片保存成 WebP：停用这个选项，默认保持原格式。
const webp = el('canvas', { width: 1, height: 1 }).toDataURL('image/webp').startsWith('data:image/webp'), WEBP_SIDE = 16383;
if (!webp) for (const option of fields.format.options) { if (option.value === 'image/webp') { option.disabled = true; option.textContent += t.noWebp; } option.defaultSelected = option.value === 'keep'; }

/* 设置 */
// 数字留空读作 0，表示不限制。
const read = (n) => n.type === 'checkbox' ? n.checked : n.type === 'range' || n.type === 'number' ? (n.value === '' ? 0 : Math.max(Number(n.min) || 0, Number(n.value) || 0)) : n.value;
const settings = () => ({ ...Object.fromEntries(Object.entries(fields).map(([k, n]) => [k, read(n)])), logo });
const adjusted = (s) => Boolean(s.bright || s.contrast || s.sat || s.warm || s.sharp);
const marked = (s) => Boolean(s.wtype === 'text' ? s.wtext.trim() : s.logo);
const edited = ({ edit }) => Boolean(edit.rot || edit.flip || edit.crop);
const paneOf = (node) => node.closest('[data-pane]').dataset.pane;
const inPane = (name) => Object.values(fields).filter((n) => paneOf(n) === name);

/* 处理 */
let worker = null, sequence = 0;
const waiting = new Map();
function encodeIndexed(canvas, colors) {
  if (!worker) {
    worker = new Worker(app.dataset.worker);
    worker.onmessage = ({ data }) => { const job = waiting.get(data.id); waiting.delete(data.id); if (data.png) job.done(new Blob([data.png], { type: 'image/png' })); else job.fail(new Error('other')); };
    worker.onerror = () => { for (const job of waiting.values()) job.fail(new Error('other')); waiting.clear(); worker = null; };
  }
  const { width, height } = canvas, { buffer } = canvas.getContext('2d').getImageData(0, 0, width, height).data, id = ++sequence;
  return new Promise((done, fail) => { waiting.set(id, { done, fail }); worker.postMessage({ id, buffer, width, height, colors }, [buffer]); });
}
// 设置又有改动时，还没做完的 PNG 不再继续。合成长图也用它，那时不能停。
function cancelIndexed() {
  if (!waiting.size || busy) return;
  worker.terminate(); worker = null;
  for (const job of waiting.values()) job.fail(new Error('other'));
  waiting.clear();
}
// 画质从设定值开始；超过目标大小时逐步降低，直到放得下。设置又有改动时 alive 返回 false，提前停下。
async function encode(canvas, type, quality, target, alive = () => true) {
  const limit = target * 1024;
  if (type === 'image/png') {
    let colors = pngColors(quality), blob = await encodeIndexed(canvas, colors);
    for (const next of [256, 128, 64, 32, 16]) if (alive() && limit && blob.size > limit && (!colors || next < colors)) { colors = next; const smaller = await encodeIndexed(canvas, next); if (smaller.size < blob.size) blob = smaller; }
    return blob;
  }
  let best = await toBlob(canvas, type, quality / 100);
  if (!limit || best.size <= limit) return best;
  let low = 1, high = quality - 1, fits = false;
  while (low <= high && alive()) {
    const q = low + high >> 1, blob = await toBlob(canvas, type, q / 100);
    if (blob.size <= limit) { best = blob; fits = true; low = q + 1; } else { if (!fits && blob.size < best.size) best = blob; high = q - 1; }
  }
  return best;
}
// 把转向、翻转、裁剪和缩放一次画完。source 可以是缩小的预览图，width、height 始终是原图尺寸。
function shape(source, width, height, edit, { crop, size: [w, h] }) {
  const canvas = el('canvas', { width: w, height: h }), ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(w / crop.w, h / crop.h); ctx.translate(-crop.x, -crop.y);
  if (edit.flip) ctx.transform(-1, 0, 0, 1, orientedSize(width, height, edit)[0], 0);
  if (edit.rot) ctx.transform(...[[0, 1, -1, 0, height, 0], [-1, 0, 0, -1, width, height], [0, -1, 1, 0, 0, width]][edit.rot - 1]);
  ctx.drawImage(source, 0, 0, width, height); ctx.resetTransform();
  return canvas;
}
function watermark(ctx, w, h, s) {
  const short = Math.min(w, h), pad = short * .03, text = s.wtext.trim();
  let size = Math.max(8, short * s.wsize / 100), bw, bh;
  const measure = () => { ctx.font = `600 ${size}px system-ui,"PingFang SC","Microsoft YaHei",sans-serif`; return ctx.measureText(text).width; };
  ctx.save(); ctx.globalAlpha = s.walpha / 100;
  if (s.wtype === 'text') {
    bw = measure(); if (bw > w - pad * 2) { size *= (w - pad * 2) / bw; bw = measure(); }
    bh = size * 1.2; ctx.fillStyle = s.wcolor; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = size * .08;
  } else { const k = Math.min(size * 2 / s.logo.height, (w - pad * 2) / s.logo.width); bw = s.logo.width * k; bh = s.logo.height * k; }
  const put = (x, y) => s.wtype === 'text' ? ctx.fillText(text, x, y + bh / 2) : ctx.drawImage(s.logo, x, y, bw, bh);
  if (s.wpos === 'tile') {
    const reach = Math.hypot(w, h) / 2, stepX = bw + size * 3, stepY = bh + size * 3;
    ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 6);
    for (let y = -Math.ceil(reach / stepY) * stepY; y < reach; y += stepY) for (let x = -Math.ceil(reach / stepX) * stepX; x < reach; x += stepX) put(x, y);
  } else put(s.wpos.includes('l') ? pad : s.wpos.includes('r') ? w - pad - bw : (w - bw) / 2, s.wpos.includes('t') ? pad : s.wpos.includes('b') ? h - pad - bh : (h - bh) / 2);
  ctx.restore();
}
// 返回处理好的画布；untouched 表示画面和原图完全一样。
async function render(item, s) {
  const bitmap = await decode(item.file);
  try {
    const { width, height } = bitmap, plan = planImage(width, height, item.edit, s), canvas = shape(bitmap, width, height, item.edit, plan), ctx = canvas.getContext('2d');
    if (adjusted(s)) { const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height); adjustPixels(pixels.data, canvas.width, canvas.height, s); ctx.putImageData(pixels, 0, 0); }
    if (marked(s)) watermark(ctx, canvas.width, canvas.height, s);
    return { canvas, from: [width, height], untouched: !edited(item) && !adjusted(s) && !marked(s) && canvas.width === width && canvas.height === height };
  } finally { bitmap.close(); }
}
const flatten = (canvas) => { const ctx = canvas.getContext('2d'); ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalCompositeOperation = 'source-over'; };
const free = (canvas) => { canvas.width = canvas.height = 0; };
function outType(item, s) {
  const type = s.format !== 'keep' ? s.format : ext[item.type] ? item.type : item.type === 'image/avif' ? 'image/webp' : 'image/png';
  return type === 'image/webp' && !webp ? 'image/png' : type;
}
async function convert(item, s, alive) {
  const wanted = outType(item, s), { canvas, from, untouched } = await render(item, s), { width, height } = canvas;
  // WebP 存不下的长图改存 PNG。
  const tooLong = wanted === 'image/webp' && Math.max(width, height) > WEBP_SIDE, type = tooLong ? 'image/png' : wanted;
  try {
    if (type === 'image/jpeg') flatten(canvas);
    let blob = await encode(canvas, type, s.quality, s.target, alive);
    // 重新保存后反而更大时，沿用原图数据，只去掉附加信息。
    if (untouched && type === item.type && blob.size >= item.file.size) {
      const kept = stripMetadata(new Uint8Array(await item.file.arrayBuffer()));
      if (kept && kept.length < blob.size) blob = new Blob([kept], { type });
    }
    const small = canvasOf(canvas, ...fitSize(width, height, 480, true), '#fff'), thumb = await toBlob(small, 'image/jpeg', .8);
    free(small);
    return { blob, thumb, width, height, from, tooLong, over: s.target > 0 && blob.size > s.target * 1024 };
  } finally { free(canvas); }
}
const release = (item) => { for (const name of ['url', 'thumb']) { if (item[name]) URL.revokeObjectURL(item[name]); item[name] = ''; } };
// 先处理正在看的图片，再依次处理其余的；期间有改动时，旧的一轮发现编号不同就停下。
async function run() {
  const id = ++round, s = settings();
  for (let item; (item = current && !current.done ? current : items.find((i) => !i.done));) {
    let result = null, error = '';
    try { result = await convert(item, s, () => id === round); } catch (e) { error = errorText(e); }
    if (id !== round) return;
    if (!items.includes(item)) continue;
    release(item);
    Object.assign(item, { done: true, error, result, url: result ? URL.createObjectURL(result.blob) : '', thumb: result ? URL.createObjectURL(result.thumb) : '' });
    draw();
  }
}
const schedule = () => { clearTimeout(timer); round++; cancelIndexed(); timer = setTimeout(run, 250); };
function redo(list = items) { for (const item of list) { item.done = false; item.error = ''; } if (items.length) schedule(); draw(); }

/* 当前图片的预览底图：缩小后留在内存里，供裁剪框和“原图”对比使用。 */
async function loadView() {
  const item = current;
  if (!item || view?.item === item) return;
  view = { item };
  try {
    const bitmap = await decode(item.file), { width, height } = bitmap, canvas = canvasOf(bitmap, ...fitSize(width, height, 1600, true)); bitmap.close();
    if (view?.item === item) { view = { item, canvas, width, height }; draw(); }
  } catch (_) { /* 错误由处理流程显示在列表里 */ }
}
const ready = () => Boolean(current && view?.item === current && view.canvas);
function paint(canvas, name, made) {
  canvas.width = made.width; canvas.height = made.height; canvas.getContext('2d').drawImage(made, 0, 0); free(made);
  canvas.item = current; canvas.name = name;
}
function drawOld(s) {
  const canvas = $('[data-old]'), { crop, size } = planImage(view.width, view.height, current.edit, s), name = JSON.stringify([current.edit, crop, size]);
  if (canvas.item === current && canvas.name === name) return;
  paint(canvas, name, shape(view.canvas, view.width, view.height, current.edit, { crop, size: fitSize(...size, 1600, true) }));
}

/* 裁剪 */
const cropBox = $('[data-crop-box]'), cropArea = $('[data-crop-area]'), cropWidth = $('[data-crop-w]'), cropHeight = $('[data-crop-h]');
const cropState = () => { const [w, h] = orientedSize(view.width, view.height, current.edit); return { w, h, crop: current.edit.crop || whole, ratio: cropRatio(current.edit.ratio, w, h) }; };
function setCrop(crop, finish = true) { current.edit = { ...current.edit, crop: crop.w > .9995 && crop.h > .9995 ? null : crop }; if (finish) redo([current]); else placeCrop(); }
function placeCrop() {
  const { w, h, crop: c } = cropState();
  cropBox.style.cssText = `left:${c.x * 100}%;top:${c.y * 100}%;width:${c.w * 100}%;height:${c.h * 100}%`;
  for (const [node, v] of [[cropWidth, c.w * w], [cropHeight, c.h * h]]) if (node !== document.activeElement) node.value = Math.max(1, Math.round(v));
}
function drawCrop() {
  const on = ready();
  cropArea.classList.toggle('off', !on); $('[data-pane=crop] fieldset').disabled = !on;
  $('[data-ratio]').value = current?.edit.ratio || '';
  if (!on) return;
  const canvas = $('canvas', cropArea), { w, h } = cropState(), name = `${current.edit.rot}${current.edit.flip}`;
  if (canvas.item !== current || canvas.name !== name) {
    paint(canvas, name, shape(view.canvas, view.width, view.height, current.edit, { crop: { x: 0, y: 0, w, h }, size: fitSize(w, h, 1600, true) }));
    cropArea.style.setProperty('--ratio', w / h);
  }
  cropBox.classList.toggle('fixed', Boolean(current.edit.ratio)); placeCrop();
}
cropBox.addEventListener('pointerdown', (e) => {
  if (!ready() || e.button) return;
  e.preventDefault(); cropBox.focus(); cropBox.setPointerCapture(e.pointerId);
  const item = current, { crop, ratio } = cropState(), handle = e.target.dataset.h || 'move', { width, height } = cropArea.getBoundingClientRect();
  let touched = false;
  const moved = (m) => { if (item !== current || !ready()) return; touched = true; setCrop(dragCrop(crop, handle, (m.clientX - e.clientX) / width, (m.clientY - e.clientY) / height, ratio), false); };
  const end = () => { cropBox.removeEventListener('pointermove', moved); cropBox.removeEventListener('pointerup', end); cropBox.removeEventListener('pointercancel', end); if (touched && items.includes(item)) redo([item]); };
  cropBox.addEventListener('pointermove', moved); cropBox.addEventListener('pointerup', end); cropBox.addEventListener('pointercancel', end);
});
cropBox.addEventListener('keydown', (e) => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!step || !ready()) return;
  e.preventDefault(); const n = e.shiftKey ? .05 : .01; setCrop(dragCrop(cropState().crop, 'move', step[0] * n, step[1] * n));
});
for (const node of [cropWidth, cropHeight]) node.addEventListener('change', () => {
  if (!ready()) return;
  const { w, h, crop: c, ratio } = cropState(), wide = node === cropWidth, value = Math.min(1, Math.max(1, Number(node.value) || 1) / (wide ? w : h));
  let nw = wide ? value : c.w, nh = wide ? c.h : value;
  if (ratio) { nw = Math.min(wide ? nw : nh * ratio, 1, ratio); nh = nw / ratio; }
  node.blur(); setCrop({ x: Math.min(c.x, 1 - nw), y: Math.min(c.y, 1 - nh), w: nw, h: nh });
});
function setRatio(ratio) { const { w, h } = cropState(); current.edit = { ...current.edit, ratio }; if (ratio) setCrop(centerCrop(cropRatio(ratio, w, h))); else draw(); }
$('[data-ratio]').addEventListener('change', (e) => setRatio(e.target.value));
for (const button of $$('[data-turn]')) button.addEventListener('click', () => {
  current.edit = turn(current.edit, button.dataset.turn);
  // 固定比例在转向后要重新套用，否则 16:9 会变成 9:16。
  if (current.edit.ratio && /left|right/.test(button.dataset.turn)) setRatio(current.edit.ratio); else redo([current]);
});
$('[data-crop-reset]').addEventListener('click', () => { current.edit = noEdit(); redo([current]); });
$('[data-crop-all]').addEventListener('click', () => {
  const { edit } = current, others = items.filter((i) => i !== current && i.result);
  for (const item of others) { const [w, h] = orientedSize(...item.result.from, edit); item.edit = { ...edit, crop: edit.ratio ? centerCrop(cropRatio(edit.ratio, w, h)) : edit.crop }; }
  say(fill(t.copied, { n: others.length })); redo(others);
});

/* 列表与页面 */
const change = (from, to) => { const p = Math.round((to / from - 1) * 100); return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%'; };
const outName = (item) => baseName(item.file.name) + ext[item.result.blob.type];
function select(item) { current = item; loadView(); draw(); }
function remove(item) {
  const at = items.indexOf(item);
  release(item); items.splice(at, 1);
  if (current === item) current = items[Math.min(at, items.length - 1)] || null;
  if (view?.item === item) view = null;
  loadView(); if (items.some((i) => !i.done)) schedule(); draw();
}
function move(item, to) { const from = items.indexOf(item); if (from < 0 || to < 0 || to >= items.length || from === to) return; items.splice(from, 1); items.splice(to, 0, item); draw(); }
const removeButton = (item, label, className) => el('button', { type: 'button', className, 'aria-label': label, title: label, disabled: busy, onclick: () => remove(item) }, '×');
// 列表会随处理进度重画。按住鼠标时先不画，免得点击落空；重画后把键盘焦点放回同一张图片的同一个按钮。
let pressed = false, stale = false;
app.addEventListener('pointerdown', (e) => { pressed = e.button === 0 && Boolean(e.target.closest('[data-rows], [data-pages]')); }, true);
app.addEventListener('click', () => { pressed = false; }, true);
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => setTimeout(() => { pressed = false; if (stale) draw(); }), true);
function rebuild(box, nodes) {
  if (pressed) { stale = true; return; }
  stale = false;
  const at = box.contains(document.activeElement) ? document.activeElement : null, card = at && [...box.children].find((n) => n.contains(at)), order = card && $$('button', card).indexOf(at), list = nodes();
  box.replaceChildren(...list);
  const again = card && list.find((n) => n.item === card.item), buttons = again ? $$('button', again) : [];
  // 处理完会多出“下载”按钮，先按样式名找同一个按钮，再按位置找。
  const same = at && (buttons.find((b) => at.className && b.className === at.className) || buttons[order]);
  if (at) (same && !same.disabled ? same : buttons.find((b) => !b.disabled))?.focus({ preventScroll: true });
}
function drawRows() {
  rebuild($('[data-rows]'), () => items.map((item) => {
    const r = item.done && item.result;
    const row = el('div', { className: 'fr2' + (item === current ? ' on' : '') },
      el('button', { type: 'button', className: 'nm2', title: item.file.name, onclick: () => select(item) }, item.file.name),
      el('span', { className: item.error || r?.over ? 'sz bad' : 'sz' }, item.error || (r ? `${formatSize(item.file.size)} → ${formatSize(r.blob.size)}${r.over ? ' · ' + t.over : ''}${r.tooLong ? ' · ' + t.asPng : ''}` : t.working)),
      el('b', { className: r && r.blob.size > item.file.size ? 'up' : '' }, r ? change(item.file.size, r.blob.size) : ''),
      r ? el('button', { type: 'button', className: 'lk', onclick: () => download(r.blob, outName(item)) }, t.download) : el('i'),
      removeButton(item, fill(t.remove, { name: item.file.name }), 'rm'));
    row.item = item; return row;
  }));
}
function drawPages(s) {
  if (dragged) return;
  rebuild($('[data-pages]'), () => items.map((item, i) => {
    const sheet = el('div', { className: 'sheet' }), r = item.result;
    if (r) {
      const { page, box } = tab === 'pdf' ? pageLayout(r, s) : { page: [r.width, r.height], box: [0, 0, r.width, r.height] }, pct = (v, n) => (v / page[n] * 100).toFixed(2) + '%', image = el('img', { src: item.thumb, alt: '', draggable: false });
      image.style.cssText = `left:${pct(box[0], 0)};top:${pct(box[1], 1)};width:${pct(box[2], 0)};height:${pct(box[3], 1)}`;
      sheet.append(image); sheet.style.aspectRatio = page[0] + '/' + page[1]; if (page[0] < page[1]) sheet.style.width = page[0] / page[1] * 100 + '%';
    } else { sheet.classList.add('none'); sheet.append(item.error || t.working); }
    const act = (label, text, off, to) => el('button', { type: 'button', 'aria-label': fill(label, { n: i + 1 }), title: fill(label, { n: i + 1 }), disabled: off || busy, onclick: () => move(item, to) }, text);
    const card = el('div', { className: 'pgc', draggable: !busy, title: item.file.name }, el('div', { className: 'pgv' }, sheet), el('div', { className: 'pga' }, el('span', {}, String(i + 1)), act(t.forward, '←', i === 0, i - 1), act(t.backward, '→', i === items.length - 1, i + 1), removeButton(item, fill(t.removePage, { n: i + 1 }), '')));
    card.item = item;
    card.addEventListener('dragstart', (e) => { dragged = item; pressed = false; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', item.file.name); });
    card.addEventListener('dragend', () => { dragged = null; draw(); });
    card.addEventListener('dragover', (e) => { if (dragged) { e.preventDefault(); card.classList.add('to'); } });
    card.addEventListener('dragleave', () => card.classList.remove('to'));
    card.addEventListener('drop', (e) => { if (!dragged) return; e.preventDefault(); const from = dragged; dragged = null; move(from, i); });
    return card;
  }));
}
// WebP 单边有上限，其他格式按浏览器画布能承受的大小限制。
const strip = (list, s) => { const type = outType(list[0], s); return { type, ...stripLayout(list.map((i) => [i.result.width, i.result.height]), { across: s.sdir === 'across', gap: Math.min(1000, s.sgap), side: type === 'image/webp' ? WEBP_SIDE : 65000, area: 64e6 }) }; };
function drawCompare(s) {
  const r = current?.result, shown = Boolean(r && ready());
  $('.cmp').classList.toggle('off', !shown);
  if (!shown) return;
  const image = $('[data-new]'); if (image.getAttribute('src') !== current.url) image.src = current.url;
  if (current.done) drawOld(s);
  $('[data-old-label]').textContent = `${t.before} ${formatSize(current.file.size)}`; $('[data-new-label]').textContent = `${t.after} ${formatSize(r.blob.size)}`;
}
function draw() {
  const s = settings(), done = items.filter((i) => i.done && i.result), pending = items.some((i) => !i.done), r = current?.result;
  app.classList.toggle('blank', !items.length);
  for (const node of $$('[data-on]')) node.hidden = !node.dataset.on.split(' ').includes(tab);
  for (const node of $$('[data-when]')) { const [name, values] = node.dataset.when.split('='); node.hidden = !values.split(',').includes(s[name]); }
  for (const node of $$('[data-v]')) node.textContent = fields[node.dataset.v].value;
  const changed = { crop: items.some(edited), size: s.mode !== 'none', adjust: adjusted(s), water: marked(s), format: inPane('format').some((n) => n.value !== initial(n)) };
  for (const node of $$('[role=tab]')) { const on = node.dataset.tab === tab, dot = Boolean(changed[node.dataset.tab]); node.setAttribute('aria-selected', on); node.tabIndex = on ? 0 : -1; node.classList.toggle('dot', dot); node.title = dot ? t.changed : ''; }
  $('[data-name]').textContent = current ? current.file.name : t.noFile;
  $('[data-dim]').textContent = r ? (r.width === r.from[0] && r.height === r.from[1] ? `${r.width} × ${r.height}` : `${r.from[0]} × ${r.from[1]} → ${r.width} × ${r.height}`) : '';
  if (tab === 'pdf' || tab === 'strip') drawPages(s); else { drawRows(); if (tab === 'crop') drawCrop(); else drawCompare(s); }
  const before = done.reduce((n, i) => n + i.file.size, 0), after = done.reduce((n, i) => n + i.result.blob.size, 0), put = (name, value) => { $(`[data-${name}]`).textContent = value; };
  put('count', fill(t.count, { n: items.length })); put('from-size', done.length ? formatSize(before) : '—'); put('to-size', done.length ? formatSize(after) : '—');
  put('saved', done.length ? (after <= before ? Math.round((1 - after / before) * 100) + '%' : t.larger) : '—');
  const layout = tab === 'strip' && done.length ? strip(done, s) : null;
  put('strip-size', layout ? `${layout.width} × ${layout.height}` : '—'); $('[data-strip-note]').hidden = !layout?.scaled;
  fields.orientation.disabled = s.paper === 'image';
  $('[data-crop-all]').disabled = items.length < 2 || pending;
  for (const node of $$('[data-go]')) node.disabled = busy || pending || !done.length;
  $('[data-clear-all]').disabled = busy;
}

/* 操作 */
onFiles($('.stage'), $('[data-input]'), [$('.drop')], async (files) => {
  const bad = [];
  for (const file of files) {
    let bytes; try { bytes = new Uint8Array(await file.arrayBuffer()); } catch (_) { bad.push(file.name); continue; }
    const type = imageType(bytes);
    if (!type || isAnimated(bytes)) { bad.push(file.name); continue; }
    items.push({ file, type, edit: noEdit(), done: false });
  }
  current ||= items[0] || null; loadView();
  say(bad.length ? fill(t.skipped, { names: bad.slice(0, 3).join(t.comma) + (bad.length > 3 ? ' …' : '') }) : '', true);
  if (items.length) schedule();
  draw();
});
const tabs = $$('[role=tab]');
function open(name) { tab = name; draw(); }
for (const [i, node] of tabs.entries()) {
  node.addEventListener('click', () => open(node.dataset.tab));
  node.addEventListener('keydown', (e) => { const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); const next = tabs[(to + tabs.length) % tabs.length]; open(next.dataset.tab); next.focus(); });
}
$('[data-pos]').addEventListener('input', (e) => $('.cmp').style.setProperty('--pos', e.target.value + '%'));
$('[data-clear-all]').addEventListener('click', () => { items.forEach(release); items.length = 0; current = view = null; round++; clearTimeout(timer); cancelIndexed(); say(''); draw(); });
// 拼长图和 PDF 的设置只影响最后的合成，不用重新处理图片。
for (const node of Object.values(fields)) node.addEventListener('input', () => { if (['strip', 'pdf'].includes(paneOf(node))) draw(); else redo(); });
for (const node of $$('[data-reset]')) node.addEventListener('click', () => { const name = paneOf(node); inPane(name).forEach(restore); if (name === 'water') setLogo(null); redo(); });
function setLogo(image, name = '') { logo = image; $('[data-logo-name]').textContent = name || t.noLogo; }
$('[data-logo]').addEventListener('click', () => $('[data-logo-input]').click());
$('[data-logo-input]').addEventListener('change', async (e) => { const [file] = e.target.files; e.target.value = ''; if (!file) return; try { setLogo(await decode(file), file.name); say(''); redo(); } catch (error) { say(errorText(error), true); } });

async function job(work) {
  busy = true; draw();
  // 传副本：处理途中改设置，不影响正在生成的文件。
  try { await work(items.filter((i) => i.result).map((i) => ({ ...i })), settings()); } catch (error) { say(errorText(error), true); }
  busy = false; draw();
}
$('[data-all]').addEventListener('click', () => job(async (done) => {
  if (done.length === 1) return download(done[0].result.blob, outName(done[0]));
  const names = uniqueNames(done.map(outName));
  download(new Blob([zip(await Promise.all(done.map(async (i, n) => ({ name: names[n], bytes: new Uint8Array(await i.result.blob.arrayBuffer()) }))))], { type: 'application/zip' }), t.zipName);
}));
const step = async (i, n) => { say(fill(t.making, { i: i + 1, n })); await nextFrame(); };
$('[data-strip]').addEventListener('click', () => job(async (done, s) => {
  const { type, width, height, boxes, scaled } = strip(done, s), canvas = el('canvas', { width, height }), ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = s.sback; ctx.fillRect(0, 0, width, height); ctx.imageSmoothingQuality = 'high';
  for (const [i, item] of done.entries()) { await step(i, done.length); const { canvas: one } = await render(item, s); ctx.drawImage(one, ...boxes[i]); free(one); }
  const blob = await encode(canvas, type, s.quality, s.target); free(canvas);
  download(blob, t.stripName + ext[type]); say(fill(scaled ? t.stripScaled : t.stripMade, { w: width, h: height, size: formatSize(blob.size) }));
}));
// 没有改动的普通 JPG 原样放进 PDF；其余转成高画质 JPG。
async function pdfImage(item, s) {
  const { canvas, untouched } = await render(item, s);
  if (untouched && !s.compact && item.type === 'image/jpeg') {
    const bytes = new Uint8Array(await item.file.arrayBuffer()), info = jpegInfo(bytes), clean = [0xc0, 0xc1, 0xc2].includes(info.sof) && info.bits === 8 && [1, 3].includes(info.components) && info.adobe !== 0 ? stripMetadata(bytes) : null;
    const space = info.icc && String.fromCharCode(...info.icc.subarray(16, 20)), gray = info.components === 1;
    if (clean) { free(canvas); return { jpeg: clean, width: info.width, height: info.height, gray, icc: space === (gray ? 'GRAY' : 'RGB ') ? info.icc : null }; }
  }
  const [width, height] = fitSize(canvas.width, canvas.height, s.compact ? 2000 : 0, true), sized = width === canvas.width && height === canvas.height ? canvas : canvasOf(canvas, width, height);
  flatten(sized); const blob = await toBlob(sized, 'image/jpeg', s.compact ? .75 : .95); free(canvas); free(sized);
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), width, height };
}
$('[data-make]').addEventListener('click', () => job(async (done, s) => {
  const pages = [];
  for (const [i, item] of done.entries()) { await step(i, done.length); pages.push({ ...await pdfImage(item, s), ...pageLayout(item.result, s) }); }
  const pdf = new Blob([buildPdf(pages)], { type: 'application/pdf' });
  download(pdf, t.pdfName); say(fill(t.made, { n: done.length, size: formatSize(pdf.size) }));
}));
// 刷新后浏览器可能保留上次填写的内容，统一从默认值开始。
Object.values(fields).forEach(restore); setLogo(null); draw();
