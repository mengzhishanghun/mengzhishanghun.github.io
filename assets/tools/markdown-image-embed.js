import { baseName, fitSize, formatSize, hasAlpha, imageType, isAnimated, uniqueNames, zip } from 'tools/lib';
import { createIndex, findFile, findImages, fold, imageName, linkPath, noteName, readData, replaceImages, sourceKind, withoutFront } from 'tools/markdown';
import { $, $$, canvasOf, decode, download, el, errorText, fill, restore, say, t, toBlob } from 'tools/page';

const app = $('.app'), stage = $('.stage'), limitBox = $('[data-limit]'), webBox = $('[data-web]'), find = $('[data-find]');
// folder 是打开的文件夹，extra 是单独选择或拖入的文件；两者的 files 都是 [{path, get}]，get 用到时才读取文件。
let folder = null, extra = [], index = createIndex([]), note = null, run = 0, scan = 0;
const wanted = (path) => imageName.test(path) || noteName.test(path), skipped = (name) => name.startsWith('.') || name === 'node_modules';
const nameOf = (path) => path.slice(path.lastIndexOf('/') + 1);
// 同时做几件事，全部做完才返回。
async function pool(list, size, work) { let at = 0; await Promise.all(Array.from({ length: size }, async () => { while (at < list.length) await work(list[at++]); })); }

// 记住上次的文件夹：浏览器只保存一个引用，下次使用仍要用户允许。
const store = (mode, work) => new Promise((done) => {
  try {
    const open = indexedDB.open('mzsh-tools', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('folders');
    open.onerror = () => done();
    open.onsuccess = () => {
      const db = open.result, end = (value) => { db.close(); done(value); };
      try { const request = work(db.transaction('folders', mode).objectStore('folders')); request.onsuccess = () => end(request.result); request.onerror = () => end(); } catch (_) { end(); }
    };
  } catch (_) { done(); }
});
const remember = (handle) => store('readwrite', (s) => s.put(handle, 'markdown')), forget = () => store('readwrite', (s) => s.delete('markdown'));

// 只记录路径，不读内容。
async function readFolder(handle) {
  const me = ++scan, files = []; let left = [[handle, '']], shown = 0;
  while (left.length) {
    const next = [];
    await pool(left, 8, async ([dir, prefix]) => {
      try {
        for await (const [name, item] of dir.entries()) {
          if (me !== scan) return;
          if (item.kind === 'directory') { if (!skipped(name)) next.push([item, prefix + name + '/']); }
          else if (wanted(name)) files.push({ path: prefix + name, get: () => item.getFile() });
        }
      } catch (error) { if (dir === handle) throw error; /* 读不了的子文件夹跳过 */ }
      if (me === scan && performance.now() - shown > 200) { shown = performance.now(); say(fill(t.scanning, { n: files.length })); }
    });
    if (me !== scan) return null;
    left = next;
  }
  return files;
}
async function openHandle(handle) {
  say(fill(t.scanning, { n: 0 }));
  try {
    const files = await readFolder(handle); if (!files) return;
    await Promise.all([setFolder({ name: handle.name, files, handle }), remember(handle)]);
  } catch (error) { say(error.name === 'NotFoundError' ? fill(t.folderGone, { name: handle.name }) : error.name === 'NotAllowedError' ? t.denied : errorText(error), true); }
}
// 换文件夹或刷新后，正在看的笔记继续打开；先拖 md 再打开文件夹时，也能接着找到图片。
async function setFolder(next) {
  const me = ++scan, old = note?.file; folder = next; run++; note = null; say(''); reindex();
  const again = old && (old.file ? await locate(old.file) || (extra.includes(old) ? old : null) : index.paths.get(fold(old.path)));
  if (me !== scan) return;
  if (again) await openNote(again); else draw();
}
// 找出文件夹里与 file 相同的 md，这样才知道相对路径从哪算起。
async function locate(file) {
  const same = [];
  for (const f of index.names.get(fold(file.name)) || []) if (!extra.includes(f)) try { const g = await f.get(); if (g.size === file.size) same.push([f, g.lastModified === file.lastModified]); } catch (_) { /* 已不存在 */ }
  return (same.find((s) => s[1]) || same[0])?.[0];
}
function reindex() {
  index = createIndex([...(folder?.files || []), ...extra]);
  index.notes = index.files.filter((f) => noteName.test(f.path)).sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
}
async function choose() {
  if (!window.showDirectoryPicker) { $('[data-dir]').click(); return; }
  try { await openHandle(await showDirectoryPicker({ id: 'markdown', mode: 'read' })); } catch (error) { if (error.name !== 'AbortError') say(errorText(error), true); }
}
const asFile = (file, path = file.name) => ({ path, get: async () => file, file });
$('[data-dir]').addEventListener('change', (e) => {
  const all = [...e.target.files], path = (f) => f.webkitRelativePath.split('/').slice(1); e.target.value = '';
  if (all.length) setFolder({ name: all[0].webkitRelativePath.split('/')[0], files: all.filter((f) => wanted(f.name) && !path(f).some(skipped)).map((f) => asFile(f, path(f).join('/'))) });
});

// 单独加入的文件：图片用来补缺，md 直接打开；md 若在文件夹里，就用文件夹里的那一份。
async function addFiles(files) {
  const good = files.filter((f) => wanted(f.name)); if (!good.length) { say(t.wrongType, true); return; }
  const fresh = []; let first = null, images = 0;
  for (const file of good) {
    let item = null;
    if (noteName.test(file.name)) item = await locate(file); else images++;
    if (!item) { item = asFile(file); fresh.push(item); }
    if (!first && noteName.test(file.name)) first = item;
  }
  const names = new Set(fresh.map((f) => fold(f.path)));
  extra = [...extra.filter((f) => !names.has(fold(f.path))), ...fresh]; say(''); reindex();
  if (first) await openNote(first);
  else if (note) { match(note.groups.filter((g) => g.kind === 'file' && !g.file)); draw(); await build(); }
  else { draw(); if (images) say(t.needNote); }
}
$('[data-input]').addEventListener('change', (e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) addFiles(files); });

const isFiles = (e) => e.dataTransfer?.types.includes('Files');
stage.addEventListener('dragover', (e) => { if (isFiles(e)) { e.preventDefault(); stage.classList.add('over'); } });
stage.addEventListener('dragleave', (e) => { if (!stage.contains(e.relatedTarget)) stage.classList.remove('over'); });
stage.addEventListener('drop', async (e) => {
  if (!isFiles(e)) return; e.preventDefault(); stage.classList.remove('over');
  // 这些内容只能在事件结束前取出。
  const items = [...e.dataTransfer.items].filter((i) => i.kind === 'file').map((i) => ({ entry: i.webkitGetAsEntry?.(), handle: i.getAsFileSystemHandle?.().catch(() => null), file: i.getAsFile() }));
  const dirs = items.filter((i) => i.entry?.isDirectory), files = items.filter((i) => !i.entry?.isDirectory && i.file).map((i) => i.file);
  if (dirs.length) {
    const handle = dirs.length === 1 && await dirs[0].handle;
    if (handle) await openHandle(handle);
    else {
      const me = ++scan, list = [], ask = (call) => new Promise((done, fail) => call(done, fail)); say(fill(t.scanning, { n: 0 }));
      const walk = async (dir, prefix) => {
        const reader = dir.createReader();
        // 每次最多返回 100 项，读到空为止。
        for (let some; (some = await ask((a, b) => reader.readEntries(a, b))).length;) for (const one of some) {
          if (one.isDirectory) { if (!skipped(one.name)) await walk(one, prefix + one.name + '/').catch(() => {}); }
          else if (wanted(one.name)) list.push({ path: prefix + one.name, get: () => ask((a, b) => one.file(a, b)) });
        }
      };
      for (const { entry } of dirs) await walk(entry, dirs.length > 1 ? entry.name + '/' : '').catch(() => {});
      if (me === scan) await setFolder({ name: dirs.map((d) => d.entry.name).join(', '), files: list });
    }
  }
  if (files.length) await addFiles(files);
});

// 多数文件是 UTF-8；不是时按中文旧编码读。
async function readText(file) {
  const bytes = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (_) { return new TextDecoder('gb18030').decode(bytes); }
}
async function openNote(file) {
  const me = ++run; let text; note = null;
  try { text = await readText(await file.get()); } catch (_) { if (me === run) { draw(); say(fill(t.noteGone, { name: nameOf(file.path) }), true); } return; }
  if (me !== run) return;
  const items = findImages(text), groups = new Map();
  for (const item of items) { const key = item.src; if (!groups.has(key)) groups.set(key, { src: item.src, kind: sourceKind(item.src), count: 0 }); item.group = groups.get(key); item.group.count++; }
  note = { file, text, items, groups: [...groups.values()], ready: false };
  match(note.groups.filter((g) => g.kind === 'file')); say(''); draw(); stage.scrollIntoView({ block: 'nearest' }); await build();
}
function match(groups) {
  const path = note.file.file && !folder?.files.includes(note.file) ? null : note.file.path;
  for (const g of groups) { const { files, by } = findFile(index, path, g.src); Object.assign(g, { files: files.filter((f) => imageName.test(f.path)), by }); g.file = g.files[0]; }
}

// 读取图片并按选项压缩。压缩后没有变小就用原图。
const byExt = { svg: 'image/svg+xml', gif: 'image/gif', ico: 'image/x-icon' }, extOf = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/bmp': 'bmp', 'image/svg+xml': 'svg', 'image/gif': 'gif', 'image/x-icon': 'ico' };
function typeOf(bytes) {
  const head = String.fromCharCode(...bytes.subarray(0, 1000));
  return imageType(bytes) || (head.startsWith('GIF8') ? byExt.gif : head.startsWith('\0\0\x01\0') ? byExt.ico : /<svg[\s>]/i.test(head) || /^\s*(?:\xEF\xBB\xBF)?<\?xml/.test(head) && /<svg[\s>]/i.test(new TextDecoder().decode(bytes.subarray(0, 20000))) ? byExt.svg : '');
}
const dataUrl = (blob) => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = () => fail(r.error); r.readAsDataURL(blob); });
async function shrink(blob, bytes, limit) {
  if (!limit || !imageType(bytes) || isAnimated(bytes)) return blob;
  let bitmap;
  try {
    bitmap = await decode(blob); const canvas = canvasOf(bitmap, ...fitSize(bitmap.width, bitmap.height, limit, true));
    // 不支持导出 WebP 的浏览器：有透明度用 PNG，没有用 JPG。
    const small = await toBlob(canvas, 'image/webp', .82).catch(() => toBlob(canvas, hasAlpha(canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data) ? 'image/png' : 'image/jpeg', .85));
    return small.size < blob.size ? small : blob;
  } catch (_) { return blob; } finally { bitmap?.close(); }
}
async function load(g) {
  if (g.kind === 'data') return { url: g.src, size: g.src.length };
  if (g.kind === 'web' && !webBox.checked) return null;
  if (g.kind === 'file' && !g.file) { g.error = 'missing'; return null; }
  let bytes;
  try {
    if (g.kind === 'web') {
      const response = await fetch(g.src.replace(/^(?:http:)?\/\//i, 'https://'), { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw 0; bytes = new Uint8Array(await response.arrayBuffer());
    } else bytes = new Uint8Array(await (await g.file.get()).arrayBuffer());
  } catch (_) { g.error = g.kind === 'web' ? 'web' : 'read'; return null; }
  const type = typeOf(bytes); if (!type) { g.error = g.kind === 'web' ? 'web' : 'type'; return null; }
  const blob = await shrink(new Blob([bytes], { type }), bytes, Number(limitBox.value));
  return { blob, from: bytes.length, size: blob.size, url: await dataUrl(blob) };
}
async function build() {
  const me = ++run, now = note, todo = now.groups; let done = 0; now.ready = false; buttons();
  const tell = () => { if (todo.length > 1) say(fill(t.reading, { i: done, n: todo.length })); }; tell();
  await pool(todo, 3, async (g) => { if (me !== run) return; g.error = ''; const out = await load(g); if (me !== run) return; g.out = out; done++; tell(); drawRow(g); });
  if (me !== run) return;
  now.output = replaceImages(now.text, now.items, (i) => i.group.kind === 'data' ? '' : i.group.out?.url); now.ready = true; say('');
  sum(); buttons();
}

// 结果
const base = () => baseName(note.file.path), markdown = () => new Blob([note.output], { type: 'text/markdown;charset=utf-8' });
$('[data-copy-md]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(note.output); say(fill(t.copied, { size: formatSize(markdown().size) })); } catch (_) { say(t.copyFailed, true); } });
$('[data-md]').addEventListener('click', () => download(markdown(), base() + '-embedded.md'));
$('[data-zip]').addEventListener('click', async () => {
  try {
    const now = note, parts = [], pending = now.groups.filter((g) => g.out); let n = 0;
    for (const g of pending) {
      const data = g.kind === 'data' ? readData(g.src) : { type: g.out.blob.type, bytes: new Uint8Array(await g.out.blob.arrayBuffer()) }; if (!data) continue;
      let name = g.kind === 'data' ? `image-${++n}` : baseName(g.kind === 'file' ? g.file.path : g.src.replace(/[?#].*$/, ''));
      try { if (g.kind === 'web') name = decodeURIComponent(name); } catch (_) { /* 保留原样 */ }
      const type = typeOf(data.bytes) || data.type, same = g.kind === 'file' && g.out.size === g.out.from && /\.[^.]+$/.exec(g.file.path);
      parts.push({ g, bytes: data.bytes, name: name.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').slice(0, 100) + (same ? same[0] : '.' + (extOf[type] || 'png')) });
    }
    const names = uniqueNames(parts.map((p) => p.name)), links = new Map(parts.map((p, i) => [p.g, 'images/' + linkPath(names[i])]));
    const text = replaceImages(now.text, now.items, (i) => links.get(i.group));
    download(new Blob([zip([{ name: base() + '.md', bytes: new TextEncoder().encode(text) }, ...parts.map((p, i) => ({ name: 'images/' + names[i], bytes: p.bytes }))])], { type: 'application/zip' }), base() + '.zip');
  } catch (error) { say(errorText(error), true); }
});
const pageStyle = 'body{max-width:820px;margin:0 auto;padding:40px 24px 80px;font:16px/1.75 system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;color:#1f2328;background:#fff;overflow-wrap:anywhere}h1,h2,h3,h4{line-height:1.35;margin:1.6em 0 .6em}h1{margin-top:0}img{max-width:100%;height:auto}a{color:#0969da}pre,code{font-family:ui-monospace,Consolas,Menlo,monospace;font-size:.9em;background:#f3f4f6;border-radius:6px}code{padding:.15em .35em}pre{padding:14px 16px;overflow:auto}pre code{padding:0;font-size:1em}blockquote{margin:1em 0;padding:.1em 1em;border-left:4px solid #d0d7de;color:#57606a}table{border-collapse:collapse;display:block;overflow:auto}th,td{border:1px solid #d0d7de;padding:6px 12px}hr{border:0;border-top:1px solid #d0d7de;margin:2em 0}@media print{body{padding:0}}';
async function toHtml(now) {
  const { Marked } = await import('tools/marked'), holder = 'https://image.invalid/', list = [];
  // 先用短地址占位再转换，避免把很大的图片数据交给转换器。
  const text = replaceImages(withoutFront(now.text), findImages(withoutFront(now.text)), (i) => { const g = now.groups.find((x) => x.src === i.src); return g?.out ? holder + (list.push(g.out.url) - 1) + '#' : ''; });
  // Obsidian 的 [[链接]] 和 ==高亮==。
  const inline = (name, start, rule, render) => ({ name, level: 'inline', start: (s) => { const at = s.indexOf(start); return at < 0 ? undefined : at; }, tokenizer(s) { const m = rule.exec(s); return m ? { type: name, raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) } : undefined; }, renderer(token) { return render(this.parser.parseInline(token.tokens)); } });
  const marked = new Marked({ gfm: true });
  marked.use({ extensions: [inline('wiki', '[[', /^\[\[(?:[^[\]|\n]*\|)?([^[\]|\n]+)\]\]/, (s) => s), inline('mark', '==', /^==(?=\S)([^\n]*?\S)==/, (s) => `<mark>${s}</mark>`)] });
  const doc = new DOMParser().parseFromString(marked.parse(text), 'text/html');
  doc.querySelectorAll('script,style,meta,base,link,iframe,frame,object,embed,form').forEach((n) => n.remove());
  for (const n of doc.body.querySelectorAll('*')) for (const a of [...n.attributes]) if (/^on/i.test(a.name) || /^\s*(?:java|vb)script:/i.test(a.value.replace(/[\x00-\x20]/g, ''))) n.removeAttribute(a.name);
  for (const img of doc.images) {
    const src = img.getAttribute('src') || '', size = /^(.*?)\|(\d+)(?:x(\d+))?$/.exec(img.alt);
    if (src.startsWith(holder)) img.setAttribute('src', list[parseInt(src.slice(holder.length))]);
    if (size) { img.alt = size[1]; img.setAttribute('width', size[2]); if (size[3]) img.setAttribute('height', size[3]); }
  }
  for (const p of doc.querySelectorAll('blockquote>p:first-child')) {
    const first = p.firstChild, m = first?.nodeType === 3 && /^\[!([\w-]+)\][+-]?[ \t]*([^\n]*)/.exec(first.data);
    if (m) { first.data = first.data.slice(m[0].length); p.before(Object.assign(doc.createElement('p'), { innerHTML: '<strong></strong>' })); p.previousSibling.firstChild.textContent = m[2] || m[1][0].toUpperCase() + m[1].slice(1); }
  }
  doc.title = doc.querySelector('h1')?.textContent.trim() || baseName(now.file.path); doc.documentElement.lang = document.documentElement.lang;
  const meta = (attrs) => { const m = doc.createElement('meta'); for (const [k, v] of Object.entries(attrs)) m.setAttribute(k, v); return m; }, style = doc.createElement('style'); style.textContent = pageStyle;
  // 导出的网页不允许运行脚本，来历不明的 md 也能放心打开。
  doc.head.prepend(meta({ charset: 'utf-8' }), meta({ name: 'viewport', content: 'width=device-width,initial-scale=1' }), meta({ 'http-equiv': 'Content-Security-Policy', content: "default-src 'none';img-src * data: file:;media-src * data: file:;style-src 'unsafe-inline'" }));
  doc.head.append(style);
  return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
}
$('[data-html]').addEventListener('click', async () => { try { const now = note, name = base(); download(new Blob([await toHtml(now)], { type: 'text/html;charset=utf-8' }), name + '.html'); } catch (error) { say(errorText(error), true); } });

// 界面
function draw() {
  const blank = !folder && !extra.length; app.classList.toggle('blank', blank);
  $('[data-folder]').textContent = folder ? folder.name : t.loose; $('[data-count]').textContent = fill(t.counts, { notes: index.notes?.length || 0, images: index.files.length - (index.notes?.length || 0) });
  $('[data-refresh]').hidden = !folder?.handle; $('[data-list]').hidden = Boolean(note); $('[data-note]').hidden = !note;
  if (blank) resume();
  if (note) { $('[data-title]').textContent = nameOf(note.file.path); $('[data-path]').textContent = note.file.path.includes('/') ? note.file.path : ''; drawImages(); } else drawNotes();
  sum(); buttons();
}
function drawNotes() {
  const words = fold(find.value).split(/\s+/).filter(Boolean), hits = (index.notes || []).filter((f) => { const p = fold(f.path); return words.every((w) => p.includes(w)); });
  $('[data-notes]').replaceChildren(...hits.slice(0, 200).map((f) => {
    const dir = f.path.slice(0, -nameOf(f.path).length - 1), row = el('button', { type: 'button', className: 'md-n' }, el('b', {}, nameOf(f.path)), el('small', {}, dir));
    row.addEventListener('click', () => openNote(f)); return row;
  }));
  $('[data-more]').textContent = hits.length > 200 ? fill(t.more, { n: hits.length - 200 }) : hits.length ? '' : words.length ? t.noMatch : t.noNotes;
}
function drawImages() {
  $('[data-images]').replaceChildren(...note.groups.map((g) => (g.node = el('div', { className: 'md-i' }))));
  note.groups.forEach(drawRow); $('[data-none]').hidden = note.groups.length > 0;
}
function drawRow(g) {
  if (!g.node) return;
  const done = Boolean(g.out), bad = Boolean(g.error), many = g.kind === 'file' && g.files.length > 1;
  const label = g.kind === 'data' ? t.already : g.src, state = g.error ? t.states[g.error] : g.kind === 'web' && !webBox.checked ? t.states.keep : g.kind === 'file' && g.file && !many ? (g.picked ? t.picked : g.by === 'name' ? t.byName : '') + g.file.path : '';
  const info = el('div', { className: 'md-t' }, el('b', { title: g.kind === 'data' ? '' : g.src }, label + (g.count > 1 ? ` ×${g.count}` : '')));
  if (state) info.append(el('small', { className: bad || g.by === 'name' && !g.picked && g.kind === 'file' && g.file ? 'bad' : '' }, state));
  if (many) {
    const choice = el('select', { ariaLabel: t.same }, ...g.files.map((f, i) => el('option', { value: String(i), selected: f === g.file }, f.path)));
    choice.addEventListener('change', () => { g.file = g.files[choice.value]; g.sure = true; build(); });
    info.append(el('small', { className: g.sure ? '' : 'bad' }, fill(t.sameName, { n: g.files.length })), choice);
  }
  const thumb = el('div', { className: 'md-p' }); if (done) thumb.append(el('img', { src: g.out.url, alt: '', loading: 'lazy', decoding: 'async' }));
  const size = el('span', { className: 'sz' }, done ? g.out.from && g.out.size < g.out.from ? `${formatSize(g.out.from)} → ${formatSize(g.out.size)}` : formatSize(g.kind === 'data' ? g.src.length * .75 : g.out.size) : '');
  const act = g.kind === 'file' && (bad || g.by === 'name') ? el('button', { type: 'button', className: 'lk' }, t.pick) : null;
  act?.addEventListener('click', () => { const input = $('[data-one]'); input.onchange = () => { const file = input.files[0]; input.value = ''; if (file && note?.groups.includes(g)) { g.file = asFile(file); g.files = [g.file]; g.picked = true; build(); } }; input.click(); });
  g.node.replaceChildren(thumb, info, size, act || '');
}
function sum() {
  const all = note?.groups || [], size = (n) => n == null ? '—' : formatSize(n);
  $('[data-total]').textContent = note ? all.length : '—'; $('[data-ok]').textContent = note?.ready ? all.filter((g) => g.out).length : '—';
  $('[data-size]').textContent = size(note?.ready ? markdown().size : null);
  const lost = note?.ready ? all.filter((g) => g.error).length : 0, warn = $('[data-lost]'); warn.hidden = !lost; warn.textContent = fill(t.lost, { n: lost });
}
function buttons() { for (const b of $$('[data-out]')) b.disabled = !note?.ready; }
async function resume() {
  const handle = await store('readonly', (s) => s.get('markdown')), button = $('[data-resume]'); if (folder || extra.length) return;
  button.hidden = !handle; if (!handle) return;
  button.textContent = fill(t.resume, { name: handle.name });
  button.onclick = async () => { try { if (await handle.requestPermission({ mode: 'read' }) === 'granted') await openHandle(handle); else say(t.denied, true); } catch (error) { say(errorText(error), true); } };
  return handle;
}
$$('[data-open]').forEach((b) => b.addEventListener('click', choose));
$$('[data-files]').forEach((b) => b.addEventListener('click', () => $('[data-input]').click()));
$('[data-refresh]').addEventListener('click', () => openHandle(folder.handle));
$('[data-close]').addEventListener('click', async () => { scan++; run++; folder = note = null; extra = []; find.value = ''; say(''); reindex(); await forget(); draw(); });
$('[data-back]').addEventListener('click', () => { run++; note = null; say(''); draw(); });
find.addEventListener('input', drawNotes);
for (const node of [limitBox, webBox]) node.addEventListener('change', () => { if (note) build(); });
[limitBox, webBox].forEach(restore); find.value = '';
reindex(); draw();
// 上次的文件夹仍有权限时直接打开。
resume().then(async (handle) => { if (handle && await handle.queryPermission({ mode: 'read' }).catch(() => '') === 'granted' && !folder && !extra.length) await openHandle(handle); });
