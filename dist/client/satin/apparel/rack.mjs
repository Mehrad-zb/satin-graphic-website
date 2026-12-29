// Apparel landing (Satin Ice): six garments hanging side-on on a 3D clothing rack. Hover (or tap) one and it swings round to
// face you; click "Design it" and the Design Studio opens with that garment in 3D. Models: /studio/models/*.g3dz.
import {loadThree} from '/satin/wrap3d/engine.mjs?v=1';
import {loadG3D} from '/studio/garment3d.mjs?v=11';

const LANG = (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1] || 'en';
const PRE = LANG === 'en' ? '/satin' : '/satin/' + LANG;
import {LINEUP, fromPrice, money, thumbHTML, THUMB_CSS} from './lineup.mjs?v=2';
// the garments on the rack = Admin › Apparel products (lineup.json); key = 3D model kind, uid = line-up item
export const RACK = LINEUP.map(i => ({key: i.kind || 'tshirt', uid: i.id, id: i.product, model: i.model || '', rot: +i.rot || 0, ink: i.model ? i.ink : null, en: i.name, fa: i.fa || i.name, fr: i.name, es: i.name, note: i.note || ''}));
const T = {
  en: {eb: 'Custom apparel · Vaughan', h: ['Your brand,', 'on real apparel.'], sub: 'Pick a garment off the rack and design it in 3D — templates, mascots, logos and your own artwork. DTF, vinyl and embroidery, no minimums.', hint: 'Hover a garment — it turns to face you', tap: 'Tap a garment to see its front', design: 'Design it', colours: 'Colour on the rack', steps: [['Design in 3D', 'Start from hundreds of templates and elements, or upload your logo.'], ['Approve the mockup', 'See the front and back before you pay. Your design goes to our team.'], ['We print it', 'Printed in our Vaughan shop. Pickup or delivery across the GTA.']], all: 'Design in 3D', from: 'Starting from one piece'},
  fa: {eb: 'پوشاک سفارشی · وان', h: ['برند شما،', 'روی لباس واقعی.'], sub: 'یک لباس از رگال بردارید و سه‌بعدی طراحی کنید — قالب‌ها، ماسکات‌ها، لوگوها و طرح خودتان. چاپ DTF، وینیل و گلدوزی، بدون حداقل سفارش.', hint: 'نشانگر را روی لباس ببرید تا به سمت شما بچرخد', tap: 'روی لباس بزنید تا جلوی آن را ببینید', design: 'طراحی کن', colours: 'رنگ لباس‌ها', steps: [['طراحی سه‌بعدی', 'از صدها قالب و المان شروع کنید یا لوگوی خود را بارگذاری کنید.'], ['تأیید ماکاپ', 'جلو و پشت را قبل از پرداخت ببینید.'], ['چاپ می‌کنیم', 'چاپ در کارگاه وان؛ تحویل حضوری یا ارسال در GTA.']], all: 'طراحی سه‌بعدی', from: 'از یک عدد'},
  fr: {eb: 'Vêtements personnalisés · Vaughan', h: ['Votre marque,', 'sur de vrais vêtements.'], sub: 'Choisissez un vêtement sur le portant et créez-le en 3D — modèles, mascottes, logos et vos fichiers. DTF, vinyle et broderie, sans minimum.', hint: 'Survolez un vêtement : il se tourne vers vous', tap: 'Touchez un vêtement pour voir l’avant', design: 'Créer', colours: 'Couleur', steps: [['Créez en 3D', 'Des centaines de modèles et d’éléments, ou votre logo.'], ['Approuvez la maquette', 'Avant et dos avant de payer.'], ['On imprime', 'Imprimé à Vaughan. Ramassage ou livraison dans la RGT.']], all: 'Créer en 3D', from: 'Dès une pièce'},
  es: {eb: 'Ropa personalizada · Vaughan', h: ['Tu marca,', 'en ropa real.'], sub: 'Elige una prenda del perchero y diséñala en 3D — plantillas, mascotas, logotipos y tu arte. DTF, vinilo y bordado, sin mínimos.', hint: 'Pasa el cursor sobre una prenda: gira hacia ti', tap: 'Toca una prenda para ver el frente', design: 'Diseñar', colours: 'Color', steps: [['Diseña en 3D', 'Cientos de plantillas y elementos, o sube tu logotipo.'], ['Aprueba la maqueta', 'Frente y espalda antes de pagar.'], ['Lo imprimimos', 'Impreso en Vaughan. Recogida o entrega en el GTA.']], all: 'Diseñar en 3D', from: 'Desde una pieza'}
}[LANG];
const COLOURS = [['Navy', '#1f2a44'], ['White', '#f4f4f2'], ['Black', '#1b1c1f'], ['Heather Grey', '#9ea3a8'], ['Ice Blue', '#9cc7ec'], ['Red', '#C8141B'], ['Forest', '#24452f'], ['Sand', '#d8c7a6']];
const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const link = g => `${PRE}/design-studio/?product=${g.id}&item=${g.uid}&from=rack`;
const name = g => g[LANG] || g.en;

const CSS = `.ap-rack-page{grid-column:1/-1;width:100%;min-width:0;padding:clamp(20px,3vw,44px) 0 clamp(40px,5vw,70px)}
.ap-head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:28px;align-items:end;margin-bottom:10px}
.ap-head .ap-h1{margin:10px 0 0;color:var(--ink);max-width:none;font-size:clamp(36px,4.6vw,66px);line-height:.98;letter-spacing:-.045em;font-weight:700}
.ap-head .ap-h1 span{display:block}.ap-head .ap-h1 span+span{color:var(--ice-2,#C8141B)}
.ap-head>p{margin:0;color:var(--ink-2);font-size:clamp(15px,1.2vw,18px);line-height:1.55;max-width:48ch}
.ap-rack-page{display:block}
.ap-rack-page .ap-stage{position:relative;display:block;height:clamp(420px,50vw,680px);width:100vw;margin-bottom:clamp(10px,2vw,28px)!important;max-width:100vw;aspect-ratio:auto;margin:0 0 0 calc(50% - 50vw);background:radial-gradient(ellipse at 50% 85%,rgba(255,255,255,.95),rgba(233,240,247,.6) 45%,transparent 72%)}
.ap-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none}
.ap-wait{position:absolute;inset:0;display:grid;place-items:center}.ap-wait i{width:40px;height:40px;border-radius:50%;border:3px solid rgba(59,130,196,.18);border-top-color:var(--ice,#ED1C24);animation:iceSpin .9s linear infinite}
.ap-stage.ready .ap-wait{display:none}
.ap-stage.ap-photo{height:auto!important;width:calc(100% - 32px);max-width:760px;margin:8px auto 18px!important;background:none}
.ap-stage.ap-photo img{display:block;width:100%;height:auto;border-radius:18px;box-shadow:0 18px 40px -18px rgba(20,32,44,.35)}
.ap-hint{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.7);border:1px solid rgba(255,255,255,.8);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 10px 30px -18px rgba(20,40,70,.5);font-size:13px;color:var(--mut);white-space:nowrap}
.ap-hint i{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 3px #22c55e33}
.ap-tip{position:absolute;z-index:3;transform:translate(-50%,-100%);pointer-events:none;opacity:0;transition:opacity .25s,transform .25s;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.82);border:1px solid rgba(255,255,255,.9);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 22px 50px -24px rgba(20,40,70,.55);min-width:180px}
.ap-tip.on{opacity:1;pointer-events:auto;transform:translate(-50%,calc(-100% - 8px))}
.ap-tip b{display:block;font-size:16px;color:var(--ink)}.ap-tip small{display:block;color:var(--mut);font-size:12px;margin:2px 0 10px}
.ap-tip a{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:999px;background:var(--ink);color:#fff;text-decoration:none;font-weight:700;font-size:13.5px}
.ap-tip a:hover{background:var(--ice-2,#C8141B)}
.ap-sw{display:flex;align-items:center;gap:10px;justify-content:center;flex-wrap:wrap;margin:clamp(22px,3vw,40px) 0 26px;position:relative;z-index:2}
.ap-sw span{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.ap-sw button{width:28px;height:28px;border-radius:50%;border:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14);transition:transform .2s}
.ap-sw button[aria-pressed=true]{transform:scale(1.15);box-shadow:inset 0 0 0 1px rgba(0,0,0,.14),0 0 0 2px #fff,0 0 0 4px var(--ice,#ED1C24)}
.ap-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}.ap-cards .apl-th{width:64px;height:64px;margin-bottom:4px}.ap-from{font-size:13px;color:var(--mut);font-weight:600}
.ap-cards a{display:flex;flex-direction:column;gap:6px;padding:16px 14px;border-radius:18px;background:rgba(255,255,255,.7);border:1px solid var(--line);text-decoration:none;color:var(--ink);transition:transform .3s,box-shadow .3s,border-color .3s}
.ap-cards a:hover,.ap-cards a.on{transform:translateY(-3px);box-shadow:var(--shadow-lg);border-color:var(--ice-3,#F39A9E)}
.ap-cards b{font-size:15px}.ap-cards small{color:var(--mut);font-size:12px;line-height:1.35}.ap-cards em{margin-top:auto;padding-top:8px;font-style:normal;font-weight:700;font-size:13px;color:var(--ice-2,#C8141B);display:inline-flex;align-items:center;gap:6px}
.ap-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:clamp(30px,4vw,56px)}
.ap-steps div{padding:22px;border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,.5));border:1px solid var(--line)}
.ap-steps i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--ice-soft,#FFF3F3);color:var(--ice-2,#C8141B);font-style:normal;font-weight:800;margin-bottom:12px}
.ap-steps b{display:block;font-size:17px;margin-bottom:6px}.ap-steps p{margin:0;color:var(--mut);font-size:14.5px;line-height:1.5}
@media(max-width:1000px){.ap-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.ap-head{grid-template-columns:1fr}.ap-stage{height:420px}.ap-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.ap-steps{grid-template-columns:1fr}}`;

// landing hero: giant type behind two models wearing Satin apparel (navy tee, pink hoodie)
const DROP = {
  en: {k: 'Custom apparel · Vaughan', a: 'Wear', b: 'Your brand', l: 'No minimums', r: 'From 1 piece', p: 'Tees, hoodies, polos, sweatshirts and caps, printed or embroidered with your logo. Design it in 3D, see it on the garment, and we make it.', c1: 'Design yours in 3D', c2: 'Get a quote'},
  fa: {k: 'پوشاک سفارشی · وان', a: 'بپوشید', b: 'برند خودتان', l: 'بدون حداقل', r: 'از ۱ عدد', p: 'تی‌شرت، هودی، پولو، سویشرت و کلاه با لوگوی شما، چاپ یا گلدوزی. سه‌بعدی طراحی کنید، روی لباس ببینید و ما تولید می‌کنیم.', c1: 'طراحی سه‌بعدی', c2: 'درخواست قیمت'},
  fr: {k: 'Vêtements personnalisés · Vaughan', a: 'Portez', b: 'Votre marque', l: 'Sans minimum', r: 'Dès 1 pièce', p: 'T-shirts, hoodies, polos, chandails et casquettes, imprimés ou brodés avec votre logo. Créez-les en 3D, voyez le résultat, on les fabrique.', c1: 'Créer en 3D', c2: 'Obtenir un prix'},
  es: {k: 'Ropa personalizada · Vaughan', a: 'Viste', b: 'Tu marca', l: 'Sin mínimos', r: 'Desde 1 pieza', p: 'Camisetas, sudaderas, polos y gorras, impresos o bordados con tu logo. Diséñalo en 3D, míralo en la prenda y lo fabricamos.', c1: 'Diseña en 3D', c2: 'Pedir precio'}
}[LANG];
const DROP_CSS = `.ap-drop{position:relative;overflow:hidden;background:radial-gradient(70% 60% at 88% 35%,#FDECEC 0%,rgba(253,236,236,0) 62%),radial-gradient(55% 55% at 6% 85%,#eef0f3 0%,rgba(228,234,246,0) 70%),#fbfbfd;padding:clamp(26px,3.4vw,48px) 0 0;isolation:isolate}
.ap-drop .apd-in{position:relative;max-width:1240px;margin:0 auto;padding:0 20px;text-align:center}
.ap-drop .apd-k{font-size:13px;font-weight:700;letter-spacing:.42em;text-transform:uppercase;color:#14202c;margin:0 0 10px}
.ap-drop .apd-stage{position:relative;display:grid;justify-items:center}
.ap-drop .apd-t{position:absolute;inset:0 0 auto;display:grid;justify-items:center;line-height:.84;font-weight:900;text-transform:uppercase;color:#ED1C24;letter-spacing:-.02em;margin:0;z-index:1}
.ap-drop .apd-a{font-size:clamp(48px,7.6vw,118px)}
.ap-drop .apd-b{font-size:clamp(56px,12.6vw,200px);white-space:nowrap;letter-spacing:-.035em}
.ap-drop .apd-row{display:flex;justify-content:space-between;width:min(100%,1120px);font-size:clamp(28px,5vw,80px);margin-top:.14em;color:#14202c}
.ap-drop .apd-img{position:relative;z-index:2;width:clamp(280px,31vw,450px);margin-top:clamp(20px,3vw,40px);pointer-events:none;filter:drop-shadow(0 26px 26px rgba(15,23,42,.16))}
.ap-drop .apd-img img{display:block;width:100%;height:auto}
.ap-drop .apd-p{position:relative;z-index:3;max-width:580px;margin:0 auto;padding:22px 20px 0;font-size:16.5px;line-height:1.55;color:#334155;text-align:center}
.ap-drop .apd-cta{position:relative;z-index:3;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;padding:18px 20px clamp(34px,4vw,60px)}
.ap-drop .apd-cta a{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 26px;border-radius:999px;font-weight:700;font-size:15.5px;text-decoration:none;transition:transform .2s,box-shadow .2s}
.ap-drop .apd-cta a:first-child{background:#ED1C24;color:#fff;box-shadow:0 10px 26px rgba(237,28,36,.32)}
.ap-drop .apd-cta a:last-child{background:#14202c;color:#fff}
.ap-drop .apd-cta a:hover{transform:translateY(-2px)}
@media(max-width:720px){.ap-drop .apd-k{letter-spacing:.24em;font-size:11.5px}.ap-drop .apd-img{width:min(74vw,340px);margin-top:14vw}.ap-drop .apd-row{display:none}.ap-drop .apd-b{font-size:clamp(40px,14vw,90px)}.ap-drop .apd-a{font-size:clamp(36px,11vw,64px)}}
@media(prefers-reduced-motion:no-preference){.ap-drop .apd-img{animation:apdIn .9s cubic-bezier(.2,.8,.2,1) both}.ap-drop .apd-t>*{animation:apdUp .8s cubic-bezier(.2,.8,.2,1) both}.ap-drop .apd-b{animation-delay:.08s}.ap-drop .apd-row{animation-delay:.16s}}
@keyframes apdIn{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}@keyframes apdUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}`;
function dropHero(main, rackSec) {
  if (main.querySelector('.ap-drop')) return;
  const st = document.createElement('style'); st.textContent = DROP_CSS; document.head.append(st);
  const h = document.createElement('section'); h.className = 'ap-drop'; h.dataset.cmsSkip = '';
  h.innerHTML = `<div class="apd-in"><p class="apd-k">${DROP.k}</p><div class="apd-stage"><p class="apd-t" role="heading" aria-level="1"><span class="apd-a">${DROP.a}</span><span class="apd-b">${DROP.b}</span><span class="apd-row"><span>${DROP.l}</span><span>${DROP.r}</span></span></p>
  <div class="apd-img"><img src="/satin/apparel/hero-models.webp?v=1" width="1122" height="1402" alt="${LANG === 'en' ? 'Navy Satin t-shirt and pink Satin hoodie' : ''}" fetchpriority="high"></div></div></div>
  <p class="apd-p">${DROP.p}</p><div class="apd-cta"><a href="#ap-rack">${DROP.c1} ${ARROW}</a><a href="${PRE}/contact/">${DROP.c2}</a></div>`;
  h.querySelector('a[href="#ap-rack"]').onclick = e => { e.preventDefault(); rackSec.scrollIntoView({behavior: 'smooth', block: 'start'}); };
  main.prepend(h);
  // the old page heading becomes a section heading below the hero
  const old = rackSec.querySelector('.ap-h1'); if (old) old.setAttribute('aria-level', '2');
}

export function mountRackPage(main) {
  if (main.querySelector('.ap-rack-page')) return;
  if (!document.getElementById('ap-rack-css')) { const st = document.createElement('style'); st.id = 'ap-rack-css'; st.textContent = CSS + THUMB_CSS; document.head.append(st); }
  const sec = document.createElement('section'); sec.className = 'ap-rack-page'; sec.dataset.cmsSkip = '';
  sec.innerHTML = `<div class="wrap"><div class="ap-head"><div><span class="eyebrow">${T.eb}</span><p class="ap-h1" role="heading" aria-level="2"><span>${T.h[0]}</span><span>${T.h[1]}</span></p></div><p>${T.sub}</p></div></div>
  <div class="ap-stage"><div class="ap-wait"><i></i></div><div class="ap-hint"><i></i>${matchMedia('(hover: hover)').matches ? T.hint : T.tap}</div><div class="ap-tip"><b></b><small></small><span class="ap-tp"></span><a href="#">${T.design} ${ARROW}</a></div></div>
  <div class="wrap"><div class="ap-sw"><span>${T.colours}</span>${COLOURS.map(([n, c], i) => `<button type="button" title="${n}" aria-label="${n}" aria-pressed="${i === 0}" style="background:${c}" data-c="${c}"></button>`).join('')}</div>
  <div class="ap-cards">${RACK.map(g => `<a href="${link(g)}" data-k="${g.uid}">${thumbHTML(LINEUP.find(i => i.id === g.uid))}<b>${name(g)}</b><small>${g.note}</small><span class="ap-from" data-from="${g.id}"></span><em>${T.design} ${ARROW}</em></a>`).join('')}</div>
  <div class="ap-steps">${T.steps.map(([b, p], i) => `<div><i>${i + 1}</i><b>${b}</b><p>${p}</p></div>`).join('')}</div></div>`;
  main.prepend(sec); sec.id = 'ap-rack';
  sec.querySelectorAll('[data-from]').forEach(el => fromPrice(el.dataset.from).then(v => { if (v) el.textContent = (LANG === 'fa' ? 'از ' : LANG === 'fr' ? 'Dès ' : LANG === 'es' ? 'Desde ' : 'From ') + money(v); })); try { dropHero(main, sec); } catch (e) { console.warn('apparel hero', e); }
  const stage = sec.querySelector('.ap-stage');
  // phones / touch screens: the 3D rack needs hover to work, so they get a photo of the line-up instead (no WebGL download)
  if (matchMedia('(hover: none), (max-width: 720px)').matches) {
    stage.classList.add('ap-photo', 'ready'); stage.innerHTML = `<img src="/satin/img/cat-apparel.webp" width="960" height="720" alt="${T.eb}" decoding="async">`;
    sec.querySelector('.ap-sw')?.remove(); return;
  }
  const go = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; go.disconnect(); rack(stage, sec).catch(e => { console.warn('rack', e); stage.classList.add('ready'); }); }, {rootMargin: '200px'});
  go.observe(stage);
}

async function rack(stage, sec) {
  const {THREE, RoomEnvironment} = await loadThree();
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true}); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; renderer.setClearColor(0, 0);
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-60, 120, 140); scene.add(key, new THREE.HemisphereLight(0xffffff, 0xc9d3de, .7));
  const rim = new THREE.DirectionalLight(0xdfeaff, .7); rim.position.set(80, 60, -90); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 5000);

  // rack: chrome rail on two uprights with round bases
  const chrome = new THREE.MeshPhysicalMaterial({color: 0xd9dde2, metalness: 1, roughness: .18}), dark = new THREE.MeshPhysicalMaterial({color: 0x2b2f35, metalness: .35, roughness: .45});
  const R3 = RACK.slice(0, 6); // the 3D rack shows the first six (order in Admin › Apparel products); the cards below show all
  const GAP = 21, N = R3.length, W = GAP * (N - 1) + 34, H = 64, rackG = new THREE.Group(); scene.add(rackG);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, W, 24), dark); rail.rotation.z = Math.PI / 2; rail.position.y = H; // (no rail: the garments float in a row)
  const shC = document.createElement('canvas'); shC.width = shC.height = 256; { const g = shC.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(20,32,50,.26)'); gr.addColorStop(.55, 'rgba(20,32,50,.1)'); gr.addColorStop(1, 'rgba(20,32,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const shTex = new THREE.CanvasTexture(shC);
  const floorSh = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.35, 60), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(shC), transparent: true, depthWrite: false})); floorSh.rotation.x = -Math.PI / 2; floorSh.position.y = .05; // (no floor shadow: the rack floats)
  const hangerMat = new THREE.MeshPhysicalMaterial({color: 0x2b2f35, roughness: .4, clearcoat: .6});
  function hanger() {
    const g = new THREE.Group();
    const hook = new THREE.Mesh(new THREE.TorusGeometry(1.7, .22, 10, 30, Math.PI * 1.35), dark); hook.rotation.z = -Math.PI * .1; hook.position.y = 1.2; g.add(hook);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 2.4, 10), dark); stem.position.y = -.9; g.add(stem);
    const shape = new THREE.Shape(); shape.moveTo(-9.5, -5.4); shape.quadraticCurveTo(0, -1.2, 9.5, -5.4); shape.lineTo(9.5, -6.4); shape.lineTo(-9.5, -6.4); shape.lineTo(-9.5, -5.4);
    const bar = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {depth: 1, bevelEnabled: true, bevelSize: .3, bevelThickness: .3, bevelSegments: 2, curveSegments: 16}), hangerMat); bar.position.z = -.5; g.add(bar);
    return g;
  }
  // garments
  const cloth = new THREE.MeshPhysicalMaterial({color: 0x1f2a44, roughness: .9, sheen: .5, sheenRoughness: .8, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide});
  const markTex = new THREE.TextureLoader().load('/satin/apparel/satin-mark.png'); markTex.colorSpace = THREE.SRGBColorSpace; markTex.anisotropy = 8;
  const items = [], geos = await Promise.all(R3.map(g => loadG3D(g.model || '/studio/models/' + ({tank: 'tshirt', joggers: 'sweatshirt', bucket: 'cap'}[g.key] || g.key) + '.g3dz', 0, g.rot).catch(() => loadG3D('/studio/models/' + ({tank: 'tshirt', joggers: 'sweatshirt', bucket: 'cap'}[g.key] || g.key) + '.g3dz')).catch(() => null)));
  const SIDE = -1.32; // side-on, front turned a little toward the viewer
  R3.forEach((g, i) => {
    const geo = geos[i]; if (!geo) return;
    geo.computeBoundingBox(); const bb = geo.boundingBox, isCap = g.key === 'cap' || g.key === 'bucket';
    const sz = bb.max.y - bb.min.y, wd = bb.max.x - bb.min.x, dp = bb.max.z - bb.min.z, target = isCap ? 9 : 36, s = Math.min(target / sz, isCap ? 12 / wd : 30 / Math.max(dp, wd * .45)); // same height for every garment; side-on, the depth (not the arm span) uses the gap
    const mesh = new THREE.Mesh(geo, cloth.clone()); mesh.scale.setScalar(s);
    mesh.position.set(-(bb.max.x + bb.min.x) / 2 * s, -bb.max.y * s - (isCap ? 3 : 5.2), -(bb.max.z + bb.min.z) / 2 * s); const x0 = -W / 2 + 17 + i * GAP;
    const pivot = new THREE.Group(), x = -W / 2 + 17 + i * GAP; pivot.position.set(x, H, 0);
    const swing = new THREE.Group(); swing.rotation.y = SIDE; pivot.add(swing);
    // no hangers: the garments float; a soft shadow appears under the one you point at
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: shTex, transparent: true, depthWrite: false, opacity: 0})); shadow.rotation.x = -Math.PI / 2.6; shadow.renderOrder = -1;
    { const bw = (bb.max.x - bb.min.x) * s; shadow.scale.set(bw * 1.15, Math.max(6, bw * .45), 1); shadow.position.set(x, H - (bb.max.y - bb.min.y) * s - (isCap ? 3 : 5.2) - 3, 2); } rackG.add(shadow);
    swing.add(mesh); rackG.add(pivot);
    // the Satin logo is printed into the cloth itself (projected from the front in the model's own space), so it follows the folds
    const LU = {uLogo: {value: markTex}, uLC: {value: new THREE.Vector3()}, uLS: {value: new THREE.Vector2(1, 1)}, uLO: {value: 0}};
    mesh.material.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, LU);
      sh.vertexShader = 'varying vec3 vGP; varying vec3 vGN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGP = position; vGN = objectNormal;');
      sh.fragmentShader = 'varying vec3 vGP; varying vec3 vGN; uniform sampler2D uLogo; uniform vec3 uLC; uniform vec2 uLS; uniform float uLO;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      if (uLO > 0.01 && gl_FrontFacing && normalize(vGN).z > 0.12 && vGP.z > uLC.z - uLS.x * 0.7) { vec2 uv = (vGP.xy - uLC.xy) / uLS + 0.5;
        if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) { vec4 t = texture2D(uLogo, uv); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a * uLO); } }`);
    };
    mesh.material.customProgramCacheKey = () => 'rack-logo';
    items.push({g, pivot, swing, mesh, logo: LU, rot: SIDE, z: 0, lift: 0, sc: 1, dx: 0, x, isCap, shadow});
  });
  // logo spot (model space, front = +z): a ray from in front of the chest — or the cap's front panel — onto the cloth
  scene.updateMatrixWorld(true);
  for (const it of items) {
    const gb = it.mesh.geometry.boundingBox, h = gb.max.y - gb.min.y, w = gb.max.x - gb.min.x;
    // garments with their own model: the logo sits in the upper part of the front print area (inkdin areas), not on the collar
    const ga = it.g.ink?.front, ud = it.mesh.geometry.userData || {}, us = ud.s || 1;
    let py = it.isCap ? gb.min.y + h * .62 : gb.max.y - h * .27, px = (gb.min.x + gb.max.x) / 2;
    if (ga && ud.off != null) { py = (ga[1][1] + ga[2][1] * .18) * us + ud.off; px = ga[1][0] * us + (ud.offx || 0); }
    const o = new THREE.Vector3(px, py, gb.max.z + h).applyMatrix4(it.mesh.matrixWorld), dir = new THREE.Vector3(0, 0, -1).transformDirection(it.mesh.matrixWorld);
    const hit = new THREE.Raycaster(o, dir).intersectObject(it.mesh, false)[0], p = hit ? it.mesh.worldToLocal(hit.point.clone()) : new THREE.Vector3(px, py, gb.max.z);
    const size = ga && ud.off != null ? ga[2][0] * us * (it.isCap ? .5 : .42) : it.isCap ? w * .3 : w * .17; it.logo.uLC.value.copy(p); it.logo.uLS.value.set(size, size * 330 / 436);
  }
  const fit = () => { const r = stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height);
    const vf = THREE.MathUtils.degToRad(camera.fov / 2), halfW = W / 2 * 1.08, halfH = H / 2 * 1.12;
    const d = Math.max(halfH / Math.tan(vf), halfW / (Math.tan(vf) * camera.aspect)); camera.position.set(0, H * .62, d * 1.02); camera.lookAt(0, H * .5, 0); camera.near = Math.max(1, d * .4); camera.far = d * 4; camera.updateProjectionMatrix(); /* tight depth range: no flicker between the cloth layers */ };
  new ResizeObserver(fit).observe(stage); fit();
  // interaction
  const tip = stage.querySelector('.ap-tip'), cards = [...sec.querySelectorAll('.ap-cards a')];
  const ray = new THREE.Raycaster(), mv = new THREE.Vector2(); let hot = null, pinned = null;
  const pick = e => { const r = renderer.domElement.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, camera);
    const hit = ray.intersectObjects(items.map(it => it.mesh), false)[0]; return hit ? items.find(it => it.mesh === hit.object) : null; };
  const place = it => { const p = new THREE.Vector3(it.x, H - 44, 14).project(camera); tip.style.left = (p.x + 1) / 2 * stage.clientWidth + 'px'; tip.style.top = (1 - p.y) / 2 * stage.clientHeight + 'px'; };
  const setHot = it => { if (hot === it) return; hot = it; renderer.domElement.style.cursor = it ? 'pointer' : 'default'; cards.forEach(c => c.classList.toggle('on', !!it && c.dataset.k === it.g.uid));
    if (it) { tip.querySelector('b').textContent = name(it.g); tip.querySelector('small').textContent = it.g.note; tip.querySelector('.ap-tp').textContent = (sec.querySelector('.ap-from[data-from="' + it.g.id + '"]') || {}).textContent || ''; tip.querySelector('a').href = link(it.g); place(it); tip.classList.add('on'); } else tip.classList.remove('on'); };
  renderer.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') setHot(pick(e) || (pinned || null)); });
  renderer.domElement.addEventListener('pointerleave', () => setHot(pinned));
  renderer.domElement.addEventListener('click', e => { const it = pick(e); if (!it) { pinned = null; setHot(null); return; }
    if (e.pointerType === 'mouse' || matchMedia('(hover: hover)').matches) { location.href = link(it.g); return; } pinned = it; setHot(it); });
  cards.forEach(c => { c.addEventListener('mouseenter', () => setHot(items.find(it => it.g.uid === c.dataset.k))); c.addEventListener('mouseleave', () => setHot(pinned)); });
  const col = new THREE.Color('#1f2a44'), tgt = col.clone(), BLACK = new THREE.Color('#121316');
  sec.querySelectorAll('.ap-sw button').forEach(b => b.onclick = () => { sec.querySelectorAll('.ap-sw button').forEach(x => x.setAttribute('aria-pressed', x === b)); tgt.set(b.dataset.c); });
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return; const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    col.lerp(tgt, 1 - Math.pow(.002, dt));
    const hi = hot ? items.indexOf(hot) : -1;
    for (const [j, it] of items.entries()) {
      const on = it === hot, k = 1 - Math.pow(.004, dt), push = hi < 0 || on ? 0 : Math.sign(j - hi) * (Math.abs(j - hi) === 1 ? 3 : 1.5);
      it.rot += ((on ? 0 : SIDE) - it.rot) * k; it.z += ((on ? 16 : 0) - it.z) * k; it.lift += ((on ? 1 : 0) - it.lift) * k; it.sc += ((on ? 1.1 : 1) - it.sc) * k; it.dx += (push - it.dx) * k;
      it.swing.rotation.y = it.rot + (on ? 0 : Math.sin(t * .8 + it.x) * .03); it.swing.position.z = it.z; it.swing.position.x = it.dx; it.swing.position.y = -it.lift * 4; it.swing.scale.setScalar(it.sc); it.swing.rotation.z = Math.sin(t * .9 + it.x * .3) * .006;
      it.logo.uLO.value += ((on ? 1 : 0) - it.logo.uLO.value) * k;
      it.mesh.material.color.copy(col).lerp(BLACK, it.lift); it.mesh.material.sheenColor.copy(it.mesh.material.color).lerp(new THREE.Color(0xffffff), .35); // the garment you point at turns black and steps forward
      it.shadow.material.opacity = it.lift * .9; it.shadow.position.z = 2 + it.z; it.shadow.position.x = it.x + it.dx;
    }
    if (hot) place(hot);
    renderer.render(scene, camera);
  });
  stage.classList.add('ready');
}