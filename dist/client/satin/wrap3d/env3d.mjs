// "Space" for the 3D views: show the vehicle in a real place (Poly Haven CC0 HDRIs, /satin/wrap3d/env/) instead of the
// plain studio — a garage, a container yard and a bright shop — with three light levels. The HDRI lights the paint and the
// reflections; its photo is projected on a dome with a flat floor (grounded skybox), so the vehicle stands in the place and
// can still be turned all the way round. Each place downloads only when it is picked (~3 MB).
// addSpaces(THREE, {renderer, scene, host, lights: [[light, intensity], …], onChange}) -> {set(key), light(key), dispose()}
const ENV = '/satin/wrap3d/env/';
export const SPACES = [
  {key: 'studio', label: 'Studio'},
  {key: 'garage', label: 'Garage', hdri: 'parking_garage', h: 190, r: 3000, exp: 1.05},
  {key: 'containers', label: 'Containers', hdri: 'freight_station', h: 360, r: 5200, exp: .95, containers: true},
  {key: 'shop', label: 'Bright shop', hdri: 'empty_warehouse_01', h: 200, r: 3200, exp: 1.1}
];
export const LIGHTS = [{key: 'bright', label: 'Bright', k: 1.3}, {key: 'normal', label: 'Normal', k: 1}, {key: 'dim', label: 'Evening', k: .42}];

/* Radiance .hdr (RGBE, run-length encoded scanlines) -> Float32 RGBA */
function parseHDR(buf) {
  const u8 = new Uint8Array(buf); let p = 0;
  const line = () => { let s = ''; while (p < u8.length && u8[p] !== 10) s += String.fromCharCode(u8[p++]); p++; return s; };
  let l = line(); if (!/^#\?/.test(l)) throw Error('not an HDR file');
  while ((l = line()) !== '') if (p >= u8.length) throw Error('bad HDR header');
  const m = line().match(/-Y (\d+) \+X (\d+)/); if (!m) throw Error('unsupported HDR orientation');
  const h = +m[1], w = +m[2], out = new Float32Array(w * h * 4), row = new Uint8Array(w * 4);
  for (let y = 0; y < h; y++) {
    if (u8[p] === 2 && u8[p + 1] === 2 && ((u8[p + 2] << 8) | u8[p + 3]) === w) { // new RLE: four channel planes
      p += 4;
      for (let c = 0; c < 4; c++) { let x = 0; while (x < w) { let n = u8[p++];
        if (n > 128) { n -= 128; const v = u8[p++]; while (n--) row[(x++) * 4 + c] = v; } else while (n--) row[(x++) * 4 + c] = u8[p++]; } }
    } else { for (let x = 0; x < w; x++) { row.set(u8.subarray(p, p + 4), x * 4); p += 4; } } // flat
    for (let x = 0; x < w; x++) { const e = row[x * 4 + 3], f = e ? Math.pow(2, e - 136) : 0, o = (y * w + x) * 4;
      out[o] = row[x * 4] * f; out[o + 1] = row[x * 4 + 1] * f; out[o + 2] = row[x * 4 + 2] * f; out[o + 3] = 1; }
  }
  return {w, h, data: out};
}

/* the place photo on a dome whose lower half is flattened into a floor at y = 0 (as three.js GroundedSkybox) */
function dome(THREE, map, height, radius) {
  const g = new THREE.SphereGeometry(radius, 160, 80); g.scale(1, 1, -1);
  const pos = g.getAttribute('position'), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (v.y < 0) { const y1 = -height * 3 / 2, f = v.y < y1 ? -height / v.y : (1 - v.y * v.y / (3 * y1 * y1)); v.multiplyScalar(f); v.toArray(pos.array, 3 * i); } }
  pos.needsUpdate = true;
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({map, depthWrite: false, toneMapped: true}));
  mesh.position.y = height - .5; mesh.renderOrder = -1; return mesh;
}

/* stacks of shipping containers round the vehicle (the yard photo has the cranes, not the boxes) */
function containerYard(THREE) {
  const grp = new THREE.Group(), cols = ['#b5322a', '#1f5f8b', '#2f7a4a', '#d9822b', '#6d6f73', '#8c2f39', '#29507a', '#c9b037'];
  const tex = col => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.08)'; x.fillRect(i * 8, 0, 4, 128); } // corrugated ribs
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, 512, 6); x.fillRect(0, 122, 512, 6);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,60,40,${Math.random() * .12})`; x.fillRect(Math.random() * 512, Math.random() * 128, 6 + Math.random() * 30, 3 + Math.random() * 14); } // weathering
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const mats = cols.map(c => new THREE.MeshStandardMaterial({map: tex(c), roughness: .75, metalness: .25}));
  const geo = new THREE.BoxGeometry(1219, 259, 244); // 40 ft container, cm
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stack = (x, z, rotY, lo = 1, hi = 3) => { const h = lo + Math.floor(rnd() * (hi - lo + 1));
    for (let k = 0; k < h; k++) { const m = new THREE.Mesh(geo, mats[Math.floor(rnd() * mats.length)]); m.rotation.y = rotY; m.position.set(x, 130 + k * 259, z); grp.add(m); } };
  // walls of stacks well clear of the camera: both sides of the aisle (long side along the vehicle) and across the far end
  for (const x of [-2100, 2100]) for (let i = 0; i < 6; i++) stack(x + (x > 0 ? 1 : -1) * (rnd() < .35 ? 250 : 0), -3150 + i * 1260, Math.PI / 2);
  for (let i = -1; i <= 1; i++) stack(i * 1240, -3900, 0, 2, 3);
  return grp;
}

const CSS = `.e3d-bar{position:absolute;left:10px;top:10px;z-index:3;display:flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:calc(100% - 64px)}
.e3d-bar .e3d-g{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:#ffffffe8;box-shadow:0 4px 14px #0f172a1f;border:1px solid #0f172a14}
.e3d-bar button{border:0;background:none;padding:6px 11px;border-radius:999px;font:600 12px/1.1 inherit;font-family:inherit;color:#16181d;cursor:pointer;white-space:nowrap}
.e3d-bar button[aria-pressed=true]{background:#16181d;color:#fff}
.e3d-bar .e3d-load{font:600 11px/1 inherit;color:#fff;background:#16181dcc;padding:6px 10px;border-radius:999px}
@media(max-width:560px){.e3d-bar button{padding:6px 8px;font-size:11.5px}}`;

export function addSpaces(THREE, {renderer, scene, host, lights = [], onChange = () => {}, start = 'studio', top = 10}) {
  if (!document.getElementById('e3d-css')) { const st = document.createElement('style'); st.id = 'e3d-css'; st.textContent = CSS; document.head.append(st); }
  const studioEnv = scene.environment, baseExp = renderer.toneMappingExposure, pm = new THREE.PMREMGenerator(renderer);
  const cache = {}; let cur = 'studio', lightK = 1, sky = null, yard = null, seq = 0;
  const bar = document.createElement('div'); bar.className = 'e3d-bar'; bar.style.top = top + 'px';
  bar.innerHTML = `<div class="e3d-g" role="group" aria-label="Space">${SPACES.map(s => `<button type="button" data-space="${s.key}" aria-pressed="${s.key === 'studio'}">${s.label}</button>`).join('')}</div>
    <div class="e3d-g" role="group" aria-label="Light" data-lights hidden>${LIGHTS.map(l => `<button type="button" data-light="${l.key}" aria-pressed="${l.key === 'normal'}">${l.label}</button>`).join('')}</div>`;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.append(bar);
  const load = async s => {
    if (cache[s.key]) return cache[s.key];
    const [hb, img] = await Promise.all([fetch(ENV + s.hdri + '_1k.hdr').then(r => { if (!r.ok) throw Error('hdr ' + r.status); return r.arrayBuffer(); }),
      new Promise((ok, no) => new THREE.TextureLoader().load(ENV + s.hdri + '.jpg', ok, undefined, no))]);
    const d = parseHDR(hb), t = new THREE.DataTexture(d.data, d.w, d.h, THREE.RGBAFormat, THREE.FloatType);
    t.mapping = THREE.EquirectangularReflectionMapping; t.flipY = true; t.needsUpdate = true;
    const env = pm.fromEquirectangular(t).texture; t.dispose();
    img.colorSpace = THREE.SRGBColorSpace; img.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return (cache[s.key] = {env, sky: dome(THREE, img, s.h, s.r)});
  };
  const apply = () => {
    const s = SPACES.find(x => x.key === cur), inside = cur !== 'studio';
    renderer.toneMappingExposure = baseExp * (inside ? (s.exp || 1) * lightK : 1);
    for (const [l, i] of lights) l.intensity = i * (inside ? .3 * lightK : 1); // the place lights the vehicle; the studio lamps only lift it a little
    bar.querySelector('[data-lights]').hidden = !inside;
  };
  async function set(key) {
    const s = SPACES.find(x => x.key === key) || SPACES[0], n = ++seq;
    bar.querySelectorAll('[data-space]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.space === s.key)));
    if (sky) { scene.remove(sky); sky = null; } if (yard) { scene.remove(yard); }
    if (s.key === 'studio') { scene.environment = studioEnv; cur = 'studio'; apply(); onChange(cur); return; }
    const tag = document.createElement('span'); tag.className = 'e3d-load'; tag.textContent = 'Loading…'; bar.append(tag);
    try { const c = await load(s); if (n !== seq) return; scene.environment = c.env; sky = c.sky; scene.add(sky);
      if (s.containers) { yard = yard || containerYard(THREE); scene.add(yard); }
      cur = s.key; apply(); onChange(cur);
    } catch (e) { console.warn('space', e); if (n === seq) set('studio'); } finally { tag.remove(); }
  }
  function light(key) { const l = LIGHTS.find(x => x.key === key) || LIGHTS[1]; lightK = l.k; bar.querySelectorAll('[data-light]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.light === l.key))); apply(); }
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.space) set(b.dataset.space); else if (b.dataset.light) light(b.dataset.light); });
  if (start !== 'studio') set(start);
  return {set, light, get current() { return cur; }, dispose() { bar.remove(); for (const c of Object.values(cache)) { c.env.dispose(); c.sky.geometry.dispose(); c.sky.material.map?.dispose(); c.sky.material.dispose(); } pm.dispose(); }};
}
