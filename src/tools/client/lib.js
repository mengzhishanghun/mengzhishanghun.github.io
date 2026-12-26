// 在线工具共用的纯数据处理：不依赖页面，可直接在 Node 里测试。
const text = (s) => new TextEncoder().encode(s);
const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export function crc32(...parts) {
  let c = 0xffffffff;
  for (const part of parts) for (let i = 0; i < part.length; i++) c = table[(c ^ part[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
export function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.length; }
  return out;
}
const pick = (bytes, at, length) => String.fromCharCode(...bytes.subarray(at, at + length));

export function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + ' KB';
  return (bytes / 1024 / 1024).toFixed(bytes < 100 * 1024 * 1024 ? 1 : 0) + ' MB';
}
export const baseName = (name) => name.replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '') || 'file';
// 同名文件依次加 (2)、(3)，比较时不区分大小写，避免在 Windows 上解压时互相覆盖。
export function uniqueNames(names) {
  const used = new Set();
  return names.map((name) => {
    const dot = name.lastIndexOf('.'), stem = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : '';
    let next = name;
    for (let n = 2; used.has(next.toLowerCase()); n++) next = `${stem} (${n})${ext}`;
    used.add(next.toLowerCase());
    return next;
  });
}

// ZIP：图片本身已压缩，这里只打包不再压缩。files 为 [{name, bytes}]。
export function zip(files, date = new Date()) {
  const names = uniqueNames(files.map((f) => f.name)), parts = [], central = [];
  const time = date.getHours() << 11 | date.getMinutes() << 5 | date.getSeconds() >> 1;
  const day = Math.max(0, date.getFullYear() - 1980) << 9 | (date.getMonth() + 1) << 5 | date.getDate();
  let offset = 0;
  files.forEach(({ bytes }, i) => {
    const name = text(names[i]), common = new DataView(new ArrayBuffer(26));
    // 0x0800 表示文件名是 UTF-8。
    [[0, 20], [2, 0x0800], [4, 0], [6, time], [8, day]].forEach(([at, v]) => common.setUint16(at, v, true));
    common.setUint32(10, crc32(bytes), true); common.setUint32(14, bytes.length, true); common.setUint32(18, bytes.length, true);
    common.setUint16(22, name.length, true);
    const shared = new Uint8Array(common.buffer);
    parts.push(Uint8Array.of(0x50, 0x4b, 3, 4), shared, name, bytes);
    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, offset, true);
    central.push(Uint8Array.of(0x50, 0x4b, 1, 2, 20, 0), shared, new Uint8Array(tail.buffer), name);
    offset += 30 + name.length + bytes.length;
  });
  const directory = concat(central);
  if (offset + directory.length > 0xffffffff || files.length > 0xffff) throw new Error('zip-too-large');
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, directory.length, true); end.setUint32(16, offset, true);
  return concat([...parts, directory, new Uint8Array(end.buffer)]);
}

async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
export const deflate = (bytes) => pipe(bytes, new CompressionStream('deflate'));

// PNG：直接写入通道数值。浏览器画布会按透明度改动颜色，不能用来保存通道贴图。
export async function encodePng(data, width, height, channels) {
  const stride = width * channels, raw = new Uint8Array((stride + 1) * height), row = new Uint8Array(stride), best = new Uint8Array(stride);
  let rested = Date.now();
  for (let y = 0; y < height; y++) {
    // 大图要算好几秒，隔一会儿让页面响应一次。切到后台时定时器很慢，也没人操作，就不停顿。
    if (Date.now() - rested > 60 && !globalThis.document?.hidden) { await new Promise((done) => setTimeout(done)); rested = Date.now(); }
    const at = y * stride;
    let bestSum = Infinity, bestType = 0;
    for (const type of [0, 1, 2, 4]) {
      let sum = 0;
      for (let x = 0; x < stride; x++) {
        const a = x >= channels ? data[at + x - channels] : 0, b = y ? data[at + x - stride] : 0;
        let guess = 0;
        if (type === 1) guess = a; else if (type === 2) guess = b;
        else if (type === 4) { const c = y && x >= channels ? data[at + x - stride - channels] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); guess = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
        const v = (data[at + x] - guess) & 255;
        row[x] = v; sum += v < 128 ? v : 256 - v;
      }
      if (sum < bestSum) { bestSum = sum; bestType = type; best.set(row); }
    }
    raw[y * (stride + 1)] = bestType; raw.set(best, y * (stride + 1) + 1);
  }
  const chunk = (type, body) => {
    const head = new Uint8Array(8), tail = new Uint8Array(4);
    new DataView(head.buffer).setUint32(0, body.length); head.set(text(type), 4);
    new DataView(tail.buffer).setUint32(0, crc32(head.subarray(4), body));
    return [head, body, tail];
  };
  const info = new Uint8Array(13), view = new DataView(info.buffer);
  view.setUint32(0, width); view.setUint32(4, height); info[8] = 8; info[9] = { 1: 0, 3: 2, 4: 6 }[channels];
  return concat([Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), ...chunk('IHDR', info), ...chunk('IDAT', await deflate(raw)), ...chunk('IEND', new Uint8Array(0))]);
}

// TGA：UE 和 Substance 常用，浏览器不支持。返回 RGBA。
export function decodeTga(bytes) {
  const type = bytes[2], mapped = bytes[1], width = bytes[12] | bytes[13] << 8, height = bytes[14] | bytes[15] << 8, bits = bytes[16], flags = bytes[17];
  const size = bits >> 3, gray = type === 3 || type === 11, packed = type > 8;
  if (bytes.length < 18 || mapped || ![2, 3, 10, 11].includes(type) || !(gray ? [8] : [24, 32]).includes(bits) || !width || !height) throw new Error('tga-unsupported');
  const count = width * height, out = new Uint8ClampedArray(count * 4);
  let at = 18 + bytes[0], pixel = 0;
  const put = (from) => {
    if (from + size > bytes.length) throw new Error('tga-broken');
    const x = pixel % width, y = Math.floor(pixel / width), to = ((flags & 32 ? y : height - 1 - y) * width + (flags & 16 ? width - 1 - x : x)) * 4;
    out[to] = bytes[from + (gray ? 0 : 2)]; out[to + 1] = bytes[from + (gray ? 0 : 1)]; out[to + 2] = bytes[from]; out[to + 3] = size === 4 ? bytes[from + 3] : 255;
    pixel++;
  };
  while (pixel < count) {
    if (!packed) { put(at); at += size; continue; }
    const head = bytes[at++], run = Math.min((head & 127) + 1, count - pixel);
    if (head === undefined) throw new Error('tga-broken');
    for (let i = 0; i < run; i++) { put(at); if (!(head & 128)) at += size; }
    if (head & 128) at += size;
  }
  return { width, height, data: out };
}

// 逐通道双线性缩放，不受透明度影响。image 为 {width,height,data(RGBA)}，channel 0–3，4 表示灰度。
export function sampleChannel(image, channel, width, height, invert = false) {
  const { data, width: w, height: h } = image, out = new Uint8Array(width * height), flip = invert ? 255 : 0;
  const at = channel === 4 ? (i) => .2126 * data[i] + .7152 * data[i + 1] + .0722 * data[i + 2] : (i) => data[i + channel];
  if (w === width && h === height) { for (let i = 0; i < out.length; i++) out[i] = Math.round(at(i * 4)) ^ flip; return out; }
  // 缩小时按区域取平均，放大时插值。
  const shrink = w >= width && h >= height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    let v = 0;
    if (shrink) {
      const x0 = Math.floor(x * w / width), x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / width)), y0 = Math.floor(y * h / height), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / height));
      for (let sy = y0; sy < y1; sy++) for (let sx = x0; sx < x1; sx++) v += at((sy * w + sx) * 4);
      v /= (x1 - x0) * (y1 - y0);
    } else {
      const fx = Math.min(w - 1, Math.max(0, (x + .5) * w / width - .5)), fy = Math.min(h - 1, Math.max(0, (y + .5) * h / height - .5));
      const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
      v = (at((y0 * w + x0) * 4) * (1 - tx) + at((y0 * w + x1) * 4) * tx) * (1 - ty) + (at((y1 * w + x0) * 4) * (1 - tx) + at((y1 * w + x1) * 4) * tx) * ty;
    }
    out[y * width + x] = Math.round(v) ^ flip;
  }
  return out;
}
// 每个槽位是 {image, channel, invert} 或 {value}；返回交错排列的像素。
export function mergeChannels(slots, width, height) {
  const n = slots.length, out = new Uint8Array(width * height * n);
  slots.forEach((slot, c) => {
    const plane = slot.image ? sampleChannel(slot.image, slot.channel, width, height, slot.invert) : null;
    for (let i = 0, to = c; to < out.length; i++, to += n) out[to] = plane ? plane[i] : slot.value;
  });
  return out;
}
export function flipGreen({ data, width, height }, keepAlpha) {
  const n = keepAlpha ? 4 : 3, out = new Uint8Array(width * height * n);
  for (let from = 0, to = 0; from < data.length; from += 4, to += n) { out[to] = data[from]; out[to + 1] = 255 - data[from + 1]; out[to + 2] = data[from + 2]; if (keepAlpha) out[to + 3] = data[from + 3]; }
  return out;
}
export function hasAlpha(data) { for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) return true; return false; }

export function imageType(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg';
  if (bytes[0] === 137 && pick(bytes, 1, 3) === 'PNG') return 'image/png';
  if (pick(bytes, 0, 4) === 'RIFF' && pick(bytes, 8, 4) === 'WEBP') return 'image/webp';
  if (pick(bytes, 4, 4) === 'ftyp' && /avi[fs]/.test(pick(bytes, 8, 24))) return 'image/avif';
  if (pick(bytes, 0, 2) === 'BM') return 'image/bmp';
  return '';
}
function* jpegSegments(bytes) {
  let at = 2;
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1];
    if (marker === 0xff) { at++; continue; }
    const end = at + 2 + (bytes[at + 2] << 8 | bytes[at + 3]);
    if (end > bytes.length) return;
    yield { marker, at, end };
    if (marker === 0xda) return;
    at = end;
  }
}
function exifOrientation(tiff) {
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.length);
  try {
    const little = view.getUint16(0) === 0x4949, dir = view.getUint32(4, little);
    for (let i = 0, n = view.getUint16(dir, little); i < n; i++) if (view.getUint16(dir + 2 + i * 12, little) === 0x112) return view.getUint16(dir + 10 + i * 12, little);
  } catch (_) { /* 信息损坏时按未旋转处理 */ }
  return 1;
}
export function jpegInfo(bytes) {
  const info = { width: 0, height: 0, components: 0, bits: 0, orientation: 1, adobe: -1, icc: null }, profile = [];
  for (const { marker, at, end } of jpegSegments(bytes)) {
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) Object.assign(info, { sof: marker, bits: bytes[at + 4], height: bytes[at + 5] << 8 | bytes[at + 6], width: bytes[at + 7] << 8 | bytes[at + 8], components: bytes[at + 9] });
    if (marker === 0xe1 && pick(bytes, at + 4, 4) === 'Exif') info.orientation = exifOrientation(bytes.subarray(at + 10, end));
    if (marker === 0xee && pick(bytes, at + 4, 5) === 'Adobe') info.adobe = bytes[at + 15];
    if (marker === 0xe2 && pick(bytes, at + 4, 11) === 'ICC_PROFILE') profile[bytes[at + 16]] = bytes.subarray(at + 18, end);
  }
  if (profile.length) info.icc = concat(profile.filter(Boolean));
  return info;
}
// 从扫描数据开始找到真正的结尾；手机的动态照片会在结尾后附带视频等内容。找不到时返回 0。
function jpegEnd(bytes, at) {
  for (at += 2 + (bytes[at + 2] << 8 | bytes[at + 3]); at + 1 < bytes.length;) {
    const next = bytes[at + 1];
    if (bytes[at] !== 0xff || next === 0xff) at++;
    else if (next === 0xd9) return at + 2;
    else if (!next || next >= 0xd0 && next <= 0xd7) at += 2;
    else at += 2 + (bytes[at + 2] << 8 | bytes[at + 3]);
  }
  return 0;
}
// 去掉拍摄时间、位置、软件等附加信息，保留颜色配置。依赖附加信息才能摆正的 JPG 返回 null。
export function stripMetadata(bytes) {
  const type = imageType(bytes);
  if (type === 'image/jpeg') {
    if (jpegInfo(bytes).orientation > 1) return null;
    const parts = [bytes.subarray(0, 2)];
    for (const { marker, at, end } of jpegSegments(bytes)) {
      if (marker === 0xda) { const stop = jpegEnd(bytes, at); if (!stop) return null; parts.push(bytes.subarray(at, stop)); return concat(parts); }
      const app = marker >= 0xe0 && marker <= 0xef, icc = marker === 0xe2 && pick(bytes, at + 4, 11) === 'ICC_PROFILE';
      if (!(marker === 0xfe || app && marker !== 0xe0 && marker !== 0xee && !icc)) parts.push(bytes.subarray(at, end));
    }
    return null;
  }
  const png = type === 'image/png';
  if (!png && type !== 'image/webp') return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length), parts = [];
  for (let at = png ? 8 : 12; at + 8 <= bytes.length;) {
    const name = pick(bytes, png ? at + 4 : at, 4), size = view.getUint32(png ? at : at + 4, !png), end = Math.min(bytes.length, at + 8 + size + (png ? 4 : size & 1));
    if (!(png ? ['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME'] : ['EXIF', 'XMP ']).includes(name)) { const part = bytes.slice(at, end); if (name === 'VP8X') part[8] &= ~12; parts.push(part); }
    at = end;
  }
  if (png) return concat([bytes.subarray(0, 8), ...parts]);
  const out = concat([bytes.slice(0, 12), ...parts]);
  new DataView(out.buffer).setUint32(4, out.length - 8, true);
  return out;
}
export function isAnimated(bytes) {
  const type = imageType(bytes);
  if (type === 'image/webp') return pick(bytes, 12, 4) === 'VP8X' && Boolean(bytes[20] & 2);
  if (type === 'image/avif') return pick(bytes, 8, 4) === 'avis';
  if (type !== 'image/png') return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  for (let at = 8; at + 8 <= bytes.length; at += 12 + view.getUint32(at)) { const name = pick(bytes, at + 4, 4); if (name === 'acTL') return true; if (name === 'IDAT') return false; }
  return false;
}
// 画质 100 为无损；更低时减少颜色数量。
export const pngColors = (quality) => quality >= 100 ? 0 : quality >= 75 ? 256 : quality >= 55 ? 128 : quality >= 35 ? 64 : 32;
export function fitSize(width, height, limit, keepSmall) {
  const longest = Math.max(width, height);
  if (!limit || keepSmall && longest <= limit) return [width, height];
  return [Math.max(1, Math.round(width * limit / longest)), Math.max(1, Math.round(height * limit / longest))];
}

// 单张图片的方向与裁剪：先顺时针转 rot 个 90 度，再按 flip 左右翻转；crop 用转好后的画面比例（0–1）表示，null 为整张。
export const noEdit = () => ({ rot: 0, flip: false, crop: null, ratio: '' });
export const orientedSize = (width, height, { rot }) => rot % 2 ? [height, width] : [width, height];
export function turn(edit, action) {
  const { rot, flip, crop: c } = edit, spin = { left: 3, right: 1, flipv: 2, fliph: 0 }[action];
  const crop = c && { right: { x: 1 - c.y - c.h, y: c.x, w: c.h, h: c.w }, left: { x: c.y, y: 1 - c.x - c.w, w: c.h, h: c.w }, fliph: { ...c, x: 1 - c.x - c.w }, flipv: { ...c, y: 1 - c.y - c.h } }[action];
  return { ...edit, rot: (rot + (flip ? 4 - spin : spin)) % 4, flip: action.startsWith('flip') ? !flip : flip, crop };
}
// 固定比例换算成画面比例坐标下的宽高比；自由裁剪返回 0。
export function cropRatio(ratio, width, height) {
  if (!ratio) return 0;
  if (ratio === 'same') return 1;
  const [w, h] = ratio.split(':').map(Number);
  return w / h * height / width;
}
export function centerCrop(ratio) {
  const w = Math.min(1, ratio), h = Math.min(1, 1 / ratio);
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}
// handle 为 move 或 n/s/e/w 的组合；ratio 不为 0 时只用四角，并保持比例。
export function dragCrop({ x, y, w, h }, handle, dx, dy, ratio = 0, min = .02) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  if (handle === 'move') return { x: clamp(x + dx, 0, 1 - w), y: clamp(y + dy, 0, 1 - h), w, h };
  const west = handle.includes('w'), north = handle.includes('n'), right = x + w, bottom = y + h;
  const roomX = west ? right : 1 - x, roomY = north ? bottom : 1 - y;
  let nw = west || handle.includes('e') ? clamp(w + (west ? -dx : dx), Math.min(min, roomX), roomX) : w, nh = north || handle.includes('s') ? clamp(h + (north ? -dy : dy), Math.min(min, roomY), roomY) : h;
  if (ratio) { nw = Math.min(Math.max(nw, nh * ratio), roomX, roomY * ratio); nh = nw / ratio; }
  return { x: west ? right - nw : x, y: north ? bottom - nh : y, w: nw, h: nh };
}
// 算出从转好方向的画面里取哪一块（像素），以及输出多大。
export function planImage(width, height, edit, { mode, limit, percent, width: tw, height: th, fit, small }) {
  const [ow, oh] = orientedSize(width, height, edit), c = edit.crop || { x: 0, y: 0, w: 1, h: 1 }, side = (v) => Math.min(16384, Math.max(1, Math.round(v)));
  const w = Math.max(1, Math.round(c.w * ow)), h = Math.max(1, Math.round(c.h * oh)), crop = { x: Math.min(ow - w, Math.round(c.x * ow)), y: Math.min(oh - h, Math.round(c.y * oh)), w, h };
  if (mode === 'longest') return { crop, size: fitSize(w, h, Math.min(16384, Math.round(limit)), small) };
  if (mode === 'percent' && percent > 0) { const k = Math.min(percent / 100, Math.max(1, 16384 / Math.max(w, h))); return { crop, size: [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))] }; }
  if (mode !== 'exact' || !(tw > 0) && !(th > 0)) return { crop, size: [w, h] };
  if (!(tw > 0) || !(th > 0) || fit === 'contain') { const k = Math.min(tw > 0 ? tw / w : Infinity, th > 0 ? th / h : Infinity, small ? 1 : 16384 / Math.max(w, h)); return { crop, size: [side(w * k), side(h * k)] }; }
  const k = Math.min(1, 16384 / tw, 16384 / th, small ? Math.min(w / tw, h / th) : 1), size = [side(tw * k), side(th * k)];
  if (fit === 'stretch') return { crop, size };
  const scale = Math.max(size[0] / w, size[1] / h), cw = Math.min(w, Math.max(1, Math.round(size[0] / scale))), ch = Math.min(h, Math.max(1, Math.round(size[1] / scale)));
  return { crop: { x: crop.x + Math.round((w - cw) / 2), y: crop.y + Math.round((h - ch) / 2), w: cw, h: ch }, size };
}
// 直接改写 RGBA 像素；各项范围 -100 到 100，锐化 0 到 100。
export function adjustPixels(data, width, height, { bright = 0, contrast = 0, sat = 0, warm = 0, sharp = 0 }) {
  if (sharp) {
    const from = data.slice(), k = sharp / 200, row = width * 4;
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) for (let i = (y * width + x) * 4, c = 0; c < 3; c++, i++) data[i] = from[i] + k * (4 * from[i] - from[i - 4] - from[i + 4] - from[i - row] - from[i + row]);
  }
  if (!bright && !contrast && !sat && !warm) return;
  const c = contrast * 1.27, slope = 259 * (c + 255) / (255 * (259 - c)), curve = (shift) => Float32Array.from({ length: 256 }, (_, v) => Math.min(255, Math.max(0, (v + bright * 1.27 + shift - 128) * slope + 128)));
  const r = curve(warm * .4), g = curve(0), b = curve(-warm * .4), s = 1 + sat / 100;
  for (let i = 0; i < data.length; i += 4) {
    const R = r[data[i]], G = g[data[i + 1]], B = b[data[i + 2]], gray = .2126 * R + .7152 * G + .0722 * B;
    data[i] = gray + (R - gray) * s; data[i + 1] = gray + (G - gray) * s; data[i + 2] = gray + (B - gray) * s;
  }
}
// 拼长图：统一成最宽（横排时最高）那张的尺寸后依次排开；超出上限时整体缩小。
export function stripLayout(sizes, { across, gap, side, area }) {
  const cross = Math.max(...sizes.map(([w, h]) => across ? h : w)), along = sizes.map(([w, h]) => across ? w * cross / h : h * cross / w), total = along.reduce((n, v) => n + v, 0) + gap * (sizes.length - 1);
  const k = Math.min(1, side / total, side / cross, Math.sqrt(area / total / cross)), breadth = Math.max(1, Math.floor(cross * k)), boxes = [];
  let at = 0;
  for (const v of along) { const start = Math.round(at * k), size = Math.max(1, Math.round((at + v) * k) - start); boxes.push(across ? [start, 0, size, breadth] : [0, start, breadth, size]); at += v + gap; }
  const last = boxes.at(-1), length = across ? last[0] + last[2] : last[1] + last[3];
  return { width: across ? length : breadth, height: across ? breadth : length, boxes, scaled: k < 1 };
}

const MM = 72 / 25.4;
export const papers = { a4: [210 * MM, 297 * MM], a3: [297 * MM, 420 * MM], letter: [612, 792] };
// 计算一页的纸张和图片位置，单位 pt。跟随图片时按每英寸 96 像素换算。
export function pageLayout({ width, height }, { paper, orientation, margin }) {
  const gap = margin * MM;
  if (paper === 'image') { const w = width * .75, h = height * .75; return { page: [w + gap * 2, h + gap * 2], box: [gap, gap, w, h] }; }
  const landscape = orientation === 'landscape' || orientation === 'auto' && width > height, page = landscape ? [...papers[paper]].reverse() : papers[paper];
  const scale = Math.min((page[0] - gap * 2) / width, (page[1] - gap * 2) / height), w = width * scale, h = height * scale;
  return { page, box: [(page[0] - w) / 2, (page[1] - h) / 2, w, h] };
}
// images 为 [{jpeg, width, height, gray, icc, page, box}]，JPG 数据原样写入；icc 是颜色配置，没有时按普通 RGB 显示。
export function buildPdf(images) {
  const parts = [], offsets = [], num = (n) => Number(n.toFixed(3));
  let length = 0;
  const add = (part) => { const bytes = typeof part === 'string' ? text(part) : part; parts.push(bytes); length += bytes.length; };
  const object = (id, head, stream) => { offsets[id] = length; add(`${id} 0 obj\n${head}\n`); if (stream) { add('stream\n'); add(stream); add('\nendstream\n'); } add('endobj\n'); };
  add('%PDF-1.4\n'); add(Uint8Array.of(37, 226, 227, 207, 211, 10));
  object(1, '<</Type/Catalog/Pages 2 0 R>>');
  object(2, `<</Type/Pages/Count ${images.length}/Kids[${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  let extra = 3 + images.length * 3;
  images.forEach(({ jpeg, width, height, gray, icc, page, box: [x, y, w, h] }, i) => {
    const id = 3 + i * 3, plain = gray ? '/DeviceGray' : '/DeviceRGB', color = icc ? `[/ICCBased ${extra} 0 R]` : plain, content = text(`q ${num(w)} 0 0 ${num(h)} ${num(x)} ${num(y)} cm /I Do Q`);
    object(id, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${num(page[0])} ${num(page[1])}]/Resources<</XObject<</I ${id + 1} 0 R>>>>/Contents ${id + 2} 0 R>>`);
    object(id + 1, `<</Type/XObject/Subtype/Image/Width ${width}/Height ${height}/ColorSpace${color}/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>`, jpeg);
    object(id + 2, `<</Length ${content.length}>>`, content);
    if (icc) object(extra++, `<</N ${gray ? 1 : 3}/Alternate${plain}/Length ${icc.length}>>`, icc);
  });
  const start = length, count = extra;
  add(`xref\n0 ${count}\n0000000000 65535 f \n` + Array.from({ length: count - 1 }, (_, i) => String(offsets[i + 1]).padStart(10, '0') + ' 00000 n \n').join(''));
  add(`trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF\n`);
  return concat(parts);
}
