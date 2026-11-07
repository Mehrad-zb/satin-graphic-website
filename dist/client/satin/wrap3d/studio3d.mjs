// 3D Studio (/satin/design-studio/3d/) — two modes (?mode=color opens the second):
//  Commercial: vans and pickups (Admin › 3D models, "Ready-made designs" on), body colour, full-wrap trade designs, and your own
//    logos / pictures / text on the driver side, passenger side, hood & roof, front and rear; "Submit design" sends it for a quote
//    with pictures attached.
//  Color change: the cars / SUVs, wrap film colour books (3M, Avery, TeckWrap, ORACAL, Inozetek, Arlon, KPMF) and factory colours,
//    filtered by finish; "Request a quote" sends the colour and pictures.
// Each surface is a canvas (design + your items) projected on the body from that direction; nothing goes on glass, wheels or trim.
import {loadThree, fetchModel, materials, buildModel, contactShadow, modelList} from './engine.mjs?v=1';
import {DESIGNS, BODY, wrapCanvases, wrapShader, mascot} from './home3d.mjs?v=8';

const LANG = (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1] || 'en';
const PRE = LANG === 'en' ? '/satin' : '/satin/' + LANG;
const T = {
  en: {designIt: 'Design it in Design Studio →', dsNote: 'Opens the full Design Studio for this vehicle — templates, text, logos, elements — with the 3D vehicle beside it.', tpl: 'Templates', both: 'Use on both sides', front: 'Bring to front', dup: 'Duplicate', modes: ['Commercial', 'Color change'], subC: 'Pick a work vehicle and turn it around in 3D, then design it in the full Design Studio — with the 3D vehicle beside you.', subX: 'Pick a car and try real wrap films from 3M, Avery, Inozetek and more.', body: 'Vehicle colour', books: 'Wrap colour', films: 'Wrap films', oem: 'Factory colours', allFin: 'All finishes', searchC: 'Search colour name or code', submit: 'Submit design', submitX: 'Request a quote', approx: 'Screen colours are close approximations — we show you the real swatch before we wrap.', title: '3D Studio', sub: 'Try colours, ready-made designs and your own artwork on a real 3D vehicle.', veh: 'Vehicle', fin: 'Finish', des: 'Ready-made design', art: 'Your artwork', none: 'No design', upload: 'Upload logo / picture', text: 'Add text', surf: 'Surface', size: 'Size', rot: 'Rotate', del: 'Delete', mirror: 'Copy to the other side', clear: 'Clear surface', drag: 'Drag your artwork in the box to move it.', quote: 'Get a quote for this design', shot: 'Download picture', studio: '2D Design Studio', loading: 'Loading 3D…', custom: 'Custom colour', search: 'Search vehicles', views: ['3/4 front', 'Side', 'Rear', 'Top'], S: {L: 'Driver side', R: 'Passenger side', T: 'Hood & roof', F: 'Front', B: 'Rear'}, hint: 'Drag to turn · Ctrl + scroll or ± to zoom', yourText: 'YOUR COMPANY', onlyColour: 'Colour change only for this vehicle'},
  fa: {designIt: 'طراحی در دیزاین استودیو ←', dsNote: 'دیزاین استودیو کامل برای این خودرو باز می‌شود — قالب، متن، لوگو و المان‌ها — با خودروی سه‌بعدی کنارش.', tpl: 'قالب‌ها', both: 'استفاده برای هر دو طرف', front: 'آوردن به جلو', dup: 'کپی', modes: ['تجاری', 'تغییر رنگ'], subC: 'خودروی کاری، رنگ بدنه و طرح فول‌رپ را انتخاب کنید و لوگو و متن خود را اضافه کنید.', subX: 'خودرو را انتخاب کنید و فیلم‌های واقعی 3M، Avery، Inozetek و … را امتحان کنید.', body: 'رنگ خودرو', books: 'رنگ روکش', films: 'فیلم‌های روکش', oem: 'رنگ‌های کارخانه', allFin: 'همه پوشش‌ها', searchC: 'جستجوی نام یا کد رنگ', submit: 'ارسال طرح', submitX: 'درخواست قیمت', approx: 'رنگ‌های صفحه تقریبی هستند — قبل از نصب نمونه واقعی را نشان می‌دهیم.', title: 'استودیوی سه‌بعدی', sub: 'رنگ‌ها، طرح‌های آماده و طرح خودتان را روی خودروی سه‌بعدی واقعی امتحان کنید.', veh: 'خودرو', fin: 'رنگ و پوشش', des: 'طرح آماده', art: 'طرح شما', none: 'بدون طرح', upload: 'بارگذاری لوگو / عکس', text: 'افزودن متن', surf: 'سطح', size: 'اندازه', rot: 'چرخش', del: 'حذف', mirror: 'کپی به طرف دیگر', clear: 'پاک کردن سطح', drag: 'طرح را داخل کادر بکشید تا جابه‌جا شود.', quote: 'درخواست قیمت برای این طرح', shot: 'دانلود تصویر', studio: 'استودیوی دوبعدی', loading: 'در حال بارگذاری…', custom: 'رنگ دلخواه', search: 'جستجوی خودرو', views: ['سه‌رخ', 'بغل', 'عقب', 'بالا'], S: {L: 'سمت راننده', R: 'سمت شاگرد', T: 'کاپوت و سقف', F: 'جلو', B: 'عقب'}, hint: 'برای چرخاندن بکشید · Ctrl + اسکرول یا ± برای زوم', yourText: 'نام شرکت شما', onlyColour: 'برای این خودرو فقط تغییر رنگ'},
  fr: {designIt: 'Créer dans le Design Studio →', dsNote: 'Ouvre le Design Studio complet pour ce véhicule, avec le véhicule 3D à côté.', tpl: 'Modèles', both: 'Les deux côtés', front: 'Au premier plan', dup: 'Dupliquer', modes: ['Commercial', 'Changement de couleur'], subC: 'Choisissez un véhicule de travail, une couleur et un design complet, puis ajoutez logo et texte.', subX: 'Choisissez une voiture et essayez de vrais films 3M, Avery, Inozetek…', body: 'Couleur du véhicule', books: 'Couleur du film', films: 'Films', oem: 'Couleurs d’usine', allFin: 'Tous les finis', searchC: 'Nom ou code', submit: 'Envoyer le design', submitX: 'Demander un prix', approx: 'Couleurs approximatives à l’écran — nous montrons l’échantillon réel.', title: 'Studio 3D', sub: 'Essayez couleurs, designs prêts à l’emploi et vos fichiers sur un vrai véhicule 3D.', veh: 'Véhicule', fin: 'Fini', des: 'Design prêt à l’emploi', art: 'Vos fichiers', none: 'Aucun design', upload: 'Téléverser logo / image', text: 'Ajouter du texte', surf: 'Surface', size: 'Taille', rot: 'Rotation', del: 'Supprimer', mirror: 'Copier de l’autre côté', clear: 'Vider la surface', drag: 'Glissez votre fichier dans le cadre pour le déplacer.', quote: 'Obtenir un prix pour ce design', shot: 'Télécharger l’image', studio: 'Studio 2D', loading: 'Chargement 3D…', custom: 'Couleur perso', search: 'Rechercher', views: ['3/4 avant', 'Côté', 'Arrière', 'Dessus'], S: {L: 'Côté conducteur', R: 'Côté passager', T: 'Capot et toit', F: 'Avant', B: 'Arrière'}, hint: 'Glissez pour tourner · Ctrl + molette ou ± pour zoomer', yourText: 'VOTRE ENTREPRISE', onlyColour: 'Changement de couleur seulement'},
  es: {designIt: 'Diseñar en Design Studio →', dsNote: 'Abre el Design Studio completo para este vehículo, con el vehículo 3D al lado.', tpl: 'Plantillas', both: 'Usar en ambos lados', front: 'Traer al frente', dup: 'Duplicar', modes: ['Comercial', 'Cambio de color'], subC: 'Elige un vehículo de trabajo, un color y un diseño completo, y añade tu logo y texto.', subX: 'Elige un auto y prueba vinilos reales de 3M, Avery, Inozetek y más.', body: 'Color del vehículo', books: 'Color del vinilo', films: 'Vinilos', oem: 'Colores de fábrica', allFin: 'Todos los acabados', searchC: 'Nombre o código', submit: 'Enviar diseño', submitX: 'Pedir precio', approx: 'Colores aproximados en pantalla — te mostramos la muestra real.', title: 'Estudio 3D', sub: 'Prueba colores, diseños listos y tu propio arte en un vehículo 3D real.', veh: 'Vehículo', fin: 'Acabado', des: 'Diseño listo', art: 'Tu arte', none: 'Sin diseño', upload: 'Subir logo / imagen', text: 'Añadir texto', surf: 'Superficie', size: 'Tamaño', rot: 'Girar', del: 'Eliminar', mirror: 'Copiar al otro lado', clear: 'Vaciar superficie', drag: 'Arrastra tu arte en el cuadro para moverlo.', quote: 'Cotizar este diseño', shot: 'Descargar imagen', studio: 'Estudio 2D', loading: 'Cargando 3D…', custom: 'Color propio', search: 'Buscar vehículo', views: ['3/4 frontal', 'Lado', 'Trasera', 'Arriba'], S: {L: 'Lado conductor', R: 'Lado pasajero', T: 'Capó y techo', F: 'Frente', B: 'Trasera'}, hint: 'Arrastra para girar · Ctrl + rueda o ± para zoom', yourText: 'TU EMPRESA', onlyColour: 'Solo cambio de color'}
}[LANG];
const FINISHES = {gloss: ['Gloss', {r: .2, m: .06, cc: .8}], satin: ['Satin', {r: .42, m: .12, cc: .35}], matte: ['Matte', {r: .8, m: 0, cc: 0}], metallic: ['Metallic', {r: .32, m: .65, cc: .6}],
  pearl: ['Pearl', {r: .26, m: .25, cc: .6}], chrome: ['Chrome', {r: .05, m: 1, cc: 0}], shift: ['Colour shift', {r: .22, m: .55, cc: 1, ir: 1}], carbon: ['Carbon', {r: .3, m: .3, cc: 1}], brushed: ['Brushed', {r: .36, m: .9, cc: .3}]};
const SURF = ['L', 'R', 'T', 'F', 'B'];
const FONTS = [['Bold', '800 {s}px "Plus Jakarta Sans", Manrope, Inter, sans-serif'], ['Condensed', '700 {s}px Impact, "Arial Narrow", "Oswald", sans-serif'], ['Heavy', '900 {s}px "Arial Black", "Helvetica Neue", sans-serif'], ['Serif', '700 {s}px Georgia, "Times New Roman", serif'], ['Script', 'italic 700 {s}px "Brush Script MT", "Segoe Script", cursive']];
// text templates (added to both sides; y / size are fractions of the side; the rear gets the name + phone)
const TPL = [
  {name: 'Name · phone · web', prev: 'NAME<br><i>(905) 000-0000</i>', items: [['YOUR COMPANY', .38, 62, 'Bold'], ['(905) 000-0000', .56, 38, 'Bold'], ['yourwebsite.ca', .68, 30, 'Bold']]},
  {name: 'Big name', prev: 'BIG<br>NAME', items: [['YOUR COMPANY', .42, 90, 'Heavy']]},
  {name: 'Name + slogan', prev: 'NAME<br><i>slogan</i>', items: [['YOUR COMPANY', .4, 70, 'Condensed'], ['Quality work since 2010', .56, 40, 'Script']]},
  {name: 'Call now', prev: 'CALL<br><i>NOW</i>', items: [['CALL TODAY', .4, 44, 'Heavy'], ['(905) 000-0000', .56, 70, 'Heavy']]},
  {name: 'Services list', prev: 'A · B · C', items: [['YOUR COMPANY', .36, 56, 'Bold'], ['Residential · Commercial · Emergency', .52, 52, 'Bold'], ['(905) 000-0000 · yourwebsite.ca', .64, 46, 'Bold']]},
  {name: 'Licensed & insured', prev: 'LICENSED<br><i>& INSURED</i>', items: [['YOUR COMPANY', .4, 60, 'Condensed'], ['LICENSED & INSURED', .55, 40, 'Bold']]}
];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const CSS = `.s3d{display:grid;grid-template-columns:minmax(300px,380px) minmax(0,1fr);gap:18px;align-items:start;padding-block:clamp(14px,2vw,28px) 48px}
.s3d-panel{display:flex;flex-direction:column;gap:12px;min-width:0}
.s3d-head h1{margin:0;font-size:clamp(28px,3vw,40px);letter-spacing:-.03em}.s3d-head p{margin:6px 0 0;color:var(--mut)}
.s3d-box{border:1px solid var(--line);border-radius:18px;background:rgba(255,255,255,.75);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);padding:14px}
.s3d-box>summary{list-style:none;cursor:pointer;font-weight:800;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2);display:flex;justify-content:space-between;align-items:center}
.s3d-box>summary::-webkit-details-marker{display:none}.s3d-box>summary::after{content:"＋";color:var(--mut)}.s3d-box[open]>summary::after{content:"－"}
.s3d-box>summary+*{margin-top:12px}
.s3d-veh{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:300px;overflow:auto;padding:2px}
.s3d-veh button{display:flex;flex-direction:column;gap:4px;align-items:center;padding:8px 6px;border:1px solid var(--line);border-radius:12px;background:#fff;cursor:pointer;font:inherit;font-size:12.5px;font-weight:600;color:var(--ink);text-align:center}
.s3d-veh button img{width:100%;aspect-ratio:16/9;object-fit:contain}
.s3d-veh button[aria-pressed=true]{border-color:var(--ice,#d71f3a);box-shadow:0 0 0 2px var(--ice,#d71f3a)}
.s3d-search{width:100%;height:38px;border-radius:10px;border:1px solid var(--line);padding:0 12px;font:inherit;margin-bottom:8px}
.s3d-fin h4{margin:10px 0 6px;font-size:12px;color:var(--mut);font-weight:700}.s3d-fin h4:first-child{margin-top:0}
.s3d-sw{display:flex;flex-wrap:wrap;gap:7px}.s3d-sw button{width:30px;height:30px;border-radius:50%;border:0;cursor:pointer;box-shadow:inset 0 0 0 1px #0002}
.s3d-sw button[aria-pressed=true]{box-shadow:inset 0 0 0 1px #0002,0 0 0 2px #fff,0 0 0 4px var(--ice,#d71f3a)}
.s3d-custom{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px}.s3d-custom input[type=color]{width:38px;height:30px;border:0;padding:0;background:none}
.s3d-des{display:flex;flex-wrap:wrap;gap:6px}.s3d-des button{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.s3d-des button img{width:20px;height:20px;object-fit:contain}.s3d-des button[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.s3d-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.s3d-tabs button{padding:6px 10px;border-radius:9px;border:1px solid var(--line);background:#fff;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.s3d-tabs button[aria-pressed=true]{background:var(--ice-soft,#fdecee);border-color:var(--ice,#d71f3a);color:var(--ice-2,#b5162f)}
.s3d-pad{position:relative;border-radius:12px;background:repeating-conic-gradient(#eef1f5 0 25%,#f8f9fb 0 50%) 0 0/18px 18px;border:1px solid var(--line);overflow:hidden;touch-action:none;cursor:move}
.s3d-pad canvas{display:block;width:100%;height:auto}
.s3d-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:13px}.s3d-row input[type=range]{flex:1}
.s3d-row .btn{height:34px;padding:0 12px;font-size:13px}
.s3d-stage{position:sticky;top:calc(var(--xp-hdr,120px) + 10px);height:min(72vh,720px);min-height:380px;border-radius:24px;background:radial-gradient(ellipse at 50% 70%,#fff,#e9eff6 60%,#eceef1);overflow:hidden;border:1px solid var(--line)}
.s3d-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none}
.s3d-wait{position:absolute;inset:0;display:grid;place-items:center;color:var(--mut);font-size:14px}
.s3d-zoom{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:6px}.s3d-zoom button,.s3d-views button{height:34px;min-width:34px;padding:0 10px;border-radius:10px;border:1px solid rgba(20,32,44,.12);background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font:600 13px/1 var(--font);cursor:pointer;color:var(--ink)}
.s3d-views{position:absolute;left:12px;top:12px;display:flex;gap:6px;flex-wrap:wrap}
.s3d-acts{position:absolute;left:12px;right:12px;bottom:12px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.s3d-hint{position:absolute;left:50%;bottom:62px;transform:translateX(-50%);font-size:12px;color:var(--mut);background:#ffffffb3;padding:4px 10px;border-radius:999px;white-space:nowrap}
.s3d-note{font-size:12.5px;color:var(--mut);margin:6px 0 0}
.s3d-mode{display:flex;padding:4px;border-radius:999px;background:rgba(255,255,255,.75);border:1px solid var(--line);gap:2px}
.s3d-mode button{flex:1;font:inherit;font-size:14px;font-weight:700;padding:10px 14px;border-radius:999px;border:0;background:transparent;color:var(--ink);cursor:pointer;transition:.2s}
.s3d-mode button[aria-selected=true]{background:var(--ink);color:#fff;box-shadow:0 6px 16px -8px rgba(0,0,0,.5)}
.s3d-src{display:flex;gap:4px;margin-bottom:8px}.s3d-src button{flex:1;padding:7px 10px;border-radius:9px;border:1px solid var(--line);background:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.s3d-src button[aria-pressed=true]{background:var(--ice-soft,#fdecee);border-color:var(--ice,#d71f3a);color:var(--ice-2,#b5162f)}
.s3d-filt{display:flex;gap:6px;margin-bottom:8px}.s3d-filt select,.s3d-filt input{flex:1;min-width:0;height:36px;border-radius:9px;border:1px solid var(--line);padding:0 8px;font:inherit;font-size:13px;background:#fff}
.s3d-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(30px,1fr));gap:7px;max-height:236px;overflow-y:auto;padding:3px}
.s3d-grid button{aspect-ratio:1;border-radius:50%;border:0;cursor:pointer;box-shadow:inset 0 0 0 1px #0002;padding:0}
.s3d-grid button[data-f=matte]{border-radius:30%}.s3d-grid button[data-f=metallic],.s3d-grid button[data-f=pearl],.s3d-grid button[data-f=chrome],.s3d-grid button[data-f=brushed]{background-image:linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,0) 45%,rgba(0,0,0,.25))!important;background-blend-mode:overlay}
.s3d-grid button[data-f=shift]{background-image:linear-gradient(135deg,rgba(255,0,200,.45),rgba(0,255,200,.35))!important;background-blend-mode:overlay}
.s3d-grid button[aria-pressed=true]{box-shadow:inset 0 0 0 1px #0002,0 0 0 2px #fff,0 0 0 4px var(--ice,#d71f3a)}
.s3d-cur{margin-top:10px;font-size:12.5px;color:var(--mut);line-height:1.4}.s3d-cur b{color:var(--ink);font-size:14px}
.s3d-body{display:flex;gap:12px}.s3d-body button{display:flex;flex-direction:column;align-items:center;gap:5px;border:0;background:none;cursor:pointer;font:inherit;font-size:12px;color:var(--ink);padding:0}
.s3d-body i{width:38px;height:38px;border-radius:50%;box-shadow:inset 0 0 0 1px #0002,0 2px 6px #0002}.s3d-body button[aria-pressed=true] i{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--ice,#d71f3a)}
.s3d [data-only][hidden]{display:none!important}
.s3d-add{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.s3d-addb{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px;border:1px solid var(--line);border-radius:12px;background:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;color:var(--ink);text-align:center}
.s3d-addb b{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--ice-soft,#fdecee);color:var(--ice-2,#b5162f);font-size:15px}.s3d-addb:hover{border-color:var(--ice,#d71f3a)}
.s3d-tpls{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}.s3d-tpls button{display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid var(--line);border-radius:12px;background:#fff;cursor:pointer;font:inherit;text-align:center}
.s3d-tpls button span{display:grid;place-items:center;min-height:54px;border-radius:8px;background:#eef2f7;font-weight:900;font-size:13px;line-height:1.1;color:var(--ink)}.s3d-tpls button span i{font-style:normal;font-weight:600;font-size:11px;color:var(--ice-2,#b5162f)}
.s3d-tpls button small{font-size:12px;font-weight:600;color:var(--mut)}.s3d-tpls button:hover{border-color:var(--ice,#d71f3a)}
.s3d-ctl{margin-top:10px;padding:10px;border-radius:12px;background:#f5f7fa;border:1px solid var(--line)}.s3d-in{flex:1;min-width:0;height:34px;border:1px solid var(--line);border-radius:9px;padding:0 10px;font:inherit;font-size:13px;background:#fff}
.s3d-both{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px;font-weight:700;color:var(--ink)}.s3d-both input{width:18px;height:18px;accent-color:var(--ice,#d71f3a)}
.s3d-pad canvas{cursor:default}
@media(max-width:900px){.s3d{grid-template-columns:1fr}.s3d-stage{order:-1;position:relative;top:0;height:62vh;min-height:320px;margin-inline:-16px;border-radius:0}.s3d-hint{display:none}}`;

export async function mountStudio3D(root) {
  if (!document.getElementById('s3d-css')) { const st = document.createElement('style'); st.id = 's3d-css'; st.textContent = CSS; document.head.append(st); }
  const all = (await modelList()).models.filter(m => m.enabled !== false);
  const qs = new URLSearchParams(location.search), want = qs.get('vehicle');
  const COM = all.filter(m => m.designs && m.layout), COL = all.filter(m => !m.designs);
  let mode = qs.get('mode') === 'color' || (want && COL.some(m => m.key === want)) ? 'color' : 'commercial';
  const listOf = md => md === 'color' ? COL : COM;
  let list = listOf(mode);
  const books = fetch('/satin/wrap3d/wrapbooks.json').then(r => r.json()).catch(() => []);
  const fromBody = c => ({name: c.name, hex: c.hex, r: c.f.r, m: c.f.m, cc: c.f.cc, ccr: c.f.ccr});
  const state = {veh: (list.find(m => m.key === want) || list[0])?.key, body: 'white', fin: fromBody(BODY[0]), wrap: null, des: 'none', surf: 'L', sel: null, items: {L: [], R: [], T: [], F: [], B: []}, src: 'films', brand: '3m', ff: '', q: ''};
  root.innerHTML = `<div class="wrap s3d"><div class="s3d-panel">
    <div class="s3d-head"><span class="eyebrow">Satin Graphic</span><h1>${T.title}</h1><p data-sub>${mode === 'color' ? T.subX : T.subC}</p></div>
    <div class="s3d-mode" role="tablist">${['commercial', 'color'].map((k, i) => `<button type="button" role="tab" data-mode="${k}" aria-selected="${k === mode}">${T.modes[i]}</button>`).join('')}</div>
    <details class="s3d-box" open><summary>${T.veh}</summary><div><input class="s3d-search" type="search" placeholder="${T.search}" data-q><div class="s3d-veh" data-vehs></div></div></details>
    <details class="s3d-box" open data-only="commercial"><summary>${T.body}</summary><div class="s3d-body">${BODY.map((c, i) => `<button type="button" data-body="${c.key}" aria-pressed="${i === 0}"><i style="background:${c.hex}"></i>${c.name}</button>`).join('')}
      <label class="s3d-custom" style="margin:0 0 0 auto">${T.custom} <input type="color" value="#d71f3a" data-custom></label></div></details>
    <details class="s3d-box" open data-only="none" data-desbox><summary>${T.des}</summary><div><div class="s3d-des">${DESIGNS.map(d => `<button type="button" data-des="${d.key}" aria-pressed="${d.key === state.des}">${d.co ? `<img src="/satin/wrap3d/mascots/${d.key}.webp" alt="">` : ''}${d.key === 'none' ? T.none : d.name}</button>`).join('')}</div></div></details>
    <details class="s3d-box" open data-only="color"><summary>${T.books}</summary><div>
      <div class="s3d-src"><button type="button" data-src="films" aria-pressed="true">${T.films}</button><button type="button" data-src="oem" aria-pressed="false">${T.oem}</button></div>
      <div class="s3d-filt"><select data-brand></select><select data-ff><option value="">${T.allFin}</option>${Object.entries(FINISHES).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
      <div class="s3d-filt"><input type="search" placeholder="${T.searchC}" data-cq></div>
      <div class="s3d-grid" data-grid></div><div class="s3d-cur" data-cur></div><p class="s3d-note">${T.approx}</p></div></details>
    <details class="s3d-box" open data-only="none"><summary>${T.art}</summary><div>
      <div class="s3d-tabs">${SURF.map(k => `<button type="button" data-surf="${k}" aria-pressed="${k === 'L'}">${T.S[k]}</button>`).join('')}</div>
      <div class="s3d-pad" data-pad><canvas></canvas></div><p class="s3d-note">${T.drag}</p>
      <div class="s3d-add"><label class="s3d-addb"><b>⬆</b>${T.upload}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden data-up></label><button type="button" class="s3d-addb" data-addtext><b>T</b>${T.text}</button><button type="button" class="s3d-addb" data-tplopen><b>▦</b>${T.tpl}</button></div>
      <div class="s3d-tpls" data-tpls hidden>${TPL.map((t, i) => `<button type="button" data-tpl="${i}"><span>${t.prev}</span><small>${t.name}</small></button>`).join('')}</div>
      <div class="s3d-ctl" data-itemctl hidden>
        <div class="s3d-row" data-textctl hidden><input data-txt class="s3d-in"><select data-font class="s3d-in" style="flex:0 0 120px">${FONTS.map(([n, f]) => `<option value="${n}">${n}</option>`).join('')}</select><input type="color" data-tcol value="#14202c"></div>
        <div class="s3d-row"><span>${T.size}</span><input type="range" min="4" max="140" value="40" data-size></div>
        <div class="s3d-row"><span>${T.rot}</span><input type="range" min="-180" max="180" value="0" data-rot></div>
        <label class="s3d-both" data-bothrow><input type="checkbox" data-both> ${T.both}</label>
        <div class="s3d-row"><button type="button" class="btn ghost" data-front>${T.front}</button><button type="button" class="btn ghost" data-dup>${T.dup}</button><button type="button" class="btn ghost" data-del>${T.del}</button></div></div>
      <div class="s3d-row"><button type="button" class="btn ghost" data-clear>${T.clear}</button></div></div></details>
  </div>
  <div class="s3d-stage"><div class="s3d-wait">${T.loading}</div><div class="s3d-views">${T.views.map((v, i) => `<button type="button" data-view="${i}">${v}</button>`).join('')}</div><div class="s3d-zoom"><button type="button" data-z="0.85" aria-label="Zoom in">+</button><button type="button" data-z="1.18" aria-label="Zoom out">−</button></div>
    <div class="s3d-hint">${T.hint}</div><div class="s3d-acts"><button type="button" class="btn" data-quote data-only="color">${mode === 'color' ? T.submitX : T.submit}</button><button type="button" class="btn ghost" data-shot>${T.shot}</button><a class="btn" data-only="commercial" data-dslink href="${PRE}/design-studio/">${T.designIt}</a></div></div></div>`;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const drawVehs = q => { $('[data-vehs]').innerHTML = list.filter(m => !q || (m.name + ' ' + m.kind).toLowerCase().includes(q)).map(m => `<button type="button" data-veh="${m.key}" aria-pressed="${m.key === state.veh}">${m.thumb ? `<img src="/satin/wrap3d/${esc(m.thumb)}" alt="" loading="lazy">` : ''}${esc(m.name)}</button>`).join(''); };
  drawVehs('');
  $('[data-q]').oninput = e => drawVehs(e.target.value.toLowerCase().trim());

  /* ---------- 3D ---------- */
  const {THREE, OrbitControls, RoomEnvironment} = await loadThree();
  const stage = $('.s3d-stage'), wait = $('.s3d-wait');
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0, 0);
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1); key.position.set(400, 800, 300); const hemiS = new THREE.HemisphereLight(0xffffff, 0x445566, .35); scene.add(key, hemiS);
  // Space: studio, garage, container yard or bright shop with three light levels (env3d.mjs)
  import('./env3d.mjs?v=1').then(e => e.addSpaces(THREE, {renderer, scene, host: stage, top: 56, lights: [[key, 1], [hemiS, .35]]})).catch(() => {});
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 20000), controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, {enableDamping: true, enablePan: false, enableZoom: false, maxPolarAngle: Math.PI * .495});
  renderer.domElement.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : .9); }, {passive: false});
  const zoom = f => { const d = camera.position.clone().sub(controls.target); camera.position.copy(controls.target).add(d.multiplyScalar(f)); controls.update(); };
  const shadow = contactShadow(THREE); scene.add(shadow);
  const mats = materials(THREE), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const U = {tL: {value: blank}, tR: {value: blank}, tT: {value: blank}, tF: {value: blank}, tB: {value: blank}, bMin: {value: new THREE.Vector3()}, bMax: {value: new THREE.Vector3()}};
  const paint = mats.P({});
  U.uOn = {value: 1}; paint.onBeforeCompile = sh => wrapShader(sh, U); // same five-surface projection as the home page
  paint.customProgramCacheKey = () => 's3d-wrap5';
  const cache = {}; let car = null, box = null, seq = 0;
  const size = () => { const r = stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size();
  function view(i) {
    if (!box) return; const r = Math.max(box.size.x, box.size.y, box.size.z), d = r * (camera.aspect < 1 ? 2.4 : 1.95), ty = box.size.y * .42;
    const dir = [[.75, .32, .85], [1, .12, 0], [-.55, .3, -.9], [.02, 1, .25]][i]; const v = new THREE.Vector3(...dir).normalize().multiplyScalar(d);
    controls.target.set(0, ty, 0); camera.position.set(v.x, ty + v.y, v.z); controls.update();
  }
  const DS = {transit: 'vehicle-van|transit-148-medium', sprinter_144h: 'vehicle-sprinter|sprinter-144-high', express03: 'vehicle-cargo-van|express-135', rebel: 'vehicle-pickup|pickup-crew-short', ram2019: 'vehicle-pickup|pickup-ram-crew', sierra_at4: 'vehicle-pickup|pickup-double-long', f250: 'vehicle-pickup|pickup-hd-crew', sierra: 'vehicle-pickup|pickup-sierra-3500hd-dually', ram3500: 'vehicle-pickup|pickup-ram-3500-dually', tacoma16: 'vehicle-pickup|pickup-tacoma-double', tundra: 'vehicle-pickup|pickup-tundra-trd', santacruz: 'vehicle-pickup|pickup-santa-cruz', cybertruck: 'vehicle-pickup|pickup-cybertruck', odyssey: 'vehicle-minivan|minivan-odyssey-2022', sienna: 'vehicle-minivan|minivan-sienna', express: 'vehicle-cargo-van|express-155', hino_300_box_2012: 'vehicle-box-truck|box-16', sprinter: 'vehicle-sprinter|sprinter-144-std', sprinter_170h: 'vehicle-sprinter|sprinter-170-high', van1: 'vehicle-sprinter|sprinter-144-high', van2: 'vehicle-van|transit-148-medium'};
  const dsLink = () => { const a = $('[data-dslink]'); if (!a) return; const [p, b] = (DS[state.veh] || 'vehicle-van|transit-148-medium').split('|'); a.href = `${PRE}/design-studio/?product=${p}&body=${b}`; a.title = T.dsNote; };
  async function showVeh(k) { dsLink();
    const n = ++seq, entry = list.find(m => m.key === k); wait.hidden = false; wait.textContent = T.loading + ' ' + (entry?.name || '');
    try {
      const m = cache[k] || (cache[k] = buildModel(THREE, await fetchModel(entry), mats, paint)); if (n !== seq) return;
      if (car) scene.remove(car); car = m.g; scene.add(car); const first = !box; box = m;
      U.bMin.value.set(...m.min); U.bMax.value.set(...m.max); shadow.scale.set(m.size.x * 1.5, m.size.z * 1.25, 1);
      if (first) view(0); else { const r = Math.max(m.size.x, m.size.y, m.size.z); const d = camera.position.clone().sub(controls.target).setLength(r * 1.95); controls.target.set(0, m.size.y * .42, 0); camera.position.copy(controls.target).add(d); controls.update(); }
      wait.hidden = true; finish(); redraw();
    } catch (e) { console.warn('3D studio', e); wait.textContent = 'This vehicle could not load.'; }
  }
  function finish() {
    const f = state.fin; paint.color.set(f.hex); paint.roughness = f.r; paint.metalness = f.m; paint.clearcoat = f.cc; paint.clearcoatRoughness = f.ccr ?? (f.r > .5 ? 1 : .06);
    paint.iridescence = f.ir ? 1 : 0; paint.iridescenceIOR = 2.0; paint.iridescenceThicknessRange = [380, 1150];
  }

  /* ---------- surfaces: canvas per surface = full-wrap design + your items ---------- */
  const canv = {}, tex = {}, imgs = new Map();
  const dims = k => { if (!box) return [1024, 400]; const L = box.size.z, W = box.size.x, H = box.size.y * .97; return k === 'L' || k === 'R' ? [1536, Math.round(1536 * H / L)] : k === 'T' ? [768, Math.round(768 * L / W)] : [768, Math.round(768 * H / W)]; };
  let desImg = null;
  async function redraw(only) {
    if (!box) return;
    const entry = list.find(m => m.key === state.veh), d = DESIGNS.find(x => x.key === state.des);
    if (d?.co && !desImg?.[d.key]) { try { desImg = {[d.key]: await mascot(d.key)}; } catch { desImg = {}; } }
    const base = state.body === 'custom' ? (lum(state.fin.hex) > .6 ? 'white' : 'black') : state.body;
    // the design's "YOUR BRAND HERE" placeholder steps aside on a side that has your own artwork
    const wrap = mode === 'commercial' && d?.co && entry?.layout ? wrapCanvases(d, entry, box.size, base, state.fin.hex, desImg?.[d.key], {L: state.items.L.some(i => i.type === 'text'), R: state.items.R.some(i => i.type === 'text'), B: state.items.B.length > 0}) : null;
    for (const k of only ? [only] : SURF) {
      const [w, h] = dims(k), c = canv[k] || (canv[k] = document.createElement('canvas')); c.width = w; c.height = h; const x = c.getContext('2d'); x.clearRect(0, 0, w, h);
      if (wrap) x.drawImage(wrap[k], 0, 0, w, h);
      if (mode === 'commercial') for (const it of state.items[k]) drawItem(x, it, w, h);
      // a texture keeps its first size on the GPU: a new vehicle (other proportions) needs a new texture
      if (!tex[k] || tex[k].userData.wh !== w + 'x' + h) { tex[k]?.dispose(); tex[k] = new THREE.CanvasTexture(c); tex[k].colorSpace = THREE.SRGBColorSpace; tex[k].anisotropy = 8; tex[k].userData.wh = w + 'x' + h; U['t' + k].value = tex[k]; }
      else { tex[k].image = c; tex[k].needsUpdate = true; }
    }
    pad();
  }
  const lum = h => { const n = parseInt(h.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
  const fontOf = (it, px) => (FONTS.find(f => f[0] === it.font) || FONTS[0])[1].replace('{s}', Math.max(4, Math.round(px)));
  // item size: s = width as % of the surface width (logos: longest edge); returns {w, h} in pixels for a w x h surface
  function measure(it, W, H) {
    const tw = it.s / 100 * W;
    if (it.type === 'img') { const im = imgs.get(it.src); if (!im) return {w: tw, h: tw}; const k = tw / Math.max(im.width, im.height); return {w: im.width * k, h: im.height * k}; }
    const g = (measure.c ||= document.createElement('canvas').getContext('2d')); g.font = fontOf(it, 100); const r = g.measureText(it.text || ' ').width / 100 || 1;
    const fs = tw / r; return {w: tw, h: fs * 1.15, fs};
  }
  function drawItem(x, it, w, h) {
    const m = measure(it, w, h); x.save(); x.translate(it.x * w, it.y * h); x.rotate(it.rot * Math.PI / 180);
    if (it.type === 'img') { const im = imgs.get(it.src); if (im) x.drawImage(im, -m.w / 2, -m.h / 2, m.w, m.h); }
    else { x.font = fontOf(it, m.fs); x.fillStyle = it.color; x.textAlign = 'center'; x.textBaseline = 'middle'; if (it.outline) { x.lineWidth = m.fs * .08; x.strokeStyle = it.outline; x.strokeText(it.text, 0, 0); } x.fillText(it.text, 0, 0); }
    x.restore();
  }
  // linked copy on the other side ("Use on both sides"): same place measured from the front of the vehicle
  const other = k => k === 'L' ? 'R' : k === 'R' ? 'L' : null;
  function sync(it, k) {
    const o = other(k); if (!o) return;
    let p = state.items[o].find(i => i.pair === it.id);
    if (!it.both) { if (p) state.items[o] = state.items[o].filter(i => i !== p); return; }
    if (!p) { p = {id: ++uid, pair: it.id}; state.items[o].push(p); it.pair = p.id; }
    Object.assign(p, {type: it.type, src: it.src, text: it.text, font: it.font, color: it.color, outline: it.outline, s: it.s, rot: -it.rot, y: it.y, x: 1 - it.x, both: true, pair: it.id});
  }
  const changed = it => { sync(it, state.surf); redraw(); };
  // the pad: the active surface; drag an item to move it, the corner dot resizes, the top dot rotates
  const padEl = $('[data-pad]'), padC = padEl.querySelector('canvas');
  let hand = null; // handle positions in pad pixels for hit tests
  function pad() {
    const k = state.surf, src = canv[k]; if (!src) return; const W = padEl.clientWidth || 320, H = Math.round(W * src.height / src.width);
    padC.width = W * 2; padC.height = H * 2; padC.style.height = H + 'px'; const x = padC.getContext('2d'); x.scale(2, 2); x.clearRect(0, 0, W, H);
    x.fillStyle = state.fin.hex; x.fillRect(0, 0, W, H); x.drawImage(src, 0, 0, W, H);
    x.strokeStyle = '#ffffff99'; x.setLineDash([4, 4]); x.strokeRect(.5, .5, W - 1, H - 1); x.setLineDash([]);
    const it = state.items[k].find(i => i.id === state.sel); hand = null;
    if (it) {
      const m = measure(it, W, H), a = it.rot * Math.PI / 180, cx = it.x * W, cy = it.y * H, rx = (px, py) => [cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a)];
      x.save(); x.translate(cx, cy); x.rotate(a); x.strokeStyle = '#d71f3a'; x.lineWidth = 1.5; x.setLineDash([5, 3]); x.strokeRect(-m.w / 2 - 4, -m.h / 2 - 4, m.w + 8, m.h + 8); x.setLineDash([]);
      x.beginPath(); x.moveTo(0, -m.h / 2 - 4); x.lineTo(0, -m.h / 2 - 18); x.stroke(); x.restore();
      const dot = ([px, py], col) => { x.beginPath(); x.arc(px, py, 6, 0, Math.PI * 2); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.strokeStyle = col; x.stroke(); };
      hand = {size: rx(m.w / 2 + 4, m.h / 2 + 4), rot: rx(0, -m.h / 2 - 18), W, H, m}; dot(hand.size, '#d71f3a'); dot(hand.rot, '#e11d48');
    }
    const ctl = $('[data-itemctl]'); ctl.hidden = !it;
    if (it) { $('[data-size]').value = it.s; $('[data-rot]').value = it.rot; $('[data-textctl]').hidden = it.type !== 'text'; if (it.type === 'text') { $('[data-txt]').value = it.text; $('[data-tcol]').value = it.color; $('[data-font]').value = it.font || 'Bold'; } $('[data-bothrow]').hidden = !other(k); $('[data-both]').checked = !!it.both; }
  }
  let drag = null;
  padEl.addEventListener('pointerdown', e => {
    const r = padEl.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, W = r.width, H = r.height, list_ = state.items[state.surf];
    const near = p => p && Math.hypot(p[0] - mx, p[1] - my) < 14, it0 = list_.find(i => i.id === state.sel);
    if (it0 && hand && near(hand.size)) { drag = {mode: 'size', it: it0, d0: Math.hypot(mx - it0.x * W, my - it0.y * H), s0: it0.s}; }
    else if (it0 && hand && near(hand.rot)) { drag = {mode: 'rot', it: it0}; }
    else {
      const hit = [...list_].reverse().find(i => { const m = measure(i, W, H), a = -i.rot * Math.PI / 180, dx = mx - i.x * W, dy = my - i.y * H, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a); return Math.abs(lx) < m.w / 2 + 6 && Math.abs(ly) < m.h / 2 + 6; });
      state.sel = hit?.id || null; pad(); if (!hit) return;
      drag = {mode: 'move', it: hit, dx: mx / W - hit.x, dy: my / H - hit.y};
    }
    padEl.setPointerCapture(e.pointerId); e.preventDefault();
  });
  padEl.addEventListener('pointermove', e => {
    if (!drag) return; const r = padEl.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, it = drag.it;
    if (drag.mode === 'move') { it.x = Math.min(1, Math.max(0, mx / r.width - drag.dx)); it.y = Math.min(1, Math.max(0, my / r.height - drag.dy)); }
    if (drag.mode === 'size') { it.s = Math.min(140, Math.max(3, drag.s0 * Math.hypot(mx - it.x * r.width, my - it.y * r.height) / Math.max(1, drag.d0))); }
    if (drag.mode === 'rot') { it.rot = Math.round(Math.atan2(mx - it.x * r.width, -(my - it.y * r.height)) * 180 / Math.PI); if (Math.abs(it.rot) < 4) it.rot = 0; }
    sync(it, state.surf); redraw(state.surf); const o = other(state.surf); if (o && it.both) redraw(o);
  });
  padEl.addEventListener('pointerup', () => { if (drag) { drag = null; redraw(); } });
  const cur = () => state.items[state.surf].find(i => i.id === state.sel);
  let uid = 0;
  const add = it => { it.id = ++uid; it.both = !!other(state.surf); state.items[state.surf].push(it); state.sel = it.id; changed(it); };
  $('[data-up]').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const url = URL.createObjectURL(f), im = new Image(); im.src = url; await im.decode().catch(() => {}); if (!im.width) return;
    imgs.set(url, im); add({type: 'img', src: url, x: .5, y: .45, s: 26, rot: 0});
  };
  const ink = () => lum(state.fin.hex) > .55 ? '#14202c' : '#ffffff';
  $('[data-addtext]').onclick = () => add({type: 'text', text: T.yourText, font: 'Bold', color: ink(), x: .5, y: .45, s: 40, rot: 0});
  $('[data-tplopen]').onclick = () => { const t = $('[data-tpls]'); t.hidden = !t.hidden; };
  // templates: the lines go into each side's brand box (from the vehicle's layout), on the body-colour card of the design
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-tpl]'); if (!b) return; const t = TPL[+b.dataset.tpl], entry = list.find(m => m.key === state.veh);
    const keep = state.surf, lay = entry?.layout;
    for (const [k, si] of [['L', 0], ['R', 1]]) {
      state.items[k] = state.items[k].filter(i => i.type === 'img'); state.surf = k;
      let [bx, by, bw, bh] = lay?.sides?.[si]?.name || [.3, .3, .4, .3];
      if (lay?.kind === 'pickup') { const mw = bw * .34; bw -= mw; bx += mw; } // the mascot stands at the front end of the card
      const cx = si === 0 ? bx + bw / 2 : 1 - (bx + bw / 2), [W, H] = dims(k), n = t.items.length;
      t.items.forEach(([text, , s0, font], i) => {
        const it = {type: 'text', text, font, color: ink(), x: cx, y: by + bh * (i + .5) / n, s: Math.min(s0, bw * 92), rot: 0}; it.id = ++uid; it.both = false;
        const m = measure(it, W, H), lim = bh * H / n * .8; if (m.h > lim) it.s *= lim / m.h; state.items[k].push(it);
      });
    }
    state.items.B = state.items.B.filter(i => i.type === 'img'); state.surf = 'B';
    for (const [text, y, s, font] of t.items.slice(0, 2)) add({type: 'text', text, font, color: ink(), x: .5, y: .3 + y * .5, s: s * .7, rot: 0});
    state.surf = keep; $$('[data-surf]').forEach(x => x.setAttribute('aria-pressed', x.dataset.surf === keep)); $('[data-tpls]').hidden = true; state.sel = null; redraw();
  });
  $('[data-size]').oninput = e => { const it = cur(); if (it) { it.s = +e.target.value; changed(it); } };
  $('[data-rot]').oninput = e => { const it = cur(); if (it) { it.rot = +e.target.value; changed(it); } };
  $('[data-txt]').oninput = e => { const it = cur(); if (it) { it.text = e.target.value; changed(it); } };
  $('[data-tcol]').oninput = e => { const it = cur(); if (it) { it.color = e.target.value; changed(it); } };
  $('[data-font]').onchange = e => { const it = cur(); if (it) { it.font = e.target.value; changed(it); } };
  $('[data-both]').onchange = e => { const it = cur(); if (it) { it.both = e.target.checked; changed(it); } };
  $('[data-del]').onclick = () => { const it = cur(); if (!it) return; it.both = false; sync(it, state.surf); state.items[state.surf] = state.items[state.surf].filter(i => i !== it); state.sel = null; redraw(); };
  $('[data-dup]').onclick = () => { const it = cur(); if (!it) return; add({...it, pair: undefined, x: Math.min(1, it.x + .05), y: Math.min(1, it.y + .06)}); };
  $('[data-front]').onclick = () => { const it = cur(); if (!it) return; const l = state.items[state.surf]; l.splice(l.indexOf(it), 1); l.push(it); redraw(state.surf); };
  $('[data-clear]').onclick = () => { for (const it of state.items[state.surf]) { it.both = false; sync(it, state.surf); } state.items[state.surf] = []; state.sel = null; redraw(); };
  addEventListener('keydown', e => { if ((e.key === 'Delete' || e.key === 'Backspace') && cur() && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); $('[data-del]').click(); } });

  /* ---------- clicks ---------- */
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.dataset.mode && b.dataset.mode !== mode) { setMode(b.dataset.mode); return; }
    if (b.dataset.body) { const c = BODY.find(x => x.key === b.dataset.body); state.body = c.key; state.fin = fromBody(c); $$('[data-body]').forEach(x => x.setAttribute('aria-pressed', x === b)); finish(); redraw(); }
    if (b.dataset.src) { state.src = b.dataset.src; $$('[data-src]').forEach(x => x.setAttribute('aria-pressed', x === b)); fillBrands(); }
    if (b.dataset.wrap) { pickWrap(b.dataset.wrap); }
    if (b.hasAttribute('data-quote')) submit();
    if (b.dataset.veh) { state.veh = b.dataset.veh; $$('[data-veh]').forEach(x => x.setAttribute('aria-pressed', x === b)); state.items = {L: [], R: [], T: [], F: [], B: []}; state.sel = null; showVeh(state.veh); }
    if (b.dataset.des) { state.des = b.dataset.des; $$('[data-des]').forEach(x => x.setAttribute('aria-pressed', x === b)); redraw(); }
    if (b.dataset.surf) { state.surf = b.dataset.surf; state.sel = null; $$('[data-surf]').forEach(x => x.setAttribute('aria-pressed', x === b)); pad(); }
    if (b.dataset.view) view(+b.dataset.view);
    if (b.dataset.z) zoom(+b.dataset.z);
    if (b.hasAttribute('data-shot')) { renderer.render(scene, camera); const a = document.createElement('a'); a.download = 'satin-3d-' + state.veh + '.png'; a.href = renderer.domElement.toDataURL('image/png'); a.click(); }
  });
  $('[data-custom]').oninput = e => { state.body = 'custom'; state.fin = {...fromBody(BODY[0]), name: T.custom, hex: e.target.value}; $$('[data-body]').forEach(x => x.setAttribute('aria-pressed', false)); finish(); redraw(); };

  /* ---------- colour change: wrap film colour books + factory colours ---------- */
  const BOOKS = await books, findC = id => { const [bi, ci] = id.split(':').map(Number); const bk = BOOKS[bi]; return bk && {bk, c: bk.colors[ci]}; };
  function fillBrands() {
    const sel = $('[data-brand]'), opts = BOOKS.map((bk, i) => [bk, i]).filter(([bk]) => state.src === 'oem' ? bk.id === 'oem' : bk.id !== 'oem');
    sel.innerHTML = opts.map(([bk, i]) => `<option value="${i}">${esc(bk.label)}</option>`).join(''); sel.hidden = state.src === 'oem';
    const keep = opts.find(([bk]) => bk.id === state.brand); sel.value = String((keep || opts[0])?.[1] ?? 0); grid();
  }
  function grid() {
    const bi = +$('[data-brand]').value, bk = BOOKS[bi]; if (!bk) return; state.brand = bk.id;
    const q = state.q.toLowerCase(), cs = bk.colors.map((c, i) => [c, i]).filter(([c]) => (!state.ff || c[2] === state.ff) && (!q || (c[0] + ' ' + c[1]).toLowerCase().includes(q)));
    $('[data-grid]').innerHTML = cs.map(([c, i]) => `<button type="button" data-wrap="${bi}:${i}" data-f="${c[2]}" title="${esc(c[0] + (c[1] ? ' · ' + c[1] : ''))}" aria-label="${esc(c[0])}" aria-pressed="${state.wrap === bi + ':' + i}" style="background-color:${c[3]}"></button>`).join('') || `<p class="s3d-note">—</p>`;
  }
  function pickWrap(id) {
    const r = findC(id); if (!r) return; const [name, code, fk, hex] = r.c, f = (FINISHES[fk] || FINISHES.gloss)[1];
    state.wrap = id; state.fin = {name, hex, r: f.r, m: f.m, cc: f.cc, ccr: f.r > .5 ? 1 : .08, ir: f.ir, brand: r.bk.label, code, finish: (FINISHES[fk] || FINISHES.gloss)[0]};
    $$('[data-wrap]').forEach(x => x.setAttribute('aria-pressed', x.dataset.wrap === id));
    $('[data-cur]').innerHTML = `<b>${esc(name)}</b><br>${esc(r.bk.label)}${code ? ' · ' + esc(code) : ''} · ${esc(state.fin.finish)}`; finish();
  }
  $('[data-brand]').onchange = grid; $('[data-ff]').onchange = e => { state.ff = e.target.value; grid(); }; $('[data-cq]').oninput = e => { state.q = e.target.value.trim(); grid(); };
  function setMode(md) {
    mode = md; list = listOf(md); history.replaceState(null, '', location.pathname + (md === 'color' ? '?mode=color' : ''));
    $$('[data-mode]').forEach(x => x.setAttribute('aria-selected', x.dataset.mode === md)); $$('[data-only]').forEach(x => x.hidden = x.dataset.only !== md);
    $('[data-sub]').textContent = md === 'color' ? T.subX : T.subC; $('[data-quote]').textContent = md === 'color' ? T.submitX : T.submit;
    state.items = {L: [], R: [], T: [], F: [], B: []}; state.sel = null;
    if (md === 'color') { if (!state.wrap) { const bi = BOOKS.findIndex(b => b.id === '3m'), ci = bi < 0 ? -1 : BOOKS[bi].colors.findIndex(c => /^Gloss White$/i.test(c[0])); if (ci >= 0) pickWrap(bi + ':' + ci); } else pickWrap(state.wrap); }
    else { const c = BODY.find(x => x.key === state.body) || BODY[0]; state.fin = fromBody(c); }
    if (!list.some(m => m.key === state.veh)) state.veh = list[0]?.key;
    drawVehs($('[data-q]').value.toLowerCase().trim()); grid(); if (state.veh) showVeh(state.veh);
  }
  fillBrands(); $$('[data-only]').forEach(x => x.hidden = x.dataset.only !== mode);
  if (mode === 'color') { const bi = BOOKS.findIndex(b => b.id === '3m'), ci = bi < 0 ? -1 : BOOKS[bi].colors.findIndex(c => /^Gloss White$/i.test(c[0])); if (ci >= 0) pickWrap(bi + ':' + ci); }

  /* ---------- submit: pictures of the build + the details go with a quote request ---------- */
  async function submit() {
    const shots = [], entry = list.find(m => m.key === state.veh), keep = [camera.position.clone(), controls.target.clone()];
    for (const v of [0, 1, 2]) { view(v); renderer.render(scene, camera); const bl = await new Promise(r => renderer.domElement.toBlob(r, 'image/png')); if (bl) shots.push(new File([bl], `satin-3d-${state.veh}-${['front', 'side', 'rear'][v]}.png`, {type: 'image/png'})); }
    camera.position.copy(keep[0]); controls.target.copy(keep[1]); controls.update();
    const d = DESIGNS.find(x => x.key === state.des), n = Object.values(state.items).reduce((a, x) => a + x.length, 0);
    const pre = mode === 'color' ? `Type: Colour change;Vehicle: ${entry?.name || ''};Wrap colour: ${state.fin.name}${state.fin.code ? ' ' + state.fin.code : ''};Film: ${state.fin.brand || ''} ${state.fin.finish || ''}`
      : `Type: Commercial wrap (3D Studio);Vehicle: ${entry?.name || ''};Vehicle colour: ${state.fin.name} ${state.fin.hex};Design: ${d?.co ? d.name + ' full wrap' : 'No ready-made design'};Own artwork: ${n} item(s)`;
    if (typeof window.satinOpenQuote !== 'function') { const a = document.createElement('a'); a.href = URL.createObjectURL(shots[0]); a.download = shots[0].name; a.click(); return; }
    window.satinOpenQuote('Vehicle Wraps', pre.replace(/[;:]\s*(?=;|$)/g, ''));
    // attach the pictures as soon as the contact step shows its file field
    const attach = () => { const inp = document.querySelector('#modal #q-document'); if (!inp || inp.dataset.s3d) return false; const dt = new DataTransfer(); shots.forEach(f => dt.items.add(f)); inp.files = dt.files; inp.dataset.s3d = '1'; return true; };
    const mo = new MutationObserver(() => { if (attach()) mo.disconnect(); }); mo.observe(document.body, {childList: true, subtree: true}); setTimeout(() => mo.disconnect(), 10 * 60 * 1000);
  }
  new ResizeObserver(() => pad()).observe(padEl);
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(() => { if (!visible) return; controls.update(); renderer.render(scene, camera); });
  if (state.veh) showVeh(state.veh);
}
