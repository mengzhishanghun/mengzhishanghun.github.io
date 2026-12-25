import { baseName, formatSize } from 'tools/lib';
import { $, $$, download, el, fill, onFiles, say, t } from 'tools/page';

const app = $('.app'), view = $('.view'), canvas = $('canvas', view), toggle = { spin: $('[data-spin]'), grid: $('[data-grid]'), zup: $('[data-zup]'), play: $('[data-play]') };
let T = null, renderer, scene, camera, controls, grid, clock, model = null, mode = 'solid', dirty = true, loading = 0;

async function start() {
  if (renderer) return;
  T ||= await import('tools/three');
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (_) { throw new Error('webgl'); }
  renderer.toneMapping = T.ACESFilmicToneMapping;
  scene = new T.Scene(); camera = new T.PerspectiveCamera(40, 1, .01, 100); clock = new T.Clock();
  const maker = new T.PMREMGenerator(renderer); scene.environment = maker.fromScene(new T.RoomEnvironment(), .04).texture; maker.dispose();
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
  if (model?.mixer && toggle.play.checked) { model.mixer.update(step); dirty = true; }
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
// 等 OBJ 贴图读完，失败的也算结束。
const settled = (manager) => new Promise((done) => { let quiet = setTimeout(done, 50); manager.onStart = () => clearTimeout(quiet); manager.onLoad = () => { clearTimeout(quiet); quiet = setTimeout(done, 20); }; setTimeout(done, 20000); });

async function parse(main, files) {
  const kind = extension(main.name), pool = fileManager(files), facts = { kind, missing: pool.missing };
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
    const draco = new T.DRACOLoader().setDecoderPath(app.dataset.draco).setDecoderConfig({ type: 'js' }), loader = new T.GLTFLoader(pool.manager).setDRACOLoader(draco).setMeshoptDecoder(T.MeshoptDecoder);
    try {
      const gltf = await loader.parseAsync(kind === 'glb' ? await main.arrayBuffer() : await main.text(), '');
      const primitives = (gltf.parser.json.meshes || []).flatMap((m) => m.primitives);
      return { ...facts, object: gltf.scene || gltf.scenes[0], animations: gltf.animations, noNormals: primitives.some((p) => (p.mode ?? 4) >= 4 && p.attributes.NORMAL === undefined) };
    } finally { draco.dispose(); }
  } finally { setTimeout(pool.release, 30000); }
}
function inspect(m) {
  const s = { triangles: 0, vertices: 0, meshes: 0, noUv: 0, noUv2: 0, materials: new Set(), textures: new Set() };
  m.object.traverse((node) => {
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
  scene.remove(m.root);
  m.object.traverse((node) => { if (!node.isMesh) return; node.geometry.dispose(); for (const material of [m.materials.get(node) || node.material].flat()) { for (const v of Object.values(material)) if (v?.isTexture) v.dispose(); material.dispose(); } });
  m.extra.forEach((x) => x.dispose());
}
function setMode(next) {
  mode = next; $$('[data-mode]').forEach((b) => { b.classList.toggle('on', b.dataset.mode === mode); b.setAttribute('aria-pressed', b.dataset.mode === mode); });
  if (!model) return;
  model.materials.forEach((material, node) => { node.material = mode === 'solid' ? material : model.extra[mode === 'wire' ? 0 : 1]; }); dirty = true;
}
// 按朝上轴摆正，再把模型缩放到统一大小，方便查看；统计尺寸用原始数值。
function place() {
  const { root, object } = model;
  object.rotation.x = 0; root.scale.setScalar(1); root.position.set(0, 0, 0); root.rotation.x = toggle.zup.checked ? -Math.PI / 2 : 0; object.rotation.copy(model.rotation); root.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(root, true), size = box.getSize(new T.Vector3()), center = box.getCenter(new T.Vector3()), scale = 2 / (Math.max(size.x, size.y, size.z) || 1);
  root.scale.setScalar(scale); root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale); model.size = size;
  const height = size.y * scale, radius = Math.max(.6, size.length() * scale / 2), distance = radius / Math.sin(20 * Math.PI / 180) / Math.min(1, camera.aspect);
  controls.target.set(0, height / 2, 0); camera.position.set(distance * .55, height / 2 + distance * .35, distance * .76); controls.minDistance = radius * .3; controls.maxDistance = distance * 4; camera.near = distance / 200; camera.far = distance * 20; camera.updateProjectionMatrix(); dirty = true;
}
const number = (n) => n.toLocaleString();
const round = (n) => n >= 100 ? Math.round(n).toLocaleString() : Number(n.toPrecision(3)).toString();
function report() {
  const { stats: s, size, kind } = model, metric = kind === 'glb' || kind === 'gltf' || kind === 'sample', most = Math.max(size.x, size.y, size.z), dims = [size.x, size.z, size.y].map((v) => v < most * 1e-6 ? 0 : metric ? v * 100 : v), largest = Math.max(0, ...s.images.map((i) => Math.max(i.width, i.height)));
  const put = (key, value) => { $(`[data-info=${key}]`).textContent = value; };
  put('triangles', number(s.triangles)); put('vertices', number(s.vertices)); put('size', dims.map(round).join(' × ') + ' ' + (metric ? 'cm' : t.units)); put('materials', number(s.materials.size));
  put('textures', s.images.length ? fill(t.textures, { n: s.images.length, size: largest }) : t.none); put('animations', model.animations.length ? fill(t.animations, { n: model.animations.length }) : t.none);
  const notes = [], add = (key, values = {}, info) => notes.push([key, values, info]);
  if (model.missing.size) add('missing', { names: [...model.missing].slice(0, 5).join(t.comma) + (model.missing.size > 5 ? ' …' : '') });
  if (kind === 'stl') add('stl');
  if (model.noNormals) add('noNormals');
  if (kind !== 'stl' && s.noUv) add('noUv', { n: s.noUv, all: s.meshes }); else if (kind !== 'stl' && s.noUv2) add('noUv2');
  const odd = s.images.filter((i) => [i.width, i.height].some((v) => v & (v - 1))).length;
  if (odd) add('notPower', { n: odd });
  if (largest > 4096) add('largeTexture', { size: largest });
  if (metric && (Math.max(...dims) < 1 || Math.max(...dims) > 100000)) add('scale');
  if (!metric) add('noUnit', {}, true);
  if (s.triangles > 500000) add('dense', {}, true);
  if (!notes.length) add('good', {}, true);
  $('[data-checks]').replaceChildren(...notes.map(([key, values, info]) => el('div', { className: 'note' + (info ? '' : ' w') }, el('b', {}, t.checks[key][0]), el('br'), fill(t.checks[key][1], values))));
}
async function show(name, bytes, make) {
  const id = ++loading;
  say(t.loading);
  try {
    await start();
    const next = await make(), stats = inspect(next);
    if (id !== loading) return;
    if (!stats.triangles) throw new Error('empty');
    if (model) release(model);
    const root = new T.Group(); root.add(next.object);
    model = { ...next, stats, root, rotation: next.object.rotation.clone(), materials: new Map(), extra: [new T.MeshBasicMaterial({ color: 0x5ee0d8, wireframe: true, transparent: true, opacity: .55 }), new T.MeshNormalMaterial({ side: T.DoubleSide })] };
    next.object.traverse((node) => { if (node.isMesh) model.materials.set(node, node.material); });
    if (next.animations.length) { model.mixer = new T.AnimationMixer(next.object); model.mixer.clipAction(next.animations[0]).play(); }
    scene.add(root); toggle.zup.checked = next.kind === 'stl'; $('[data-play-row]').hidden = !model.mixer;
    if (!grid) { grid = new T.GridHelper(6, 24, 0x4a5560, 0x2a3038); scene.add(grid); } grid.visible = toggle.grid.checked;
    place(); report(); setMode(mode);
    $('[data-name]').textContent = model.name = name; $('[data-bytes]').textContent = bytes ? formatSize(bytes) : '';
    app.classList.remove('blank'); $('[data-shot]').disabled = false; say(''); resize();
  } catch (error) {
    if (id !== loading) return;
    const text = String(error?.message || '');
    say(t.errors[text] || (/KTX2|basisu/i.test(text) ? t.errors.ktx2 : fill(t.errors.model, { name })), true);
  }
}
onFiles($('.stage'), $('[data-input]'), $$('[data-open]'), (files) => {
  const main = ['glb', 'gltf', 'obj', 'stl'].map((k) => files.find((f) => extension(f.name) === k)).find(Boolean);
  if (!main) return say(files.some((f) => extension(f.name) === 'fbx') ? t.errors.fbx : t.errors.type, true);
  show(main.name, files.reduce((n, f) => n + f.size, 0), () => parse(main, files));
});
$('[data-sample]').addEventListener('click', () => show(t.sampleName, 0, async () => ({ kind: 'sample', missing: new Set(), animations: [], object: new T.Mesh(new T.TorusKnotGeometry(.4, .13, 200, 32), new T.MeshStandardMaterial({ color: 0x3fc9c0, roughness: .28, metalness: .35 })) })));
$$('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
toggle.grid.addEventListener('change', () => { if (grid) grid.visible = toggle.grid.checked; dirty = true; });
toggle.zup.addEventListener('change', () => { if (model) { place(); report(); } });
$('[data-shot]').addEventListener('click', () => { renderer.render(scene, camera); canvas.toBlob((blob) => blob ? download(blob, baseName(model.name) + '.png') : say(t.errors.other, true), 'image/png'); });
