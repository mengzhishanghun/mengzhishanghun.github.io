import { buildPdf, fitSize, formatSize, imageType, jpegInfo, pageLayout, stripMetadata } from 'tools/lib';
import { $, canvasOf, decode, download, el, errorText, fill, nextFrame, onFiles, say, t, toBlob } from 'tools/page';

const items = [], grid = $('[data-pages]'), field = { paper: $('[data-paper]'), orientation: $('[data-orientation]'), margin: $('[data-margin]'), compact: $('[data-compact]') };
let dragged = null, busy = false;
const options = () => ({ paper: field.paper.value, orientation: field.orientation.value, margin: Number(field.margin.value) });
function move(item, to) { const from = items.indexOf(item); if (to < 0 || to >= items.length || from === to) return; items.splice(from, 1); items.splice(to, 0, item); draw(); }
function draw() {
  $('.app').classList.toggle('blank', !items.length);
  const o = options();
  field.orientation.disabled = o.paper === 'image';
  grid.replaceChildren(...items.map((item, i) => {
    const { page, box } = pageLayout(item, o), pct = (v, n) => (v / page[n] * 100).toFixed(2) + '%';
    const image = el('img', { src: item.thumb, alt: '', draggable: false });
    image.style.cssText = `left:${pct(box[0], 0)};top:${pct(box[1], 1)};width:${pct(box[2], 0)};height:${pct(box[3], 1)}`;
    const sheet = el('div', { className: 'sheet' }, image); sheet.style.aspectRatio = page[0] + '/' + page[1]; if (page[0] < page[1]) sheet.style.width = page[0] / page[1] * 100 + '%';
    const act = (label, text, off, run) => el('button', { type: 'button', 'aria-label': fill(label, { n: i + 1 }), title: fill(label, { n: i + 1 }), disabled: off, onclick: run }, text);
    const card = el('div', { className: 'pgc', draggable: true, title: item.name }, el('div', { className: 'pgv' }, sheet), el('div', { className: 'pga' }, el('span', {}, String(i + 1)), act(t.forward, '←', i === 0, () => move(item, i - 1)), act(t.backward, '→', i === items.length - 1, () => move(item, i + 1)), act(t.removePage, '×', false, () => { URL.revokeObjectURL(item.thumb); items.splice(i, 1); draw(); })));
    card.addEventListener('dragstart', (e) => { dragged = item; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', item.name); });
    card.addEventListener('dragend', () => { dragged = null; });
    card.addEventListener('dragover', (e) => { if (dragged) { e.preventDefault(); card.classList.add('to'); } });
    card.addEventListener('dragleave', () => card.classList.remove('to'));
    card.addEventListener('drop', (e) => { if (dragged) { e.preventDefault(); move(dragged, i); } });
    return card;
  }));
  $('[data-count]').textContent = fill(t.count, { n: items.length }); $('[data-total]').textContent = items.length ? formatSize(items.reduce((n, i) => n + i.file.size, 0)) : '—';
  $('[data-make]').disabled = $('[data-clear-all]').disabled = busy || !items.length;
}
onFiles($('.stage'), $('[data-input]'), [$('.drop')], async (files) => {
  const bad = []; say(t.working);
  for (const file of files) {
    try {
      const bitmap = await decode(file), { width, height } = bitmap, [w, h] = fitSize(width, height, 480, true);
      const thumb = await toBlob(canvasOf(bitmap, w, h, '#fff'), 'image/jpeg', .8); bitmap.close();
      items.push({ file, name: file.name, width, height, thumb: URL.createObjectURL(thumb) }); draw();
    } catch (_) { bad.push(file.name); }
  }
  say(bad.length ? fill(t.skipped, { names: bad.slice(0, 3).join('、') + (bad.length > 3 ? ' …' : '') }) : '', true);
});
// 普通 JPG 原样放进 PDF；其他格式、需要旋转或特殊颜色的图片转成高画质 JPG。
async function prepare(item, compact) {
  if (!compact) {
    const bytes = new Uint8Array(await item.file.arrayBuffer());
    if (imageType(bytes) === 'image/jpeg') {
      const info = jpegInfo(bytes), clean = [0xc0, 0xc1, 0xc2].includes(info.sof) && info.bits === 8 && [1, 3].includes(info.components) && info.adobe !== 0 ? stripMetadata(bytes) : null;
      if (clean) return { jpeg: clean, width: info.width, height: info.height, gray: info.components === 1 };
    }
  }
  const bitmap = await decode(item.file);
  try {
    const [width, height] = fitSize(item.width, item.height, compact ? 2000 : 0, true), canvas = canvasOf(bitmap, width, height, '#fff'), blob = await toBlob(canvas, 'image/jpeg', compact ? .75 : .95);
    canvas.width = canvas.height = 0;
    return { jpeg: new Uint8Array(await blob.arrayBuffer()), width, height };
  } finally { bitmap.close(); }
}
for (const node of Object.values(field)) node.addEventListener('change', draw);
$('[data-clear-all]').addEventListener('click', () => { for (const item of items) URL.revokeObjectURL(item.thumb); items.length = 0; say(''); draw(); });
$('[data-make]').addEventListener('click', async () => {
  const list = [...items], o = options(), compact = field.compact.checked, pages = [];
  busy = true; draw();
  try {
    for (const [i, item] of list.entries()) { say(fill(t.making, { i: i + 1, n: list.length })); await nextFrame(); pages.push({ ...await prepare(item, compact), ...pageLayout(item, o) }); }
    const pdf = new Blob([buildPdf(pages)], { type: 'application/pdf' });
    download(pdf, t.pdfName); say(fill(t.made, { n: list.length, size: formatSize(pdf.size) }));
  } catch (error) { say(errorText(error), true); }
  busy = false; draw();
});
draw();
