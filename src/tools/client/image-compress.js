import { baseName, fitSize, formatSize, imageType, isAnimated, pngColors, stripMetadata, uniqueNames, zip } from 'tools/lib';
import { $, canvasOf, decode, download, el, errorText, fill, onFiles, say, t, toBlob } from 'tools/page';

const app = $('.app'), list = $('[data-rows]'), items = [];
const field = { format: $('[data-format]'), quality: $('[data-quality]'), limit: $('[data-limit]'), small: $('[data-small]') };
const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
let current = null, round = 0, timer = 0;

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
const settings = () => ({ format: field.format.value, quality: Number(field.quality.value), limit: Math.min(16384, Math.max(0, Math.round(Number(field.limit.value) || 0))), small: field.small.checked });

async function convert(item, s) {
  const type = s.format === 'keep' ? item.type : s.format, bitmap = await decode(item.file);
  try {
    const [w, h] = fitSize(bitmap.width, bitmap.height, s.limit, s.small), canvas = canvasOf(bitmap, w, h, type === 'image/jpeg' ? '#fff' : '');
    let blob = type === 'image/png' ? await encodeIndexed(canvas, pngColors(s.quality)) : await toBlob(canvas, type, s.quality / 100);
    // 重新保存后反而更大时，沿用原图数据，只去掉附加信息。
    if (type === item.type && w === bitmap.width && h === bitmap.height && blob.size >= item.file.size) {
      const kept = stripMetadata(new Uint8Array(await item.file.arrayBuffer()));
      if (kept && kept.length < blob.size) blob = new Blob([kept], { type });
    }
    canvas.width = canvas.height = 0;
    return { blob, width: w, height: h, from: [bitmap.width, bitmap.height] };
  } finally { bitmap.close(); }
}
// 依次处理还没完成的图片；期间有改动时，旧的一轮发现编号不同就停下。
async function run() {
  const id = ++round, s = settings();
  draw();
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.done) continue;
    let result = null, error = '';
    try { result = await convert(item, s); } catch (e) { error = errorText(e); }
    if (id !== round) return;
    if (item.url) URL.revokeObjectURL(item.url);
    Object.assign(item, { done: true, error, result, url: result ? URL.createObjectURL(result.blob) : '' });
    draw();
  }
}
const schedule = () => { clearTimeout(timer); round++; timer = setTimeout(run, 250); };
// 设置变动后全部重新处理。
const restart = () => { for (const item of items) { item.done = false; item.error = ''; } schedule(); draw(); };

const change = (from, to) => { const p = Math.round((to / from - 1) * 100); return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%'; };
const outName = (item) => baseName(item.file.name) + ext[item.result.blob.type];
function remove(item) { for (const url of [item.url, item.source]) if (url) URL.revokeObjectURL(url); items.splice(items.indexOf(item), 1); if (current === item) current = items[0] || null; schedule(); draw(); }
function draw() {
  app.classList.toggle('blank', !items.length);
  list.replaceChildren(...items.map((item) => {
    const r = item.result, ready = item.done && r;
    const row = el('div', { className: 'fr2' + (item === current ? ' on' : '') },
      el('button', { type: 'button', className: 'nm2', title: item.file.name, onclick: () => { current = item; draw(); } }, item.file.name),
      el('span', { className: item.error ? 'sz bad' : 'sz' }, item.error || (ready ? `${formatSize(item.file.size)} → ${formatSize(r.blob.size)}` : t.working)),
      el('b', { className: ready && r.blob.size > item.file.size ? 'up' : '' }, ready ? change(item.file.size, r.blob.size) : ''),
      ready ? el('button', { type: 'button', className: 'lk', onclick: () => download(r.blob, outName(item)) }, t.download) : el('i'),
      el('button', { type: 'button', className: 'rm', 'aria-label': fill(t.remove, { name: item.file.name }), onclick: () => remove(item) }, '×'));
    return row;
  }));
  const done = items.filter((i) => i.done && i.result), before = done.reduce((n, i) => n + i.file.size, 0), after = done.reduce((n, i) => n + i.result.blob.size, 0);
  $('[data-count]').textContent = fill(t.count, { n: items.length }); $('[data-from-size]').textContent = done.length ? formatSize(before) : '—'; $('[data-to-size]').textContent = done.length ? formatSize(after) : '—';
  $('[data-saved]').textContent = done.length ? (after <= before ? Math.round((1 - after / before) * 100) + '%' : t.larger) : '—';
  $('[data-all]').disabled = !done.length || items.some((i) => !i.done);
  const r = current?.done && current.result, compare = $('.cmp');
  compare.classList.toggle('off', !r);
  $('[data-name]').textContent = current ? current.file.name : t.noFile;
  $('[data-dim]').textContent = r ? (r.width === r.from[0] && r.height === r.from[1] ? `${r.width} × ${r.height}` : `${r.from[0]} × ${r.from[1]} → ${r.width} × ${r.height}`) : '';
  if (r) {
    for (const [node, url] of [[$('[data-old]'), current.source], [$('[data-new]'), current.url]]) if (node.getAttribute('src') !== url) node.src = url;
    $('[data-old-label]').textContent = `${t.before} ${formatSize(current.file.size)}`; $('[data-new-label]').textContent = `${t.after} ${formatSize(r.blob.size)}`;
  }
}
onFiles($('.stage'), $('[data-input]'), [$('.drop')], async (files) => {
  const bad = [];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer()), type = imageType(bytes);
    if (!type || isAnimated(bytes)) { bad.push(file.name); continue; }
    items.push({ file, type, source: URL.createObjectURL(file) });
  }
  current ||= items[0] || null;
  say(bad.length ? fill(t.skipped, { names: bad.slice(0, 3).join('、') + (bad.length > 3 ? ' …' : '') }) : '', true);
  if (items.length) schedule();
  draw();
});
$('[data-pos]').addEventListener('input', (e) => $('.cmp').style.setProperty('--pos', e.target.value + '%'));
$('[data-clear-all]').addEventListener('click', () => { current = null; for (const item of [...items]) remove(item); say(''); });
for (const node of Object.values(field)) node.addEventListener('input', () => { $('[data-quality-value]').textContent = field.quality.value; if (items.length) restart(); });
$('[data-all]').addEventListener('click', async () => {
  const done = items.filter((i) => i.result);
  if (done.length === 1) return download(done[0].result.blob, outName(done[0]));
  try { const names = uniqueNames(done.map(outName)); download(new Blob([zip(await Promise.all(done.map(async (i, n) => ({ name: names[n], bytes: new Uint8Array(await i.result.blob.arrayBuffer()) }))))], { type: 'application/zip' }), t.zipName); }
  catch (error) { say(errorText(error), true); }
});
draw();
