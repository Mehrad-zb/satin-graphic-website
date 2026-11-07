// Design Studio › live 3D view for vehicle wraps: the 2D artwork of each side (driver side, passenger side, front, rear,
// top) is projected on a real 3D vehicle (Satin Wrap Studio models, Admin › 3D models) — drag to turn it around.
// mountVehicle3D(host, {key, colour, onReady, onError}) -> {update({colour, art: {L, R, F, B, T}}), resetView(view), dispose}
// art: canvases / images at the 2D template's orientation: L = driver side (front on the left), R = passenger side (front on
// the right), F = front end, B = rear, T = top / roof (front on the left).
import {loadThree, fetchModel, materials, buildModel, contactShadow, modelList} from './engine.mjs?v=1';
import {wrapShader} from './home3d.mjs?v=8';

// which 3D model shows a Design Studio vehicle body (body id / name / type)
export {modelForBody} from './bodymap.mjs?v=1'; // exact body → model matches only (no stand-in cars)

function finishShader(sh) {
  sh.fragmentShader = 'uniform float uFinR, uFinC, uFinCR;\n' + sh.fragmentShader
    .replace(/diffuseColor\.rgb = mix\(diffuseColor\.rgb, t\.rgb, (t\.a \* smoothstep\([^;]*\))\);/g, '{ float a_ = $1; diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, a_); wA = max(wA, a_); }')
    .replace('#include <map_fragment>', 'float wA = 0.0;\n#include <map_fragment>')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, uFinR, wA);')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat = mix(material.clearcoat, uFinC, wA); material.clearcoatRoughness = clamp(mix(material.clearcoatRoughness, uFinCR, wA), 0.0525, 1.0);\n#endif');
}

export async function mountVehicle3D(host, {key, colour = '#ffffff', onReady = () => {}, onError = () => {}} = {}) {
  const {THREE, OrbitControls, RoomEnvironment} = await loadThree();
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(Math.max(1.5, Math.min(devicePixelRatio * 1.25, 2.5))); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; // supersampled: crisp artwork edges renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0, 0);
  const cv = renderer.domElement; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none;cursor:grab'; host.append(cv);
  const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .02).texture;
  // studio light: bright soft key from the front, fill from the other side, a rim from behind and a light sky / ground bounce — the shadow side never goes muddy
  const key0 = new THREE.DirectionalLight(0xffffff, 1.55); key0.position.set(450, 900, 600); const fill0 = new THREE.DirectionalLight(0xf3f6ff, .85); fill0.position.set(-700, 420, 200); const rim0 = new THREE.DirectionalLight(0xffffff, .7); rim0.position.set(-200, 600, -800); const low0 = new THREE.DirectionalLight(0xffffff, .35); low0.position.set(300, 80, 500);
  const hemi0 = new THREE.HemisphereLight(0xffffff, 0xb9c0c8, .95); scene.add(key0, fill0, rim0, low0, hemi0);
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 20000), controls = new OrbitControls(camera, cv);
  Object.assign(controls, {enableDamping: true, enablePan: false, enableZoom: false, maxPolarAngle: Math.PI * .495});
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.1 : .9); }, {passive: false});
  // zoom: + / − buttons, Ctrl / ⌘ + wheel, or pinch (two fingers)
  const zoomBy = f => { const d = camera.position.clone().sub(controls.target); const L = d.length(), r = box ? Math.max(box.size.x, box.size.y, box.size.z) : 1000; d.setLength(Math.min(r * 4, Math.max(r * .35, L * f))); camera.position.copy(controls.target).add(d); controls.update(); };
  { const z = document.createElement('div'); z.style.cssText = 'position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:6px;z-index:2';
    for (const [t, f, l] of [['+', .8, 'Zoom in'], ['−', 1.25, 'Zoom out']]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.title = l; b.setAttribute('aria-label', l);
      b.style.cssText = 'width:34px;height:34px;border-radius:10px;border:1px solid #d6dde6;background:#ffffffe6;font:600 18px/1 system-ui,sans-serif;color:#14202c;cursor:pointer;box-shadow:0 4px 12px #0000001a';
      b.onclick = () => zoomBy(f); z.append(b); }
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.append(z); var zoomUI = z; }
  let pinch = 0; cv.addEventListener('touchmove', e => { if (e.touches.length !== 2) { pinch = 0; return; } const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) zoomBy(pinch / d); pinch = d; e.preventDefault(); }, {passive: false});
  cv.addEventListener('touchend', () => { pinch = 0; });
  scene.add(contactShadow(THREE, .35));
  const mats = materials(THREE), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const U = {tL: {value: blank}, tR: {value: blank}, tT: {value: blank}, tF: {value: blank}, tB: {value: blank}, bMin: {value: new THREE.Vector3()}, bMax: {value: new THREE.Vector3()}, uOn: {value: 1}, uFinR: {value: .2}, uFinC: {value: .8}, uFinCR: {value: .08}};
  const paint = mats.P({color: colour, roughness: .3, metalness: .02, clearcoat: .55, clearcoatRoughness: .12, envMapIntensity: 1.05}); // softer, less mirror-like body: the artwork reads clearly
  paint.onBeforeCompile = sh => { wrapShader(sh, U); finishShader(sh); }; paint.customProgramCacheKey = () => 'ds-veh3d-fin';
  // finish of the printed wrap (gloss / satin / matte): changes only roughness and clear coat where the artwork covers the body, never the colours
  const FIN = {gloss: [.2, .7, .08], satin: [.45, .2, .4], matte: [.8, 0, .6]};
  let box = null, disposed = false, spaces = null;
  const size = () => { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  function resetView(v = 'front') {
    if (!box) return; const r = Math.max(box.size.x, box.size.y, box.size.z), tf = Math.tan(camera.fov * Math.PI / 360), d = Math.max(r * 1.6, r * .6 / (tf * camera.aspect)), ty = box.size.y * .42; // the whole vehicle fits a narrow panel too
    const dir = {front: [.75, .3, .85], side: [1, .1, 0], 'driver-side': [1, .1, 0], 'passenger-side': [-1, .1, 0], rear: [-.55, .3, -.9], back: [-.55, .3, -.9], top: [.02, 1, .25], left: [1, .1, 0], right: [-1, .1, 0]}[v] || [.75, .3, .85];
    const w = new THREE.Vector3(...dir).normalize().multiplyScalar(d); controls.target.set(0, ty, 0); camera.position.set(w.x, ty + w.y, w.z); controls.update();
  }
  try {
    const list = (await modelList()).models, entry = list.find(m => m.key === key) || {key};
    const m = buildModel(THREE, await fetchModel(entry), mats, paint); if (disposed) return {update() {}, resetView() {}, dispose() {}};
    scene.add(m.g); box = m; U.bMin.value.set(...m.min); U.bMax.value.set(...m.max); scene.children.find(c => c.geometry?.type === 'PlaneGeometry')?.scale.set(m.size.x * 1.5, m.size.z * 1.25, 1);
    resetView('front'); onReady();
    // Space: studio, garage, container yard or bright shop (env3d.mjs), each with three light levels
    import('./env3d.mjs?v=1').then(e => { if (!disposed) spaces = e.addSpaces(THREE, {renderer, scene, host, lights: [[key0, 1.55], [fill0, .85], [rim0, .7], [low0, .35], [hemi0, .95]]}); }).catch(() => {});
  } catch (e) { onError(e); }
  let visible = true; const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(host);
  renderer.setAnimationLoop(() => { if (!visible || document.hidden) return; controls.update(); renderer.render(scene, camera); });
  // the top view of the 2D template has the front on the left; the 3D top surface runs across the width, front at the top
  const rotTop = img => { const c = document.createElement('canvas'); c.width = img.height; c.height = img.width; const x = c.getContext('2d'); x.translate(c.width, 0); x.rotate(Math.PI / 2); /* clockwise: front (left) to the top, the image top (passenger side) to the right */ x.drawImage(img, 0, 0); return c; };
  function update({colour: col, art = {}} = {}) {
    if (col) paint.color.set(col);
    if (arguments[0]?.finish && FIN[arguments[0].finish]) { const [r, c, cr] = FIN[arguments[0].finish]; U.uFinR.value = r; U.uFinC.value = c; U.uFinCR.value = cr; }
    for (const k of ['L', 'R', 'T', 'F', 'B']) {
      const u = U['t' + k]; if (!(k in art)) continue; if (u.value !== blank) u.value.dispose();
      const im = art[k]; if (!im) { u.value = blank; continue; }
      const t = new THREE.CanvasTexture(k === 'T' ? rotTop(im) : im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; u.value = t;
    }
  }
  function dispose() { disposed = true; zoomUI?.remove(); spaces?.dispose(); renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect(); renderer.dispose(); cv.remove(); }
  return {update, resetView, dispose, snapshot: () => { renderer.render(scene, camera); return cv.toDataURL('image/png'); }};
}
