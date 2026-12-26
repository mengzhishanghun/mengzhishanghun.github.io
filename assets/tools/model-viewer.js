import { baseName, formatSize } from 'tools/lib';
import { $, $$, download, el, fill, onFiles, say, t } from 'tools/page';

const app = $('.app'), view = $('.view'), canvas = $('canvas', view), toggle = { spin: $('[data-spin]'), grid: $('[data-grid]'), zup: $('[data-zup]'), bones: $('[data-bones]') };
const anim = { bar: $('[data-anim]'), play: $('[data-play]'), clip: $('[data-clip]'), time: $('[data-time]'), clock: $('[data-clock]'), speed: $('[data-speed]') };
let T = null, renderer, scene, camera, controls, grid, clock, model = null, mode = 'solid', dirty = true, loading = 0, playing = true;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (calm) toggle.spin.checked = false;
if (matchMedia('(pointer: coarse)').matches) $('.hint').textContent = t.touchHint;

async function start() {
  if (renderer) return;
  T ||= await import('tools/three');
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (_) { throw new Error('webgl'); }
  renderer.toneMapping = T.ACESFilmicToneMapping;
  scene = new T.Scene(); camera = new T.PerspectiveCamera(40, 1, .01, 100); clock = new T.Clock();
  const surround = () => { const maker = new T.PMREMGenerator(renderer); scene.environment = maker.fromScene(new T.RoomEnvironment(), .04).texture; maker.dispose(); dirty = true; };
  // 手机切到后台后显卡内容可能被回收，恢复时重做环境光。
  surround(); canvas.addEventListener('webglcontextrestored', surround);
  const light = new T.DirectionalLight(0xffffff, 1.5); light.position.set(3, 5, 4); scene.add(light);
  controls = new T.OrbitControls(camera, canvas); controls.enableDamping = true; controls.autoRotateSpeed = 1.6; controls.addEventListener('change', () => { dirty = true; });
  new ResizeObserver(resize).observe(view); resize(); renderer.setAnimationLoop(frame);
}
function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
}
function frame() {
  const step = Math.min(.1, clock.getDelta());
  controls.autoRotate = toggle.spin.checked; controls.update(step);
  if (model?.action && playing && model.action.getClip().duration > 0) { model.mixer.update(step * anim.speed.value); showTime(); dirty = true; }
  if (dirty) { renderer.render(scene, camera); dirty = false; }
}

const extension = (name) => name.split('.').pop().toLowerCase();
// 只从用户选中的文件里找贴图等附件；模型里写的网络地址一律不访问。
function fileManager(files) {
  const urls = new Map(), missing = new Set(), byName = new Map(files.map((f) => [f.name.toLowerCase(), f])), manager = new T.LoadingManager();
  manager.setURLModifier((url) => {
    if (/^(blob:|data:)/i.test(url)) return url;
    let name = url.split(/[\\/]/).pop().split(/[?#]/)[0];
    try { name = decodeURIComponent(name); } catch (_) { /* 保留原名 */ }
    const file = byName.get(name.toLowerCase());
    if (!file) { missing.add(name || url); return 'data:,'; }
    if (!urls.has(file)) urls.set(file, URL.createObjectURL(file));
    return urls.get(file);
  });
  return { manager, missing, release: () => urls.forEach((u) => URL.revokeObjectURL(u)) };
}
// 等 OBJ 和 FBX 的贴图读完，失败的也算结束。
const settled = (manager) => new Promise((done) => { let quiet = setTimeout(done, 50); manager.onStart = () => clearTimeout(quiet); manager.onLoad = () => { clearTimeout(quiet); quiet = setTimeout(done, 20); }; setTimeout(done, 20000); });

// FBX 用的是旧式高光材质，换成和其他格式一样的标准材质；没读到的贴图去掉，避免整块发黑。
function standard(old) {
  const next = new T.MeshStandardMaterial({ name: old.name, metalness: 0, roughness: Math.min(1, Math.max(.2, Math.sqrt(2 / ((old.shininess ?? 0) + 2)))) });
  for (const key of ['transparent', 'opacity', 'side', 'vertexColors', 'bumpScale', 'emissiveIntensity']) if (old[key] !== undefined) next[key] = old[key];
  for (const key of ['color', 'emissive']) if (old[key]) next[key].copy(old[key]);
  for (const key of ['map', 'normalMap', 'bumpMap', 'alphaMap', 'emissiveMap', 'aoMap']) { const image = old[key]?.image; if (image && image.data !== null) next[key] = old[key]; }
  if (old.alphaMap && !next.alphaMap && next.opacity === 1) next.transparent = false;
  return next;
}
async function parseFbx(main, pool) {
  // 没选中的 TGA 读到的是空内容，跳过解码。
  const tga = new T.TGALoader(pool.manager), decode = tga.parse.bind(tga);
  tga.parse = (buffer) => buffer.byteLength ? decode(buffer) : {}; pool.manager.addHandler(/\.tga$/i, tga);
  const loader = new T.FBXLoader(pool.manager), wait = settled(pool.manager), materials = new Map(), meshes = []; let object;
  try { object = loader.parse(await main.arrayBuffer(), ''); } catch (error) { throw /version not supported/.test(error.message) ? new Error('fbxOld') : error; }
  await wait;
  const swap = (m) => { if (!materials.has(m)) materials.set(m, standard(m)); return materials.get(m); };
  object.traverse((node) => { if (node.isMesh) meshes.push(node); });
  // UE 约定的碰撞体网格会盖住模型，不显示。
  const collision = meshes.filter((m) => /^(UCX|UBX|USP|UCP|MCDCX)_/i.test(m.name) && !m.children.length), hidden = collision.length < meshes.length ? collision : [];
  hidden.forEach((node) => node.removeFromParent());
  for (const mesh of meshes) {
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
    // FBX 每个面角各存一份顶点，合并后数量才和引擎里接近。
    if (!mesh.geometry.index && mesh.geometry.attributes.position.count <= 1500000) mesh.geometry = T.mergeVertices(mesh.geometry, 1e-5);
  }
  // 有些软件从第 1 帧开始记录，或从负数时间开始，统一从 0 起算。
  for (const clip of object.animations) { const start = Math.min(...clip.tracks.map((track) => track.times[0])); if (start && start < Infinity) { clip.tracks.forEach((track) => track.shift(-start)); clip.resetDuration(); } }
  return { object, animations: object.animations, unit: object.userData.unitScaleFactor || 1, collision: hidden.length };
}

async function parse(main, files) {
  const kind = extension(main.name), pool = fileManager(files), facts = { kind, file: main.name, family: kind === 'fbx' ? 'fbx' : 'gltf', missing: pool.missing };
  try {
    if (kind === 'stl') {
      const geometry = new T.STLLoader().parse(await main.arrayBuffer());
      return { ...facts, object: new T.Mesh(geometry, new T.MeshStandardMaterial({ color: 0x9fb4c4, roughness: .55, side: T.DoubleSide, vertexColors: Boolean(geometry.attributes.color) })), animations: [] };
    }
    if (kind === 'obj') {
      const source = await main.text(), loader = new T.OBJLoader(pool.manager), library = /^mtllib\s+(.+)$/m.exec(source)?.[1].trim();
      if (library) {
        const wanted = library.split(/[\\/]/).pop().toLowerCase(), file = files.find((f) => f.name.toLowerCase() === wanted) || files.find((f) => extension(f.name) === 'mtl');
        if (file) { const wait = settled(pool.manager), materials = new T.MTLLoader(pool.manager).parse(await file.text(), ''); materials.preload(); loader.setMaterials(materials); const object = loader.parse(source); await wait; return { ...facts, object, animations: [], noNormals: !/^vn\s/m.test(source) }; }
        pool.missing.add(library.split(/[\\/]/).pop());
      }
      return { ...facts, object: loader.parse(source), animations: [], noNormals: !/^vn\s/m.test(source) };
    }
    if (kind === 'fbx') return { ...facts, ...await parseFbx(main, pool) };
    const draco = new T.DRACOLoader().setDecoderPath(app.dataset.draco).setDecoderConfig({ type: 'js' }), loader = new T.GLTFLoader(pool.manager).setDRACOLoader(draco).setMeshoptDecoder(T.MeshoptDecoder);
    try {
      const gltf = await loader.parseAsync(kind === 'glb' ? await main.arrayBuffer() : await main.text(), '');
      const primitives = (gltf.parser.json.meshes || []).flatMap((m) => m.primitives);
      const object = gltf.scene || gltf.scenes[0];
      // 只有动画的 glTF 没有标明哪些节点是骨骼，按动画控制的节点认。
      if (!primitives.length) for (const clip of gltf.animations) for (const track of clip.tracks) { const node = T.PropertyBinding.findNode(object, T.PropertyBinding.parseTrackName(track.name).nodeName); if (node) node.isBone = true; }
      return { ...facts, unit: 100, object, animations: gltf.animations, noNormals: primitives.some((p) => (p.mode ?? 4) >= 4 && p.attributes.NORMAL === undefined) };
    } finally { draco.dispose(); }
  } catch (error) { error.file = main.name; error.missing = [...pool.missing]; throw error;
  } finally { setTimeout(pool.release, 30000); }
}
function inspect(m) {
  const s = { triangles: 0, vertices: 0, meshes: 0, bones: 0, noUv: 0, noUv2: 0, materials: new Set(), textures: new Set() };
  m.object.traverse((node) => {
    if (node.isBone) s.bones++;
    // 文件自带的灯光亮度和预览场景对不上，会照得过曝，不使用。
    if (node.isLight) node.layers.disableAll();
    if (!node.isMesh) return;
    const g = node.geometry, copies = node.isInstancedMesh ? node.count : 1, points = g.attributes.position?.count || 0;
    s.meshes++; s.vertices += points * copies; s.triangles += Math.floor((g.index ? g.index.count : points) / 3) * copies;
    if (!g.attributes.uv) s.noUv++; if (!g.attributes.uv1) s.noUv2++;
    for (const material of [node.material].flat()) { s.materials.add(material); for (const value of Object.values(material)) if (value?.isTexture && value.image) s.textures.add(value.source || value); }
  });
  s.images = [...s.textures].map((x) => x.data || x.image).filter((i) => i?.width);
  return s;
}
function release(m) {
  m.mixer.stopAllAction(); scene.remove(m.root); if (m.bones) { scene.remove(m.bones); m.bones.dispose(); }
  m.object.traverse((node) => { if (!node.isMesh) return; node.geometry.dispose(); node.skeleton?.dispose(); for (const material of [m.materials.get(node) || node.material].flat()) { for (const v of Object.values(material)) if (v?.isTexture) v.dispose(); material.dispose(); } });
  m.extra.forEach((x) => x.dispose());
}
function setMode(next) {
  mode = next; $$('[data-mode]').forEach((b) => { b.classList.toggle('on', b.dataset.mode === mode); b.setAttribute('aria-pressed', b.dataset.mode === mode); });
  if (!model) return;
  model.materials.forEach((material, node) => { node.material = mode === 'solid' ? material : model.extra[mode === 'wire' ? 0 : 1]; }); dirty = true;
}
// 动画名称常常是导出软件的默认值，这时用文件名更好认。
const plainName = (clip, file) => !clip.name || /^(mixamo\.com|unreal take|take 001|scene|armature\|mixamo\.com.*)$/i.test(clip.name) ? baseName(file) : clip.name;
const usable = (m) => m.animations.filter((clip) => clip.tracks.length);
const ownClips = (m) => usable(m).map((clip) => ({ clip, name: plainName(clip, m.file || '') }));
// 把另一个文件的动画套到模型上：骨骼名称至少对上一半，只保留对得上的部分。
function borrow(target, source) {
  if (target.family !== source.family) return [];
  const clips = usable(source), list = [];
  for (const clip of clips) {
    const found = new Map();
    for (const track of clip.tracks) { const { nodeName } = T.PropertyBinding.parseTrackName(track.name); if (!found.has(nodeName)) found.set(nodeName, Boolean(T.PropertyBinding.findNode(target.object, nodeName))); }
    if ([...found.values()].filter(Boolean).length * 2 < found.size) continue;
    const tracks = clip.tracks.filter((track) => found.get(T.PropertyBinding.parseTrackName(track.name).nodeName)), file = baseName(source.file), name = plainName(clip, source.file);
    list.push({ clip: new T.AnimationClip(clip.name, clip.duration, tracks), name: clips.length > 1 && name !== file ? file + ' · ' + name : file });
  }
  return list;
}
const seconds = (n) => n.toFixed(2);
function showTime() {
  const { action } = model, { duration } = action.getClip();
  if (document.activeElement !== anim.time || playing) anim.time.value = action.time;
  anim.clock.textContent = seconds(action.time) + ' / ' + seconds(duration) + ' ' + t.seconds;
}
function setPlaying(on) {
  playing = on; anim.play.classList.toggle('on', on); anim.play.setAttribute('aria-label', on ? t.pause : t.play); anim.play.title = on ? t.pause : t.play;
}
function pose(time) { model.action.time = time; model.mixer.update(0); showTime(); dirty = true; }
function setClip(index, time = 0) {
  const { clip } = model.clips[index];
  model.mixer.stopAllAction(); model.action = model.mixer.clipAction(clip).reset().play(); model.clip = index;
  anim.clip.value = index; anim.time.max = clip.duration; anim.time.disabled = anim.play.disabled = !clip.duration; pose(time);
}
function listClips(select = 0) {
  const { clips } = model;
  anim.bar.hidden = !clips.length;
  anim.clip.replaceChildren(...clips.map(({ name }, i) => el('option', { value: i }, name)));
  if (clips.length) { setClip(select); setPlaying(!calm); }
}
// 骨架画在模型前面，关节用圆点标出。
function makeBones(object) {
  const lines = new T.SkeletonHelper(object), dots = new T.Points(lines.geometry, new T.PointsMaterial({ color: 0xffd166, size: 5, sizeAttenuation: false, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
  lines.setColors(new T.Color(0x5ee0d8), new T.Color(0xffd166)); lines.frustumCulled = dots.frustumCulled = false; lines.renderOrder = 1; dots.renderOrder = 2; lines.add(dots);
  const dispose = lines.dispose.bind(lines); lines.dispose = () => { dots.material.dispose(); dispose(); };
  return lines;
}
function bounds() {
  if (model.stats.triangles) return new T.Box3().setFromObject(model.root, true);
  const box = new T.Box3(), point = new T.Vector3();
  model.object.traverse((node) => { if (node.isBone) box.expandByPoint(point.setFromMatrixPosition(node.matrixWorld)); });
  return box;
}
// 按朝上轴摆正，再把模型缩放到统一大小，方便查看；统计尺寸用原始数值。
function place() {
  const { root, object, action } = model, time = action?.time;
  // 有网格时按静止姿势量尺寸；只有骨架的文件，静止姿势可能是空的，按动画姿势量。
  if (action && model.stats.triangles) model.mixer.stopAllAction();
  root.scale.setScalar(1); root.position.set(0, 0, 0); root.rotation.x = toggle.zup.checked ? -Math.PI / 2 : 0; root.updateMatrixWorld(true);
  const box = bounds(), size = box.getSize(new T.Vector3()), center = box.getCenter(new T.Vector3()), scale = 2 / (Math.max(size.x, size.y, size.z) || 1);
  root.scale.setScalar(scale); root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale); model.size = size;
  const height = size.y * scale, radius = Math.max(.6, size.length() * scale / 2), distance = radius / Math.sin(20 * Math.PI / 180) / Math.min(1, camera.aspect);
  controls.target.set(0, height / 2, 0); camera.position.set(distance * .55, height / 2 + distance * .35, distance * .76); controls.minDistance = radius * .3; controls.maxDistance = distance * 4; camera.near = distance / 200; camera.far = distance * 20; camera.updateProjectionMatrix(); dirty = true;
  if (action && model.stats.triangles) setClip(model.clip, time);
}
const number = (n) => n.toLocaleString();
const round = (n) => n >= 100 ? Math.round(n).toLocaleString() : Number(n.toPrecision(3)).toString();
function report() {
  const { stats: s, size, kind } = model, metric = Boolean(model.unit), most = Math.max(size.x, size.y, size.z), dims = [size.x, size.z, size.y].map((v) => v < most * 1e-6 ? 0 : metric ? v * model.unit : v), largest = Math.max(0, ...s.images.map((i) => Math.max(i.width, i.height)));
  const put = (key, value) => { $(`[data-info=${key}]`).textContent = value; };
  put('triangles', number(s.triangles)); put('vertices', number(s.vertices)); put('size', dims.map(round).join(' × ') + ' ' + (metric ? 'cm' : t.units)); put('materials', number(s.materials.size));
  put('textures', s.images.length ? fill(t.textures, { n: s.images.length, size: largest }) : t.none); put('bones', s.bones ? number(s.bones) : t.none); put('animations', model.clips.length ? fill(t.animations, { n: model.clips.length }) : t.none);
  const notes = [], add = (key, values = {}, info) => notes.push([key, values, info]);
  if (!s.triangles) add('bonesOnly', {}, true);
  if (model.missing.size) add('missing', { names: [...model.missing].slice(0, 5).join(t.comma) + (model.missing.size > 5 ? ' …' : '') });
  if (kind === 'stl') add('stl');
  if (model.noNormals) add('noNormals');
  if (kind !== 'stl' && s.noUv) add('noUv', { n: s.noUv, all: s.meshes }); else if (kind !== 'stl' && s.noUv2 && !s.bones) add('noUv2');
  const odd = s.images.filter((i) => [i.width, i.height].some((v) => v & (v - 1))).length;
  if (odd) add('notPower', { n: odd });
  if (largest > 4096) add('largeTexture', { size: largest });
  if (metric && (Math.max(...dims) < 1 || Math.max(...dims) > 100000)) add('scale');
  if (!metric) add('noUnit', {}, true);
  if (model.collision) add('collision', { n: model.collision }, true);
  if (s.triangles > 500000) add('dense', {}, true);
  if (!notes.length) add('good', {}, true);
  $('[data-checks]').replaceChildren(...notes.map(([key, values, info]) => el('div', { className: 'note' + (info ? '' : ' w') }, el('b', {}, t.checks[key][0]), el('br'), fill(t.checks[key][1], values))));
}
function display(next, clips, name, bytes) {
  if (model) release(model);
  const root = new T.Group(); root.add(next.object);
  model = { ...next, clips, root, materials: new Map(), extra: [new T.MeshBasicMaterial({ color: 0x5ee0d8, wireframe: true, transparent: true, opacity: .55 }), new T.MeshNormalMaterial({ side: T.DoubleSide })], mixer: new T.AnimationMixer(next.object) };
  next.object.traverse((node) => { if (node.isMesh) model.materials.set(node, node.material); if (node.isSkinnedMesh) node.frustumCulled = false; });
  scene.add(root);
  if (next.stats.bones) { model.bones = makeBones(next.object); scene.add(model.bones); if (!next.stats.triangles) toggle.bones.checked = true; model.bones.visible = toggle.bones.checked; }
  $('[data-bones-row]').hidden = !next.stats.bones; toggle.zup.checked = next.kind === 'stl';
  if (!grid) { grid = new T.GridHelper(6, 24, 0x4a5560, 0x2a3038); scene.add(grid); } grid.visible = toggle.grid.checked;
  listClips(); place(); report(); setMode(mode);
  $('[data-name]').textContent = model.name = name; $('[data-bytes]').textContent = bytes ? formatSize(bytes) : '';
  app.classList.remove('blank'); $('[data-shot]').disabled = false; resize();
}
// make 返回一组解析好的文件：第一个有网格的作为模型，其余的只取动画。
async function show(name, bytes, make) {
  const id = ++loading, broken = [];
  say(t.loading);
  try {
    await start();
    const all = await make(broken);
    if (id !== loading) return;
    all.forEach((m) => { m.stats = inspect(m); });
    let main = all.find((m) => m.stats.triangles);
    const names = (list) => list.map((m) => m.file).join(t.comma), failed = [], notes = [], unread = () => broken.length && fill(t.errors.model, { name: broken.join(t.comma) }), tell = (...parts) => { const text = parts.filter(Boolean).join(' '); say(text, Boolean(text)); };
    const add = (target, sources) => sources.flatMap((m) => { const list = borrow(target, m); if (!list.length) failed.push(m); return list; });
    if (!main && model?.stats.triangles && all.some((m) => usable(m).length)) {
      const added = add(model, all.filter((m) => usable(m).length)), same = (a, b) => a.name === b.name && a.clip.duration === b.clip.duration && a.clip.tracks.length === b.clip.tracks.length;
      // 同一个动画再次拖入时替换原来的。
      if (added.length) { model.clips = [...model.clips.filter((old) => !added.some((one) => same(old, one))), ...added]; listClips(model.clips.length - added.length); report(); return tell(unread(), failed.length && fill(t.errors.mismatch, { names: names(failed) })); }
      failed.length = 0; notes.push('alone');
    }
    main ||= all.find((m) => m.stats.bones);
    if (!main) throw new Error('empty');
    const rest = all.filter((m) => m !== main), extra = rest.filter((m) => m.stats.triangles && !usable(m).length), clips = [...ownClips(main), ...add(main, rest.filter((m) => usable(m).length))];
    // 先拖动画、后拖模型时，把正在看的动画接过来。
    if (main.stats.triangles && model && !model.stats.triangles) clips.push(...borrow(main, model));
    display(main, clips, main.file || name, bytes);
    tell(unread(), notes.length && t.errors.alone, failed.length && fill(t.errors.mismatch, { names: names(failed) }), extra.length && fill(t.errors.extra, { names: names(extra) }));
  } catch (error) {
    if (id !== loading) return;
    const text = String(error?.message || '');
    say(t.errors[text] || (error?.missing?.length ? fill(t.checks.missing[1], { names: error.missing.slice(0, 5).join(t.comma) }) : /KTX2|basisu/i.test(text) ? t.errors.ktx2 : fill(t.errors.model, { name: error?.file || name })), true);
  }
}
onFiles($('.stage'), $('[data-input]'), $$('[data-open]'), (files) => {
  const of = (...kinds) => kinds.flatMap((k) => files.filter((f) => extension(f.name) === k)), rigs = of('glb', 'gltf', 'fbx'), main = rigs.length ? rigs : of('obj', 'stl').slice(0, 1);
  if (!main.length) return say(t.errors.type, true);
  show(main[0].name, files.reduce((n, f) => n + f.size, 0), async (broken) => {
    const list = []; let first;
    // 有一个打不开时，其余的照常显示。
    for (const file of main) try { list.push(await parse(file, files)); } catch (error) { first ||= error; broken.push(file.name); }
    if (!list.length) throw first;
    return list;
  });
});
$('[data-sample]').addEventListener('click', () => show(t.sampleName, 0, async () => [{ kind: 'sample', unit: 100, missing: new Set(), animations: [], object: new T.Mesh(new T.TorusKnotGeometry(.4, .13, 200, 32), new T.MeshStandardMaterial({ color: 0x3fc9c0, roughness: .28, metalness: .35 })) }]));
$$('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
toggle.grid.addEventListener('change', () => { if (grid) grid.visible = toggle.grid.checked; dirty = true; });
toggle.zup.addEventListener('change', () => { if (model) { place(); report(); } });
toggle.bones.addEventListener('change', () => { if (model?.bones) model.bones.visible = toggle.bones.checked; dirty = true; });
anim.play.addEventListener('click', () => setPlaying(!playing));
anim.clip.addEventListener('change', () => setClip(Number(anim.clip.value)));
anim.time.addEventListener('input', () => { setPlaying(false); pose(Number(anim.time.value)); });
$('[data-shot]').addEventListener('click', () => { renderer.render(scene, camera); canvas.toBlob((blob) => blob ? download(blob, baseName(model.name) + '.png') : say(t.errors.other, true), 'image/png'); });
