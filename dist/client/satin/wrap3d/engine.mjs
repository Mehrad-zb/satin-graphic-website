// Satin 3D vehicle engine — shared by the home hero (themes/ice.mjs), the home "Try it in 3D" section and the 3D Studio.
// Models come from Satin Wrap Studio: a gzip'd binary buffer (uint16 quantized positions between meta.min/max, indices) +
// a meta object {min, max, parts:[{name, role, nv, nt, pos, idx, i32, panels:[[start, count, zone, trim?]]}]}.
// Files: /satin/wrap3d/models/<key>.m3d (+ meta in meta.json / models.json) or a single <key>.satin3d
// (b"SAT3D1\n" + uint32 LE json length + JSON {key, name, kind, meta, thumb} + gzip buffer). Object space: x = width, y = up, z = length, front = +z.
export const BASE = '/satin/wrap3d/';
let threeP = null;
export function loadThree() {
  return threeP || (threeP = Promise.all([import('/studio/vendor/three/three.module.min.js'), import('/studio/vendor/three/OrbitControls.js'), import('/studio/vendor/three/RoomEnvironment.js')])
    .then(([THREE, {OrbitControls}, {RoomEnvironment}]) => ({THREE, OrbitControls, RoomEnvironment})));
}

const gunzip = async b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const isGz = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b; };

/* parse a .satin3d file (ArrayBuffer) -> {info:{key,name,kind,meta,thumb}, gz:ArrayBuffer} */
export function parseSatin3d(b) {
  const head = new TextDecoder().decode(new Uint8Array(b, 0, 7));
  if (head !== 'SAT3D1\n') throw Error('not a .satin3d file');
  const n = new DataView(b).getUint32(7, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 11, n)));
  return {info, gz: b.slice(11 + n)};
}

/* fetch a model: entry = {key, file?, meta?} ; returns {buf (raw), meta} */
export async function fetchModel(entry) {
  const url = entry.file ? (entry.file.startsWith('/') ? entry.file : BASE + entry.file) : BASE + 'models/' + entry.key + '.m3d';
  let b = await fetch(url).then(r => { if (!r.ok) throw Error('model ' + r.status); return r.arrayBuffer(); });
  let meta = entry.meta;
  if (/\.satin3d(\?|$)/.test(url)) { const p = parseSatin3d(b); meta = meta || p.info.meta; b = p.gz; }
  if (isGz(b)) b = await gunzip(b);
  if (!meta) throw Error('model meta missing');
  return {buf: b, meta};
}

/* materials for everything that is not paint */
export function materials(THREE) {
  const P = o => new THREE.MeshPhysicalMaterial(Object.assign({side: THREE.DoubleSide, envMapIntensity: .75}, o));
  const ROLE = {rubber: P({color: 0x151517, roughness: .92}), black: P({color: 0x18191b, roughness: .55}), interior: P({color: 0x1e1f22, roughness: .8}),
    chrome: P({color: 0xffffff, metalness: 1, roughness: .06}), silver: P({color: 0xb9bdc2, metalness: .85, roughness: .3}), light_grey: P({color: 0xcfd1d4, roughness: .5}),
    wheel: P({color: 0xc9ccd1, metalness: .6, roughness: .3, clearcoat: .6, clearcoatRoughness: .15}), rim: P({color: 0xc9ccd1, metalness: .6, roughness: .3, clearcoat: .6})};
  const LENS = {lens_clear: [0xdfe6ec, .35, 0], lens_red: [0xa0141a, .85, 0x2a0000], lens_orange: [0xd9740f, .85, 0x1a0800], lens_yellow: [0xe8c63a, .8, 0x151000], red_light: [0x9c1014, 1, 0x200000]};
  // tinted but see-through glass with strong reflections, so windows still read on black finishes
  const glass = P({color: 0x3a4652, roughness: .02, metalness: 0, transparent: true, opacity: .42, depthWrite: false, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: .02});
  const lens = {}; for (const [k, [c, o, e]] of Object.entries(LENS)) lens[k] = P({color: c, roughness: .08, metalness: .1, transparent: o < 1, opacity: o, emissive: e, depthWrite: o >= 1});
  return {P, ROLE, lens, glass};
}

/* build a THREE.Group; paint parts use paintMat (trim panels keep chrome / black) */
export function buildModel(THREE, {buf, meta}, mats, paintMat) {
  const mn = meta.min, mx = meta.max, s = [0, 1, 2].map(i => (mx[i] - mn[i]) / 65535), g = new THREE.Group();
  for (const p of meta.parts) {
    const q = new Uint16Array(buf, p.pos, p.nv * 3), pos = new Float32Array(p.nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = mn[i % 3] + q[i] * s[i % 3];
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute((p.i32 ? new Uint32Array(buf, p.idx, p.nt * 3) : new Uint16Array(buf, p.idx, p.nt * 3)).slice(), 1)); geo.computeVertexNormals();
    let mesh;
    if (p.role === 'paint') {
      mesh = new THREE.Mesh(geo, [paintMat, mats.ROLE.chrome, mats.ROLE.black]); geo.clearGroups();
      let cs = -1, cn = 0, cm = -1; const flush = () => { if (cn) geo.addGroup(cs * 3, cn * 3, cm); };
      for (const [st, n, , trim] of p.panels || [[0, p.nt]]) { const mi = trim === 'chrome' ? 1 : trim ? 2 : 0; if (mi === cm && st === cs + cn) { cn += n; continue; } flush(); cs = st; cn = n; cm = mi; }
      flush();
    } else if (p.role === 'glass') { mesh = new THREE.Mesh(geo, mats.glass); mesh.renderOrder = 3; }
    else if (mats.lens[p.role]) { mesh = new THREE.Mesh(geo, mats.lens[p.role]); mesh.renderOrder = 2; }
    else mesh = new THREE.Mesh(geo, mats.ROLE[p.role] || mats.ROLE.black);
    g.add(mesh);
  }
  return {g, size: new THREE.Vector3(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]), min: mn, max: mx};
}

/* soft round contact shadow */
export function contactShadow(THREE, strength = .45) {
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const g = sc.getContext('2d'), gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, `rgba(0,0,0,${strength})`); gr.addColorStop(.6, `rgba(0,0,0,${strength * .4})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; m.position.y = .3; return m;
}

/* the published model list (admin › 3D models writes models.json; meta.json is the fallback for the first nine) */
let listP = null;
export function modelList() {
  return listP || (listP = fetch(BASE + 'models.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : Promise.reject())
    .catch(() => fetch(BASE + 'meta.json').then(r => r.json()).then(m => ({models: Object.entries(m).map(([key, v]) => ({key, name: v.name, kind: v.kind, enabled: true, meta: v.meta, layout: v.layout}))}))));
}
