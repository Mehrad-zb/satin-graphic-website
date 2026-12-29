// Home hero (Satin Ice theme): a slowly turning vehicle (no floor, no shadow) whose wrap keeps changing — a glowing scan line
// sweeps from the nose to the tail and leaves the next finish behind it. Mouse moves the camera a little. Pauses off-screen.
import {loadThree, fetchModel, materials, buildModel, modelList, BASE} from './engine.mjs?v=1';

export const FINISHES = [
  {name: 'Gloss White', c: '#f1f2f0', r: .16, m: .04},
  {name: 'Satin Black', c: '#1c1d20', r: .42, m: .25},
  {name: 'Ice Blue Metallic', c: '#6fa6d6', r: .24, m: .62},
  {name: 'Nardo Grey', c: '#8b8e91', r: .3, m: .08},
  {name: 'Matte Military Green', c: '#4c5a3c', r: .78, m: 0},
  {name: 'Gloss Racing Red', c: '#c8141c', r: .14, m: .1},
  {name: 'Satin Dark Grey', c: '#3c4046', r: .44, m: .3},
  {name: 'Midnight Blue', c: '#1d2f52', r: .2, m: .55},
  {name: 'Matte Desert Sand', c: '#c7b48f', r: .8, m: 0},
  {name: 'Gloss Ocean Teal', c: '#0f7c86', r: .16, m: .35}
];

export async function mountHero3D(stage, {model = '', onFinish = () => {}, near = 1.8, sway = false, low = .3} = {}) {
  // near: camera distance in car lengths (smaller = bigger car); sway: keep the front turned to the viewer (gentle swing, no full turn); low: camera height
  const {THREE, RoomEnvironment} = await loadThree();
  const canvas = document.createElement('canvas'); canvas.className = 'ih-cv'; canvas.setAttribute('aria-hidden', 'true'); stage.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
  const camera = new THREE.PerspectiveCamera(26, 1, 5, 20000);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-500, 900, 600); const fill = new THREE.DirectionalLight(0xffffff, .7); fill.position.set(700, 350, 300); const rim = new THREE.DirectionalLight(0xffffff, .6); rim.position.set(0, 600, -900); scene.add(key, fill, rim, new THREE.HemisphereLight(0xffffff, 0xaab3bf, .8));
  const mats = materials(THREE);
  const U = {uC0: {value: new THREE.Color()}, uC1: {value: new THREE.Color()}, uR: {value: new THREE.Vector2()}, uM: {value: new THREE.Vector2()}, uW: {value: -1}, uZ: {value: new THREE.Vector2(-250, 250)}};
  const paint = mats.P({color: 0xffffff, clearcoat: .45, clearcoatRoughness: .22, envMapIntensity: .9}); // satin-like sheen, not a mirror
  paint.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying float vZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vZ = position.z;');
    sh.fragmentShader = 'varying float vZ; uniform vec3 uC0, uC1; uniform vec2 uR, uM, uZ; uniform float uW;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n float zt = 1.0 - (vZ - uZ.x) / (uZ.y - uZ.x); float wt = smoothstep(uW - 0.006, uW + 0.006, zt); diffuseColor.rgb = mix(uC1, uC0, wt);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(uR.y, uR.x, wt);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = mix(uM.y, uM.x, wt);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float bd = (zt - uW) / 0.011; totalEmissiveRadiance += vec3(1.0, 0.32, 0.38) * 2.0 * exp(-bd * bd) * step(-0.5, uW);');
  };
  paint.customProgramCacheKey = () => 'ice-hero-paint';

  const list = await modelList().catch(() => ({models: []}));
  if (!model) model = (list.models.find(x => x.hero && x.enabled !== false) || {}).key || 'aventador'; // Admin › 3D models › Home page car
  const entry = list.models.find(x => x.key === model) || {key: model, file: BASE + 'models/' + model + '.satin3d'};
  const data = await fetchModel(entry);
  const m = buildModel(THREE, data, mats, paint), car = m.g; car.position.y = 2; scene.add(car);
  const L = Math.max(m.size.z, m.size.y * 1.6);
  U.uZ.value.set(m.min[2], m.max[2]);
  const target = new THREE.Vector3(0, m.size.y * .46, 0);

  let i = 0; const set = (a, b) => { U.uC0.value.set(a.c); U.uC1.value.set(b.c); U.uR.value.set(a.r, b.r); U.uM.value.set(a.m, b.m); };
  set(FINISHES[0], FINISHES[1]); U.uW.value = -1; onFinish(FINISHES[0], 0);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, t0 = performance.now(), phase = 'hold', mx = 0, my = 0, sx = 0, sy = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, {passive: true});
  const size = () => { const r = stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size();
  renderer.setAnimationLoop(now => {
    if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;
    if (!still) {
      if (phase === 'hold' && t > 2.6) { phase = 'wipe'; t0 = now; set(FINISHES[i], FINISHES[(i + 1) % FINISHES.length]); }
      else if (phase === 'wipe') {
        const p = Math.min(1, t / 1.9); U.uW.value = p * 1.04 - .02;
        if (p >= 1) { i = (i + 1) % FINISHES.length; set(FINISHES[i], FINISHES[i]); U.uW.value = -1; phase = 'hold'; t0 = now; onFinish(FINISHES[i], i); }
      }
    }
    sx += (mx - sx) * .04; sy += (my - sy) * .04;
    const yaw = sway ? .62 + (still ? 0 : Math.sin(now / 3200) * .32) + sx * .35 : (still ? .7 : .7 + now / 9000) + sx * .4, dist = L * (camera.aspect < 1 ? Math.max(2.25, near * 1.4) : near), h = m.size.y * (low - sy * .25);
    camera.position.set(target.x + Math.sin(yaw) * dist, target.y + h + dist * .1, target.z + Math.cos(yaw) * dist); camera.lookAt(target);
    renderer.render(scene, camera);
  });
  stage.classList.add('ready');
  return {renderer};
}
