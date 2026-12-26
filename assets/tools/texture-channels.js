import { baseName, encodePng, flipGreen, hasAlpha, mergeChannels, sampleChannel, zip } from 'tools/lib';
import { $, $$, download, errorText, fill, nextFrame, onFiles, readPixels, restore, say, t } from 'tools/page';

const names = ['R', 'G', 'B', 'A'], state = { mode: 'merge', slots: [255, 255, 0, 255].map((value) => ({ value, channel: 4, invert: false })) };
let preset = 'orm';
const png = (bytes) => new Blob([bytes], { type: 'image/png' });
// 一次只做一件事；处理中又拖入图片时，排在后面。
let queue = Promise.resolve(), working = false;
const busy = (work) => (queue = queue.then(() => perform(work)));
async function perform(work) {
  const focused = document.activeElement, buttons = $$('.app button').filter((b) => !b.disabled);
  working = true; buttons.forEach((b) => { b.disabled = true; }); say(t.working); await nextFrame();
  try { await work(); say(''); } catch (error) { say(errorText(error), true); }
  working = false; buttons.forEach((b) => { b.disabled = false; }); refresh();
  if (document.activeElement === document.body) focused?.focus({ preventScroll: true });
}
// 预览最多取 512 像素，直接抽点，不改动原数据。
function preview(canvas, image, color) {
  const scale = Math.min(1, 512 / Math.max(image.width, image.height)), w = canvas.width = Math.max(1, Math.round(image.width * scale)), h = canvas.height = Math.max(1, Math.round(image.height * scale));
  const out = new ImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.data.set([...color((Math.floor(y / h * image.height) * image.width + Math.floor(x / w * image.width)) * 4), 255], (y * w + x) * 4);
  canvas.getContext('2d').putImageData(out, 0, 0); canvas.hidden = false;
}
const isPowerOfTwo = (n) => (n & (n - 1)) === 0;

// 合并
const slotNodes = $$('[data-slot]');
const usedSlots = () => state.slots.slice(0, $('[data-alpha]').checked ? 4 : 3);
function mergeSize() {
  const images = usedSlots().map((s) => s.image).filter(Boolean), fixed = Number($('[data-size]').value);
  if (!images.length) return null;
  const largest = images.reduce((a, b) => b.width * b.height > a.width * a.height ? b : a);
  return { size: fixed ? [fixed, fixed] : [largest.width, largest.height], resized: images.some((i) => fixed ? i.width !== fixed || i.height !== fixed : i.width !== largest.width || i.height !== largest.height) };
}
function drawSlot(i) {
  const slot = state.slots[i], node = slotNodes[i], canvas = $('canvas', node);
  node.classList.toggle('has', Boolean(slot.image)); $('[data-slot-name]', node).textContent = slot.image ? slot.name : t.slotEmpty;
  $('[data-clear]', node).hidden = !slot.image; $('[data-from]', node).hidden = !slot.image; $('[data-value]', node).hidden = Boolean(slot.image);
  if (!slot.image) { canvas.hidden = true; return; }
  const d = slot.image.data, flip = slot.invert ? 255 : 0;
  preview(canvas, slot.image, (p) => { const v = (slot.channel === 4 ? Math.round(.2126 * d[p] + .7152 * d[p + 1] + .0722 * d[p + 2]) : d[p + slot.channel]) ^ flip; return [v, v, v]; });
}
slotNodes.forEach((node, i) => {
  const slot = state.slots[i];
  onFiles(node, $('input[type=file]', node), [$('[data-pick]', node)], (files) => busy(async () => { const image = await readPixels(files[0]); Object.assign(slot, { image, name: files[0].name }); drawSlot(i); if (i === 3) $('[data-alpha]').checked = true; }));
  $('[data-clear]', node).addEventListener('click', () => { delete slot.image; drawSlot(i); refresh(); });
  $('[data-channel]', node).addEventListener('change', (e) => { slot.channel = Number(e.target.value); drawSlot(i); });
  $('[data-invert]', node).addEventListener('change', (e) => { slot.invert = e.target.checked; drawSlot(i); });
  $('[data-value] input', node).addEventListener('input', (e) => { slot.value = Math.min(255, Math.max(0, Math.round(Number(e.target.value) || 0))); });
  $('[data-value] input', node).addEventListener('change', (e) => { e.target.value = slot.value; });
});
$('[data-preset]').addEventListener('change', (e) => { preset = e.target.value; refresh(); });
for (const node of [$('[data-size]'), $('[data-alpha]')]) node.addEventListener('change', () => refresh());
$('[data-merge]').addEventListener('click', () => busy(async () => {
  const [w, h] = mergeSize().size, used = usedSlots(), name = t.fileNames[preset];
  download(png(await encodePng(mergeChannels(used, w, h), w, h, used.length)), name);
}));

// 拆分与法线共用一个输入区
let single = null;
const splitNodes = $$('[data-split]');
onFiles($('[data-single]'), $('[data-single] input[type=file]'), $$('[data-pick-single]'), (files) => busy(async () => {
  const image = await readPixels(files[0]); single = { ...image, name: files[0].name, alpha: hasAlpha(image.data) };
  const d = image.data;
  splitNodes.forEach((node, c) => { node.hidden = c === 3 && !single.alpha; preview($('canvas', node), single, (p) => [d[p + c], d[p + c], d[p + c]]); });
  preview($('[data-before]'), single, (p) => [d[p], d[p + 1], d[p + 2]]); preview($('[data-after]'), single, (p) => [d[p], 255 - d[p + 1], d[p + 2]]);
}));
const channelFile = async (c) => ({ name: `${baseName(single.name)}_${names[c]}.png`, bytes: await encodePng(sampleChannel(single, c, single.width, single.height), single.width, single.height, 1) });
splitNodes.forEach((node, c) => $('button', node).addEventListener('click', () => busy(async () => { const f = await channelFile(c); download(png(f.bytes), f.name); })));
$('[data-split-all]').addEventListener('click', () => busy(async () => {
  const files = [];
  for (const c of single.alpha ? [0, 1, 2, 3] : [0, 1, 2]) files.push(await channelFile(c));
  download(new Blob([zip(files)], { type: 'application/zip' }), baseName(single.name) + '_RGBA.zip');
}));
$('[data-normal]').addEventListener('click', () => busy(async () => download(png(await encodePng(flipGreen(single, single.alpha), single.width, single.height, single.alpha ? 4 : 3)), baseName(single.name) + '_FlipG.png')));

function refresh() {
  $$('[data-mode]').forEach((b) => { const on = b.dataset.mode === state.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('[data-for]').forEach((n) => { n.hidden = !n.dataset.for.split(' ').includes(state.mode); });
  slotNodes.forEach((n, i) => { $('[data-label]', n).textContent = t.presets[preset][i]; });
  const merged = mergeSize(), size = merged ? merged.size : single && state.mode !== 'merge' ? [single.width, single.height] : null;
  $('[data-merge]').disabled = working || !merged; $('[data-split-all]').disabled = $('[data-normal]').disabled = working || !single;
  $('[data-merge-info]').textContent = merged ? fill(merged.resized ? t.sizeResized : t.sizeSame, { w: merged.size[0], h: merged.size[1] }) + (merged.size.every(isPowerOfTwo) ? '' : t.notPower) : t.mergeHint;
  $('[data-single]').classList.toggle('has', Boolean(single));
  $('[data-single-name]').textContent = single ? `${single.name} · ${single.width} × ${single.height}` : t.noFile;
  $$('[data-result]').forEach((n) => { n.hidden = !single; });
  return size;
}
$$('[data-mode]').forEach((b) => b.addEventListener('click', () => { state.mode = b.dataset.mode; say(''); refresh(); }));
$$('.app select, .app input:not([type=file])').forEach(restore);
refresh();
