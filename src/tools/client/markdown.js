// Markdown 图片打包的纯文本部分：找出图片、按路径匹配文件、替换链接。不访问页面，可在 Node 里测试。
export const imageName = /\.(?:png|jpe?g|jfif|gif|webp|svg|bmp|avif|ico)$/i;
export const noteName = /\.(?:md|markdown|mdown|mkd)$/i;
const baseOf = (path) => path.slice(path.lastIndexOf('/') + 1), dirOf = (path) => path.slice(0, Math.max(0, path.lastIndexOf('/')));

// 代码、注释和开头的属性区里的内容不是图片，换成等长空格，位置不变。
function maskCode(md) {
  const ranges = [], front = /^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[ \t]*(?=\r?\n|$)/.exec(md);
  let at = front ? front[0].length : 0, fence = null, block = at;
  if (front) ranges.push([0, at]);
  // 行内代码只在同一段落里成对。
  const inline = (from, to) => {
    const runs = [], find = /(\\?)(`+)/g, part = md.slice(from, to);
    let done = 0;
    for (let m; (m = find.exec(part));) runs.push({ at: from + m.index + m[1].length, n: m[2].length, escaped: m[1] });
    for (let i = 0; i < runs.length; i++) {
      const open = runs[i]; if (open.escaped || open.at < done) continue;
      const close = runs.findIndex((r, k) => k > i && r.n === open.n);
      if (close > 0) { done = runs[close].at + runs[close].n; ranges.push([open.at, done]); i = close; }
    }
  };
  while (at < md.length) {
    let end = md.indexOf('\n', at); if (end < 0) end = md.length;
    // 行可能是几 MB 的内嵌图片，只看开头。
    const head = md.slice(at, Math.min(end, at + 200)), mark = /^[\s>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*(`{3,}|~{3,})(.*)/.exec(head);
    if (fence) {
      if (mark && mark[1][0] === fence.mark[0] && mark[1].length >= fence.mark.length && !mark[2].trim()) { ranges.push([fence.at, end]); fence = null; block = end + 1; }
    } else if (mark && !(mark[1][0] === '`' && mark[2].includes('`'))) { inline(block, at); fence = { at, mark: mark[1] }; }
    else if (end - at < 200 && !head.trim()) { inline(block, at); block = end + 1; }
    at = end + 1;
  }
  if (fence) ranges.push([fence.at, md.length]); else inline(block, md.length);
  let out = '', from = 0;
  for (const [a, b] of ranges.sort((x, y) => x[0] - y[0])) { if (b <= from) continue; out += md.slice(from, Math.max(from, a)) + ' '.repeat(b - Math.max(from, a)); from = b; }
  return (out + md.slice(from)).replace(/<!--[\s\S]*?-->/g, (s) => ' '.repeat(s.length));
}

// 圆括号里的地址，at 指向括号后第一个字符。地址里允许有空格和成对的括号。没有闭合的括号最多往后看 longest 个字符。
const longest = 2000, titleEnd = /(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')[ \t]*\)/y, tail = /[ \t]*(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')?[ \t]*\)/y;
function readTarget(s, at) {
  while (s[at] === ' ' || s[at] === '\t') at++;
  const after = (re, from) => { re.lastIndex = from; return re.test(s) ? re.lastIndex : -1; };
  if (s[at] === '<') {
    const close = s.indexOf('>', at), end = close < 0 ? -1 : after(tail, close + 1);
    return end < 0 || s.slice(at, close).includes('\n') ? null : { from: at, to: close + 1, src: s.slice(at + 1, close), end };
  }
  if (s.startsWith('data:', at)) {
    const stop = /[\s)]/g; stop.lastIndex = at;
    const m = stop.exec(s), end = m ? after(tail, m.index) : -1;
    return end < 0 ? null : { from: at, to: m.index, src: s.slice(at, m.index), end };
  }
  const done = (to, end) => { while (to > at && /[ \t]/.test(s[to - 1])) to--; return { from: at, to, src: s.slice(at, to), end }; };
  for (let i = at, depth = 0, last = Math.min(s.length, at + longest); i < last && s[i] !== '\n'; i++) {
    const c = s[i];
    if (c === '\\' && /[()\\]/.test(s[i + 1])) i++;
    else if (c === '(') depth++;
    else if (c === ')' && !depth--) return done(i, i + 1);
    else if ((c === '"' || c === "'") && /[ \t]/.test(s[i - 1])) { const end = after(titleEnd, i); if (end > 0) return done(i, end); }
  }
  return null;
}
function closeBracket(s, at) {
  for (let i = at, depth = 0, last = Math.min(s.length, at + longest); i < last; i++) {
    const c = s[i];
    if (c === '\\') i++;
    else if (c === '[') depth++;
    else if (c === ']' && !depth--) return i;
    else if (c === '\n' && /^\r?\n[ \t]*\r?\n/.test(s.slice(i - (s[i - 1] === '\r' ? 1 : 0), i + 80))) return -1;
  }
  return -1;
}
// <img> 标签；引号里的 > 不算结尾。
function* imageTags(s) {
  const open = /<img(?=[\s/])/gi, next = /["'>]/g, last = s.lastIndexOf('>');
  for (let m; (m = open.exec(s)) && m.index < last;) {
    let at = open.lastIndex;
    for (let c; (next.lastIndex = at, c = next.exec(s));) {
      if (c[0] === '>') { yield { index: m.index, tag: s.slice(m.index, c.index + 1) }; open.lastIndex = c.index + 1; break; }
      at = s.indexOf(c[0], c.index + 1) + 1; if (!at) return;
    }
  }
}
const unescapeHtml = (s) => s.replace(/&(?:amp|#38);/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// 返回 [{kind, src, from, to, …}]，from/to 是要替换的范围：普通写法只换地址，![[ ]] 整个换掉。
export function findImages(md) {
  const s = maskCode(md), list = [], defs = new Map(), id = (x) => x.trim().replace(/\s+/g, ' ').toLowerCase();
  for (const m of s.matchAll(/^[ >]*\[((?:\\.|[^[\]\\\n])+)\]:[ \t]*(<[^<>\n]*>|\S+)/gm)) if (m[1][0] !== '^' && !defs.has(id(m[1]))) {
    const from = m.index + m[0].length - m[2].length; defs.set(id(m[1]), { kind: 'md', from, to: from + m[2].length, src: m[2].replace(/^<|>$/g, '') });
  }
  const used = new Set();
  for (let at = 0; (at = s.indexOf('![', at)) >= 0;) {
    const start = at; at += 2;
    let slashes = 0; while (s[start - 1 - slashes] === '\\') slashes++;
    if (slashes % 2) continue;
    if (s[at] === '[') {
      const m = /\[([^[\]\n]+(?:\[[^[\]\n]*\][^[\]\n]*)*)\]\]/y; m.lastIndex = at;
      const inner = m.exec(s)?.[1]; if (!inner) continue;
      const [target, ...label] = inner.split('|').map((x) => x.replace(/\\$/, '').trim()), src = imageName.test(target) ? target : target.replace(/#[^#]*$/, '');
      if (imageName.test(src) || /^(?:https?:)\/\//i.test(src)) list.push({ kind: 'wiki', from: start, to: m.lastIndex, src, label });
      at = m.lastIndex; continue;
    }
    const close = closeBracket(s, at); if (close < 0) continue;
    if (s[close + 1] === '(') {
      const got = readTarget(s, close + 2);
      if (got) { if (got.src) list.push({ kind: 'md', from: got.from, to: got.to, src: got.src }); at = got.end; continue; }
    }
    const ref = s[close + 1] === '[' ? s.indexOf(']', close + 2) : -1, key = id(ref > 0 && s.slice(close + 2, ref).trim() || s.slice(at, close));
    if (defs.has(key)) used.add(key);
  }
  for (const key of used) list.push(defs.get(key));
  for (const { index, tag } of imageTags(s)) {
    const a = /[\s"']src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/i.exec(tag); if (!a) continue;
    const raw = a[1] ?? a[2] ?? a[3], to = index + a.index + a[0].length, from = to - raw.length - (a[3] == null ? 2 : 0);
    if (raw.trim()) list.push({ kind: 'html', from, to, src: unescapeHtml(raw.trim()) });
  }
  let end = 0;
  return list.sort((a, b) => a.from - b.from).filter((x) => x.from >= end && (end = x.to));
}
export const sourceKind = (src) => /^data:/i.test(src) ? 'data' : /^(?:https?:)?\/\//i.test(src) ? 'web' : 'file';

// urlOf 返回新地址；返回空值时保留原样。
export function replaceImages(md, items, urlOf) {
  const parts = []; let at = 0;
  for (const item of items) {
    const url = urlOf(item); if (!url) continue;
    let text = url;
    if (item.kind === 'html') text = `"${url}"`;
    if (item.kind === 'wiki') {
      const size = item.label.at(-1)?.match(/^\d+(?:x\d+)?$/)?.[0], words = (size ? item.label.slice(0, -1) : item.label).join(' ').trim() || baseOf(item.src);
      text = `![${words.replace(/[[\]\\]/g, '\\$&')}${size ? '|' + size : ''}](${url})`;
    }
    parts.push(md.slice(at, item.from), text); at = item.to;
  }
  return parts.join('') + md.slice(at);
}
// 中文保留可读，只转义会破坏链接的字符。
export const linkPath = (path) => path.replace(/[\s%?#()<>\\"'&[\]|]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));

// 文件索引：路径不分大小写，统一成 NFC，macOS 与 Windows 写法都能对上。
export const fold = (path) => path.normalize('NFC').toLowerCase();
export function createIndex(files) {
  const paths = new Map(), names = new Map();
  for (const file of files) {
    const key = fold(file.path), name = baseOf(key);
    paths.set(key, file); if (names.has(name)) names.get(name).push(file); else names.set(name, [file]);
  }
  return { paths, names, files };
}
const joinPath = (dir, path) => {
  const out = dir ? dir.split('/') : [];
  for (const part of path.split('/')) if (part === '..') { if (!out.length) return null; out.pop(); } else if (part && part !== '.') out.push(part);
  return out.join('/');
};
function variants(src) {
  const out = new Set(), add = (s) => {
    out.add(s.replace(/\\/g, '/'));
    // Markdown 里的反斜杠可能是转义，也可能是 Windows 路径，两种都试。
    out.add(s.replace(/\\([!-/:-@[-`{-~])/g, '$1').replace(/\\/g, '/'));
  };
  const decode = (s) => { try { return decodeURIComponent(s); } catch (_) { return s; } }, bare = src.replace(/^file:(?:\/\/)?(?:localhost)?/i, '');
  for (const s of [bare, bare.replace(/[?#].*$/, '')]) { add(s); add(decode(s)); }
  return [...out].map((s) => fold(s.trim().replace(/^\/+(?=[a-z]:\/)/i, ''))).filter((s) => baseOf(s));
}
// 依次按笔记所在目录、文件夹根目录、路径结尾、文件名查找。by 为 name 表示只对上了文件名。
export function findFile(index, notePath, src) {
  const all = variants(src), dir = notePath == null ? null : dirOf(fold(notePath)), one = (file) => ({ files: [file], by: 'path' });
  const outside = (s) => /^[a-z]:\//.test(s);
  for (const s of all) if (!outside(s)) {
    if (dir != null && s[0] !== '/') { const hit = index.paths.get(joinPath(dir, s)); if (hit) return one(hit); }
    const hit = index.paths.get(joinPath('', s)); if (hit) return one(hit);
  }
  // 完整路径：从长到短去掉开头，找文件夹内的对应位置。
  for (const s of all) if (outside(s) || s[0] === '/') {
    const parts = s.split('/').filter(Boolean);
    for (let i = 1; i < parts.length - 1; i++) { const hit = index.paths.get(parts.slice(i).join('/')); if (hit) return one(hit); }
  }
  const near = (list) => {
    const score = ({ path }) => { const a = fold(path).split('/'), b = (dir || '').split('/'); let n = 0; while (n < b.length && a[n] === b[n]) n++; return n; };
    return [...list].sort((a, b) => score(b) - score(a) || a.path.length - b.path.length || (a.path < b.path ? -1 : 1));
  };
  for (const s of all) {
    const rest = s.split('/').filter((p) => p && p !== '.' && p !== '..').join('/'), hits = rest.includes('/') ? (index.names.get(baseOf(rest)) || []).filter((f) => fold(f.path).endsWith('/' + rest)) : [];
    if (hits.length) return { files: near(hits), by: 'path' };
  }
  for (const s of all) { const hits = index.names.get(baseOf(s)); if (hits) return { files: near(hits), by: s.includes('/') ? 'name' : 'path' }; }
  return { files: [], by: '' };
}

export function readData(src) {
  const m = /^data:([^,]*),/i.exec(src.slice(0, 500)); if (!m) return null;
  const body = src.slice(m[0].length), type = m[1].split(';')[0].toLowerCase();
  try {
    const raw = /;base64$/i.test(m[1].trim()) ? atob(body.replace(/\s+/g, '')) : null;
    return { type, bytes: raw == null ? new TextEncoder().encode(decodeURIComponent(body)) : Uint8Array.from(raw, (c) => c.charCodeAt(0)) };
  } catch (_) { return null; }
}
export const withoutFront = (md) => md.replace(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/, '');
