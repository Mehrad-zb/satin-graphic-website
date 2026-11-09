// Design Studio — 3D garment preview for T-shirts, hoodies, polos and hats (three.js, self-hosted in /studio/vendor/three).
// Real garment models (Sketchfab, CC-BY / Standard licence — credits in /studio/models/CREDITS.txt) are converted by
// tools/garment3d/prep.py into small .g3d files: one mesh in inches, facing +z, standing on y = 0.
// The customer's artwork for each side (front / back; hats front only) is projected onto the cloth like a
// print: a box in front of the print area, the picture shown on the surfaces facing that way. No UV map is needed, so any
// garment model works. Same API as shirt3d.mjs: update({colour, art: {front, back}}), setBackground,
// snapshot, resetView, dispose.
import * as THREE from './vendor/three/three.module.min.js';
import {OrbitControls} from './vendor/three/OrbitControls.js';
import {RoomEnvironment} from './vendor/three/RoomEnvironment.js';

/* per model: where each print area sits (inches). top = top edge of the print, y measured from the hem.
   size = default print area when the designer does not say. */
// Models are scaled so a 12-inch print covers about half of the body's width, like the flat photos of the 2D studio;
// 1 model unit = 1 print inch. top = top edge of the print area (y from the hem).
export const GARMENTS = {
  vneck: {file: 'vneck.g3dz', label: 'V-neck T-shirt', front: {top: 36.5, size: [12, 16]}, back: {top: 41.0, size: [12, 16]}},
  tshirt: {file: 'tshirt.g3dz', label: 'T-shirt', credit: 'Tabbuso', front: {top: 39.3, size: [12, 16]}, back: {top: 41.3, size: [12, 16]}},
  // polo: the front is a small left-chest logo (the design is trimmed to its edges), the back a large print
  polo: {file: 'polo.g3dz', label: 'Polo', front: {top: 39.8, x: 5.5, size: [4, 4], trim: true}, back: {top: 43.2, size: [11, 13]}},
  hoodie: {file: 'hoodie.g3dz', label: 'Hoodie', credit: 'yogaminggames', front: {top: 36.5, size: [12, 12]}, back: {top: 30.0, size: [12, 14]}},
  sweatshirt: {file: 'sweatshirt.g3dz', label: 'Sweatshirt', credit: 'hasar', front: {top: 48.6, size: [12, 14]}, back: {top: 51.6, size: [12, 14]}},
  cap: {file: 'cap.g3dz', label: 'Cap', credit: 'markdo', cam: 'hat', single: true, front: {top: 3.75, size: [4.5, 2.25], trim: true}},
  beanie: {file: 'beanie.g3dz', label: 'Beanie', credit: 'StubbornFunkyDonkey', cam: 'hat', single: true, front: {top: 5.2, size: [4, 2.2], trim: true}},
  // kinds that only exist as their own models (Admin › Apparel products); the file is the fallback shape
  tank: {file: 'tshirt.g3dz', label: 'Tank top', front: {top: 36, size: [10, 14]}, back: {top: 38, size: [10, 14]}},
  joggers: {file: 'sweatshirt.g3dz', label: 'Joggers', single: true, front: {top: 36, x: 6, size: [4, 4], trim: true}},
  bucket: {file: 'cap.g3dz', label: 'Bucket hat', cam: 'hat', single: true, front: {top: 3.4, size: [4.5, 2], trim: true}}
};
/** which model shows a product: garment category + product name */
export function garmentFor(category, name = '') {
  const n = String(name).toLowerCase();
  if (category === 'hats') return /beanie|knit|toque|cuff/.test(n) ? 'beanie' : 'cap';
  if (category === 'hoodies' || /hood/.test(n)) return 'hoodie';
  if (category === 'polos' || /polo/.test(n)) return 'polo';
  if (category === 'sweatshirts' || category === 'long-sleeves' || /sweatshirt/.test(n)) return 'sweatshirt';
  if (category === 't-shirts') return /v-neck|\bv\b|cvc v/.test(n) ? 'vneck' : 'tshirt';
  return null;
}

// a garment's own model from inkdin (.glb, also quantized meshes): every mesh merged into one geometry, y-up, front +z,
// put on the floor (y = 0) and centred; fitH scales it to that height in inches (the print areas of the garment kind)
function parseGLB(b, fitH, rot = 0, k = 0) {
  const dv = new DataView(b); if (dv.getUint32(0, true) !== 0x46546C67) throw Error('not a GLB file');
  let o = 12, json = null, bin = null;
  while (o < b.byteLength) { const len = dv.getUint32(o, true), type = dv.getUint32(o + 4, true); if (type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(b, o + 8, len))); else if (type === 0x004E4942) bin = o + 8; o += 8 + len; }
  if (!json || bin == null) throw Error('GLB without data');
  if ((json.extensionsRequired || []).some(e => /draco|meshopt/i.test(e))) throw Error('compressed GLB is not supported');
  const SZ = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}, N = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4};
  const read = i => { const a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = N[a.type], cs = SZ[a.componentType], st = bv.byteStride || n * cs, base = bin + (bv.byteOffset || 0) + (a.byteOffset || 0), out = new Float32Array(a.count * n);
    const get = {5120: (p) => dv.getInt8(p), 5121: (p) => dv.getUint8(p), 5122: (p) => dv.getInt16(p, true), 5123: (p) => dv.getUint16(p, true), 5125: (p) => dv.getUint32(p, true), 5126: (p) => dv.getFloat32(p, true)}[a.componentType];
    const nm = a.normalized ? {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}[a.componentType] || 1 : 1;
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { let v = get(base + k * st + c * cs); if (nm !== 1) v = Math.max(v / nm, -1); out[k * n + c] = v; }
    return out; };
  const pos = [], nor = [], uv = [], idx = [], groups = []; let nv = 0, hasN = true;
  const M = new THREE.Matrix4();
  const walk = (ni, parent) => { const nd = json.nodes[ni], m = new THREE.Matrix4();
    if (nd.matrix) m.fromArray(nd.matrix); else m.compose(new THREE.Vector3(...(nd.translation || [0, 0, 0])), new THREE.Quaternion(...(nd.rotation || [0, 0, 0, 1])), new THREE.Vector3(...(nd.scale || [1, 1, 1])));
    const w = parent.clone().multiply(m);
    if (nd.mesh != null) for (const pr of json.meshes[nd.mesh].primitives) {
      if (pr.mode != null && pr.mode !== 4) continue; const P = read(pr.attributes.POSITION), v = new THREE.Vector3();
      for (let k = 0; k < P.length; k += 3) { v.set(P[k], P[k + 1], P[k + 2]).applyMatrix4(w); pos.push(v.x, v.y, v.z); }
      if (pr.attributes.NORMAL != null) { const Nn = read(pr.attributes.NORMAL), nm = new THREE.Matrix3().getNormalMatrix(w); for (let k = 0; k < Nn.length; k += 3) { v.set(Nn[k], Nn[k + 1], Nn[k + 2]).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); } } else hasN = false;
      { const cnt = P.length / 3; if (pr.attributes.TEXCOORD_0 != null) { const T = read(pr.attributes.TEXCOORD_0); for (let k = 0; k < T.length; k++) uv.push(T[k]); } else for (let k = 0; k < cnt * 2; k++) uv.push(0); }
      const g0 = idx.length;
      const cnt = P.length / 3; if (pr.indices != null) { const I = read(pr.indices); for (let k = 0; k < I.length; k++) idx.push(I[k] + nv); } else for (let k = 0; k < cnt; k++) idx.push(nv + k);
      groups.push([g0, idx.length - g0, pr.material ?? -1]); nv += cnt; }
    for (const c of nd.children || []) walk(c, w); };
  for (const r of (json.scenes?.[json.scene || 0]?.nodes || json.nodes.map((n, i) => i))) walk(r, M);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (hasN && nor.length === pos.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx.length > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  if (uv.length === pos.length / 3 * 2) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // the fabric's own normal maps (cloth weave, seams): one material slot per glTF material
  const slots = [], slotOf = {}; groups.forEach(([st, n, mi]) => { if (!(mi in slotOf)) { slotOf[mi] = slots.length; slots.push(mi); } g.addGroup(st, n, slotOf[mi]); });
  g.userData.mats = slots.map(mi => { const m = json.materials?.[mi], nt = m?.normalTexture; if (!nt || !json.textures?.[nt.index]) return {normal: null};
    const im = json.images?.[json.textures[nt.index].source]; if (!im || im.bufferView == null) return {normal: null}; const bv = json.bufferViews[im.bufferView];
    const blob = new Blob([new Uint8Array(b, bin + (bv.byteOffset || 0), bv.byteLength)], {type: im.mimeType || 'image/png'});
    return {normal: createImageBitmap(blob).catch(() => null), scale: nt.scale ?? 1, xf: nt.extensions?.KHR_texture_transform || null}; });
  if (rot) g.rotateY(rot * Math.PI / 180); // models whose front is not +z (Admin › Apparel products › Turn)
  g.computeBoundingBox(); const bb = g.boundingBox.clone(); // a copy: scale / translate recompute g.boundingBox
  if (k) { // inkdin models: keep the file's x / z (its print areas are measured from there), 1 unit = 1 print inch, floor at y = 0
    g.scale(k, k, k); g.translate(0, -bb.min.y * k, 0); g.userData.off = -bb.min.y * k; g.userData.k = k;
  } else { const s = fitH ? fitH / Math.max(1e-6, bb.max.y - bb.min.y) : 1; g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.scale(s, s, s); Object.assign(g.userData, {off: -bb.min.y * s, offx: -(bb.min.x + bb.max.x) / 2 * s, k: 0, s}); }
  if (!g.getAttribute('normal')) g.computeVertexNormals(); g.computeBoundingBox(); return g;
}
export const KIND_HEIGHT = {tshirt: 44.78, vneck: 47.79, polo: 47.54, sweatshirt: 55.11, hoodie: 46.03, cap: 4.6, beanie: 9, tank: 44, joggers: 42, bucket: 4.2};

const GLB_CACHE = new Map();
export async function loadG3D(url, fitH = 0, rot = 0, unitK = 0) {
  if (/\.glb(\?|$)/i.test(url)) { const key = url + '|' + fitH + '|' + rot + '|' + unitK; if (!GLB_CACHE.has(key)) GLB_CACHE.set(key, fetch(url).then(r => { if (!r.ok) throw Error('model ' + r.status); return r.arrayBuffer(); }).then(b => parseGLB(b, fitH, rot, unitK))); return GLB_CACHE.get(key).then(g => { const c = g.clone(); c.userData = {...g.userData}; c.computeBoundingBox(); return c; }); }
  let b = await fetch(url).then(r => { if (!r.ok) throw Error('model ' + r.status); return r.arrayBuffer(); });
  if (/\.glb(\?|$)/i.test(url) || new DataView(b).getUint32(0, true) === 0x46546C67) return parseGLB(b, fitH, rot);
  if (new Uint8Array(b, 0, 2)[0] === 0x1f && new Uint8Array(b, 0, 2)[1] === 0x8b) // .g3dz = gzip (unless the server already unpacked it)
    b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const dv = new DataView(b); if (dv.getUint32(0, true) !== 0x31443347) throw Error('not a G3D file');
  const hl = dv.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, hl))); let o = 8 + hl;
  if (h.v === 2) { // v2: welded vertices, delta-coded positions (byte planes) and varint triangle indices; normals made here
    const n = h.verts, lo8 = new Uint8Array(b, o, n * 3), hi8 = new Uint8Array(b, o + n * 3, n * 3); o += n * 6;
    const pos = new Float32Array(n * 3), k = h.scale / 32767, acc = new Int16Array(3);
    for (let i = 0; i < n * 3; i++) { const d = (lo8[i] | (hi8[i] << 8)) << 16 >> 16, c = i % 3; acc[c] += d; pos[i] = acc[c] * k; }
    const src = new Uint8Array(b, o, h.idxBytes), idx = new Uint32Array(h.tris * 3); let p = 0, last = 0;
    for (let i = 0; i < idx.length; i++) { let v = 0, sh = 0, by; do { by = src[p++]; v += (by & 127) * 2 ** sh; sh += 7; } while (by & 128); last += (v % 2 ? -(v + 1) / 2 : v / 2); idx[i] = last; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals(); g.computeBoundingBox(); return g;
  }
  const q = new Int16Array(b, o, h.verts * 3); o += h.verts * 6; o += (4 - o % 4) % 4;
  const n8 = new Int8Array(b, o, h.verts * 4); o += h.verts * 4;
  const idx = new Uint32Array(b, o, h.tris * 3);
  const pos = new Float32Array(h.verts * 3), nor = new Float32Array(h.verts * 3), k = h.scale / 32767;
  for (let i = 0; i < h.verts; i++) { pos[i * 3] = q[i * 3] * k; pos[i * 3 + 1] = q[i * 3 + 1] * k; pos[i * 3 + 2] = q[i * 3 + 2] * k; nor[i * 3] = n8[i * 4] / 127; nor[i * 3 + 1] = n8[i * 4 + 1] / 127; nor[i * 3 + 2] = n8[i * 4 + 2] / 127; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingBox(); return g;
}

/* a fine knit bump so the cloth does not look like plastic */
function weave() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let i = 0; i < 128; i++) { const v = Math.sin(i * 1.6) * Math.sin(y * 1.6) * 18 + (Math.random() - .5) * 14; const p = (y * 128 + i) * 4; d.data[p] = 128 + v; d.data[p + 1] = 128 - v; d.data[p + 2] = 255; d.data[p + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); return t;
}

const SIDES = ['front', 'back'];
const trimCache = new WeakMap();
/** the picture cut to its non-transparent part (cached per image) */
function trimmed(img) {
  if (trimCache.has(img)) return trimCache.get(img);
  const W = img.width || img.naturalWidth, H = img.height || img.naturalHeight, k = Math.min(1, 600 / Math.max(W, H));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
  const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  let out = img;
  if (x1 >= 0) { const o = document.createElement('canvas'), sx = x0 / k, sy = y0 / k, sw = (x1 - x0 + 1) / k, sh = (y1 - y0 + 1) / k; o.width = Math.round(sw); o.height = Math.round(sh); o.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, o.width, o.height); out = o; }
  trimCache.set(img, out); return out;
}
/** box (centre, axes) of one print area on the model, in model inches */
function decalFrame(cfg, side, box, w, h) {
  const s = cfg[side]; if (!s) return null;
  const c = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  if (side === 'front' || side === 'back') {
    const f = side === 'front' ? 1 : -1, depth = box.max.z - box.min.z;
    c.set(side === 'front' ? (s.x || 0) : -(s.x || 0), s.top - h / 2, f * depth / 4); right.set(f, 0, 0); dir.set(0, 0, f);
    return {c, right, up, dir, d: depth / 2 + 2};
  }
  const f = side === 'left' ? 1 : -1; c.set(...s.at);
  if (s.axis === 'arm') { right.set(0, 0, -f); up.set(0, 1, 0); }
  else right.set(0, 0, -f);
  dir.set(f, 0, 0); c.x += f * 1.5;
  return {c, right, up, dir, d: 10};
}

/* inkdin print areas -> this file's units: k = inches per model unit, top / x of each area in inches */
export function inkScale(ink) { const f = ink?.front || ink?.back; return f ? f[0][0] / f[2][0] : 0; }
export function inkCfg(cfg, ink, k, off) {
  const out = {...cfg};
  for (const side of ['front', 'back']) { const a = ink?.[side]; if (!a) { if (side === 'back') delete out.back; continue; }
    const [inch, c, sz] = a; out[side] = {...(cfg[side] || {}), trim: false, top: (c[1] + sz[1] / 2) * k + off, x: side === 'back' ? -c[0] * k : c[0] * k, size: inch}; }
  if (!ink?.back) out.single = true;
  return out;
}
/** a flat front / back picture of a garment's own model for the 2D studio, and where its print area sits on it (fractions of
 *  the square picture). Same numbers as the 3D decals, so the 2D box and the 3D print match. */
const FLAT = new Map();
export const LIT = {key: 1.6, fill: .35, rim: .9, hemi: .65, env: .45, white: .7, light: .72, mid: .8, dark: .85};
export function flatView({url, rot = 0, ink, garment = 'tshirt', side = 'front', px = 1400, colour = ''}) {
  const key = [url, rot, side, px, colour].join('|'); if (FLAT.has(key)) return FLAT.get(key);
  const p = (async () => {
    const k = inkScale(ink), g = await loadG3D(url, KIND_HEIGHT[garment] || 44, rot, k), cfg = k ? inkCfg(GARMENTS[garment] || GARMENTS.tshirt, ink, k, g.userData.off) : (GARMENTS[garment] || GARMENTS.tshirt);
    const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, half = Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2 * 1.06;
    const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setSize(px, px, false); r.setPixelRatio(1);
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.setClearColor(0, 0);
    const sc = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    // studio light: soft key from the upper left, fill from the right, a little rim — folds read clearly on light and dark cloth
    const f = side === 'back' ? -1 : 1, col = new THREE.Color(colour || '#ffffff'), lum = col.r * .3 + col.g * .59 + col.b * .11;
    // product-photo light (as on inkdin): one strong key from the upper left, a cool rim behind, a weak fill — white cloth keeps
    // its folds, seams and buttons instead of turning flat white
    const key2 = new THREE.DirectionalLight(0xffffff, LIT.key); key2.position.set(-55 * f, 75, 80 * f);
    const fill = new THREE.DirectionalLight(0xffffff, LIT.fill); fill.position.set(50 * f, -25, 75 * f);
    const rimL = new THREE.DirectionalLight(0xdfe8ff, LIT.rim); rimL.position.set(62 * f, 38, -62 * f);
    sc.add(key2, fill, rimL, new THREE.HemisphereLight(0xffffff, 0xd5dce8, LIT.hemi));
    if (colour) { r.toneMapping = THREE.LinearToneMapping; r.toneMappingExposure = lum > .85 ? LIT.white : lum > .6 ? LIT.light : lum > .2 ? LIT.mid : LIT.dark; } // linear keeps the garment colour true (ACES washes dark colours out)
    const base = new THREE.MeshPhysicalMaterial({color: col, roughness: .9, envMapIntensity: LIT.env, sheen: colour && lum < .3 ? .6 : .3, sheenRoughness: .8, sheenColor: col.clone().lerp(new THREE.Color(0xffffff), .45), side: THREE.DoubleSide});
    let useMat = base;
    if (g.userData.mats?.length) { // the fabric texture of the model (knit / piqué / fleece) on every part
      useMat = await Promise.all(g.userData.mats.map(async info => { const m = base.clone(); const bmp = await info.normal?.catch?.(() => null);
        if (bmp) { const t = new THREE.Texture(bmp); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = r.capabilities.getMaxAnisotropy();
          if (info.xf) { if (info.xf.offset) t.offset.fromArray(info.xf.offset); if (info.xf.scale) t.repeat.fromArray(info.xf.scale); if (info.xf.rotation) t.rotation = info.xf.rotation; }
          t.needsUpdate = true; m.normalMap = t; m.normalScale.set(.7 * info.scale, .7 * info.scale); }
        return m; }));
    }
    sc.add(new THREE.Mesh(g, useMat));
    const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 2000); cam.position.set(cx, cy, f * 500); cam.lookAt(cx, cy, 0); r.render(sc, cam);
    const bl = await new Promise(res => r.domElement.toBlob(res, 'image/webp', .94)), url2 = bl ? URL.createObjectURL(bl) : r.domElement.toDataURL('image/png'); r.dispose(); r.forceContextLoss(); // a blob URL: big data: URLs are dropped by CSS custom properties pm.dispose(); g.dispose();
    const s = cfg[side]; if (!s) return {url: url2, area: null};
    const X0 = cx - half, Y1 = cy + half, W = half * 2, centre = side === 'back' ? -(s.x || 0) : (s.x || 0);
    // the picture is seen from the back: world x runs right-to-left there
    return {url: url2, area: (w, h) => { const left = side === 'back' ? (X0 + W - (centre + w / 2)) : (centre - w / 2 - X0); return {x: left / W, y: (Y1 - s.top) / W, w: w / W}; }};
  })();
  FLAT.set(key, p); p.catch(() => FLAT.delete(key)); return p;
}

export function mountGarment3D(host, opts = {}) {
  let cfg = GARMENTS[opts.garment] || GARMENTS.tshirt; const inkK = inkScale(opts.ink);
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement); renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline:none'; // vertical swipes keep scrolling the page
  let credit = null;
  if (cfg.credit && !opts.url) { // CC BY 4.0 attribution (not for a garment's own model)
    credit = document.createElement('a'); credit.href = '/studio/models/CREDITS.txt'; credit.target = '_blank'; credit.rel = 'noopener';
    credit.textContent = `3D model: ${cfg.credit} · CC BY 4.0`; credit.style.cssText = 'position:absolute;left:10px;bottom:8px;font:11px/1.2 system-ui,sans-serif;color:#6b7280;text-decoration:none;background:#ffffffb3;padding:3px 7px;border-radius:6px;z-index:2';
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.append(credit);
  }
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.25); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0005;
  const rim = new THREE.DirectionalLight(0xffffff, 0.65), back = new THREE.DirectionalLight(0xffffff, 0.65); // softer (Nov 2026: was too bright)
  scene.add(key, rim, back, new THREE.HemisphereLight(0xffffff, 0x9aa0aa, 0.6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({opacity: 0.15}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false; controls.minPolarAngle = 0.3; controls.maxPolarAngle = 1.9; controls.rotateSpeed = 0.8;
  // the mouse wheel scrolls the page; Ctrl / ⌘ + wheel (or the + / − buttons) zooms the garment
  controls.enableZoom = false;
  const zoomBy = f => { const d = camera.position.clone().sub(controls.target); const L = THREE.MathUtils.clamp(d.length() * f, controls.minDistance, controls.maxDistance); camera.position.copy(controls.target).add(d.setLength(L)); controls.update(); };
  renderer.domElement.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.1 : 0.9); }, {passive: false});
  { const z = document.createElement('div'); z.style.cssText = 'position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:6px;z-index:2';
    for (const [t, f] of [['+', 0.85], ['−', 1.18]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', f < 1 ? 'Zoom in' : 'Zoom out');
      b.style.cssText = 'width:34px;height:34px;border-radius:10px;border:1px solid #d6dde6;background:#ffffffd9;font:600 18px/1 system-ui,sans-serif;color:#14202c;cursor:pointer;box-shadow:0 4px 12px #0000001a';
      b.onclick = () => zoomBy(f); z.append(b); }
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.append(z); var zoomUI = z; }

  // decals: up to 4 projected pictures, mixed into the cloth colour in the fragment shader
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const U = {dT0: {value: blank}, dT1: {value: blank}, dT2: {value: blank}, dT3: {value: blank},
    dM: {value: [0, 1, 2, 3].map(() => new THREE.Matrix4())}, dD: {value: [0, 1, 2, 3].map(() => new THREE.Vector3())}, dOn: {value: [0, 0, 0, 0]}};
  const mat = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.88, metalness: 0, sheen: 0.35, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff),
    normalMap: weave(), normalScale: new THREE.Vector2(0.25, 0.25), side: cfg.single ? THREE.DoubleSide : THREE.FrontSide});
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vP;\nvarying vec3 vNo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNo = normal;');
    sh.fragmentShader = `varying vec3 vP;\nvarying vec3 vNo;\nuniform sampler2D dT0, dT1, dT2, dT3;\nuniform mat4 dM[4];\nuniform vec3 dD[4];\nuniform float dOn[4];
vec4 decal(sampler2D t, int i) {
  if (dOn[i] < 0.5) return vec4(0.0);
  vec4 p = dM[i] * vec4(vP, 1.0);
  if (abs(p.x) > 0.5 || abs(p.y) > 0.5 || abs(p.z) > 0.5) return vec4(0.0);
  float f = dot(normalize(vNo), dD[i]) * (gl_FrontFacing ? 1.0 : -1.0);
  if (f < 0.12) return vec4(0.0);
  vec4 c = texture2D(t, vec2(p.x + 0.5, p.y + 0.5));
  c.a *= smoothstep(0.12, 0.3, f);
  return c;
}
` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { vec4 a = decal(dT0, 0); diffuseColor.rgb = mix(diffuseColor.rgb, a.rgb, a.a);
    a = decal(dT1, 1); diffuseColor.rgb = mix(diffuseColor.rgb, a.rgb, a.a);
    a = decal(dT2, 2); diffuseColor.rgb = mix(diffuseColor.rgb, a.rgb, a.a);
    a = decal(dT3, 3); diffuseColor.rgb = mix(diffuseColor.rgb, a.rgb, a.a); }`);
  };

  let mesh = null, box = null, mats = null, state = {colour: '#ffffff', art: {}, areas: opts.areas || {}};
  const tex = {};
  function applyDecals() {
    if (!box) return;
    SIDES.forEach((k, i) => {
      const art = state.art[k], area = state.areas[k] || {}, s = cfg[k];
      if (!art || !s) { U.dOn.value[i] = 0; return; }
      // the artwork image is the whole print area: fit the box to it (keeps the picture's shape)
      let pic = art;
      if (s.trim) pic = trimmed(art); // logo placements: only the drawn part counts, fitted into the small area
      const aw = pic.width || pic.naturalWidth || 1, ah = pic.height || pic.naturalHeight || 1;
      let w = s.trim ? s.size[0] : area.w || s.size[0], h = s.trim ? s.size[1] : area.h || s.size[1]; const r = aw / ah; if (w / h > r) w = h * r; else h = w / r;
      const fr = decalFrame(cfg, k, box, w, h); if (!fr) { U.dOn.value[i] = 0; return; }
      const zAxis = new THREE.Vector3().crossVectors(fr.right, fr.up).normalize(), up = new THREE.Vector3().crossVectors(zAxis, fr.right).normalize();
      const m = new THREE.Matrix4().makeBasis(fr.right.clone().multiplyScalar(w), up.multiplyScalar(h), zAxis.multiplyScalar(fr.d * 2)).setPosition(fr.c);
      U.dM.value[i].copy(m).invert(); U.dD.value[i].copy(fr.dir); U.dOn.value[i] = 1;
      let t = tex[k]; if (!t || t.image !== pic) { t?.dispose(); t = tex[k] = new THREE.Texture(pic); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; }
      t.needsUpdate = true; U['dT' + i].value = t;
    });
  }
  function update(next = {}) {
    state = {...state, ...next, art: {...state.art, ...(next.art || {})}, areas: {...state.areas, ...(next.areas || {})}};
    const col = new THREE.Color(state.colour || '#ffffff');
    for (const m of mats || [mat]) { m.color.copy(col); m.sheenColor.copy(col.clone().lerp(new THREE.Color(0xffffff), 0.4)); }
    const lum = col.r * 0.3 + col.g * 0.59 + col.b * 0.11; renderer.toneMappingExposure = lum > 0.85 ? 0.7 : lum > 0.6 ? 0.82 : 0.98; // white cloth keeps its folds
    applyDecals();
  }
  function frame(view = 'front') {
    if (!box) return; const sz = box.getSize(new THREE.Vector3()), hat = cfg.cam === 'hat';
    const ty = hat ? sz.y * 0.5 : sz.y * 0.52, asp = Math.min(1, camera.aspect || 1), dist = Math.max(sz.x * (hat ? 1.2 : 0.95) / asp, sz.y * 1.25, hat ? sz.z * 1.05 : 0) / (2 * Math.tan(THREE.MathUtils.degToRad(14))) * 1.05;
    const a = {front: 0.18, back: Math.PI + 0.18, left: Math.PI / 2, right: -Math.PI / 2}[view] ?? 0.18, lift = hat ? 0.35 : 0.12;
    camera.position.set(Math.sin(a) * dist, ty + dist * lift, Math.cos(a) * dist); controls.target.set(0, ty, 0);
    controls.minDistance = dist * 0.45; controls.maxDistance = dist * 1.8; camera.near = dist / 50; camera.far = dist * 10; camera.updateProjectionMatrix(); controls.update();
    key.position.set(sz.x, sz.y * 2.2, dist * 0.8); rim.position.set(-sz.x * 1.5, sz.y * 1.4, -dist * 0.7); back.position.set(sz.x, sz.y, -dist);
    const sc = key.shadow.camera, e = Math.max(sz.x, sz.z) * 1.2; Object.assign(sc, {left: -e, right: e, top: sz.y * 1.4, bottom: -e, near: 0.1, far: dist * 4}); sc.updateProjectionMatrix();
  }
  loadG3D(opts.url || (opts.base || '/studio/models/') + cfg.file, opts.url ? KIND_HEIGHT[opts.garment] || 44 : 0, opts.rot || 0, opts.url ? inkK : 0).then(g => {
    if (g.userData.k) cfg = inkCfg(cfg, opts.ink, g.userData.k, g.userData.off);
    if (opts.url) { mat.side = THREE.DoubleSide; mat.needsUpdate = true; } // cloth simulations are single surfaces
    let useMat = mat;
    if (g.userData.mats?.length) { // own model: its fabric normal maps on each part, the same colour + print shader everywhere
      mats = g.userData.mats.map(info => { const m = mat.clone(); m.onBeforeCompile = mat.onBeforeCompile; m.customProgramCacheKey = () => 'g3d-own'; m.normalMap = null;
        info.normal?.then(bmp => { if (!bmp) return; const t = new THREE.Texture(bmp); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
          if (info.xf) { if (info.xf.offset) t.offset.fromArray(info.xf.offset); if (info.xf.scale) t.repeat.fromArray(info.xf.scale); if (info.xf.rotation) t.rotation = info.xf.rotation; }
          t.needsUpdate = true; m.normalMap = t; m.normalScale.set(0.8 * info.scale, 0.8 * info.scale); m.needsUpdate = true; });
        return m; });
      useMat = mats; update({});
    }
    mesh = new THREE.Mesh(g, useMat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); box = g.boundingBox.clone();
    frame('front'); update({}); opts.onReady?.();
  }).catch(e => { console.warn('3D garment', e); opts.onError?.(e); });

  function setBackground(c) { scene.background = new THREE.Color(c || '#eceef1'); }
  setBackground(opts.background); update(opts);
  function size() { const r = host.getBoundingClientRect(), w = Math.max(10, r.width), h = Math.max(10, r.height); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(size); ro.observe(host); size();
  let raf = 0, alive = true; const loop = () => { if (!alive) return; raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); }; loop();
  function snapshot(type = 'image/png') { renderer.render(scene, camera); return renderer.domElement.toDataURL(type); }
  function dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); Object.values(tex).forEach(t => t.dispose()); renderer.dispose(); pm.dispose(); renderer.domElement.remove(); zoomUI?.remove(); credit?.remove(); }
  return {update, setBackground, snapshot, resetView: frame, dispose, sides: SIDES.filter(k => cfg[k])};
}
