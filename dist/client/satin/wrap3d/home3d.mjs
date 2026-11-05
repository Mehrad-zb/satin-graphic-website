// Home page, section 2: "Try a wrap in 3D" — nine vehicles from Satin Wrap Studio, four finishes (white, matte black,
// satin black, colour shift) and ready-made trade designs with mascots (plumber, electrician, carpenter, HVAC, landscaper,
// painter) laid out per vehicle on both sides (vans and pickups; G 63, Cybertruck and Model X are colour change only). Loaded by site-extras.mjs on the home page; three.js and the models load only when the section
// scrolls into view. Model files: /satin/wrap3d/models/*.m3d (gzip of the studio's binary model) + meta.json.
const BASE = '/satin/wrap3d/';
const VEHICLES = [ // designs: ready-made trade wraps fit this vehicle (layout in meta.json); the rest are colour change only
  {key: 'g63', name: 'Mercedes-AMG G 63', short: 'AMG G 63'},
  {key: 'transit', name: 'Ford Transit 148″ EL Medium Roof', short: 'Transit 148″ EL', designs: true},
  {key: 'sprinter_144h', name: 'Mercedes-Benz Sprinter 144″ High Roof', short: 'Sprinter 144″ HR', designs: true},
  {key: 'express03', name: 'Chevrolet Express Panel Van', short: 'Express Van', designs: true},
  {key: 'rebel', name: 'RAM 1500 Rebel', short: 'RAM Rebel', designs: true},
  {key: 'ram2019', name: 'RAM 1500 Limited (2019)', short: 'RAM 1500 Limited', designs: true},
  {key: 'sierra_at4', name: 'GMC Sierra AT4', short: 'Sierra AT4', designs: true},
  {key: 'cybertruck', name: 'Tesla Cybertruck', short: 'Cybertruck'},
  {key: 'modelx', name: 'Tesla Model X', short: 'Model X'}
];
const START = {veh: 'transit', des: 'plumber'};
const COLORS = [
  {key: 'white', name: 'Gloss White', hex: '#f3f4f1', f: {r: .2, m: .05, cc: .7, ccr: .08}},
  {key: 'matte', name: 'Matte Black', hex: '#141517', f: {r: .82, m: 0, cc: 0, ccr: 1}},
  {key: 'satin', name: 'Satin Black', hex: '#17181b', f: {r: .45, m: .12, cc: .35, ccr: .45}},
  {key: 'shift', name: 'Colour Shift', hex: '#6a46d8', f: {r: .16, m: .7, cc: 1, ccr: .03, ir: 1}, swatch: 'linear-gradient(135deg,#5b2bd6,#1fa3b5 50%,#7a2a8c)'}
];
// ready-made trade designs (made-up company names; the customer's own name, phone and logo go on the real wrap)
const DESIGNS = [
  {key: 'none', name: 'No design'},
  {key: 'plumber', name: 'Plumber', co: ['AQUAFLOW', 'PLUMBING'], svc: 'Drains · Leaks · Water Heaters', c1: '#0b5fd6', c2: '#28b9f2', tl: '#0b5fd6', td: '#4fb2ff', on: '#ffffff'},
  {key: 'electrician', name: 'Electrician', co: ['BRIGHTSPARK', 'ELECTRIC'], svc: 'Panels · Wiring · EV Chargers', c1: '#f6b500', c2: '#ff7a00', tl: '#c27c00', td: '#ffc21a', on: '#15171c'},
  {key: 'carpenter', name: 'Carpenter', co: ['OAKLINE', 'CARPENTRY'], svc: 'Decks · Framing · Custom Trim', c1: '#9c4f1c', c2: '#e9a23b', tl: '#9c4f1c', td: '#f0aa45', on: '#ffffff'},
  {key: 'hvac', name: 'HVAC', co: ['POLAR AIR', 'HEATING & COOLING'], svc: 'Furnaces · AC · Heat Pumps', c1: '#1c6be0', c2: '#ef3b2d', tl: '#1c6be0', td: '#5aa2ff', on: '#ffffff'},
  {key: 'landscaper', name: 'Landscaper', co: ['GREENEDGE', 'LANDSCAPING'], svc: 'Lawn Care · Patios · Snow Removal', c1: '#1c9a48', c2: '#9ad13a', tl: '#1c8a42', td: '#7fd65a', on: '#ffffff'},
  {key: 'painter', name: 'Painter', co: ['PRIMECOAT', 'PAINTING'], svc: 'Interior · Exterior · Commercial', c1: '#7b39ec', c2: '#f43f5e', tl: '#6d2fd9', td: '#b48cff', on: '#ffffff'}
];
const PHONE = '(905) 555-0123', WEB = 'yourwebsite.ca', FONT = '"Plus Jakarta Sans", Manrope, Inter, system-ui, sans-serif';
const mascots = {}; // trade -> Promise<HTMLImageElement>
const mascot = k => mascots[k] || (mascots[k] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = BASE + 'mascots/' + k + '.webp'; }));

const CSS = `.home-3d{padding-top:clamp(28px,5vw,64px);padding-bottom:clamp(28px,5vw,64px)}
.h3d{display:grid;grid-template-columns:minmax(260px,400px) 1fr;gap:clamp(18px,3vw,40px);align-items:center}
.h3d-copy{display:flex;flex-direction:column;gap:14px;min-width:0}
.h3d-copy h2{margin:0;font-size:clamp(28px,3.2vw,42px);line-height:1.1}.h3d-copy .lede{margin:0}
.h3d-lbl{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2,#5b6472);margin:6px 0 -4px}
.h3d-veh,.h3d-des{display:flex;flex-wrap:wrap;gap:8px}
.h3d-veh button,.h3d-des button{font:inherit;font-size:14px;font-weight:600;padding:9px 14px;border-radius:999px;border:1px solid var(--line,#dfe3ea);background:transparent;color:inherit;cursor:pointer;transition:.15s}
.h3d-veh button:hover,.h3d-des button:hover{border-color:currentColor}
.h3d-des button{display:inline-flex;align-items:center;gap:6px}.h3d-des img{width:22px;height:22px;object-fit:contain;margin:-4px 0 -4px -6px}
.h3d-veh button{font-size:13px;padding:8px 12px}
.h3d-veh button[aria-pressed=true],.h3d-des button[aria-pressed=true]{background:var(--ink,#17191e);color:#fff;border-color:var(--ink,#17191e)}
.h3d-col{display:flex;gap:12px;flex-wrap:wrap}
.h3d-col button{display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;cursor:pointer;font:inherit;font-size:12px;color:inherit;padding:0;width:64px}
.h3d-col i{display:block;width:40px;height:40px;border-radius:50%;box-shadow:inset 0 0 0 1px #0002,0 2px 6px #0002;transition:.15s}
.h3d-col button[aria-pressed=true] i{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--accent,#e11d48)}
.h3d-stage{position:relative;aspect-ratio:16/10;min-height:300px;touch-action:pan-y}
.h3d-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none;cursor:grab}
.h3d-stage canvas:active{cursor:grabbing}
.h3d-wait{position:absolute;inset:0;display:grid;place-items:center;font-size:14px;color:var(--ink-2,#5b6472);pointer-events:none}
.h3d-hint{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font-size:12px;color:var(--ink-2,#5b6472);background:#ffffffb8;padding:4px 10px;border-radius:999px;pointer-events:none;white-space:nowrap}
.h3d-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
.h3d [hidden]{display:none!important}
@media(max-width:860px){.h3d-veh,.h3d-des{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:2px 16px}.h3d-veh::-webkit-scrollbar,.h3d-des::-webkit-scrollbar{display:none}.h3d-veh button,.h3d-des button{flex:none}.h3d{grid-template-columns:1fr}.h3d-stage{order:-1;aspect-ratio:4/3;min-height:240px}}`;

function sectionHTML() {
  return `<section class="sec home-3d" data-cms-skip data-home3d><div class="wrap h3d">
  <div class="h3d-copy">
    <span class="eyebrow">Try it in 3D</span>
    <h2 class="d2">See your vehicle wrapped.</h2>
    <p class="lede">Pick a vehicle, try a finish and a ready-made trade design. Drag to turn it around.</p>
    <p class="h3d-lbl">Vehicle</p><div class="h3d-veh">${VEHICLES.map(v => `<button type="button" data-veh="${v.key}" aria-pressed="${v.key === START.veh}" title="${v.name}">${v.short}</button>`).join('')}</div>
    <p class="h3d-lbl">Finish</p><div class="h3d-col">${COLORS.map((c, i) => `<button type="button" data-col="${c.key}" aria-pressed="${i === 0}" title="${c.name}"><i style="background:${c.swatch || c.hex}"></i>${c.name}</button>`).join('')}</div>
    <div data-deswrap hidden><p class="h3d-lbl">Ready-made design</p><div class="h3d-des">${DESIGNS.map(d => `<button type="button" data-des="${d.key}" aria-pressed="${d.key === START.des}">${d.co ? `<img src="${BASE}mascots/${d.key}.webp" alt="" width="22" height="22" loading="lazy">` : ''}${d.name}</button>`).join('')}</div></div>
    <div class="h3d-cta"><a class="btn" href="/satin/vehicle-wraps/estimator/">Price my wrap</a><a class="btn ghost" href="/satin/design-studio/">Open Design Studio</a></div>
  </div>
  <div class="h3d-stage"><canvas aria-label="3D vehicle preview — drag to rotate"></canvas><div class="h3d-wait">Loading 3D…</div><div class="h3d-hint">Drag to rotate · pinch or scroll to zoom</div></div>
</div></section>`;
}

/* ---------- ready-made trade designs, laid out per vehicle ----------
   lay (meta.json) comes from each model's flat side panels with a margin kept clear of handles, trim, seams, windows and wheel
   arches (x/y/w/h as fractions of the side, x from the FRONT, y from the TOP). Vans: name = company block, mascot = character
   on the rear of the cargo side. Pickups: name = mascot + company lock-up across the doors, contact = phone/website on the bed.
   Text and mascots are always fitted inside those boxes; only the colour sweeps run across panels. */
function drawDesign(d, L, aspect, frontLeft, base, img) {
  const lay = Object.assign({kind: L.kind}, L.sides[frontLeft ? 0 : 1]); // each side has its own boxes (sliding-door rails, fuel doors…)
  const W = 2048, H = Math.round(W / aspect), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), dark = base !== 'white', INK = dark ? '#ffffff' : '#15171c', HI = dark ? d.td : d.tl;
  const X = t => (frontLeft ? t : 1 - t) * W, Y = t => t * H; // t: 0 = front / top
  const box = r => { const [bx, by, bw, bh] = r, x0 = frontLeft ? bx : 1 - bx - bw; return {x: x0 * W, y: by * H, w: bw * W, h: bh * H}; };
  const path = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath(); };
  const N = lay.name, M = lay.mascot, C = lay.contact, bot = r => r ? r[1] + r[3] : 0;
  const low = Math.min(.95, Math.max(bot(N), M ? M[1] + M[3] * .85 : 0, bot(C)) + .03);
  // colour sweeps (never under the text)
  if (lay.kind === 'van') { // band along the lower body that rises between the text and the mascot and fills the rear
    const rev = M[0] < N[0], g0 = rev ? 1 - N[0] + .012 : N[0] + N[2] + .012, f = pts => path(rev ? pts.map(([a, b]) => [1 - a, b]) : pts);
    f([[-.02, low + .05], [g0, low + .05], [g0 + .08, -.02], [1.02, -.02], [1.02, 1.02], [-.02, 1.02]]); x.fillStyle = d.c1; x.fill();
    f([[-.02, low], [g0 - .03, low], [g0 + .05, -.02], [g0 + .068, -.02], [g0 - .012, low + .03], [-.02, low + .03]]); x.fillStyle = d.c2; x.fill();
  } else { // band along the lower body that rises between the doors and the bed and fills the bed side (contact sits on it)
    const g0 = Math.min(N[0] + N[2] + .015, C[0] - .075);
    path([[-.02, low + .04], [g0, low + .04], [g0 + .06, -.02], [1.02, -.02], [1.02, 1.02], [-.02, 1.02]]); x.fillStyle = d.c1; x.fill();
    path([[-.02, low], [g0 - .022, low], [g0 + .038, -.02], [g0 + .052, -.02], [g0 - .008, low + .025], [-.02, low + .025]]); x.fillStyle = d.c2; x.fill();
  }
  // fit lines of text into a pixel box b: [text, weight, size ratio, colour]
  const fit = (b, lines, toFront) => {
    const pad = Math.min(b.w, b.h) * .08, w = b.w - pad * 2, h = b.h - pad * 2, gap = .18;
    const tot = lines.reduce((s, l) => s + l[2], 0) + gap * (lines.length - 1) * .5;
    let k = h / tot;
    for (const [t, wt, r2] of lines) { x.font = `${wt} ${100 * r2}px ${FONT}`; const tw = x.measureText(t).width / 100; if (tw * k > w) k = w / tw; }
    let y = b.y + pad + (h - k * tot) / 2; x.textBaseline = 'top';
    const left = toFront ? frontLeft : !frontLeft; x.textAlign = left ? 'left' : 'right';
    for (const [t, wt, r2, col] of lines) { x.font = `${wt} ${Math.round(k * r2)}px ${FONT}`; x.fillStyle = col; x.fillText(t, left ? b.x + pad : b.x + b.w - pad, y); y += k * (r2 + gap * .5); }
  };
  const put = b => { // mascot: as large as the box allows, standing on its bottom; returns the width used
    if (!img) return 0;
    const s = Math.min(b.w / img.width, b.h / img.height), w = img.width * s, h = img.height * s;
    x.drawImage(img, b.x + (b.w - w) / 2, b.y + b.h - h, w, h); return w;
  };
  const brand = [[d.co[0], 800, 1, INK], [d.co[1], 800, d.co[1].length > 12 ? .42 : .55, HI]];
  if (lay.kind === 'van') {
    fit(box(N), [...brand, [d.svc, 600, .27, INK], [PHONE + '   ' + WEB, 800, .3, INK]], true);
    const b = box(M), p = b.h * .03; put({x: b.x + p, y: b.y + p, w: b.w - 2 * p, h: b.h - 2 * p});
  } else {
    const b = box(N), p = b.h * .06, mh = b.h - 2 * p, mw = img ? Math.min(b.w * .28, mh * img.width / img.height) : 0;
    const mb = {x: frontLeft ? b.x + p : b.x + b.w - p - mw, y: b.y + p, w: mw, h: mh}; put(mb); // mascot at the front end of the lock-up
    fit({x: frontLeft ? b.x + mw + p : b.x, y: b.y, w: b.w - mw - p, h: b.h}, brand, true);
    fit(box(C), [[PHONE, 800, 1, d.on], [WEB + '  ·  ' + d.svc, 700, .42, d.on]], false);
  }
  return c;
}

async function start(sec) {
  const [THREE, {OrbitControls}, {RoomEnvironment}] = await Promise.all([import('/studio/vendor/three/three.module.min.js'), import('/studio/vendor/three/OrbitControls.js'), import('/studio/vendor/three/RoomEnvironment.js')]);
  const META = await fetch(BASE + 'meta.json').then(r => r.json());
  const stage = sec.querySelector('.h3d-stage'), canvas = stage.querySelector('canvas'), wait = stage.querySelector('.h3d-wait');
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .9; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0); // no background: the page shows through
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 10000), controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.enablePan = false; controls.maxPolarAngle = Math.PI * .49; controls.autoRotate = true; controls.autoRotateSpeed = .9;
  controls.addEventListener('start', () => { controls.autoRotate = false; sec.querySelector('.h3d-hint')?.remove(); });
  const key = new THREE.DirectionalLight(0xffffff, 1); key.position.set(400, 800, 300); scene.add(key, new THREE.HemisphereLight(0xffffff, 0x444444, .35));
  // soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; { const g = sc.getContext('2d'), gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(.6, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false}));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .3; scene.add(shadow);

  const P = o => new THREE.MeshPhysicalMaterial(Object.assign({side: THREE.DoubleSide, envMapIntensity: .75}, o));
  const ROLE = {rubber: P({color: 0x151517, roughness: .92}), black: P({color: 0x18191b, roughness: .55}), interior: P({color: 0x1e1f22, roughness: .8}),
    chrome: P({color: 0xffffff, metalness: 1, roughness: .06}), silver: P({color: 0xb9bdc2, metalness: .85, roughness: .3}), light_grey: P({color: 0xcfd1d4, roughness: .5}),
    wheel: P({color: 0xc9ccd1, metalness: .6, roughness: .3, clearcoat: .6, clearcoatRoughness: .15}), rim: P({color: 0xc9ccd1, metalness: .6, roughness: .3, clearcoat: .6})};
  const LENS = {lens_clear: [0xdfe6ec, .35, 0], lens_red: [0xa0141a, .85, 0x2a0000], lens_orange: [0xd9740f, .85, 0x1a0800], lens_yellow: [0xe8c63a, .8, 0x151000], red_light: [0x9c1014, 1, 0x200000]};
  // tinted but see-through glass with strong reflections, so windows still read on black finishes
  const glassMat = P({color: 0x3a4652, roughness: .02, metalness: 0, transparent: true, opacity: .42, depthWrite: false, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: .02});
  // paint with the design projected on both sides (object space: x = width, y = up, z = length, front = +z)
  const U = {uArtL: {value: null}, uArtR: {value: null}, uOn: {value: 0}, uBox: {value: new THREE.Vector4()}};
  const paintMat = P({});
  paintMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vOP; varying vec3 vON;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; vON = objectNormal;');
    sh.fragmentShader = 'varying vec3 vOP; varying vec3 vON; uniform sampler2D uArtL, uArtR; uniform float uOn; uniform vec4 uBox;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (uOn > 0.5) { vec3 n = normalize(vON); float side = abs(n.x);
    if (side > 0.3 && n.x * vOP.x > 0.0) { // outer skin only (not the far wall of a pickup bed)
      float L = uBox.y - uBox.x; vec2 uv = vec2(n.x > 0.0 ? (uBox.y - vOP.z) / L : (vOP.z - uBox.x) / L, (vOP.y - uBox.z) / (uBox.w - uBox.z));
      if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) { vec4 t = n.x > 0.0 ? texture2D(uArtL, uv) : texture2D(uArtR, uv); t.a *= smoothstep(0.3, 0.55, side); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a); } } }`);
  };
  paintMat.customProgramCacheKey = () => 'h3dpaint';

  const state = {veh: START.veh, col: COLORS[0].key, des: START.des}, cache = {};
  let car = null, box = null, loadSeq = 0, paintSeq = 0;
  async function model(k) {
    if (cache[k]) return cache[k];
    let b = await fetch(BASE + 'models/' + k + '.m3d').then(r => { if (!r.ok) throw Error('model ' + r.status); return r.arrayBuffer(); });
    const h = new Uint8Array(b, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const meta = META[k].meta, mn = meta.min, mx = meta.max, s = [0, 1, 2].map(i => (mx[i] - mn[i]) / 65535), g = new THREE.Group();
    for (const p of meta.parts) {
      const q = new Uint16Array(b, p.pos, p.nv * 3), pos = new Float32Array(p.nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = mn[i % 3] + q[i] * s[i % 3];
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setIndex(new THREE.BufferAttribute((p.i32 ? new Uint32Array(b, p.idx, p.nt * 3) : new Uint16Array(b, p.idx, p.nt * 3)).slice(), 1)); geo.computeVertexNormals();
      let mesh;
      if (p.role === 'paint') { // panels flagged chrome / black keep that trim, everything else is wrap
        mesh = new THREE.Mesh(geo, [paintMat, ROLE.chrome, ROLE.black]); geo.clearGroups();
        let cs = -1, cn = 0, cm = -1; const flush = () => { if (cn) geo.addGroup(cs * 3, cn * 3, cm); };
        for (const [st, n, , trim] of p.panels) { const mi = trim === 'chrome' ? 1 : trim ? 2 : 0; if (mi === cm && st === cs + cn) { cn += n; continue; } flush(); cs = st; cn = n; cm = mi; } // one draw per run of panels
        flush();
      } else if (p.role === 'glass') { mesh = new THREE.Mesh(geo, glassMat); mesh.renderOrder = 3; }
      else if (LENS[p.role]) { const [c, o, e] = LENS[p.role]; mesh = new THREE.Mesh(geo, P({color: c, roughness: .08, metalness: .1, transparent: o < 1, opacity: o, emissive: e, depthWrite: o >= 1})); mesh.renderOrder = 2; }
      else mesh = new THREE.Mesh(geo, ROLE[p.role] || ROLE.black);
      g.add(mesh);
    }
    return cache[k] = {g, size: new THREE.Vector3(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]), min: mn, max: mx};
  }
  function frame(m, first) {
    const r = Math.max(m.size.x, m.size.y, m.size.z); controls.target.set(0, m.size.y * .42, 0);
    controls.minDistance = r * .7; controls.maxDistance = r * 2.6; shadow.scale.set(m.size.x * 1.5, m.size.z * 1.25, 1);
    if (first) camera.position.set(r * .95, m.size.y * .42 + r * .32, r * 1.05); else { const d = camera.position.clone().sub(controls.target).setLength(r * 1.45); camera.position.copy(controls.target).add(d); }
    controls.update();
  }
  function paint() {
    const c = COLORS.find(x => x.key === state.col), f = c.f;
    paintMat.color.set(c.hex); paintMat.roughness = f.r; paintMat.metalness = f.m; paintMat.clearcoat = f.cc; paintMat.clearcoatRoughness = f.ccr;
    paintMat.iridescence = f.ir ? 1 : 0; paintMat.iridescenceIOR = 2.0; paintMat.iridescenceThicknessRange = [380, 1150];
    const v = VEHICLES.find(x => x.key === state.veh), d = DESIGNS.find(x => x.key === state.des), lay = META[state.veh].layout;
    const on = v.designs && lay && d.co && box, seq = ++paintSeq;
    if (!on) { U.uOn.value = 0; return; }
    Promise.all([mascot(d.key).catch(() => null), document.fonts ? document.fonts.load(`800 40px ${FONT}`).catch(() => 0) : 0]).then(([img]) => {
      if (seq !== paintSeq) return;
      const aspect = box.size.z / (box.size.y * .97);
      for (const [u, fl] of [['uArtL', true], ['uArtR', false]]) { U[u].value?.dispose(); const t = new THREE.CanvasTexture(drawDesign(d, lay, aspect, fl, state.col, img)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; U[u].value = t; }
      U.uBox.value.set(box.min[2], box.max[2], box.min[1] + box.size.y * .03, box.max[1]); U.uOn.value = 1;
    });
  }
  async function show(k, first) {
    const seq = ++loadSeq; wait.hidden = false; wait.textContent = 'Loading ' + VEHICLES.find(v => v.key === k).name + '…';
    try {
      const m = await model(k); if (seq !== loadSeq) return;
      if (car) scene.remove(car); car = m.g; scene.add(car); box = m; frame(m, first); paint(); wait.hidden = true;
    } catch (e) { console.warn('home 3D', e); wait.textContent = 'The 3D preview could not load.'; }
  }
  sec.querySelector('[data-deswrap]').hidden = !VEHICLES.find(v => v.key === START.veh).designs;
  sec.addEventListener('click', e => {
    const b = e.target.closest('button[data-veh],button[data-col],button[data-des]'); if (!b) return;
    const grp = b.parentElement; grp.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (b.dataset.veh) { state.veh = b.dataset.veh; const v = VEHICLES.find(x => x.key === state.veh); sec.querySelector('[data-deswrap]').hidden = !v.designs; show(state.veh); }
    if (b.dataset.col) { state.col = b.dataset.col; paint(); }
    if (b.dataset.des) { state.des = b.dataset.des; paint(); }
  });
  const size = () => { const r = stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size();
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(() => { if (!visible) return; controls.update(); renderer.render(scene, camera); });
  show(state.veh, true);
}

export function mount() {
  if (document.querySelector('[data-home3d]')) return;
  const hero = document.querySelector('main .hhero'); if (!hero) return;
  if (!document.getElementById('home3d-css')) { const st = document.createElement('style'); st.id = 'home3d-css'; st.textContent = CSS; document.head.append(st); }
  hero.insertAdjacentHTML('afterend', sectionHTML());
  const sec = document.querySelector('[data-home3d]');
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(sec).catch(e => { console.warn('home 3D', e); const w = sec.querySelector('.h3d-wait'); if (w) w.textContent = 'The 3D preview could not load on this device.'; }); } }, {rootMargin: '300px'});
  io.observe(sec);
}
