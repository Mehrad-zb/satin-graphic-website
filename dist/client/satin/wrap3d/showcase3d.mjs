// Home page: one fully wrapped work van in 3D (drag to turn it), big type behind it and a big "Open Design Studio" button that
// opens the Design Studio on the same vehicle (2D sides with the live 3D view beside them). Replaces "See your vehicle wrapped".
import {loadThree, fetchModel, materials, buildModel, contactShadow, modelList} from './engine.mjs?v=1';
import {DESIGNS, wrapCanvases, wrapShader, mascot} from './home3d.mjs?v=8';

const LANG = (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1] || 'en', PRE = LANG === 'en' ? '/satin' : '/satin/' + LANG;
const T = {
  en: {eb: 'Design Studio · live 3D', big: ['Design it.', 'See it in 3D.'], p: 'Drag the van to turn it around. In the Design Studio you design each side in 2D — the 3D view beside it shows the wrap on the real vehicle as you go.', cta: 'Open the Design Studio', drag: 'Drag to rotate'},
  fa: {eb: 'استودیوی طراحی · سه‌بعدی زنده', big: ['طراحی کنید.', 'سه‌بعدی ببینید.'], p: 'ون را بکشید تا بچرخد. در استودیوی طراحی هر طرف خودرو را دوبعدی طراحی می‌کنید و نمای سه‌بعدی کنارش همان لحظه روکش را روی خودروی واقعی نشان می‌دهد.', cta: 'ورود به استودیوی طراحی', drag: 'برای چرخاندن بکشید'},
  fr: {eb: 'Design Studio · 3D en direct', big: ['Créez-le.', 'Voyez-le en 3D.'], p: 'Faites tourner le fourgon. Dans le Design Studio, vous créez chaque côté en 2D — la vue 3D à côté montre le covering sur le vrai véhicule.', cta: 'Ouvrir le Design Studio', drag: 'Glissez pour tourner'},
  es: {eb: 'Design Studio · 3D en vivo', big: ['Diséñalo.', 'Míralo en 3D.'], p: 'Arrastra la van para girarla. En el Design Studio diseñas cada lado en 2D y la vista 3D al lado muestra el vinil en el vehículo real.', cta: 'Abrir el Design Studio', drag: 'Arrastra para girar'}
}[LANG];
const VEH = 'transit', BODY_ID = 'transit-148-medium', DES = 'plumber';
const CSS = `.sx3d{position:relative;padding:clamp(40px,7vw,96px) 0 clamp(36px,6vw,80px);overflow:hidden;background:transparent}
.sx3d .sx-eb{margin:0 0 6px;text-align:center;font:700 12px/1.2 inherit;letter-spacing:.42em;text-transform:uppercase;color:#141821}
.sx3d .sx-scene{position:relative;height:clamp(360px,46vw,620px)}
.sx3d .sx-big{position:absolute;inset:0 0 auto;margin:0;display:flex;flex-direction:column;align-items:center;text-align:center;pointer-events:none;
 font-family:Anton,"Archivo Black","Arial Black",Impact,sans-serif!important;font-weight:400!important;font-style:normal!important;text-transform:uppercase;line-height:.88!important;letter-spacing:-.005em!important;color:var(--ice,#d71f3a);
 font-size:clamp(56px,10.5vw,180px);transform:translate3d(0,calc(var(--p,0) * -70px),0) skewX(-7deg)}
.sx3d .sx-big span+span{color:#121620;font-size:.72em}
.sx3d .sx-stage{position:absolute;inset:26% -4% -2%;z-index:2}
.sx3d .sx-stage canvas{width:100%!important;height:100%!important;display:block;cursor:grab;touch-action:pan-y}
.sx3d .sx-stage canvas:active{cursor:grabbing}
.sx3d .sx-wait{position:absolute;inset:0;display:grid;place-items:center;color:#5b6472;font-size:14px}
.sx3d .sx-hint{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);z-index:3;padding:7px 14px;border-radius:999px;background:#ffffffd9;color:#2b313b;font:600 12px/1 inherit;box-shadow:0 6px 18px #0f172a1a;pointer-events:none;transition:opacity .4s}
.sx3d .sx-below{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center;margin-top:8px}
.sx3d .sx-below p{max-width:640px;margin:0;color:#4a5260;font-size:17px;line-height:1.55}
.sx3d .sx-cta{display:inline-flex;align-items:center;gap:14px;padding:22px 38px;border-radius:999px;background:var(--ice,#d71f3a);color:#fff;font:800 clamp(17px,1.6vw,22px)/1 inherit;text-decoration:none;box-shadow:0 18px 40px #d71f3a40;transition:transform .25s,box-shadow .25s}
.sx3d .sx-cta:hover{transform:translateY(-3px);box-shadow:0 24px 50px #d71f3a55;color:#fff}
.sx3d .sx-cta svg{width:22px;height:22px}
@media(max-width:700px){.sx3d .sx-stage{inset:24% -10% 0}.sx3d .sx-cta{padding:18px 26px}}`;

export function mount(after) {
  const had = document.querySelector('.sx3d'); if (had) { if (after && after.nextElementSibling !== had) after.after(had); return had; } if (!after) return;
  if (!document.getElementById('sx3d-css')) { const st = document.createElement('style'); st.id = 'sx3d-css'; st.textContent = CSS; document.head.append(st); }
  const sec = document.createElement('section'); sec.className = 'sx3d';
  const href = `${PRE}/design-studio/?product=vehicle-van&body=${BODY_ID}`;
  sec.innerHTML = `<div class="wrap"><p class="sx-eb">${T.eb}</p><div class="sx-scene"><p class="sx-big par" aria-hidden="true"><span>${T.big[0]}</span><span>${T.big[1]}</span></p><div class="sx-stage"><div class="sx-wait">…</div><span class="sx-hint">${T.drag}</span></div></div>
<div class="sx-below"><p>${T.p}</p><a class="sx-cta" href="${href}">${T.cta}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div></div>`;
  after.after(sec);
  const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); start(sec).catch(e => { console.warn('showcase 3D', e); const w = sec.querySelector('.sx-wait'); if (w) w.textContent = ''; }); }, {rootMargin: '300px'});
  io.observe(sec);
  return sec;
}

async function start(sec) {
  const {THREE, OrbitControls, RoomEnvironment} = await loadThree();
  const stage = sec.querySelector('.sx-stage'), wait = sec.querySelector('.sx-wait');
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.25), 2)); // speed: was up to 2.5× renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0, 0);
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .02).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(500, 900, 650);
  const fill = new THREE.DirectionalLight(0xf2f5ff, .8); fill.position.set(-700, 400, 250);
  const rim = new THREE.DirectionalLight(0xffffff, .7); rim.position.set(-250, 650, -850);
  scene.add(key, fill, rim, new THREE.HemisphereLight(0xffffff, 0xbcc3cc, .9));
  scene.add(contactShadow(THREE, .42));
  const camera = new THREE.PerspectiveCamera(26, 1, 5, 20000), controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, {enableDamping: true, enablePan: false, enableZoom: false, autoRotate: true, autoRotateSpeed: 1.6, minPolarAngle: Math.PI * .28, maxPolarAngle: Math.PI * .49});
  let idle = 0; controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idle); sec.querySelector('.sx-hint').style.opacity = 0; });
  controls.addEventListener('end', () => { clearTimeout(idle); idle = setTimeout(() => { controls.autoRotate = true; }, 2500); }); // keeps turning after the visitor lets go
  const mats = materials(THREE), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const U = {tL: {value: blank}, tR: {value: blank}, tT: {value: blank}, tF: {value: blank}, tB: {value: blank}, bMin: {value: new THREE.Vector3()}, bMax: {value: new THREE.Vector3()}, uOn: {value: 0}};
  // satin wrap: soft highlights, the print reads clearly from every side
  const paint = mats.P({color: '#f3f4f1', roughness: .42, metalness: .02, clearcoat: .3, clearcoatRoughness: .35, envMapIntensity: 1});
  paint.onBeforeCompile = sh => wrapShader(sh, U); paint.customProgramCacheKey = () => 'sx3d-wrap';
  const list = (await modelList()).models, entry = list.find(m => m.key === VEH) || list.find(m => m.designs && m.layout);
  const m = buildModel(THREE, await fetchModel(entry), mats, paint); scene.add(m.g);
  const d = DESIGNS.find(x => x.key === DES), img = await mascot(d.key).catch(() => null);
  if (!document.getElementById('ice-anton')) { const l = document.createElement('link'); l.id = 'ice-anton'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'; document.head.append(l); }
  if (document.fonts) await Promise.all([document.fonts.load('800 40px "Plus Jakarta Sans", Manrope, Inter'), document.fonts.load('italic 400 40px Anton')]).catch(() => 0);
  // the full wrap: a flat side artwork (ChatGPT) on both sides, matching roof, hood and rear; the trade design if the picture is missing
  const art = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); ok(null); });
  const cs = livery(m.size);
  for (const k of ['L', 'R', 'T', 'F', 'B']) { const t = new THREE.CanvasTexture(cs[k]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); U['t' + k].value = t; }
  U.bMin.value.set(...m.min); U.bMax.value.set(...m.max); U.uOn.value = 1;
  scene.children.find(c => c.geometry?.type === 'PlaneGeometry')?.scale.set(m.size.x * 1.6, m.size.z * 1.3, 1);
  const r = Math.max(m.size.x, m.size.y, m.size.z); controls.target.set(0, m.size.y * .42, 0);
  const place = () => { const dist = r * (camera.aspect < 1 ? 2.2 : 1.6); camera.position.set(dist * .74, m.size.y * .42 + dist * .2, dist * .68); controls.update(); };
  const size = () => { const b = stage.getBoundingClientRect(); renderer.setSize(b.width, b.height, false); camera.aspect = b.width / Math.max(1, b.height); camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size(); place(); wait.remove();
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(() => { if (!visible || document.hidden) return; controls.update(); renderer.render(scene, camera); });
}

// side artwork on both sides (front of the artwork = front of the van), black roof with red stripes, red / black hood and a branded rear
// Satin Graphic full wrap (Nov 2026): logo red body, a black lower body that rises toward the rear with a white pinstripe,
// a black slash behind the cab, fine halftone dots fading toward the back, black nose and roof with red racing stripes,
// and the name on both sides and on the rear doors. Drawn here, so no artwork picture is needed.
function livery(size) {
  const RED = '#ED1C24', RED2 = '#B9131A', BLK = '#121316';
  const W = 2400, H = Math.round(W * size.y * .97 / size.z), mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const font = (w, px) => `italic ${w} ${px}px Anton, "Archivo Black", "Arial Black", Impact, sans-serif`;
  const dots = (x, w, h, x0, x1, y0, y1, col) => { // halftone: dots grow toward x1 / y1
    x.save(); x.fillStyle = col; const s = h * .028;
    for (let yy = y0; yy < y1; yy += s) for (let xx = x0 + ((Math.round((yy - y0) / s) % 2) * s / 2); xx < x1; xx += s) {
      const k = Math.min(1, Math.max(0, (xx - x0) / (x1 - x0))) * Math.min(1, Math.max(0, (yy - y0) / (y1 - y0)) * 1.3 + .2);
      const r = s * .46 * k; if (r < .6) continue; x.beginPath(); x.arc(xx, yy, r, 0, Math.PI * 2); x.fill(); }
    x.restore(); };
  const base = (x) => { // the side seen with the front on the left
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, RED); g.addColorStop(.7, RED); g.addColorStop(1, RED2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    dots(x, W, H, W * .55, W, H * .05, H * .72, 'rgba(120,8,12,.30)');
    // black slash behind the cab door, leaning forward
    x.fillStyle = BLK; x.beginPath(); x.moveTo(W * .335, H); x.lineTo(W * .385, H); x.lineTo(W * .335, 0); x.lineTo(W * .285, 0); x.closePath(); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(W * .389, H); x.lineTo(W * .397, H); x.lineTo(W * .347, 0); x.lineTo(W * .339, 0); x.closePath(); x.fill();
    // black lower body, rising toward the rear, with a white pinstripe and a thin red line inside it
    const edge = (o) => { x.beginPath(); x.moveTo(0, H * (.80 + o)); x.bezierCurveTo(W * .35, H * (.80 + o), W * .62, H * (.70 + o), W, H * (.56 + o)); };
    edge(0); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fillStyle = BLK; x.fill();
    x.lineCap = 'round'; edge(-.012); x.strokeStyle = '#fff'; x.lineWidth = H * .012; x.stroke();
    edge(.035); x.strokeStyle = RED; x.lineWidth = H * .006; x.stroke();
    // the nose wraps round to the sides in black
    const n = x.createLinearGradient(0, 0, W * .1, 0); n.addColorStop(0, BLK); n.addColorStop(.75, BLK); n.addColorStop(1, 'rgba(18,19,22,0)'); x.fillStyle = n; x.fillRect(0, 0, W * .1, H);
  };
  const side = frontLeft => {
    const [c, x] = mk(W, H);
    x.save(); if (!frontLeft) { x.translate(W, 0); x.scale(-1, 1); } base(x); x.restore();
    // lettering on the cargo panel: behind the cab door, under the roof line, above the wheels (never on the windows)
    const cx = (frontLeft ? .645 : .355) * W, zone = W * .5; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (txt, w, max) => { let px = max; x.font = font(400, px); while (x.measureText(txt).width > w && px > 10) { px -= 2; x.font = font(400, px); } return px; };
    x.shadowColor = 'rgba(60,0,0,.35)'; x.shadowBlur = H * .012; x.shadowOffsetY = H * .004;
    fit('SATIN GRAPHIC', zone, H * .21); x.fillStyle = '#fff'; x.fillText('SATIN GRAPHIC', cx, H * .30);
    const tp = fit('VEHICLE WRAPS · PRINT · SIGNS', zone * .82, H * .07);
    x.shadowBlur = 0; x.shadowOffsetY = 0;
    const tw = x.measureText('VEHICLE WRAPS · PRINT · SIGNS').width + tp * 1.2;
    x.fillStyle = BLK; x.beginPath(); x.roundRect(cx - tw / 2, H * .43 - tp * .72, tw, tp * 1.44, tp * .3); x.fill();
    x.fillStyle = '#fff'; x.fillText('VEHICLE WRAPS · PRINT · SIGNS', cx, H * .43);
    x.font = `800 ${Math.round(H * .056)}px Manrope, "Plus Jakarta Sans", Arial, sans-serif`; x.fillStyle = '#fff'; x.fillText('satingraphic.ca  ·  Vaughan', cx, H * .53);
    return c; };
  const L = side(true), R = side(false);
  const stripes = (x, w, h) => { x.fillStyle = RED; x.fillRect(w * .4, 0, w * .06, h); x.fillRect(w * .54, 0, w * .06, h); x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(w * .465, 0, w * .008, h); x.fillRect(w * .527, 0, w * .008, h); };
  const Wd = 1200, Lt = Math.round(Wd * size.z / size.x), [T, t] = mk(Wd, Lt); t.fillStyle = BLK; t.fillRect(0, 0, Wd, Lt); stripes(t, Wd, Lt);
  const Hf = Math.round(Wd * size.y * .97 / size.x), [F, f] = mk(Wd, Hf); f.fillStyle = BLK; f.fillRect(0, 0, Wd, Hf); stripes(f, Wd, Hf * .7);
  // rear doors: red, black lower part with a white pinstripe; the name in the black band under the handle, above the bumper
  const [B, b] = mk(Wd, Hf), y0 = Hf * .575, y1 = Hf * .695;
  b.fillStyle = RED2; b.fillRect(0, 0, Wd, Hf); dots(b, Wd, Hf, 0, Wd, 0, y0, 'rgba(120,8,12,.25)');
  b.fillStyle = BLK; b.fillRect(0, y0, Wd, Hf - y0); b.fillStyle = '#fff'; b.fillRect(0, y0 - Hf * .012, Wd, Hf * .008); b.fillStyle = RED; b.fillRect(0, y1 + Hf * .01, Wd, Hf * .006);
  b.fillStyle = '#fff'; b.textAlign = 'center'; b.textBaseline = 'middle'; let px = Math.round(Hf * .085); b.font = font(400, px);
  while (b.measureText('SATIN GRAPHIC').width > Wd * .46 && px > 10) { px -= 2; b.font = font(400, px); }
  b.fillText('SATIN GRAPHIC', Wd / 2, (y0 + y1) / 2 + Hf * .002);
  // upper doors: the web address and what we do, across both doors
  b.shadowColor = 'rgba(60,0,0,.35)'; b.shadowBlur = Hf * .01;
  px = Math.round(Hf * .07); b.font = `800 ${px}px Manrope, "Plus Jakarta Sans", Arial, sans-serif`;
  while (b.measureText('satingraphic.ca').width > Wd * .5 && px > 10) { px -= 2; b.font = `800 ${px}px Manrope, "Plus Jakarta Sans", Arial, sans-serif`; }
  b.fillText('satingraphic.ca', Wd / 2, Hf * .3);
  px = Math.round(Hf * .05); b.font = font(400, px);
  while (b.measureText('VEHICLE WRAPS · PRINT · SIGNS').width > Wd * .5 && px > 10) { px -= 2; b.font = font(400, px); }
  b.fillText('VEHICLE WRAPS · PRINT · SIGNS', Wd / 2, Hf * .385); b.shadowBlur = 0;
  for (const c of [L, R, T, F, B]) pattern(c); // a fine carbon / hex texture on the black parts
  return { L, R, T, F, B };
}

function artCanvases(img, size) {
  const W = 2400, H = Math.round(W * size.y * .97 / size.z), mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  // the artwork's left edge is the front of the van; the passenger side gets it mirrored so the swooshes run front to back there too.
  // The lettering is drawn here (not in the picture), on the cargo panel only: behind the cab door, under the roof line, above the wheels —
  // never on the windows.
  const font = (w, px) => `italic ${w} ${px}px Anton, "Archivo Black", "Arial Black", Impact, sans-serif`;
  const side = frontLeft => { const [c, x] = mk(W, H), r = Math.max(W / img.width, H / img.height), dw = img.width * r, dh = img.height * r;
    x.save(); if (!frontLeft) { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(img, (W - dw) / 2, (H - dh) * .5, dw, dh); x.restore();
    if (frontLeft) dark(c, 0, .1); else dark(c, .9, 1); // the nose wraps round to the sides: black there too, like the front
    const cx = (frontLeft ? .645 : .355) * W, zone = W * .5; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (txt, w, max) => { let px = max; x.font = font(400, px); while (x.measureText(txt).width > w && px > 10) { px -= 2; x.font = font(400, px); } return px; };
    x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = H * .01;
    fit('SATIN GRAPHIC', zone, H * .2); x.fillStyle = '#fff'; x.fillText('SATIN GRAPHIC', cx, H * .31);
    fit('VEHICLE WRAPS · PRINT · SIGNS', zone * .9, H * .075); x.fillStyle = '#fff'; x.fillText('VEHICLE WRAPS · PRINT · SIGNS', cx, H * .435);
    x.font = `700 ${Math.round(H * .055)}px Manrope, "Plus Jakarta Sans", Arial, sans-serif`; x.fillStyle = '#fff'; x.fillText('satingraphic.ca  ·  Vaughan', cx, H * .515);
    return c; };
  const L = side(true), R = side(false);
  // hood, front, roof and rear use the same artwork (symmetric where the van is seen head-on), plus two red racing stripes
  const sym = (c, x, w, h) => { const half = w / 2, r = Math.max(half / img.width, h / img.height), dw = img.width * r, dh = img.height * r;
    x.save(); x.beginPath(); x.rect(0, 0, half + 1, h); x.clip(); x.drawImage(img, half - dw * .78, (h - dh) / 2, dw, dh); x.restore();
    x.save(); x.translate(w, 0); x.scale(-1, 1); x.beginPath(); x.rect(0, 0, half + 1, h); x.clip(); x.drawImage(img, half - dw * .78, (h - dh) / 2, dw, dh); x.restore(); };
  const stripes = (x, w, h) => { x.fillStyle = '#d71f3a'; x.fillRect(w * .4, 0, w * .06, h); x.fillRect(w * .54, 0, w * .06, h); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(w * .46, 0, w * .008, h); x.fillRect(w * .532, 0, w * .008, h); };
  const Wd = 1200, Lt = Math.round(Wd * size.z / size.x), [T, t] = mk(Wd, Lt);
  t.save(); t.translate(Wd, 0); t.rotate(Math.PI / 2); { const r = Math.max(Lt / img.width, Wd / img.height); t.drawImage(img, (Lt - img.width * r) / 2, (Wd - img.height * r) / 2, img.width * r, img.height * r); } t.restore(); // the artwork's front edge to the van's front
  dark(T); stripes(t, Wd, Lt);
  const Hf = Math.round(Wd * size.y * .97 / size.x), [F, f] = mk(Wd, Hf); sym(F, f, Wd, Hf); dark(F); stripes(f, Wd, Hf * .7); // the nose is black (no white around the grille and headlights)
  // rear: the name sits in a black channel between two red lines, on the lower doors — under the handle, above the bumper,
  // narrow enough to clear the badge (canvas y .575–.695 is that strip on the Transit's doors)
  const [B, b] = mk(Wd, Hf); sym(B, b, Wd, Hf); dark(B); const y0 = Hf * .575, y1 = Hf * .695;
  b.fillStyle = '#121316'; b.fillRect(0, y0, Wd, y1 - y0); b.fillStyle = '#d71f3a'; b.fillRect(0, y0, Wd, Hf * .012); b.fillRect(0, y1 - Hf * .012, Wd, Hf * .012);
  b.fillStyle = '#fff'; b.textAlign = 'center'; b.textBaseline = 'middle'; let px = Math.round(Hf * .072); b.font = font(400, px);
  while (b.measureText('SATIN GRAPHIC').width > Wd * .42 && px > 10) { px -= 2; b.font = font(400, px); }
  b.fillText('SATIN GRAPHIC', Wd / 2, (y0 + y1) / 2 + Hf * .002);
  for (const c of [L, R, T, F, B]) pattern(c); // no plain black: a fine carbon / hex texture on the dark parts
  return {L, R, T, F, B};
}

// light, grey parts of the picture turn wrap-black (the reds stay), so the nose, hood and roof read black and red
function dark(c, x0 = 0, x1 = 1) { // x0..x1: the part of the width to darken (with a soft edge)
  const x = c.getContext('2d'), a = x.getImageData(0, 0, c.width, c.height), d = a.data, w = c.width;
  for (let i = 0; i < d.length; i += 4) { const u = (i / 4 % w) / w, e = Math.min(1, (x0 <= 0 ? x1 - u : x1 >= 1 ? u - x0 : Math.min(u - x0, x1 - u)) / .04); if (e <= 0) continue; const r = d[i], g = d[i + 1], bl = d[i + 2], mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), l = r * .3 + g * .59 + bl * .11;
    const k = e * Math.min(1, Math.max(0, (l - 90) / 110)) * (1 - Math.min(1, (mx - mn) / 90)); if (k <= 0) continue;
    d[i] += (18 - r) * k; d[i + 1] += (19 - g) * k; d[i + 2] += (22 - bl) * k; }
  x.putImageData(a, 0, 0);
}

// fine hexagon + carbon texture, only on the dark parts of a wrap picture (the colours and lettering stay clean)
function pattern(c) {
  const w = c.width, h = c.height, p = document.createElement('canvas'); p.width = w; p.height = h; const g = p.getContext('2d');
  const R = Math.max(10, Math.round(Math.min(w, h) / 46)), dx = R * Math.sqrt(3), dy = R * 1.5;
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = Math.max(1.2, R * .12);
  for (let row = -1, y = 0; y < h + R * 2; row++, y = row * dy) for (let x = (row % 2) * dx / 2 - dx; x < w + dx; x += dx) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6; g.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)); } g.closePath(); g.stroke(); }
  g.globalCompositeOperation = 'destination-in'; const fade = g.createLinearGradient(0, 0, w, h); fade.addColorStop(0, 'rgba(0,0,0,.35)'); fade.addColorStop(.5, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = fade; g.fillRect(0, 0, w, h);
  const x = c.getContext('2d'), a = x.getImageData(0, 0, w, h), pd = g.getImageData(0, 0, w, h).data, d = a.data;
  for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (l > 70) continue; const k = (pd[i + 3] / 255) * (1 - l / 70) * 46; d[i] += k; d[i + 1] += k; d[i + 2] += k * 1.05; }
  x.putImageData(a, 0, 0);
}