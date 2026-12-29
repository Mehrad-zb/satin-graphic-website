/* "Satin Ice" site theme — structure and motion (the look is /themes/ice.css; header/menu come from /themes/explore.mjs).
   Loaded by /site-extras.mjs when the published theme is Ice (ice.css sets --ice-theme:1), or with ?theme=ice for a preview.
   - home: 3D hero (car on a glass turntable whose wrap keeps changing: /satin/wrap3d/hero3d.mjs), then "See your vehicle
     wrapped" (/satin/wrap3d/home3d.mjs), then the price picker, then the rest of the original home page
   - everywhere: frosted header that firms up on scroll, headings whose words rise in, blocks that fade up, counters */
const LANG = (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1] || 'en';
const HOME_RE = /^\/satin(?:\/(?:fa|fr|es))?\/?$/;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = {
  en: {big: 'Stand out', eb: 'Vehicle wraps · Print · Apparel · Vaughan', price: ['What’s your', 'wrap price?'], ps: {wrap: 'Wrap', print: 'Print', apparel: 'Apparel'}, hx: ['0 → 100', 'Marketing', '& advertising', 'with Satin Graphic'], chips: ['Free design until Dec 1', 'Design · Print · Install', 'Vaughan workshop'], studio: 'Open 3D Studio', now: 'Now wrapped in', a: ['Wrap films', '3M · Avery · Inozetek'], b: ['Made here', 'Printed & installed in-house']},
  fa: {big: 'دیده شوید', eb: 'روکش خودرو · چاپ · پوشاک · وان', price: ['قیمت روکش', 'خودروی شما'], ps: {wrap: 'روکش', print: 'چاپ', apparel: 'پوشاک'}, hx: ['۰ تا ۱۰۰', 'بازاریابی', 'و تبلیغات', 'با ساتین گرافیک'], chips: ['طراحی رایگان تا ۱ دسامبر', 'طراحی · چاپ · نصب', 'کارگاه وان'], studio: 'استودیوی سه‌بعدی', now: 'روکش فعلی', a: ['فیلم‌های روکش', '3M · Avery · Inozetek'], b: ['ساخت خودمان', 'چاپ و نصب در کارگاه']},
  fr: {big: 'Démarquez-vous', eb: 'Covering · Impression · Vêtements · Vaughan', price: ['Le prix de', 'votre covering ?'], ps: {wrap: 'Covering', print: 'Print', apparel: 'Mode'}, hx: ['0 → 100', 'Marketing', '& publicité', 'avec Satin Graphic'], chips: ['Design gratuit jusqu’au 1er déc.', 'Design · Impression · Pose', 'Atelier à Vaughan'], studio: 'Ouvrir le Studio 3D', now: 'Covering actuel', a: ['Films', '3M · Avery · Inozetek'], b: ['Fait ici', 'Imprimé et posé chez nous']},
  es: {big: 'Destaca', eb: 'Vinil · Impresión · Ropa · Vaughan', price: ['¿Cuánto cuesta', 'tu vinil?'], ps: {wrap: 'Vinil', print: 'Print', apparel: 'Ropa'}, hx: ['0 → 100', 'Marketing', 'y publicidad', 'con Satin Graphic'], chips: ['Diseño gratis hasta el 1 dic.', 'Diseño · Impresión · Instalación', 'Taller en Vaughan'], studio: 'Abrir Estudio 3D', now: 'Vinil actual', a: ['Vinilos', '3M · Avery · Inozetek'], b: ['Hecho aquí', 'Impreso e instalado aquí']}
}[LANG];
const PRE = LANG === 'en' ? '/satin' : '/satin/' + LANG;
const IC = {
  spark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>',
  layers: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cube: '<svg class="arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>'
};

/* speed: heavy 3D starts only once the page itself has loaded and the browser is idle (text, images and buttons come first) */
function afterLoad() {
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, {once: true}));
  return loaded.then(() => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, {timeout: 1200}) : setTimeout(r, 200))));
}

/* ---------- home hero ---------- */
function heroUp() {
  if (!HOME_RE.test(location.pathname)) return;
  const sec = document.querySelector('#main .hhero'); if (!sec || sec.classList.contains('ice-hero')) return;
  const wrap = sec.querySelector('.wrap'); if (!wrap) return;
  const pick = s => sec.querySelector(s);
  const eb = pick('[data-cms-id="e0"]') || pick('.eyebrow'), h1 = pick('h1'), lede = pick('.lede'), btns = [...sec.querySelectorAll('.top .btn, [data-cms-id="e3"], [data-cms-id="e4"]')].filter((b, i, a) => a.indexOf(b) === i);
  sec.classList.add('ice-hero', 'hx');
  sec.insertAdjacentHTML('afterbegin', '<div class="ih-bg" aria-hidden="true"><i></i><i></i><i></i><b></b></div>');
  const keep = [...wrap.children].filter(c => c.classList.contains('vpick')); // the price picker (site-extras) stays here, hidden
  wrap.classList.add('ih'); wrap.textContent = ''; keep.forEach(k => wrap.append(k));
  const copy = document.createElement('div'); copy.className = 'ih-copy';
  if (eb) copy.append(eb); if (h1) copy.append(h1); if (lede) copy.append(lede);
  const bx = document.createElement('div'); bx.className = 'ih-btns'; btns.forEach(b => bx.append(b));
  bx.insertAdjacentHTML('beforeend', `<a class="btn ghost" href="${PRE}/design-studio/3d/">${T.studio} ${IC.cube}</a>`);
  copy.append(bx);
  // poster layout: spaced eyebrow, one huge word line behind, the turning car in front of it, the page's own h1 + buttons under it
  sec.classList.add('hx2'); fonts();
  copy.insertAdjacentHTML('beforeend', `<div class="ih-chips">${T.chips.map((c, i) => `<span>${[IC.spark, IC.layers, IC.pin][i]}${c}</span>`).join('')}</div>`);
  const scene = document.createElement('div'); scene.className = 'hx2-scene';
  scene.innerHTML = `<p class="hx2-eb">${T.eb}</p><p class="hx2-big par" aria-hidden="true">${T.big}</p>`;
  const stage = document.createElement('div'); stage.className = 'ih-stage';
  stage.innerHTML = `<div class="ih-wait"><i></i></div><div class="ih-tag ih-tag-dots"><span class="ih-dots"></span></div>`;
  scene.append(stage); wrap.append(scene, copy); parkPicker();
  splitWords(h1, true);
  requestAnimationFrame(() => copy.querySelectorAll('h1').forEach(h => h.classList.add('ice-in')));
  copy.querySelectorAll('.lede,.ih-btns,.ih-chips,.eyebrow').forEach((el, i) => { el.classList.add('ice-rv'); el.style.setProperty('--d', i + 3); requestAnimationFrame(() => setTimeout(() => el.classList.add('ice-in'), 60)); });
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; io.disconnect();
    afterLoad().then(() => import('/satin/wrap3d/hero3d.mjs?v=5')).then(({mountHero3D, FINISHES}) => {
      const dots = stage.querySelector('.ih-dots');
      dots.innerHTML = FINISHES.map(f => `<i style="background:${f.c}" title="${f.name}"></i>`).join('');
      return mountHero3D(stage, {model: '', near: innerWidth < 640 ? 1.5 : 1.3, sway: false, low: .16, onFinish: (f, i) => { dots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i)); }});
    }).catch(e => { console.warn('ice hero', e); stage.classList.add('ready'); });
  }, {rootMargin: '200px'});
  io.observe(stage);
  // under the price row: one fully wrapped van in 3D + a big button into the Design Studio (replaces "See your vehicle wrapped")
  placePicker();
  { const host = document.querySelector('#main .ice-vpick') || sec, sio = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; sio.disconnect(); // speed: the 1.6 MB van downloads only when its section is near the screen
    import('/satin/wrap3d/showcase3d.mjs?v=8').then(m => { m.mount(document.querySelector('#main .ice-vpick') || sec); }).catch(e => console.warn('home 3D', e)); }, {rootMargin: '500px 0px'}); sio.observe(host); }
  promo();
  financeBand();
}
// Anton: the tall poster face of the big words
function fonts() { if (document.getElementById('ice-anton')) return; const l = document.createElement('link'); l.id = 'ice-anton'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'; document.head.append(l); }
// promo slider: a huge word behind each slide's picture, no dark card
function promo() {
  const band = document.querySelector('#main .promo-band'); if (!band) return; band.classList.add('ice-promo'); fonts();
  band.querySelectorAll('.ps-slide:not([data-ice])').forEach(sl => { sl.dataset.ice = 1; const src = sl.querySelector('.ps-img img')?.getAttribute('src') || '', eb = (sl.querySelector('.ps-eb')?.textContent || '').toLowerCase();
    const k = /shirt|apparel|vêt|ropa|پوشاک/.test(src + eb) ? 'apparel' : /print|card|چاپ/.test(src + eb) ? 'print' : 'wrap';
    sl.querySelector('.ps-img')?.insertAdjacentHTML('afterbegin', `<b class="ps-word par" aria-hidden="true">${T.ps[k]}</b>`);
    const im = sl.querySelector('.ps-img img'); if (im) { im.src = '/satin/img/promo/' + k + '.webp'; im.removeAttribute('srcset'); } }); // cut-out photos (ChatGPT) in front of the word
}
// scroll effect: big poster words drift as the page scrolls (--p: -1 … 1 around the middle of the screen)
let parQ = 0;
function parallax() { if (still || parQ) return; parQ = requestAnimationFrame(() => { parQ = 0; const H = innerHeight;
  document.querySelectorAll('.par').forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) return; const p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - H / 2) / H)); el.style.setProperty('--p', p.toFixed(3)); }); }); }
addEventListener('scroll', parallax, {passive: true}); addEventListener('resize', parallax);
function parkPicker() { placePicker(); }
function placePicker() { // the price picker stays (hidden) in the hero where site-extras keeps it; a copy sits under the 3D section
  const src = document.querySelector('#main .hhero .vpick'); if (!src || !HOME_RE.test(location.pathname)) return;
  const hero = document.querySelector('#main .hhero'), fb = document.querySelector('#main .fin-band'); if (fb && fb.previousElementSibling !== hero) hero.after(fb);
  const after = fb || hero; // order: 3D hero → financing → 3D hero → "What will your wrap cost?" → "See your vehicle wrapped"
  let box = document.querySelector('#main .ice-vpick');
  if (!box) { box = document.createElement('section'); box.className = 'ice-vpick'; box.innerHTML = '<div class="wrap"></div>'; after.after(box); }
  else if (box.previousElementSibling !== after) after.after(box);
  const sx = document.querySelector('#main .sx3d'); if (sx && box.nextElementSibling !== sx) box.after(sx); // the 3D van stays under the price row, even after the page re-renders
  if (!box.querySelector('.vpick')) { const v = src.cloneNode(true); box.firstChild.append(v); const h = v.querySelector('h2'); if (h) { h.removeAttribute('data-ice-split'); h.className = 'vp-big'; h.innerHTML = `<span>${T.price[0]}</span><span>${T.price[1]}</span>`; } v.querySelectorAll('.vpick-grid b').forEach(b => { b.textContent = b.textContent.replace(/\s*·?\s*3\/4.*$/, ''); }); }
}

/* ---------- apparel: six garments on a 3D rack; the other garment pages lead back to it ---------- */
const AP_RE = /^\/satin(?:\/(?:fa|fr|es))?\/apparel\/?$/, AP_ANY = /^\/satin(?:\/(?:fa|fr|es))?\/apparel\/(.+?)\/?$/;
// only the garments of Admin › Apparel products (satin/apparel/lineup.mjs) are sold; other garment pages go back to the apparel page
function apparel() {
  const p = location.pathname, m = p.match(AP_ANY);
  if (m && !AP_RE.test(p)) { const id = (m[1].match(/^products\/([a-z0-9-]+)$/) || [])[1]; import('/satin/apparel/lineup.mjs?v=2').then(L => { if (!id || !L.LINEUP_IDS.includes('apparel-' + id)) location.replace(PRE + '/apparel/'); }).catch(() => {}); return; }
  if (!AP_RE.test(p)) return;
  const main = document.querySelector('#main .page-enter') || document.querySelector('#main'); if (!main || main.querySelector('.ap-rack-page')) return;
  for (const s of main.children) if (s.tagName === 'SECTION' && !s.classList.contains('ap-rack-page')) s.hidden = true;
  import('/satin/apparel/rack.mjs?v=9').then(m => m.mountRackPage(main)).catch(e => console.warn('apparel rack', e));
}

/* ---------- 3D Studio page + links to it ---------- */
const S3_RE = /^\/satin(?:\/(?:fa|fr|es))?\/design-studio\/3d\/?$/, DS_RE = /^\/satin(?:\/(?:fa|fr|es))?\/design-studio\/?$/;
const S3 = {en: ['3D Studio', 'New: see your design on a 3D vehicle', 'Pick a van, pickup or car, try colours and ready-made designs, and place your logo — live in 3D.', 'Open 3D Studio'], fa: ['استودیوی سه‌بعدی', 'جدید: طرح خود را روی خودروی سه‌بعدی ببینید', 'ون، وانت یا سواری را انتخاب کنید، رنگ و طرح آماده را امتحان کنید و لوگوی خود را بگذارید.', 'ورود به استودیوی سه‌بعدی'], fr: ['Studio 3D', 'Nouveau : votre design sur un véhicule 3D', 'Choisissez un véhicule, essayez couleurs et designs, placez votre logo — en 3D.', 'Ouvrir le Studio 3D'], es: ['Estudio 3D', 'Nuevo: tu diseño en un vehículo 3D', 'Elige un vehículo, prueba colores y diseños y coloca tu logo — en 3D.', 'Abrir Estudio 3D']}[LANG];
function studio3d() {
  const p = location.pathname;
  if (S3_RE.test(p)) { const r = document.querySelector('[data-studio3d]'); if (r && !r.dataset.on) { r.dataset.on = 1; import('/satin/wrap3d/studio3d.mjs?v=6').then(m => m.mountStudio3D(r)).catch(e => console.warn('3D studio', e)); } }
  if (DS_RE.test(p) && !new URLSearchParams(location.search).get('product')) {
    const host = document.querySelector('#main [data-print-studio]');
    if (host && !document.querySelector('.ice-s3-card')) host.insertAdjacentHTML('beforebegin', `<div class="wrap"><a class="ice-s3-card" href="${PRE}/design-studio/3d/"><span class="ice-s3-ic">${IC.cube}</span><span><b>${S3[1]}</b><small>${S3[2]}</small></span><em>${S3[3]} →</em></a></div>`);
  }
  const studio = document.querySelector('.xp-nav-in .xp-studio');
  if (studio && !document.querySelector('.xp-nav-in .ice-s3')) studio.insertAdjacentHTML('afterend', `<span class="ice-s3w"><a class="ice-s3" href="${PRE}/design-studio/3d/">${S3[0]}</a></span>`);
}

/* ---------- motion ---------- */
function splitWords(el, hero) {
  if (!el || el.dataset.iceSplit) return; el.dataset.iceSplit = 1;
  let n = 0; const walk = node => {
    for (const c of [...node.childNodes]) {
      if (c.nodeType === 3) {
        if (!c.textContent.trim()) continue;
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.append(w); return; } const s = document.createElement('span'); s.className = 'ice-w'; s.innerHTML = '<i></i>'; s.firstChild.textContent = w; s.firstChild.style.setProperty('--i', n++); f.append(s); });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !/^(svg|img|br|button|a|input|select|textarea)$/i.test(c.tagName)) walk(c);
    }
  };
  walk(el); if (!hero) el.classList.add('ice-split');
}
const seen = new WeakSet();
let io = null;
function motion() {
  if (still) return;
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ice-in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px', threshold: .08});
  const main = document.querySelector('#main'); if (!main) return;
  main.querySelectorAll('h2, .d2, .ps-h, .xp-q h2').forEach(h => {
    if (seen.has(h) || h.closest('.ice-hero,[contenteditable],.studio-cv,.cart,form,.h3d-copy dialog')) return; seen.add(h);
    if (h.textContent.length > 140 || h.querySelector('input,select')) return;
    splitWords(h); io.observe(h);
  });
  const blocks = main.querySelectorAll('.sec .wrap > *:not(h2):not(.ice-split), .home-numbers .wrap > * > *, .xp-icons > a, .xp-made > a, .home-services > a, .logo-row > *, .materials-row > *, .counter-grid > *, .ap-rack-item');
  let k = 0, last = null;
  blocks.forEach(b => {
    if (seen.has(b) || b.closest('.ice-hero,.studio-cv,[data-print-studio],.h3d-stage,.xh')) return; seen.add(b);
    if (b.getBoundingClientRect().top < innerHeight * .9 && b.getBoundingClientRect().bottom > 0) return; // already on screen: leave it
    k = b.parentElement === last ? k + 1 : 0; last = b.parentElement;
    b.classList.add('ice-rv'); b.style.setProperty('--d', Math.min(k, 6)); io.observe(b);
  });
  main.querySelectorAll('.counter-item strong, .counter-item b, .home-numbers [data-count]').forEach(countUp);
}
function countUp(el) {
  // no count-up: always show the real number (a stalled animation showed values like 1.1)
  if (seen.has(el)) return; seen.add(el);
}

/* ---------- run, and keep up with the site's page changes ---------- */
/* ---------- landing heroes: print shop, colour change, commercial (/themes/landing.mjs) ---------- */
const LP_RE = /^\/satin(?:\/(?:fa|fr|es))?\/(?:print-shop|vehicle-wraps(?:\/color-change|\/commercial|\/paint-protection-film)?|window-tint(?:\/vehicle)?|window-graphics|wallpaper|auto-detailing)\/?$/;
function landing() { if (LP_RE.test(location.pathname)) import('/themes/landing.mjs?v=4').then(m => m.mountLanding()).catch(e => console.warn('landing', e)); }
/* ---------- free online tools: one place that points to the tools customers could only find by searching ---------- */
const TL = {
  en: ['Free online tools', 'Try it yourself — no sign-up', [['Design Studio', 'Business cards, flyers, signs and shirts — design and order online'], ['3D Studio', 'Your logo and colours on a 3D van, pickup or car'], ['Wrap Visualizer', '200+ 3M, Avery and KPMF colours on your type of vehicle'], ['Wrap Price Estimator', 'A ballpark wrap price for your vehicle in under a minute'], ['Wall Preview', 'Your image on your wall — enter your size, see the price'], ['Print Templates', 'Feather flag templates with bleed and safe zones — free download']], 'Tools'],
  fa: ['ابزارهای آنلاین رایگان', 'خودتان امتحان کنید — بدون ثبت‌نام', [['استودیوی طراحی', 'کارت ویزیت، تراکت، تابلو و تی‌شرت — طراحی و سفارش آنلاین'], ['استودیوی سه‌بعدی', 'لوگو و رنگ شما روی ون، وانت یا سواری سه‌بعدی'], ['نمایشگر رنگ روکش', 'بیش از ۲۰۰ رنگ 3M، Avery و KPMF روی خودروی شما'], ['تخمین قیمت روکش', 'قیمت تقریبی روکش خودرو در کمتر از یک دقیقه'], ['پیش‌نمایش دیوار', 'تصویر شما روی دیوار — اندازه را بدهید و قیمت را ببینید'], ['تمپلیت‌های چاپ', 'تمپلیت پرچم با بلید و محدوده امن — دانلود رایگان']], 'ابزارها'],
  fr: ['Outils en ligne gratuits', 'Essayez vous-même — sans inscription', [['Design Studio', 'Cartes, flyers, enseignes et t-shirts — créez et commandez en ligne'], ['Studio 3D', 'Votre logo et vos couleurs sur un véhicule 3D'], ['Visualiseur de covering', '200+ couleurs 3M, Avery et KPMF sur votre type de véhicule'], ['Estimateur de prix', 'Un prix indicatif de covering en moins d’une minute'], ['Aperçu mural', 'Votre image sur votre mur — vos dimensions, votre prix'], ['Gabarits', 'Gabarits de drapeaux avec fond perdu — téléchargement gratuit']], 'Outils'],
  es: ['Herramientas gratis en línea', 'Pruébalo tú mismo — sin registro', [['Design Studio', 'Tarjetas, volantes, letreros y camisetas — diseña y pide en línea'], ['Estudio 3D', 'Tu logo y colores en un vehículo 3D'], ['Visualizador de vinil', 'Más de 200 colores 3M, Avery y KPMF en tu tipo de vehículo'], ['Estimador de precio', 'Un precio aproximado de vinil en menos de un minuto'], ['Vista de pared', 'Tu imagen en tu pared — tus medidas, tu precio'], ['Plantillas', 'Plantillas de banderas con sangrado — descarga gratis']], 'Herramientas']
}[LANG];
const TOOLS = [['/design-studio/', '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>'], ['/design-studio/3d/', '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'], ['/vehicle-wraps/visualizer/', '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'], ['/vehicle-wraps/estimator/', '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>'], ['/wallpaper/custom/', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/>'], ['/print-shop/large-format/flags/#templates', '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M12 12v6M9 15l3 3 3-3"/>']];
const tIcon = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const TOOLS_CSS = `.ice-tools{padding:clamp(34px,5vw,64px) 0}
.ice-tools-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 24px;margin-bottom:20px}
.ice-tools-h h2{margin:0;font-size:clamp(26px,3.4vw,40px);letter-spacing:-.02em}.ice-tools-h p{margin:0;color:var(--mut,#667385)}
.ice-tools-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.ice-tools-g a{position:relative;display:flex;flex-direction:column;gap:6px;padding:20px 18px 44px;border-radius:18px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec);color:var(--ink);text-decoration:none;box-shadow:var(--shadow);transition:transform .25s,box-shadow .25s,border-color .25s}
.ice-tools-g a:hover{transform:translateY(-3px);box-shadow:var(--shadow-lg);border-color:var(--accent)}
.ice-tools-ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);margin-bottom:6px}
.ice-tools-g b{font-size:16px}.ice-tools-g small{font-size:13px;line-height:1.45;color:var(--mut,#667385)}
.ice-tools-g em{position:absolute;left:18px;bottom:14px;font-style:normal;font-weight:700;color:var(--accent)}
[dir=rtl] .ice-tools-g em{left:auto;right:18px;transform:scaleX(-1)}
@media(max-width:1100px){.ice-tools-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:720px){.ice-tools-g{grid-template-columns:1fr;gap:10px}.ice-tools-g a{display:grid;grid-template-columns:44px 1fr auto;grid-template-rows:auto auto;column-gap:14px;row-gap:2px;padding:14px 16px;align-items:center}
 .ice-tools-ic{grid-row:1/3;margin:0}.ice-tools-g em{position:static;grid-row:1/3;grid-column:3}}
.ice-ftools{border-bottom:1px solid rgba(127,127,127,.25);padding:14px 0;margin-bottom:8px}
.ice-ftools .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
.ice-ftools b{font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-inline-end:6px}
.ice-ftools a{font-size:13.5px;font-weight:600;padding:7px 13px;border-radius:999px;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.3);color:inherit;text-decoration:none}
.ice-ftools a:hover{border-color:var(--accent);color:var(--accent)}`;
function tools() {
  if (!document.getElementById('ice-tools-css')) { const st = document.createElement('style'); st.id = 'ice-tools-css'; st.textContent = TOOLS_CSS; document.head.append(st); }
  if (HOME_RE.test(location.pathname) && !document.querySelector('#main .ice-tools')) {
    const anchor = document.querySelector('#main .ice-vpick')?.closest('section') || document.querySelector('#main .ice-hero');
    if (anchor) anchor.insertAdjacentHTML('afterend', `<section class="ice-tools" data-cms-skip><div class="wrap"><div class="ice-tools-h"><h2>${TL[0]}</h2><p>${TL[1]}</p></div><div class="ice-tools-g">${TOOLS.map(([u, d], i) => /#templates/.test(u) ? '' : `<a href="${PRE}${u}"><span class="ice-tools-ic">${tIcon(d)}</span><b>${TL[2][i][0]}</b><small>${TL[2][i][1]}</small><em aria-hidden="true">→</em></a>`).join('')}</div></div></section>`);
  }
  const ft = document.querySelector('footer.ftr');
  if (ft && !ft.querySelector('.ice-ftools')) ft.insertAdjacentHTML('afterbegin', `<div class="ice-ftools"><div class="wrap"><b>${TL[3]}</b>${TOOLS.map(([u], i) => `<a href="${PRE}${u}">${TL[2][i][0]}</a>`).join('')}</div></div>`);
}

/* ---------- no flash of the older static copy: batch.css keeps #main hidden (max 1.8 s) until the page's published content and this
   theme have been applied; then it fades in ---------- */
let revealed = false;
function reveal() { if (revealed) return; revealed = true; window.__iceReadyAt = Math.round(performance.now()); const fade = performance.now() < 1650 && !still; requestAnimationFrame(() => document.documentElement.classList.add('ice-ready', ...(fade ? ['ice-fade'] : []))); }
(() => {
  const t0 = performance.now(), late = () => performance.now() - t0 > 1400;
  const contentIn = () => performance.getEntriesByType('resource').some(e => e.name.includes('/api/site-content'));
  let last = performance.now(); const mo = new MutationObserver(() => { last = performance.now(); });
  const main = document.getElementById('main'); if (main) mo.observe(main, {childList: true, subtree: true, characterData: true});
  const tick = () => { if (late() || (globalThis.__satinReady && contentIn() && performance.now() - last > 120)) { mo.disconnect(); reveal(); } else setTimeout(tick, 40); };
  tick();
})();
/* speed: the scroll video (1.4 MB, far down the home page) starts too early because the old static page was still short when
   satin.js measured it; while it is far below the screen its download is stopped and restarted when it comes near */
function holdVideo() {
  const sec = document.querySelector('#main [data-video-story]'), v = sec?.querySelector('video');
  if (!v || v.dataset.iceHold || v.readyState >= 3) return; v.dataset.iceHold = 1;
  if (sec.getBoundingClientRect().top < innerHeight * 2) return;
  const srcs = [...v.querySelectorAll('source')], keep = srcs.map(x => x.getAttribute('src')); if (!keep.some(Boolean)) return;
  srcs.forEach(x => x.removeAttribute('src')); v.preload = 'none'; v.load();
  const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); srcs.forEach((x, i) => keep[i] && x.setAttribute('src', keep[i])); v.preload = 'auto'; v.load(); }, {rootMargin: '900px 0px'});
  io.observe(sec);
}
/* ---------- flags page: artwork guidelines + downloadable feather flag templates (PDF, Illustrator-ready) ---------- */
const FL_RE = /^\/satin(?:\/(?:fa|fr|es))?\/print-shop\/large-format\/flags\/?$/;
const FT = {
  en: ['Artwork guidelines & templates', 'Download the template for your flag size, place your design on it, then remove the guide layer before you send it.', ['Keep text and logos 0.5″ inside the green safe line', 'Extend backgrounds to the blue bleed line (0.125″ each side)', 'CMYK, images at least 100 dpi at full size', 'Convert all text to outlines; send PDF, AI or EPS'], 'Download template', 'Full artwork guidelines', ['Small', 'Medium', 'Large']],
  fa: ['راهنمای طراحی و تمپلیت‌ها', 'تمپلیت اندازه پرچم خود را دانلود کنید، طرح را روی آن بگذارید و قبل از ارسال، لایه راهنما را حذف کنید.', ['متن و لوگو حداقل ۰٫۵ اینچ داخل خط سبز (محدوده امن)', 'پس‌زمینه تا خط آبی (بلید ۰٫۱۲۵ اینچ از هر طرف) ادامه پیدا کند', 'رنگ CMYK و عکس‌ها حداقل ۱۰۰ dpi در اندازه واقعی', 'همه متن‌ها Outline شوند؛ فایل PDF، AI یا EPS بفرستید'], 'دانلود تمپلیت', 'راهنمای کامل طراحی', ['کوچک', 'متوسط', 'بزرگ']],
  fr: ['Guide graphique et gabarits', 'Téléchargez le gabarit de votre format, placez votre design, puis supprimez le calque guide avant l’envoi.', ['Textes et logos à 0,5″ à l’intérieur de la ligne verte', 'Fonds prolongés jusqu’à la ligne bleue (fond perdu 0,125″)', 'CMJN, images d’au moins 100 dpi en taille réelle', 'Textes vectorisés ; envoyez PDF, AI ou EPS'], 'Télécharger le gabarit', 'Guide graphique complet', ['Petit', 'Moyen', 'Grand']],
  es: ['Guía de arte y plantillas', 'Descarga la plantilla de tu tamaño, coloca tu diseño y elimina la capa guía antes de enviarla.', ['Textos y logos 0.5″ dentro de la línea verde', 'Fondos hasta la línea azul (sangrado de 0.125″)', 'CMYK, imágenes de al menos 100 dpi a tamaño real', 'Textos convertidos a contornos; envía PDF, AI o EPS'], 'Descargar plantilla', 'Guía de arte completa', ['Pequeña', 'Mediana', 'Grande']]
}[LANG];
const FLAG_TPL = [['25″ × 79″', 'Small-25x79'], ['26″ × 116″', 'Medium-26x116'], ['31″ × 157″', 'Large-31x157']];
const FTAB = {en: ['Guidelines', 'File Prep & Templates'], fa: ['راهنمای طراحی', 'آماده‌سازی فایل و تمپلیت'], fr: ['Guide graphique', 'Fichiers et gabarits'], es: ['Guía de arte', 'Archivos y plantillas']}[LANG];
// flags page: the product tabs under the price box become Details · Guidelines · File Prep & Templates · Reviews
function flagTemplates() {
  if (!FL_RE.test(location.pathname)) return;
  const wrap = document.querySelector('#main .product-tabs'); if (!wrap || wrap.dataset.iceTabs) return;
  const list = wrap.querySelector('[role=tablist]'), tabs = [...list.querySelectorAll('[role=tab]')], panels = [...wrap.querySelectorAll('[role=tabpanel]')];
  if (tabs.length !== 3 || panels.length !== 3) return;
  wrap.dataset.iceTabs = 1; ftplCSS();
  const guide = document.createElement('div'); guide.setAttribute('role', 'tabpanel'); guide.hidden = true;
  guide.innerHTML = `<h3>${FTAB[0]}</h3><ul>${FT[2].map(t => `<li>${t}</li>`).join('')}</ul><a class="btn ghost" href="${PRE}/artwork-guidelines/">${FT[4]} →</a>`;
  const prep = panels[1]; prep.classList.add('ice-ftpl');
  prep.insertAdjacentHTML('afterbegin', `<h3>${TP[0]}</h3><p class="lede">${FT[1]}</p><div class="ice-ftpl-g">${flagCards()}</div>`);
  guide.classList.add('ice-ftpl'); panels[0].after(guide);
  const gt = document.createElement('button'); gt.setAttribute('role', 'tab'); gt.textContent = FTAB[0]; tabs[0].after(gt);
  tabs[1].textContent = FTAB[1];
  // renumber so the page's own index-based tab switching keeps working
  [...list.querySelectorAll('[role=tab]')].forEach((t, i) => { t.id = 'product-tab-' + i; t.dataset.infoTab = i; t.setAttribute('aria-controls', 'product-panel-' + i); t.setAttribute('aria-selected', String(i === 0)); t.tabIndex = i ? -1 : 0; });
  [...wrap.querySelectorAll('[role=tabpanel]')].forEach((pn, i) => { pn.id = 'product-panel-' + i; pn.setAttribute('aria-labelledby', 'product-tab-' + i); pn.hidden = i !== 0; });
  wrap.addEventListener('keydown', e => { const t = e.target.closest('[role=tab]'); if (!t || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.stopImmediatePropagation(); e.preventDefault();
    const all = [...list.querySelectorAll('[role=tab]')], i = (all.indexOf(t) + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length; all[i].click(); all[i].focus(); }, true);
  if (location.hash === '#templates') { list.querySelectorAll('[role=tab]')[2].click(); wrap.scrollIntoView({block: 'start'}); }
}
function ftplCSS() {
  if (!document.getElementById('ice-ftpl-css')) { const st = document.createElement('style'); st.id = 'ice-ftpl-css'; st.textContent = `.ice-ftpl .wrap>p.lede{max-width:680px;color:var(--mut,#667385)}
.ice-ftpl-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:22px 0 18px}
.ice-ftpl-g a{display:flex;gap:16px;align-items:center;padding:16px;border-radius:18px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec);color:var(--ink);text-decoration:none;box-shadow:var(--shadow);transition:transform .25s,border-color .25s}
.ice-ftpl-g a:hover{transform:translateY(-3px);border-color:var(--accent)}
.ice-ftpl-g svg{flex:none;width:34px;height:88px}.ice-ftpl-g b{display:block;font-size:16px}.ice-ftpl-g small{display:block;color:var(--mut,#667385);margin:2px 0 8px}
.ice-ftpl-g em{font-style:normal;font-weight:700;font-size:13px;color:var(--accent)}
.ice-ftpl ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px;padding:0;margin:0 0 16px;list-style:none}
.ice-ftpl li{position:relative;padding-inline-start:22px;font-size:14.5px}.ice-ftpl li:before{content:"";position:absolute;inset-inline-start:0;top:.45em;width:10px;height:10px;border-radius:50%;background:var(--accent)}
@media(max-width:760px){.ice-ftpl-g,.ice-ftpl ul{grid-template-columns:1fr}}`; document.head.append(st); }
}
const FLAG_SVG = '<svg viewBox="0 0 34 88" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 86V4" stroke-linecap="round"/><path d="M5 4c14 0 24 10 24 28v40H5" fill="var(--accent-soft)" stroke="var(--accent)"/></svg>';
const flagCards = () => FLAG_TPL.map(([sz, f], i) => `<a href="/satin/templates/feather-flags/Satin-Graphic-Feather-Flag-${f}-template.pdf" download><span>${FLAG_SVG}</span><span><b>${FT[5][i]} · ${sz}</b><small>PDF · Illustrator</small><em>${FT[3]} ↓</em></span></a>`).join('');
/* ---------- /satin/templates/: one page with every downloadable print template (flags now; more product templates go in TPL_GROUPS) ---------- */
const TP_RE = /^\/satin(?:\/(?:fa|fr|es))?\/templates\/?$/;
const TP = {
  en: ['Print templates', 'Free print templates with bleed and safe zones marked. Download the one for your product, place your design, remove the guide layer and send us the file.', 'Feather flags', 'Single-sided or double-sided feather flags, pole and base available.', 'How to use a template', [['Download', 'Pick your product and size and download the PDF.'], ['Design', 'Open it in Illustrator (or any app that opens PDF) and place your artwork.'], ['Clean up', 'Hide or delete the guide layer and convert text to outlines.'], ['Send', 'Upload your file with your order or email it to info@satingraphic.ca.']], 'No designer?', 'Design it online in our Design Studio, or ask us to design it for you.', 'Open Design Studio', 'Ask for a design', 'Order feather flags'],
  fa: ['تمپلیت‌های چاپ', 'تمپلیت‌های رایگان چاپ با بلید و محدوده امن مشخص. تمپلیت محصول خود را دانلود کنید، طرح را بگذارید، لایه راهنما را حذف کنید و فایل را برای ما بفرستید.', 'پرچم ساحلی (Feather flag)', 'یک‌رو یا دورو، همراه با پایه و میله.', 'روش استفاده از تمپلیت', [['دانلود', 'محصول و اندازه را انتخاب و PDF را دانلود کنید.'], ['طراحی', 'فایل را در Illustrator (یا هر برنامه‌ای که PDF باز می‌کند) باز کنید و طرح را بگذارید.'], ['آماده‌سازی', 'لایه راهنما را مخفی یا حذف و متن‌ها را Outline کنید.'], ['ارسال', 'فایل را همراه سفارش آپلود کنید یا به info@satingraphic.ca ایمیل کنید.']], 'طراح ندارید؟', 'در استودیوی طراحی آنلاین طراحی کنید یا طراحی را به ما بسپارید.', 'ورود به استودیوی طراحی', 'درخواست طراحی', 'سفارش پرچم'],
  fr: ['Gabarits d’impression', 'Gabarits gratuits avec fond perdu et zone de sécurité. Téléchargez celui de votre produit, placez votre design, supprimez le calque guide et envoyez-nous le fichier.', 'Drapeaux plumes', 'Recto ou recto-verso, mât et base disponibles.', 'Utiliser un gabarit', [['Télécharger', 'Choisissez le produit et le format, téléchargez le PDF.'], ['Créer', 'Ouvrez-le dans Illustrator (ou toute app PDF) et placez votre visuel.'], ['Nettoyer', 'Masquez ou supprimez le calque guide, vectorisez les textes.'], ['Envoyer', 'Joignez le fichier à votre commande ou écrivez à info@satingraphic.ca.']], 'Pas de graphiste ?', 'Créez en ligne dans notre Design Studio ou confiez-nous le design.', 'Ouvrir le Design Studio', 'Demander un design', 'Commander des drapeaux'],
  es: ['Plantillas de impresión', 'Plantillas gratis con sangrado y zona segura marcados. Descarga la de tu producto, coloca tu diseño, elimina la capa guía y envíanos el archivo.', 'Banderas pluma', 'De una o dos caras, con mástil y base.', 'Cómo usar una plantilla', [['Descarga', 'Elige producto y tamaño y descarga el PDF.'], ['Diseña', 'Ábrelo en Illustrator (o cualquier app de PDF) y coloca tu arte.'], ['Limpia', 'Oculta o borra la capa guía y convierte los textos a contornos.'], ['Envía', 'Sube el archivo con tu pedido o escríbenos a info@satingraphic.ca.']], '¿Sin diseñador?', 'Diseña en línea en nuestro Design Studio o pídenos el diseño.', 'Abrir Design Studio', 'Pedir un diseño', 'Pedir banderas']
}[LANG];
function templatesHTML() {
  return `<section class="phero solo ice-tpl-hero" data-cms-skip><div class="wrap in"><div class="txt"><nav aria-label="Breadcrumb" class="crumbs"><a href="${PRE}/">Home</a><span aria-hidden="true">/</span><span>${TP[0]}</span></nav><h1>${TP[0]}</h1><p class="lede">${TP[1]}</p></div></div></section>
<section class="sec ice-ftpl ice-tpl" id="feather-flags" data-cms-skip><div class="wrap"><h2>${TP[2]}</h2><p class="lede">${TP[3]}</p><div class="ice-ftpl-g">${flagCards()}</div>
<a class="btn ghost" href="${PRE}/print-shop/large-format/flags/">${TP[10]} →</a></div></section>
<section class="sec alt ice-ftpl" data-cms-skip><div class="wrap"><h2>${TP[4]}</h2><ol class="ice-tpl-steps">${TP[5].map(([b, t], i) => `<li><i>${i + 1}</i><b>${b}</b><p>${t}</p></li>`).join('')}</ol>
<ul>${FT[2].map(t => `<li>${t}</li>`).join('')}</ul><a class="btn ghost" href="${PRE}/artwork-guidelines/">${FT[4]} →</a></div></section>
<section class="sec ice-ftpl" data-cms-skip><div class="wrap ice-tpl-cta"><div><h2>${TP[6]}</h2><p class="lede">${TP[7]}</p></div><div><a class="btn" href="${PRE}/design-studio/">${TP[8]} →</a> <a class="btn ghost" href="${PRE}/contact/">${TP[9]}</a></div></div></section>`;
}
function templatesPage() {
  if (!TP_RE.test(location.pathname)) return;
  const main = document.getElementById('main'); if (!main || main.querySelector('.ice-tpl')) return;
  ftplCSS();
  if (!document.getElementById('ice-tpl-css')) { const st = document.createElement('style'); st.id = 'ice-tpl-css'; st.textContent = `.ice-tpl-steps{list-style:none;padding:0;margin:20px 0 26px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.ice-tpl-steps li{padding:18px;border-radius:16px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec)}.ice-tpl-steps li:before{display:none}
.ice-tpl-steps i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--accent);color:#fff;font-style:normal;font-weight:700;margin-bottom:10px}
.ice-tpl-steps b{display:block;margin-bottom:4px}.ice-tpl-steps p{margin:0;font-size:14px;color:var(--mut,#667385)}
.ice-tpl-cta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}.ice-tpl-cta h2{margin:0}
@media(max-width:760px){.ice-tpl-steps{grid-template-columns:1fr 1fr}}`; document.head.append(st); }
  const box = main.querySelector('.page-enter') || main; box.innerHTML = templatesHTML();
  document.title = TP[0] + ' | Satin Graphic';
}
addEventListener('hashchange', () => { if (FL_RE.test(location.pathname) && location.hash === '#templates') { const w = document.querySelector('#main .product-tabs[data-ice-tabs]'); w?.querySelectorAll('[role=tab]')[2]?.click(); w?.scrollIntoView({block: 'start'}); } });
/* ---------- flags page: what you get — print & fabric, sizes, hardware kits, base add-ons, specifications (own drawings) ---------- */
const FI = {
  en: {eb: 'Feather flags', h: 'Everything that comes with your flag', lede: 'Printed in full colour on flame-retardant polyester, with the pole, base and bag you need to set it up in minutes — indoors or outdoors.',
    print: [['Dye-sublimation print', 'The ink goes into the fabric instead of sitting on top, so colours stay bright, sharp and slow to fade in the sun.'], ['100% polyester, flame-retardant', 'Light 110 g/m² flag fabric that moves in the wind and is safe for outdoor events.'], ['Single or double-sided', 'Double-sided flags read correctly from both sides — the same design twice, or a different design on each side.']],
    sizesH: 'Three sizes', sizes: [['Small', '≈ 9 ft tall with pole', '25″ × 79″ print'], ['Medium', '≈ 12 ft tall with pole', '26″ × 116″ print'], ['Large', '≈ 15 ft tall with pole', '31″ × 157″ print']],
    kitsH: 'Hardware kits', kitsP: 'Every kit includes the pole and a soft carrying bag. Already have hardware? Order the printed flag only.',
    kits: [['Kit A · Ground spike', 'Pole, ground spike and bag — push it into grass or soil for outdoor use.'], ['Kit B · Cross base', 'Pole, cross base and bag — stands on any flat floor, easy to move around.'], ['Kit C · Spike + cross base', 'Pole, ground spike, cross base and bag — one kit for indoors and outdoors.'], ['Flag only', 'Replacement print for the hardware you already have.']],
    basesH: 'Extra bases for more stability', bases: [['Heavy-duty cross base', 'A stronger, heavier cross base for busy or windy spots.'], ['Heavy-duty metal plate', 'A flat metal plate base — low profile and very stable on pavement.'], ['Water bag', 'Fill it with water and slide it over the base for extra weight. Empty to carry.'], ['Under-wheel base', 'Drive a wheel onto the plate — perfect at car lots and dealerships.']],
    specH: 'Specifications', spec: [['Material', '110 g/m² flame-retardant 100% polyester'], ['Printing', 'Full-colour dye-sublimation'], ['Sides', 'Single or double-sided'], ['Sizes', 'Small (≈ 9 ft) · Medium (≈ 12 ft) · Large (≈ 15 ft), height with pole'], ['Hardware', 'Kit A · Kit B · Kit C · Flag only'], ['Bases', 'Heavy-duty cross base · Metal plate · Water bag · Under-wheel base'], ['Use', 'Indoor and outdoor']],
    useH: 'Great for', use: ['Storefronts & openings', 'Car dealerships', 'Real estate', 'Trade shows', 'Events & tents', 'Sales & promotions']},
  fa: {eb: 'پرچم ساحلی', h: 'هر آنچه همراه پرچم شما می‌آید', lede: 'چاپ تمام‌رنگی روی پارچه پلی‌استر ضدآتش، همراه با میله، پایه و کیف حمل — در چند دقیقه نصب می‌شود، داخل یا بیرون.',
    print: [['چاپ سابلیمیشن', 'جوهر وارد پارچه می‌شود نه روی آن، بنابراین رنگ‌ها زنده و واضح می‌مانند و زیر آفتاب دیر کم‌رنگ می‌شوند.'], ['پلی‌استر ۱۰۰٪ ضدآتش', 'پارچه سبک ۱۱۰ گرمی که در باد حرکت می‌کند و برای مراسم بیرونی ایمن است.'], ['یک‌رو یا دورو', 'پرچم دورو از هر دو طرف درست خوانده می‌شود — یک طرح دو بار، یا دو طرح متفاوت.']],
    sizesH: 'سه اندازه', sizes: [['کوچک', 'حدود ۹ فوت با میله', 'چاپ ۲۵ × ۷۹ اینچ'], ['متوسط', 'حدود ۱۲ فوت با میله', 'چاپ ۲۶ × ۱۱۶ اینچ'], ['بزرگ', 'حدود ۱۵ فوت با میله', 'چاپ ۳۱ × ۱۵۷ اینچ']],
    kitsH: 'کیت‌های نصب', kitsP: 'همه کیت‌ها میله و کیف حمل دارند. اگر پایه دارید، فقط پرچم چاپی را سفارش دهید.',
    kits: [['کیت A · میخ زمینی', 'میله، میخ زمینی و کیف — برای نصب در چمن یا خاک.'], ['کیت B · پایه ضربدری', 'میله، پایه ضربدری و کیف — روی هر سطح صاف، قابل جابجایی.'], ['کیت C · میخ + پایه ضربدری', 'میله، میخ زمینی، پایه ضربدری و کیف — برای داخل و بیرون.'], ['فقط پرچم', 'چاپ جایگزین برای پایه‌ای که دارید.']],
    basesH: 'پایه‌های اضافه برای پایداری بیشتر', bases: [['پایه ضربدری سنگین', 'پایه ضربدری محکم‌تر و سنگین‌تر برای جاهای شلوغ یا بادخیز.'], ['پایه صفحه فلزی سنگین', 'صفحه فلزی کوتاه و بسیار پایدار روی آسفالت.'], ['کیسه آب', 'با آب پر کنید و روی پایه بگذارید تا سنگین‌تر شود؛ برای حمل خالی کنید.'], ['پایه زیر چرخ', 'چرخ ماشین روی صفحه قرار می‌گیرد — مناسب نمایشگاه خودرو.']],
    specH: 'مشخصات', spec: [['جنس', 'پلی‌استر ۱۰۰٪ ضدآتش ۱۱۰ گرمی'], ['چاپ', 'سابلیمیشن تمام‌رنگی'], ['رو', 'یک‌رو یا دورو'], ['اندازه', 'کوچک (حدود ۹ فوت) · متوسط (حدود ۱۲ فوت) · بزرگ (حدود ۱۵ فوت)، ارتفاع با میله'], ['کیت', 'کیت A · کیت B · کیت C · فقط پرچم'], ['پایه', 'ضربدری سنگین · صفحه فلزی · کیسه آب · زیر چرخ'], ['کاربرد', 'داخل و بیرون']],
    useH: 'مناسب برای', use: ['ویترین و افتتاحیه', 'نمایشگاه خودرو', 'املاک', 'نمایشگاه تجاری', 'مراسم و چادر', 'حراج و تبلیغات']}
};
const FIL = FI[LANG] || FI.en;
const fsvg = (inner, vb = '0 0 120 140') => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const FLAGP = (x = 46, top = 10, h = 96) => `<path d="M${x} ${top + h}V${top}" stroke-width="3"/><path d="M${x} ${top}c26 0 40 16 40 44v${h - 54}H${x}" fill="var(--accent-soft)" stroke="var(--accent)"/>`;
const ART = {
  spike: fsvg(`${FLAGP()}<path d="M46 106v18l-4 6M46 124l4 6"/><path d="M14 124h92" stroke-dasharray="3 5"/>`),
  cross: fsvg(`${FLAGP()}<path d="M46 106v14M20 126l26-6 26 6M30 132l16-12 16 12"/>`),
  both: fsvg(`${FLAGP(40)}<path d="M40 106v14M18 126l22-6 22 6"/><path d="M92 92v26l-3 5M92 118l3 5" stroke="var(--accent)"/>`),
  flag: fsvg(`<path d="M40 14c32 0 48 18 48 50v62H40Z" fill="var(--accent-soft)" stroke="var(--accent)"/><path d="M40 14v112" stroke-dasharray="4 5"/>`),
  heavy: fsvg(`<path d="M60 20v86" stroke-width="3"/><path d="M60 106v10M22 124l38-8 38 8M34 132l26-16 26 16" stroke-width="4"/><circle cx="60" cy="116" r="5" fill="currentColor"/>`),
  plate: fsvg(`<path d="M60 20v88" stroke-width="3"/><path d="M60 108v8"/><path d="M18 124l14-8h56l14 8Z" fill="#e7eaee"/><path d="M18 124v6h84v-6"/>`),
  water: fsvg(`<path d="M60 20v84" stroke-width="3"/><path d="M60 104v14M24 126l36-8 36 8"/><ellipse cx="60" cy="112" rx="30" ry="9" fill="#d8ecfb" stroke="#2b8bd6"/><path d="M60 92c-5 7-7 10-7 13a7 7 0 0 0 14 0c0-3-2-6-7-13Z" stroke="#2b8bd6"/>`),
  wheel: fsvg(`<path d="M34 20v92" stroke-width="3"/><path d="M34 112v6"/><path d="M10 124h104v6H10Z" fill="#e7eaee"/><circle cx="80" cy="100" r="22" fill="#2b2f35" stroke="#2b2f35"/><circle cx="80" cy="100" r="9" fill="#cfd3d8" stroke="#cfd3d8"/>`)
};
function flagInfo() {
  if (!FL_RE.test(location.pathname) || document.querySelector('#main .ice-finfo')) return;
  const anchor = document.querySelector('#main .product-tabs'); if (!anchor) return;
  if (!document.getElementById('ice-finfo-css')) { const st = document.createElement('style'); st.id = 'ice-finfo-css'; st.textContent = `.ice-finfo{padding:clamp(36px,5vw,70px) 0}
.ice-finfo h2{font-size:clamp(26px,3.4vw,40px);letter-spacing:-.02em;margin:6px 0 10px}.ice-finfo h3{font-size:20px;margin:34px 0 14px}.ice-finfo .lede{max-width:720px;color:var(--mut,#667385)}
.fi-g{display:grid;gap:14px}.fi-3{grid-template-columns:repeat(3,minmax(0,1fr))}.fi-4{grid-template-columns:repeat(4,minmax(0,1fr))}
.fi-c{padding:18px;border-radius:18px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec);box-shadow:var(--shadow)}
.fi-c b{display:block;font-size:16px;margin-bottom:4px}.fi-c p{margin:0;font-size:14px;line-height:1.5;color:var(--mut,#667385)}
.fi-art.fi-photo{background:#fff}.fi-art.fi-photo img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.fi-sz2{display:grid;grid-template-columns:minmax(0,520px) 1fr;gap:28px;align-items:center}.fi-sz2 img{width:100%;height:auto;border-radius:18px}
.fi-sz2 ul{list-style:none;margin:0;padding:0;display:grid;gap:12px}.fi-sz2 li{padding:16px 18px;border-radius:16px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec)}.fi-sz2 li b{display:block;font-size:17px}.fi-sz2 li span,.fi-sz2 li small{display:block;color:var(--mut,#667385)}
.fi-hw{margin:18px 0 0;max-width:620px}.fi-hw img{width:100%;height:auto;border-radius:18px;border:1px solid var(--line,#dfe5ec)}
@media(max-width:760px){.fi-sz2{grid-template-columns:1fr}}
.fi-art{display:grid;place-items:center;height:150px;margin:-4px -4px 12px;border-radius:12px;background:linear-gradient(180deg,#f6f7f9,#eef1f4);color:#2b2f35}.fi-art svg{height:128px;width:auto}
.fi-sizes{display:flex;align-items:flex-end;gap:clamp(18px,5vw,64px);padding:20px 24px 0;border-radius:18px;background:linear-gradient(180deg,#f6f7f9,#eef1f4);overflow:hidden}
.fi-sizes figure{margin:0;text-align:center;display:flex;flex-direction:column;align-items:center}.fi-sizes svg{width:auto;color:#2b2f35}.fi-sizes figcaption{padding:10px 0 16px}.fi-sizes figcaption b{display:block}.fi-sizes small{color:var(--mut,#667385);display:block}
.fi-person{opacity:.5}
.fi-spec{width:100%;border-collapse:collapse;background:var(--card,#fff);border-radius:16px;overflow:hidden;border:1px solid var(--line,#dfe5ec)}
.fi-spec th,.fi-spec td{text-align:start;padding:12px 16px;border-bottom:1px solid var(--line,#dfe5ec);font-size:14.5px;vertical-align:top}.fi-spec th{width:28%;font-weight:700;background:#f6f7f9}.fi-spec tr:last-child th,.fi-spec tr:last-child td{border-bottom:0}
.fi-use{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}.fi-use li{padding:8px 14px;border-radius:999px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec);font-size:14px;font-weight:600}
@media(max-width:900px){.fi-4{grid-template-columns:1fr 1fr}.fi-3{grid-template-columns:1fr}}
@media(max-width:520px){.fi-4{grid-template-columns:1fr}.fi-sizes{gap:14px;padding:16px 10px 0}.fi-sizes figcaption{font-size:12.5px}}`; document.head.append(st); }
  const H = [90, 120, 150], sizes = FIL.sizes.map(([n, t, pr], i) => `<figure>${fsvg(FLAGP(14, 6, H[i]) + `<path d="M14 ${6 + H[i]}v8M2 ${20 + H[i]}l12-6 12 6"/>`, `0 0 64 ${24 + H[i]}`).replace('<svg ', `<svg style="height:${(24 + H[i]) * 1.15}px" `)}<figcaption><b>${n}</b><small>${t}</small><small>${pr}</small></figcaption></figure>`).join('');
  const person = `<figure class="fi-person">${fsvg('<circle cx="16" cy="10" r="7"/><path d="M16 18v34M4 30l12-8 12 8M8 84l8-32 8 32"/>', '0 0 32 88').replace('<svg ', '<svg style="height:' + 88 * 1.15 * .62 + 'px" ')}<figcaption><small>6 ft</small></figcaption></figure>`;
  const ph = (f, alt) => `<img src="/satin/img/flags/${f}.png" alt="${alt}" loading="lazy" decoding="async">`;
  const card = (art, [b, p]) => `<div class="fi-c">${art ? `<div class="fi-art${art.startsWith('<img') ? ' fi-photo' : ''}">${art}</div>` : ''}<b>${b}</b><p>${p}</p></div>`;
  const html = `<section class="sec ice-finfo" id="flag-details" data-cms-skip><div class="wrap"><span class="eyebrow">${FIL.eb}</span><h2>${FIL.h}</h2><p class="lede">${FIL.lede}</p>
<div class="fi-g fi-3" style="margin-top:22px">${FIL.print.map((x, i) => card(i === 1 ? '' : i ? `<img src="/satin/img/flags/print-sides.webp" alt="${x[0]}" loading="lazy">` : ph('fabric', x[0]), x)).join('')}</div>
<h3>${FIL.sizesH}</h3><div class="fi-sz2"><img src="/satin/img/flags/sizes.webp" width="740" height="740" alt="${FIL.sizesH}" loading="lazy"><ul>${FIL.sizes.map(([n, t, pr]) => `<li><b>${n}</b><span>${t}</span><small>${pr}</small></li>`).join('')}</ul></div>
<h3>${FIL.kitsH}</h3><p class="lede">${FIL.kitsP}</p><div class="fi-g fi-4">${FIL.kits.map((x, i) => card(i < 3 ? ph(['kit-a', 'kit-b', 'kit-c'][i], x[0]) : ART.flag, x)).join('')}</div>
<figure class="fi-hw"><img src="/satin/img/flags/hardware.webp" width="740" height="740" alt="${FIL.kitsH}" loading="lazy"></figure><h3>${FIL.basesH}</h3><div class="fi-g fi-4">${FIL.bases.map((x, i) => card(ph(['base-heavy-cross', 'base-metal-plate', 'base-water-bag', 'base-under-wheel'][i], x[0]), x)).join('')}</div>
<h3>${FIL.specH}</h3><table class="fi-spec"><tbody>${FIL.spec.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
<h3>${FIL.useH}</h3><ul class="fi-use">${FIL.use.map(u => `<li>${u}</li>`).join('')}</ul></div></section>`;
  (anchor.parentElement?.closest('#main section') || anchor).insertAdjacentHTML('afterend', html); // after the whole options & pricing section
}
/* ---------- phones: a search button always in the header bar, next to the cart (the wide search field can scroll away) ---------- */
function phoneSearch() {
  const right = document.querySelector('header.hdr .bar .right'); if (!right || right.querySelector('.ice-msearch')) return;
  if (!document.getElementById('ice-msearch-css')) { const st = document.createElement('style'); st.id = 'ice-msearch-css'; st.textContent = `.ice-msearch{display:none;align-items:center;justify-content:center;width:42px;height:42px;border:0;border-radius:12px;background:rgba(20,32,44,.06);color:var(--ink);cursor:pointer;flex:none}
@media(max-width:960px){.ice-msearch{display:inline-flex}}`; document.head.append(st); }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ice-msearch'; b.setAttribute('aria-label', LANG === 'fa' ? 'جستجو' : LANG === 'fr' ? 'Rechercher' : LANG === 'es' ? 'Buscar' : 'Search');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  b.onclick = () => { if (window.satinOpenSearch) window.satinOpenSearch(); else (document.querySelector('.hdr .xp-search') || document.querySelector('.sx-hbtn'))?.click(); };
  right.prepend(b);
}
// Home page (Dec 2026, v2): a bright slider of seven service banners in place of the 3D car hero — vehicle wraps, PPF, colour change,
// print shop, apparel, websites & custom CRM apps, videography — with a row of tabs under it. Pictures made with ChatGPT:
// /satin/img/hero/hero2-<key>-{1536,900}.webp. Text is real HTML in 4 languages (the first slide's kicker is the page's H1).
const HS_SLIDES = [
  { img: 'wraps', href: 'vehicle-wraps/estimator/', href2: 'portfolio/',
    tab: ['Wraps', 'Wrapping', 'Rotulación', 'رپ'],
    k: ['Vehicle wraps · Vaughan & GTA', 'Wrapping de véhicules · Vaughan et GTA', 'Rotulación de vehículos · Vaughan y GTA', 'رپ خودرو · وان و تورنتو'],
    t: ['Your van. Your best billboard.', 'Votre fourgon. Votre meilleure pub.', 'Tu van. Tu mejor anuncio.', 'ون شما، بهترین بیلبورد شما.'],
    p: ['Commercial and fleet wraps designed, printed and installed by one team. See your price online in under a minute.', 'Wrapping commercial et de flottes conçu, imprimé et posé par une seule équipe. Votre prix en ligne en moins d’une minute.', 'Rotulación comercial y de flotas diseñada, impresa e instalada por un solo equipo. Tu precio en línea en menos de un minuto.', 'طراحی، چاپ و نصب رپ تجاری و ناوگان توسط یک تیم. قیمتتان را در کمتر از یک دقیقه آنلاین ببینید.'],
    c: ['Get your wrap price', 'Prix du wrapping', 'Precio de rotulación', 'قیمت رپ'], c2: ['See our work', 'Nos réalisations', 'Nuestro trabajo', 'نمونه‌کارها'] },
  { img: 'ppf', href: 'vehicle-wraps/paint-protection-film/', href2: 'contact/',
    tab: ['PPF', 'PPF', 'PPF', 'PPF'],
    k: ['Paint protection film (PPF)', 'Film de protection (PPF)', 'Film de protección (PPF)', 'برچسب محافظ رنگ (PPF)'],
    t: ['Invisible armour for your paint.', 'Une armure invisible pour votre peinture.', 'Una armadura invisible para tu pintura.', 'زرهی نامرئی برای رنگ خودرو.'],
    p: ['Self-healing clear film that stops rock chips, scratches and road salt — and keeps the shine.', 'Film transparent autocicatrisant contre les éclats, les rayures et le sel — et la brillance reste.', 'Film transparente autorreparable contra piedras, rayones y sal — y conserva el brillo.', 'فیلم شفاف خودترمیم در برابر سنگ‌ریزه، خط و خش و نمک جاده — و براقی رنگ می‌ماند.'],
    c: ['Explore PPF', 'Découvrir le PPF', 'Ver PPF', 'درباره‌ی PPF'], c2: ['Get a quote', 'Demander un prix', 'Pedir cotización', 'دریافت قیمت'] },
  { img: 'color', href: 'vehicle-wraps/color-change/', href2: 'vehicle-wraps/visualizer/',
    tab: ['Colour change', 'Couleur', 'Color', 'تغییر رنگ'],
    k: ['Colour change wraps', 'Changement de couleur', 'Cambio de color', 'رپ تغییر رنگ'],
    t: ['A new colour. No paint.', 'Une nouvelle couleur. Sans peinture.', 'Un color nuevo. Sin pintura.', 'رنگ تازه، بدون رنگ‌کاری.'],
    p: ['Hundreds of 3M, Avery and KPMF finishes — gloss, satin, matte and colour-shift. Removable and paint-safe.', 'Des centaines de finis 3M, Avery et KPMF — brillant, satiné, mat et caméléon. Amovible et sans danger pour la peinture.', 'Cientos de acabados 3M, Avery y KPMF — brillante, satinado, mate y tornasol. Removible y seguro para la pintura.', 'صدها رنگ 3M، Avery و KPMF — براق، ساتن، مات و هفت‌رنگ. قابل جدا شدن و بی‌خطر برای رنگ اصلی.'],
    c: ['Colour change wraps', 'Changement de couleur', 'Cambio de color', 'رپ تغییر رنگ'], c2: ['Try the visualizer', 'Essayer le visualiseur', 'Probar el visualizador', 'نمایشگر رنگ'] },
  { img: 'print', href: 'print-shop/', href2: 'print-shop/offset/business-cards/',
    tab: ['Print shop', 'Imprimerie', 'Imprenta', 'چاپخانه'],
    k: ['Print shop · Vaughan', 'Imprimerie · Vaughan', 'Imprenta · Vaughan', 'چاپخانه · وان'],
    t: ['Print that gets noticed.', 'Des imprimés qu’on remarque.', 'Impresos que se notan.', 'چاپی که دیده می‌شود.'],
    p: ['Business cards, flyers, stickers, banners and signs — printed in our own shop and ready fast. Order online in minutes.', 'Cartes, dépliants, autocollants, bannières et enseignes — imprimés chez nous, prêts rapidement. Commandez en ligne.', 'Tarjetas, volantes, stickers, banners y letreros — impresos en nuestro taller y listos rápido. Pide en línea.', 'کارت ویزیت، تراکت، استیکر، بنر و تابلو — در چاپخانه‌ی خودمان و سریع آماده. چند دقیقه‌ای آنلاین سفارش دهید.'],
    c: ['Shop print', 'Voir l’imprimerie', 'Ver imprenta', 'ورود به چاپخانه'], c2: ['Business cards', 'Cartes professionnelles', 'Tarjetas', 'کارت ویزیت'] },
  { img: 'apparel', href: 'apparel/', href2: 'apparel/workwear/',
    tab: ['Apparel', 'Vêtements', 'Ropa', 'لباس'],
    k: ['Custom apparel', 'Vêtements personnalisés', 'Ropa personalizada', 'لباس سفارشی'],
    t: ['Your brand, on everything you wear.', 'Votre marque sur tout ce que vous portez.', 'Tu marca en todo lo que vistes.', 'برند شما روی هر چیزی که می‌پوشید.'],
    p: ['T-shirts, hoodies, hats and workwear with your logo — printed in-house, with low minimums and quick turnaround.', 'T-shirts, kangourous, casquettes et vêtements de travail à votre logo — imprimés chez nous, petites quantités possibles.', 'Camisetas, sudaderas, gorras y ropa de trabajo con tu logo — impresas en casa, con mínimos bajos.', 'تی‌شرت، هودی، کلاه و لباس کار با لوگوی شما — چاپ در کارگاه خودمان، با حداقل سفارش کم و تحویل سریع.'],
    c: ['Design your apparel', 'Créer vos vêtements', 'Diseña tu ropa', 'طراحی لباس'], c2: ['Workwear', 'Vêtements de travail', 'Ropa de trabajo', 'لباس کار'] },
  { img: 'web', href: 'website-design/', href2: 'contact/',
    tab: ['Web & CRM apps', 'Web et CRM', 'Web y CRM', 'وب و CRM'],
    k: ['Websites & custom CRM apps', 'Sites Web et applications CRM', 'Sitios web y apps CRM', 'وب‌سایت و اپ CRM اختصاصی'],
    t: ['A website that sells. An app that runs your business.', 'Un site qui vend. Une appli qui gère votre entreprise.', 'Una web que vende. Una app que gestiona tu negocio.', 'سایتی که می‌فروشد؛ اپی که کسب‌وکارتان را می‌گرداند.'],
    p: ['Fast, mobile-first websites, online stores and custom CRM, booking and invoicing apps — built around the way you work.', 'Sites rapides et mobiles, boutiques en ligne et applications CRM, réservation et facturation sur mesure.', 'Webs rápidas y móviles, tiendas en línea y apps a medida de CRM, reservas y facturación.', 'وب‌سایت سریع و موبایل‌محور، فروشگاه آنلاین و اپ اختصاصی CRM، نوبت‌دهی و فاکتور — مطابق روش کار شما.'],
    c: ['Website & app design', 'Sites et applications', 'Webs y apps', 'طراحی سایت و اپ'], c2: ['Talk to us', 'Nous joindre', 'Contáctanos', 'تماس با ما'] },
  { img: 'video', href: 'videography/', href2: 'social-media-services/',
    tab: ['Videography', 'Vidéo', 'Video', 'فیلم‌برداری'],
    k: ['Videography & content', 'Vidéographie et contenu', 'Videografía y contenido', 'فیلم‌برداری و تولید محتوا'],
    t: ['Stories that move people.', 'Des histoires qui marquent.', 'Historias que mueven.', 'داستان‌هایی که اثر می‌گذارند.'],
    p: ['Brand films, product videos and social reels — planned, shot and edited by our team, ready to post.', 'Films de marque, vidéos produit et reels — planifiés, tournés et montés par notre équipe.', 'Videos de marca, de producto y reels — planeados, grabados y editados por nuestro equipo.', 'فیلم برند، ویدیوی محصول و ریلز — برنامه‌ریزی، فیلم‌برداری و تدوین توسط تیم ما، آماده‌ی انتشار.'],
    c: ['Videography', 'Vidéographie', 'Videografía', 'فیلم‌برداری'], c2: ['Social media', 'Médias sociaux', 'Redes sociales', 'شبکه‌های اجتماعی'] }
];
function heroSlider() {
  if (!HOME_RE.test(location.pathname)) return;
  const old = document.querySelector('#main .hhero'); if (!old) return;
  if (document.querySelector('#main .hs')) return; // already added (the choice cards may sit between it and the old hero)
  const I = { en: 0, fr: 1, es: 2, fa: 3 }[nxLang() || 'en'], T = a => a[I] || a[0], fa = I === 3;
  const U = p => '/satin/' + (I ? ['', 'fr', 'es', 'fa'][I] + '/' : '') + p;
  if (!document.getElementById('hs-css')) {
    const st = document.createElement('style'); st.id = 'hs-css';
    st.textContent = `
#main .hhero{display:none!important}
.hs{position:relative;max-width:1240px;margin:18px auto 0;padding:0 20px}
.hs-vp{position:relative;overflow:hidden;border-radius:26px;background:#f6f6f4;height:clamp(440px,44vw,580px);isolation:isolate;box-shadow:0 1px 0 rgb(17 19 24 / 4%),0 24px 60px -38px rgb(17 19 24 / 35%)}
.hs-sl{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .7s ease,visibility 0s linear .7s}
.hs-sl.on{opacity:1;visibility:visible;transition:opacity .7s ease}
.hs-sl img{position:absolute;top:0;bottom:0;inset-inline-start:auto;inset-inline-end:0;width:64%;height:100%;object-fit:cover;object-position:right center;transform:scale(1.04);transition:transform 7s ease-out}
.hs-sl.on img{transform:scale(1)}
.hs-sl::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#f6f6f4 0%,#f6f6f4 36%,rgb(246 246 244 / 70%) 42%,rgb(246 246 244 / 0%) 54%)}
.hs-tx{position:absolute;z-index:2;inset-inline-start:clamp(24px,5vw,64px);top:50%;transform:translateY(-50%);max-width:min(500px,42%);color:#111318}
.hs .hs-k{display:inline-flex;align-items:center;gap:10px;margin:0 0 14px;font-family:inherit;font-size:13px;line-height:1.3;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--accent,#ED1C24)!important;-webkit-text-fill-color:var(--accent,#ED1C24)}
.hs .hs-k::before{content:"";width:24px;height:3px;border-radius:2px;background:var(--accent,#ED1C24)}
.hs-t{margin:0 0 14px;font-size:clamp(32px,4.1vw,56px);line-height:1.04;font-weight:800;letter-spacing:-.03em;color:#111318}
.hs-p{margin:0 0 24px;font-size:clamp(15px,1.25vw,18px);line-height:1.55;color:#4b5058}
.hs-b{display:flex;flex-wrap:wrap;gap:10px}
.hs-b a{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 22px;border-radius:999px;font-size:15px;font-weight:700;text-decoration:none;white-space:nowrap}
.hs-b a.p1{background:var(--accent,#ED1C24);color:#fff;box-shadow:0 10px 24px -12px rgb(237 28 36 / 70%)}.hs-b a.p1:hover{filter:brightness(.94)}
.hs-b a.p2{background:#fff;border:1.5px solid #d9dbe0;color:#111318}.hs-b a.p2:hover{border-color:#111318}
.hs-ar{position:absolute;z-index:3;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:rgb(255 255 255 / 92%);color:#111318;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 20px -8px rgb(17 19 24 / 40%)}
.hs-ar.prev{inset-inline-start:14px}.hs-ar.next{inset-inline-end:14px}.hs-ar:hover{background:#fff}
.hs-ar svg{width:18px;height:18px}
html[dir=rtl] .hs-ar svg,html[dir=rtl] .hs-b svg{transform:scaleX(-1)}
.hs-tabs{display:flex;gap:6px;margin:12px 0 0;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.hs-tabs::-webkit-scrollbar{display:none}
.hs-tab{position:relative;flex:1 0 auto;min-width:110px;padding:12px 14px 14px;border:0;border-radius:14px;background:#fff;color:#4b5058;font:inherit;font-size:14px;font-weight:700;cursor:pointer;overflow:hidden;box-shadow:inset 0 0 0 1px #e6e7ea;text-align:center;white-space:nowrap}
.hs-tab:hover{color:#111318}
.hs-tab.on{color:#111318;box-shadow:inset 0 0 0 1.5px #111318}
.hs-tab::after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--accent,#ED1C24);transform:scaleX(0);transform-origin:left}
html[dir=rtl] .hs-tab::after{transform-origin:right}
.hs-tab.on::after{animation:hsbar var(--hs-ms,6500ms) linear forwards}
.hs.paused .hs-tab.on::after{animation-play-state:paused}
@keyframes hsbar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
html[dir=rtl] .hs-sl::after{background:linear-gradient(270deg,#f6f6f4 0%,#f6f6f4 36%,rgb(246 246 244 / 70%) 42%,rgb(246 246 244 / 0%) 54%)}
html[dir=rtl] .hs-sl img{transform:scaleX(-1) scale(1.04)}html[dir=rtl] .hs-sl.on img{transform:scaleX(-1)}
@media (max-width:760px){
 .hs{padding:0 12px;margin-top:10px}
 .hs-vp{height:auto;min-height:560px;border-radius:22px;background:#fff}
 .hs-sl{display:flex;flex-direction:column}
 .hs-sl img{position:relative;inset:auto;width:100%;height:56vw;min-height:200px;object-position:70% center;flex:none}
 .hs-sl::after{display:none}
 .hs-tx{position:relative;top:auto;transform:none;max-width:none;inset:auto;padding:20px 20px 24px}
 .hs-t{font-size:clamp(28px,8vw,38px)}
 .hs-p{font-size:15px;margin-bottom:18px}
 .hs-b a{min-height:46px;padding:0 18px;font-size:14.5px}
 .hs-ar{display:none}
 .hs-tab{min-width:auto;padding:10px 14px 12px;font-size:13.5px}
}
@media (prefers-reduced-motion:reduce){.hs-sl,.hs-sl img{transition:none}.hs-tab.on::after{animation:none;transform:scaleX(1)}}`;
    document.head.append(st);
  }
  const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}"/></svg>`;
  const sec = document.createElement('section'); sec.className = 'hs'; sec.setAttribute('aria-roledescription', 'carousel'); sec.setAttribute('aria-label', T(['Our services', 'Nos services', 'Nuestros servicios', 'خدمات ما']));
  sec.setAttribute('data-no-translate', ''); sec.setAttribute('data-cms-skip', '');
  sec.innerHTML = `<div class="hs-vp">${HS_SLIDES.map((s, i) => `<div class="hs-sl${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${HS_SLIDES.length}"${i ? ' aria-hidden="true"' : ''}>
<picture><source media="(max-width:760px)" srcset="/satin/img/hero/hero2-${s.img}-900.webp"><img src="/satin/img/hero/hero2-${s.img}-1536.webp" alt="${T(s.k)}" width="1536" height="1024"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>
<div class="hs-tx">${i ? `<p class="hs-k">${T(s.k)}</p>` : `<h1 class="hs-k">${T(s.k)}</h1>`}<p class="hs-t">${T(s.t)}</p><p class="hs-p">${T(s.p)}</p>
<div class="hs-b"><a class="p1" href="${U(s.href)}"${i ? ' tabindex="-1"' : ''}>${T(s.c)} ${arrow}</a><a class="p2" href="${U(s.href2)}"${i ? ' tabindex="-1"' : ''}>${T(s.c2)}</a></div></div></div>`).join('')}
<button type="button" class="hs-ar prev" data-d="-1" aria-label="${T(['Previous', 'Précédent', 'Anterior', 'قبلی'])}">${chev(0)}</button><button type="button" class="hs-ar next" data-d="1" aria-label="${T(['Next', 'Suivant', 'Siguiente', 'بعدی'])}">${chev(1)}</button></div>
<div class="hs-tabs" role="tablist">${HS_SLIDES.map((s, i) => `<button type="button" class="hs-tab${i ? '' : ' on'}" role="tab" aria-selected="${!i}" data-i="${i}">${T(s.tab)}</button>`).join('')}</div>`;
  old.before(sec);
  // the old hero stays in the page (hidden) for the website editor; its heading is no longer the page's H1
  const oh = old.querySelector('h1'); if (oh) { const d = document.createElement('div'); d.className = oh.className; d.innerHTML = oh.innerHTML; oh.replaceWith(d); }
  const sl = [...sec.querySelectorAll('.hs-sl')], tabs = [...sec.querySelectorAll('.hs-tab')], MS = 6500; let cur = 0, tm = 0, paused = false;
  sec.style.setProperty('--hs-ms', MS + 'ms');
  const go = (n, user) => {
    cur = (n + sl.length) % sl.length;
    sl.forEach((s, i) => { const on = i === cur; if (s.classList.contains('on') !== on) s.classList.toggle('on', on); if (s.hasAttribute('aria-hidden') === on) s.toggleAttribute('aria-hidden', !on); s.querySelectorAll('a').forEach(a => on ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')); const im = s.querySelector('img'); if (on && im.loading === 'lazy') im.loading = 'eager'; });
    tabs.forEach((d, i) => { d.classList.remove('on'); d.setAttribute('aria-selected', String(i === cur)); if (i === cur) { void d.offsetWidth; d.classList.add('on'); if (user) d.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } });
    clearTimeout(tm); if (!paused && !matchMedia('(prefers-reduced-motion: reduce)').matches) tm = setTimeout(() => go(cur + 1), MS);
  };
  tabs.forEach(d => d.addEventListener('click', () => go(+d.dataset.i, true)));
  sec.querySelectorAll('.hs-ar').forEach(b => b.addEventListener('click', () => go(cur + (+b.dataset.d) * (fa ? -1 : 1), true)));
  const pause = v => { paused = v; sec.classList.toggle('paused', v); if (v) clearTimeout(tm); else go(cur); };
  const vp = sec.querySelector('.hs-vp');
  vp.addEventListener('mouseenter', () => pause(true)); vp.addEventListener('mouseleave', () => pause(false));
  sec.addEventListener('focusin', () => pause(true)); sec.addEventListener('focusout', e => { if (!sec.contains(e.relatedTarget)) pause(false); });
  let x0 = null;
  vp.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  vp.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(cur + ((dx < 0) !== fa ? 1 : -1), true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(tm); else if (!paused) go(cur); });
  go(0);
}

// Home page (Dec 2026): "What are you looking for?" — four doors under the slider (own car / business / print / trade), so a visitor
// goes straight to what fits them, plus two strips (instant wrap price, preparing print files).
const SEG = [
  { img: '/satin/img/hero/hero-color-900.webp', href: 'vehicle-wraps/color-change/',
    tag: ['My own car', 'Ma voiture', 'Mi auto', 'ماشین شخصی'], t: ['Personal vehicle', 'Véhicule personnel', 'Vehículo personal', 'خودروی شخصی'],
    d: ['Change the colour, protect the paint, tint the windows.', 'Changez la couleur, protégez la peinture, teintez les vitres.', 'Cambia el color, protege la pintura, polariza los vidrios.', 'تغییر رنگ، محافظت از رنگ، دودی کردن شیشه‌ها.'],
    ch: [[['Colour change', 'Changement de couleur', 'Cambio de color', 'تغییر رنگ'], 'vehicle-wraps/color-change/'], [['PPF', 'PPF', 'PPF', 'PPF'], 'vehicle-wraps/paint-protection-film/'], [['Window tint', 'Teintage', 'Polarizado', 'شیشه دودی'], 'window-tint/vehicle/'], [['Colour visualizer', 'Visualiseur', 'Visualizador', 'نمایشگر رنگ'], 'vehicle-wraps/visualizer/']],
    go: ['See options', 'Voir les options', 'Ver opciones', 'دیدن گزینه‌ها'] },
  { img: '/satin/img/hero/hero-wraps-900.webp', href: 'vehicle-wraps/commercial/',
    tag: ['For my business', 'Pour mon entreprise', 'Para mi negocio', 'برای کسب‌وکار'], t: ['Business & fleet', 'Entreprises et flottes', 'Negocios y flotas', 'کسب‌وکار و ناوگان'],
    d: ['Turn your vans and trucks into ads — plus signs and uniforms.', 'Transformez vos fourgons en publicité — plus enseignes et uniformes.', 'Convierte tus vans en anuncios — además de letreros y uniformes.', 'ون و کامیون‌تان را به تبلیغ تبدیل کنید — به‌علاوه‌ی تابلو و لباس فرم.'],
    ch: [[['Van & truck wraps', 'Wrapping de fourgons', 'Rotulación de vans', 'رپ ون و کامیون'], 'vehicle-wraps/commercial/'], [['Lettering', 'Lettrage', 'Rotulación simple', 'نوشته روی ماشین'], 'vehicle-wraps/lettering/'], [['Window graphics', 'Vitrines', 'Gráficos de ventana', 'گرافیک شیشه'], 'window-graphics/'], [['Uniforms', 'Uniformes', 'Uniformes', 'لباس فرم'], 'apparel/workwear/']],
    go: ['Get your wrap price', 'Prix du wrapping', 'Precio de rotulación', 'قیمت رپ'], go2: 'vehicle-wraps/estimator/' },
  { img: '/satin/img/promo/print.webp', href: 'print-shop/',
    tag: ['Order online', 'Commande en ligne', 'Pedido en línea', 'سفارش آنلاین'], t: ['Print shop', 'Imprimerie', 'Imprenta', 'چاپخانه'],
    d: ['Business cards, banners, stickers and more — upload and order.', 'Cartes, bannières, autocollants et plus — téléversez et commandez.', 'Tarjetas, banners, stickers y más — sube tu archivo y pide.', 'کارت ویزیت، بنر، استیکر و بیشتر — فایل را آپلود و سفارش دهید.'],
    ch: [[['Cards & flyers', 'Cartes et dépliants', 'Tarjetas y volantes', 'کارت و تراکت'], 'print-shop/offset/'], [['Banners & signs', 'Bannières et enseignes', 'Banners y letreros', 'بنر و تابلو'], 'print-shop/large-format/'], [['Stickers & labels', 'Autocollants', 'Stickers y etiquetas', 'استیکر و لیبل'], 'print-shop/labels/'], [['Apparel', 'Vêtements', 'Ropa', 'لباس'], 'apparel/']],
    go: ['Shop print', 'Voir l’imprimerie', 'Ver imprenta', 'ورود به چاپخانه'] },
  { pro: 1, href: 'shop/',
    tag: ['Trade / B2B', 'Pro / B2B', 'Profesional / B2B', 'همکاران / B2B'], t: ['For installers & sign shops', 'Pour installateurs et enseignistes', 'Para instaladores y rotulistas', 'برای نصاب‌ها و تابلوسازها'],
    d: ['Wrap print, materials, ready-made designs and vehicle templates.', 'Impression de wrapping, matériaux, designs prêts et gabarits de véhicules.', 'Impresión de rotulación, materiales, diseños listos y plantillas.', 'چاپ رپ، متریال، طرح‌های آماده و تمپلیت ماشین.'],
    ch: [[['Wrap print', 'Impression wrap', 'Impresión wrap', 'چاپ رپ'], 'shop/vehicle-wrap-prints/'], [['Materials & tools', 'Matériaux et outils', 'Materiales', 'متریال و ابزار'], 'shop/materials-tools/'], [['Ready designs', 'Designs prêts', 'Diseños listos', 'طرح آماده'], 'shop/vehicle-wrap-designs/'], [['Templates', 'Gabarits', 'Plantillas', 'تمپلیت'], 'shop/vehicle-templates/']],
    go: ['Open the trade shop', 'Boutique pro', 'Tienda profesional', 'فروشگاه همکاران'] }
];
function segPick() {
  if (!HOME_RE.test(location.pathname)) return;
  const hs = document.querySelector('#main .hs'); if (!hs || (hs.nextElementSibling && hs.nextElementSibling.classList.contains('seg'))) return;
  const I = { en: 0, fr: 1, es: 2, fa: 3 }[nxLang() || 'en'], T = a => a[I] || a[0];
  const U = p => '/satin/' + (I && !/^(vehicle-wraps\/lettering|print-shop\/labels)\//.test(p) ? ['', 'fr', 'es', 'fa'][I] + '/' : '') + p; // these two pages are English only
  if (!document.getElementById('seg-css')) {
    const st = document.createElement('style'); st.id = 'seg-css';
    st.textContent = `
.seg{max-width:1240px;margin:34px auto 0;padding:0 20px}
.seg-h{margin-bottom:18px}
.seg .seg-h h2{margin:0;font-size:clamp(26px,2.6vw,36px);font-weight:800;letter-spacing:-.02em;color:var(--ink,#111318)}
.seg-h p{margin:6px 0 0;color:#5b616b;font-size:16px}
.seg-g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.seg-c{position:relative;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:#fff;border:1px solid #e7e8eb;color:var(--ink,#111318);transition:transform .25s,box-shadow .25s}
.seg-c:hover{transform:translateY(-4px);box-shadow:0 24px 50px -24px rgb(17 19 24 / 35%)}
.seg-c>a.seg-a{position:absolute;inset:0;z-index:1;border-radius:inherit}
.seg-im{position:relative;height:170px;background:#0d0e11 center/cover no-repeat}
.seg-im::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgb(0 0 0 / 45%))}
.seg-tag{position:absolute;z-index:2;inset-inline-start:14px;top:14px;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:6px 10px;border-radius:999px;background:#fff;color:#111318}
.seg-bd{padding:18px 18px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.seg-bd b{font-size:20px;font-weight:800;letter-spacing:-.01em}
.seg-bd .d{font-size:14.5px;color:#5b616b;line-height:1.5}
.seg-ch{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.seg .seg-ch a{font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:999px;background:#f3f4f6;color:#3a3f47;text-decoration:none}
.seg .seg-ch a:hover{background:var(--accent,#ED1C24);color:#fff}
.seg-go{position:relative;z-index:2;margin-top:auto;padding-top:8px;font-weight:800;font-size:14.5px;color:var(--accent,#ED1C24)!important;display:inline-flex;align-items:center;gap:6px;text-decoration:none;width:max-content}
.seg-c.pro{background:#111318;border-color:#111318;color:#fff}
.seg-c.pro .seg-bd .d{color:#b9bdc6}.seg .seg-c.pro .seg-ch a{background:#22252c;color:#e6e7ea}
.seg-c.pro .seg-im{background:radial-gradient(120% 90% at 85% 0%,#ED1C24 0%,#5a0c10 38%,#111318 70%)}
.seg-c.pro .seg-im svg{position:absolute;inset-inline-end:18px;bottom:16px;width:64px;height:64px;color:#fff;opacity:.9;z-index:2}
.seg-c.pro .seg-tag{background:var(--accent,#ED1C24);color:#fff}
.seg-x{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
.seg .seg-x a{display:flex;align-items:center;gap:16px;padding:18px 20px;border-radius:18px;background:#fff;border:1px solid #e7e8eb;text-decoration:none;color:var(--ink,#111318)}
.seg .seg-x a:hover{border-color:var(--accent,#ED1C24)}
.seg-x .ic{flex:none;width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:var(--accent-soft,#FDECEC);color:var(--accent,#ED1C24)}
.seg-x .ic svg{width:26px;height:26px}
.seg-x b{display:block;font-size:17px;font-weight:800}.seg-x small{display:block;font-size:14px;color:#5b616b;margin-top:3px}
html[dir=rtl] .seg svg.ar{transform:scaleX(-1)}
@media (max-width:1000px){.seg-g{grid-template-columns:1fr 1fr}}
@media (max-width:640px){.seg{padding:0 12px;margin-top:24px}.seg-g,.seg-x{grid-template-columns:1fr}.seg-im{height:150px}}`;
    document.head.append(st);
  }
  const ar = '<svg class="ar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const bag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/></svg>';
  const s = document.createElement('section'); s.className = 'seg'; s.setAttribute('data-no-translate', ''); s.setAttribute('data-cms-skip', '');
  s.innerHTML = `<div class="seg-h"><h2>${T(['What are you looking for?', 'Que cherchez-vous ?', '¿Qué estás buscando?', 'دنبال چه هستید؟'])}</h2><p>${T(['Pick the one that fits — we’ll show you only what you need.', 'Choisissez ce qui vous correspond — on vous montre l’essentiel.', 'Elige lo que te corresponde — te mostramos solo lo que necesitas.', 'گزینه‌ی مناسب خودتان را انتخاب کنید تا فقط همان چیزی را ببینید که لازم دارید.'])}</p></div>
<div class="seg-g">${SEG.map(c => `<div class="seg-c${c.pro ? ' pro' : ''}"><a class="seg-a" href="${U(c.href)}" aria-label="${T(c.t)}"></a>
<div class="seg-im"${c.img ? ` style="background-image:url(${c.img})"` : ''}><span class="seg-tag">${T(c.tag)}</span>${c.pro ? bag : ''}</div>
<div class="seg-bd"><b>${T(c.t)}</b><span class="d">${T(c.d)}</span><div class="seg-ch">${c.ch.map(([l, h]) => `<a href="${U(h)}">${T(l)}</a>`).join('')}</div>
<a class="seg-go" href="${U(c.go2 || c.href)}">${T(c.go)} ${ar}</a></div></div>`).join('')}</div>
<div class="seg-x"><a href="${U('vehicle-wraps/estimator/')}"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h14M6 17l1.5-5h9L18 17M8 12l1-3h6l1 3"/><circle cx="8" cy="18.5" r="1.5"/><circle cx="16" cy="18.5" r="1.5"/></svg></span><span><b>${T(['Instant wrap price', 'Prix instantané du wrapping', 'Precio de rotulación al instante', 'قیمت فوری رپ'])}</b><small>${T(['Pick your vehicle and coverage — see the price in under a minute.', 'Choisissez votre véhicule et la couverture — le prix en moins d’une minute.', 'Elige tu vehículo y la cobertura — el precio en menos de un minuto.', 'ماشین و مقدار پوشش را انتخاب کنید و در کمتر از یک دقیقه قیمت را ببینید.'])}</small></span></a>
<a href="${U('artwork-guidelines/')}"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 14l2 2 4-4"/></svg></span><span><b>${T(['How to prepare your print file', 'Préparer votre fichier d’impression', 'Cómo preparar tu archivo de impresión', 'آماده‌کردن فایل برای چاپ'])}</b><small>${T(['Sizes, bleed, resolution and colours — so your order prints right the first time.', 'Formats, fond perdu, résolution et couleurs — pour une impression réussie du premier coup.', 'Tamaños, sangrado, resolución y colores — para que se imprima bien a la primera.', 'اندازه، بلید، رزولوشن و رنگ — تا سفارشتان از همان بار اول درست چاپ شود.'])}</small></span></a></div>`;
  hs.after(s);
}

// Reseller (trade) accounts, Dec 2026. Approved resellers (customer.php: reseller = 'approved') see a "Reseller price" line (regular − 10 %)
// under every estimate total, and the trade shop (wrap prints, materials & tools, wrap designs, vehicle templates) opens for them.
// Everyone else sees those trade pages' intro and SEO text, with a card to sign in or apply. The discount itself is applied by the
// server at checkout (commerce.php shop_totals), so the price shown here is only a preview of it.
const RS_LOCK = /^\/satin(?:\/(?:fa|fr|es))?\/shop(?:\/(?:vehicle-wrap-designs|vehicle-templates|vehicle-wrap-prints|materials-tools|design-services)(?:\/|$)|\/?$)/;
let RS = null, RS_P = null; const RS_PCT = {}, RS_UPD = new Set(); // reseller % per page (Admin can set it per product / category / reseller)
function rsState() {
  if (RS) return Promise.resolve(RS);
  if (RS_P) return RS_P;
  const signed = /(?:^|;\s*)satin_acct=1/.test(document.cookie);
  if (!signed) return Promise.resolve(RS = { status: '', pct: 0, signed: false });
  try { const c = JSON.parse(sessionStorage.getItem('sg-rs') || 'null'); if (c && Date.now() - c.at < 300000) return Promise.resolve(RS = c.v); } catch (e) {}
  return RS_P = fetch('/api/customer/me', { credentials: 'same-origin' }).then(r => r.json()).then(j => {
    const r = (j && j.customer && j.customer.reseller) || {};
    RS = { status: r.status || '', pct: +r.pct || 0, signed: !!(j && j.customer) };
    try { sessionStorage.setItem('sg-rs', JSON.stringify({ at: Date.now(), v: RS })); } catch (e) {}
    return RS;
  }).catch(() => (RS = { status: '', pct: 0, signed }));
}
const RS_T = {
  price: ['Reseller price', 'Prix revendeur', 'Precio revendedor', 'قیمت همکار'],
  off: ['off', 'de rabais', 'de descuento', 'تخفیف'],
  gateH: ['Trade shop — prices for resellers', 'Boutique pro — prix réservés aux revendeurs', 'Tienda profesional — precios para revendedores', 'فروشگاه همکاران — قیمت‌ها فقط برای همکاران'],
  gateP2: ['Browse our trade products below. Prices and ordering are open to approved reseller accounts only: sign in with your reseller account to see prices.',
    'Parcourez nos produits pro ci-dessous. Les prix et les commandes sont réservés aux comptes revendeurs approuvés : connectez-vous à votre compte revendeur pour voir les prix.',
    'Mira nuestros productos profesionales abajo. Los precios y pedidos son solo para cuentas de revendedor aprobadas: entra con tu cuenta de revendedor para ver los precios.',
    'محصولات همکاران را پایین ببینید. قیمت‌ها و ثبت سفارش فقط برای حساب‌های همکار تأییدشده باز است: برای دیدن قیمت‌ها با حساب Reseller خود وارد شوید.'],
  lockH: ['Reseller prices', 'Prix revendeurs', 'Precios de revendedor', 'قیمت همکاران'],
  lockP: ['Sign in with your reseller account to see prices and order.', 'Connectez-vous à votre compte revendeur pour voir les prix et commander.', 'Entra con tu cuenta de revendedor para ver precios y pedir.', 'برای دیدن قیمت و ثبت سفارش با حساب Reseller وارد شوید.'],
  lockS: ['Sign in to see prices', 'Connexion pour voir les prix', 'Entrar para ver precios', 'ورود برای دیدن قیمت'],
  gateP: ['Wrap prints, materials, ready-made wrap designs and vehicle templates are available to approved reseller accounts: wrap installers, sign and print shops, car dealers and agencies. Resellers also get a reseller discount on our regular prices.',
    'Impressions de wrapping, matériaux, designs prêts et gabarits sont réservés aux comptes revendeurs approuvés : installateurs, enseignistes, imprimeurs, concessionnaires et agences. Les revendeurs ont aussi un rabais revendeur sur nos prix.',
    'Impresiones de rotulación, materiales, diseños listos y plantillas están disponibles para cuentas de revendedor aprobadas: instaladores, rotulistas, imprentas, concesionarios y agencias. Los revendedores también tienen un descuento de revendedor.',
    'چاپ رپ، متریال، طرح‌های آماده و تمپلیت ماشین‌ها فقط برای حساب‌های همکار تأییدشده باز است: نصاب‌های رپ، تابلوسازها، چاپخانه‌ها، نمایشگاه‌های ماشین و آژانس‌ها. همکاران روی قیمت‌های سایت تخفیف همکار هم دارند.'],
  apply: ['Apply for a reseller account', 'Demander un compte revendeur', 'Solicitar cuenta de revendedor', 'درخواست حساب همکار'],
  signin: ['I already have one — sign in', 'J’ai déjà un compte — connexion', 'Ya tengo cuenta — entrar', 'حساب دارم — ورود'],
  pending: ['Your reseller application is under review. We usually reply within 1 business day.', 'Votre demande de compte revendeur est en cours d’examen. Réponse habituelle sous 1 jour ouvrable.', 'Tu solicitud de revendedor está en revisión. Respondemos normalmente en 1 día hábil.', 'درخواست حساب همکار شما در حال بررسی است. معمولاً ظرف ۱ روز کاری جواب می‌دهیم.'],
  status: ['See my application', 'Voir ma demande', 'Ver mi solicitud', 'وضعیت درخواست'],
  badge: ['Resellers', 'Revendeurs', 'Revendedores', 'همکاران'],
};
// Trade shop menu (resellers only): a row of picture cards instead of a plain list
const TRADE_P = [
  ['shop/vehicle-wrap-prints/', '/satin/img/install-orange-480.webp', ['Wrap prints', 'Impressions wrap', 'Impresiones wrap', 'چاپ رپ'], ['Your artwork on cast film, laminated', 'Votre visuel sur film coulé, laminé', 'Tu arte en vinilo cast, laminado', 'طرح شما روی وینیل کست، با لمینیت']],
  ['shop/vehicle-templates/', '/satin/img/est-sedan-wrap.webp', ['Vehicle templates', 'Gabarits de véhicules', 'Plantillas', 'تمپلیت ماشین'], ['Accurate outlines by make & model', 'Gabarits précis par modèle', 'Contornos exactos por modelo', 'نقشه‌ی دقیق هر مدل ماشین']],
  ['shop/design-services/', '/satin/img/wrapping-banner-480.webp', ['Design services', 'Services de design', 'Servicios de diseño', 'خدمات طراحی'], ['Our designers work for your clients', 'Nos designers pour vos clients', 'Diseño para tus clientes', 'طراحی برای مشتری‌های شما']],
  ['shop/materials-tools/', '/satin/img/install-film-480.webp', ['Materials & tools', 'Matériaux et outils', 'Materiales', 'متریال و ابزار'], ['Vinyl, PPF and install tools', 'Vinyle, PPF et outils', 'Vinilo, PPF y herramientas', 'وینیل، PPF و ابزار نصب'], 1],
  ['shop/vehicle-wrap-designs/', '/satin/img/show-van-1-480.webp', ['Ready-made designs', 'Designs prêts', 'Diseños listos', 'طرح‌های آماده'], ['Wrap artwork ready to print', 'Visuels prêts à imprimer', 'Arte listo para imprimir', 'طرح رپ آماده‌ی چاپ'], 1]];
function tradePanel(L, B) {
  const pin = document.querySelector('.nx-it[data-k=trade] .nx-pin'); if (!pin || pin.dataset.tp === String(L)) return;
  const T = a => a[L] || a[0];
  if (!document.getElementById('tp-css')) {
    const st = document.createElement('style'); st.id = 'tp-css';
    st.textContent = `.nx-it[data-k=trade] .nx-pin.tp{display:block!important;max-width:1180px;padding:22px 20px 24px}
.tp-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 0 14px}.tp-h b{font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#6b7280}
.tp-h a{font-size:14px;font-weight:700;color:var(--accent,#ED1C24);text-decoration:none}
.tp-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.tp-c{display:block;text-decoration:none;color:var(--ink,#111318);border-radius:14px;overflow:hidden;border:1px solid #e7e8eb;background:#fff;transition:transform .2s,box-shadow .2s}
.tp-c:hover{transform:translateY(-3px);box-shadow:0 16px 30px -18px rgb(16 24 40 / 45%)}
.nx-pin .tp-c{padding:0!important;margin:0!important;font-size:inherit!important}.tp-i{display:block!important;position:relative;height:118px;background:#f1f2f4;overflow:hidden}.tp-i img{position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:cover;display:block}
.tp-s{position:absolute;top:8px;inset-inline-start:8px;padding:3px 9px;border-radius:999px;background:#111318;color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.tp-t{display:block!important;padding:10px 12px 12px}.tp-t b{display:block;font-size:15px;font-weight:800;line-height:1.25}.tp-t span{display:block;margin-top:3px;font-size:12.5px;color:#6b7280;line-height:1.35}
@media (max-width:1100px){.tp-g{grid-template-columns:repeat(3,minmax(0,1fr))}}`;
    document.head.append(st);
  }
  const soon = ['Soon', 'Bientôt', 'Pronto', 'به‌زودی'];
  pin.classList.add('tp'); pin.dataset.tp = String(L);
  pin.innerHTML = `<div class="tp-h"><b>${T(['For resellers', 'Pour revendeurs', 'Para revendedores', 'برای همکاران'])}</b><a href="${B}/shop/">${T(['All trade products', 'Tous les produits pro', 'Todos los productos', 'همه‌ی محصولات همکاران'])} →</a></div>
<div class="tp-g">${TRADE_P.map(([h, img, t, d, s]) => `<a class="tp-c" href="${B}/${h}" data-cs="1"><span class="tp-i"><img src="${img}" alt="" loading="lazy" decoding="async">${s ? `<span class="tp-s">${T(soon)}</span>` : ''}</span><span class="tp-t"><b>${T(t)}</b><span>${T(d)}</span></span></a>`).join('')}</div>`;
  pin.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { const it = pin.closest('.nx-it'); it && it.classList.remove('open'); }));
}
function resellerUI() {
  if (/\/(?:account|login|register)\/?$/.test(location.pathname)) { RS = null; RS_P = null; try { sessionStorage.removeItem('sg-rs'); } catch (e) {} }
  const L = { en: 0, fr: 1, es: 2, fa: 3 }[nxLang() || 'en'], T = k => RS_T[k][L] || RS_T[k][0], B = '/satin' + (L ? '/' + ['', 'fr', 'es', 'fa'][L] : '');
  if (!document.getElementById('rs-css')) {
    const st = document.createElement('style'); st.id = 'rs-css';
    st.textContent = `.rs-price{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 4px;padding:9px 12px;border-radius:12px;background:#111318;color:#fff;font-size:14px;font-weight:700}
.rs-price b{font-size:18px;font-weight:800;color:#fff}.rs-price small{display:block;font-size:11.5px;font-weight:600;color:#ff8f94;letter-spacing:.04em;text-transform:uppercase}
html.rs-locked .rs-hp{filter:blur(7px);user-select:none;pointer-events:none}
html.rs-locked .rule-summary>:not(.rs-lockbox),html.rs-locked .sum-dock,html.rs-locked #main button[type=submit]{display:none!important}
.rs-lockbox{display:grid;gap:10px;padding:18px;border-radius:16px;background:#111318;color:#fff;text-align:start}
.rs-lockbox b{display:flex;align-items:center;gap:8px;font-size:17px;font-weight:800;color:#fff}.rs-lockbox b svg{width:20px;height:20px;color:var(--accent,#ED1C24)}
.rs-lockbox p{margin:0;color:#c9ccd3;font-size:14px;line-height:1.5}
.rs-lockbox a{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:999px;font-weight:700;text-decoration:none}
.rs-lockbox a.p1{background:var(--accent,#ED1C24);color:#fff}.rs-lockbox a.p2{border:1.5px solid rgb(255 255 255 / 40%);color:#fff}
.rs-gate .wrap{max-width:860px}
.rs-card{display:grid;grid-template-columns:auto 1fr;gap:20px;align-items:start;padding:28px;border-radius:22px;background:#111318;color:#fff}
.rs-card svg{width:46px;height:46px;color:var(--accent,#ED1C24)}
.rs-card h2{margin:0 0 8px;font-size:clamp(22px,2.4vw,30px);font-weight:800;color:#fff!important;-webkit-text-fill-color:#fff}.rs-card p{margin:0 0 18px;color:#c9ccd3;line-height:1.55}
.rs-card .rs-acts{display:flex;flex-wrap:wrap;gap:10px}.rs-card a{display:inline-flex;align-items:center;min-height:46px;padding:0 20px;border-radius:999px;font-weight:700;text-decoration:none}
.rs-card a.p1{background:var(--accent,#ED1C24);color:#fff}.rs-card a.p2{border:1.5px solid rgb(255 255 255 / 45%);color:#fff}
.rs-badge{display:inline-flex;align-items:center;gap:4px;margin-inline-start:8px;padding:2px 8px;border-radius:999px;background:#111318;color:#fff!important;font-size:11px;font-weight:800;letter-spacing:.04em;vertical-align:middle;white-space:nowrap}
@media (max-width:640px){.rs-card{grid-template-columns:1fr;padding:22px}}`;
    document.head.append(st);
  }
  const lockSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  rsState().then(s => {
    const ok = s.status === 'approved', locked = RS_LOCK.test(location.pathname) && !ok;
    document.documentElement.classList.toggle('rs-on', ok);
    // trade pages: gate for everyone who isn't an approved reseller
    document.documentElement.classList.toggle('rs-locked', locked);
    const main = document.querySelector('#main'), old = main && main.querySelector('.rs-gate');
    if (!locked && old) old.remove();
    if (locked && main && !old) {
      const hero = main.querySelector('section.phero') || main.querySelector('section');
      const g = document.createElement('section'); g.className = 'sec rs-gate'; g.setAttribute('data-no-translate', ''); g.setAttribute('data-cms-skip', '');
      const ret = encodeURIComponent(location.pathname);
      g.innerHTML = `<div class="wrap"><div class="rs-card">${lockSvg}<div><h2>${T('gateH')}</h2><p>${s.status === 'pending' ? T('pending') : T('gateP2')}</p><div class="rs-acts">${s.status === 'pending'
        ? `<a class="p1" href="${B}/account/?tab=reseller">${T('status')}</a>`
        : s.signed ? `<a class="p1" href="${B}/account/?tab=reseller">${T('apply')}</a>`
        : `<a class="p1" href="${B}/register/?reseller=1&return=${ret}">${T('apply')}</a><a class="p2" href="${B}/login/?return=${ret}">${T('signin')}</a>`}</div></div></div></div>`;
      if (hero) hero.after(g); else main.prepend(g);
    }
    // links into the trade shop are hidden from everyone who isn't an approved reseller (menus, footer, page cards)
    document.querySelectorAll('a[href]').forEach(a => {
      if (a.closest('.rs-gate,.seg,.nx-it[data-k=trade]')) return;
      let p; try { const u = new URL(a.href, location.href); if (u.origin !== location.origin) return; p = u.pathname; } catch (e) { return; }
      if (!RS_LOCK.test(p)) return;
      const box = a.parentElement && a.parentElement.tagName === 'LI' && a.parentElement.children.length === 1 ? a.parentElement : a;
      if (box.dataset.rsH) { box.style.display = ''; delete box.dataset.rsH; } // trade links are shown to everyone (Dec 4): prices stay hidden instead
    });
    // the "Trade / B2B" card on the home page: an invitation to apply, until the account is approved
    document.querySelectorAll('.seg-c.pro').forEach(cd => {
      const a = cd.querySelector('a.seg-a'), g = cd.querySelector('a.seg-go'); if (!a || !g) return;
      if (!cd.dataset.rsHref) { cd.dataset.rsHref = a.getAttribute('href'); cd.dataset.rsGo = g.innerHTML; }
      const href = cd.dataset.rsHref;
      // only touch the DOM when something changes: run() is called again after every DOM change, so a write here would loop forever
      if (a.getAttribute('href') !== href) a.setAttribute('href', href);
      if (g.getAttribute('href') !== href) g.setAttribute('href', href);
      if (g.innerHTML !== cd.dataset.rsGo) g.innerHTML = cd.dataset.rsGo;
    });
    tradePanel(L, B);
    if (locked && main) {
      // prices: blurred (class only, so no childList change and no run() loop); order box: a sign-in card instead
      const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: n => /\$\s?\d/.test(n.nodeValue) ? 1 : 2 });
      const tn = []; for (let n; (n = tw.nextNode());) tn.push(n);
      tn.forEach(n => {
        const p = n.parentElement; if (!p || /^(SCRIPT|STYLE)$/.test(p.tagName) || p.closest('.rs-gate,.rs-lockbox,.rs-hp')) return;
        if ((p.textContent || '').length <= 60) { p.classList.add('rs-hp'); return; }
        // long text (a paragraph that mentions a price): blur only the amount
        const fr = document.createDocumentFragment(); let i = 0;
        n.nodeValue.replace(/(?:CA)?\$\s?[\d,]+(?:\.\d+)?/g, (m, at) => { fr.append(n.nodeValue.slice(i, at)); const sp = document.createElement('span'); sp.className = 'rs-hp'; sp.textContent = m; fr.append(sp); i = at + m.length; return m; });
        fr.append(n.nodeValue.slice(i)); n.replaceWith(fr);
      });
      const ret = encodeURIComponent(location.pathname);
      const acts = s.status === 'pending' ? `<a class="p1" href="${B}/account/?tab=reseller">${T('status')}</a>`
        : s.signed ? `<a class="p1" href="${B}/account/?tab=reseller">${T('apply')}</a>`
        : `<a class="p1" href="${B}/login/?return=${ret}">${T('lockS')}</a><a class="p2" href="${B}/register/?reseller=1&return=${ret}">${T('apply')}</a>`;
      main.querySelectorAll('.rule-summary').forEach(b => {
        if (b.querySelector(':scope > .rs-lockbox')) return;
        const d = document.createElement('div'); d.className = 'rs-lockbox'; d.setAttribute('data-no-translate', '');
        d.innerHTML = `<b>${lockSvg}${T('lockH')}</b><p>${s.status === 'pending' ? T('pending') : T('lockP')}</p>${acts}`; b.prepend(d);
      });
    } else document.querySelectorAll('.rs-lockbox').forEach(e => e.remove());
    // estimate totals: add the reseller price under them, and keep it in step as the options change
    if (!ok) { document.querySelectorAll('.rs-price').forEach(e => e.remove()); return; }
    const path = location.pathname;
    if (!(path in RS_PCT)) { RS_PCT[path] = null; fetch('/api/customer/reseller/price?path=' + encodeURIComponent(path), { credentials: 'same-origin' }).then(r => r.json()).then(j => { RS_PCT[path] = +j.pct >= 0 ? +j.pct : s.pct; RS_UPD.forEach(f => f()); }).catch(() => { RS_PCT[path] = s.pct; RS_UPD.forEach(f => f()); }); }
    document.querySelectorAll('[data-order-total], .sum-dock-t').forEach(el => {
      if (el.dataset.rsW) return; el.dataset.rsW = '1';
      const upd = () => {
        if (!el.isConnected) { RS_UPD.delete(upd); return; }
        const pct = RS_PCT[location.pathname] ?? s.pct;
        const m = (el.textContent || '').replace(/,/g, '').match(/\$\s*(\d+(?:\.\d+)?)/);
        let box = el.nextElementSibling && el.nextElementSibling.classList.contains('rs-price') ? el.nextElementSibling : null;
        if (!m || !(+m[1] > 0) || !(pct > 0)) { if (box) box.remove(); return; }
        const v = +m[1] * (1 - pct / 100), cents = /\.\d\d/.test(el.textContent);
        const txt = '$' + v.toLocaleString('en-CA', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
        if (!box) { box = document.createElement('div'); box.className = 'rs-price'; box.setAttribute('data-no-translate', ''); el.after(box); }
        const html = `<span><small>${T('badge')}</small>${T('price')}</span><b>${txt}</b>`;
        if (box.innerHTML !== html) box.innerHTML = html;
      };
      RS_UPD.add(upd); new MutationObserver(upd).observe(el, { childList: true, characterData: true, subtree: true }); upd();
    });
  });
}

function run() { try { oneRed(); bfBand(); if (HOME_RE.test(location.pathname)) holdVideo(); heroUp(); heroSlider(); segPick(); resellerUI(); sgAppNav(); placePicker(); promo(); apparel(); landing(); studio3d(); tools(); flagTemplates(); flagInfo(); templatesPage(); document.querySelectorAll('.ice-msearch').forEach(b => b.remove()); /* one search on phones: the search field in the header (the extra magnifier button was removed) */ motion(); parallax(); sgI18n(); ppfScroll(); navX(); logoSwap(); faFont(); langPick(); brand(); liveStats(); studioPrice(); wallDrop(); } catch (e) { console.warn('ice theme', e); } }
document.documentElement.classList.add('ice');
const onScroll = () => document.documentElement.classList.toggle('ice-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive: true}); onScroll();
queueMicrotask(run); // once the whole module has loaded (some constants are further down)
let q = 0; new MutationObserver(() => { if (q) return; q = setTimeout(() => { q = 0; run(); }, 120); }).observe(document.body, {childList: true, subtree: true});
addEventListener('popstate', () => setTimeout(run, 80));

// Black Friday 2026 (Nov 23–30, Toronto time): sale band with the coupon codes at the top of the home page; the 3D car hero is hidden meanwhile and comes back by itself after BF_END
const BF_START = '2026-11-23', BF_END = '2026-11-30';
// PPF page: big scroll-driven film at the top (video scrubs with the scroll)
const PPF_RE = /^\/satin\/(?:(fa|fr|es)\/)?vehicle-wraps\/paint-protection-film\/?$/;
const PPF_T = {
  en: { hint: 'Scroll', caps: [
    ['Paint Protection Film', 'Invisible armour for your paint.', 'Clear urethane film that stops rock chips, bug etching and scratches before they reach the paint.'],
    ['Self-healing top coat', 'Swirls vanish with heat.', 'Light scratches in the film disappear with a little warmth — from the sun or warm water.'],
    ['Partial or full coverage', 'Protect the front, or every panel.', 'Hood, fenders, mirrors and bumper — or the whole vehicle, edge to edge.'],
    ['10-year clarity warranty', 'Drive it like you mean it.', '']],
    quote: 'Get a PPF quote', partial: 'Partial front', full: 'Full vehicle' },
  fr: { hint: 'Défilez', caps: [
    ['Film de protection de peinture', 'Une armure invisible pour votre peinture.', 'Un film d’uréthane transparent qui arrête les éclats de roche, les insectes et les égratignures avant qu’ils n’atteignent la peinture.'],
    ['Couche autocicatrisante', 'Les micro-rayures disparaissent à la chaleur.', 'Les égratignures légères du film s’effacent avec un peu de chaleur — le soleil ou de l’eau tiède.'],
    ['Couverture partielle ou complète', 'L’avant ou chaque panneau.', 'Capot, ailes, rétroviseurs et pare-chocs — ou tout le véhicule, d’un bord à l’autre.'],
    ['Garantie de clarté de 10 ans', 'Roulez l’esprit tranquille.', '']],
    quote: 'Obtenir une soumission PPF', partial: 'Avant partiel', full: 'Véhicule complet' },
  es: { hint: 'Desliza', caps: [
    ['Film de protección de pintura', 'Una armadura invisible para tu pintura.', 'Film de uretano transparente que detiene piedras, insectos y rayones antes de que lleguen a la pintura.'],
    ['Capa autorreparable', 'Los rayones desaparecen con calor.', 'Los rayones leves del film se borran con un poco de calor — el sol o agua tibia.'],
    ['Cobertura parcial o completa', 'Protege el frente o cada panel.', 'Capó, guardabarros, espejos y parachoques — o todo el vehículo, de borde a borde.'],
    ['Garantía de claridad de 10 años', 'Maneja sin preocupaciones.', '']],
    quote: 'Cotizar PPF', partial: 'Frente parcial', full: 'Vehículo completo' },
  fa: { hint: 'اسکرول کنید', caps: [
    ['برچسب محافظ رنگ (PPF)', 'زرهی نامرئی برای رنگ خودرو.', 'فیلم شفاف یورتان که سنگ‌ریزه، اثر حشرات و خط‌وخش را پیش از رسیدن به رنگ متوقف می‌کند.'],
    ['لایه خودترمیم', 'خط‌وخش‌ها با گرما محو می‌شوند.', 'خراش‌های سطحی روی فیلم با کمی گرما — آفتاب یا آب گرم — از بین می‌روند.'],
    ['پوشش جزئی یا کامل', 'فقط جلو، یا تمام بدنه.', 'کاپوت، گلگیرها، آینه‌ها و سپر — یا کل خودرو، لبه به لبه.'],
    ['ضمانت ۱۰ ساله شفافیت', 'با خیال راحت رانندگی کنید.', '']],
    quote: 'درخواست قیمت PPF', partial: 'جلوی خودرو', full: 'کل خودرو' }
};
function ppfScroll() {
  const m = location.pathname.match(PPF_RE);
  if (!m) return;
  const ex = document.querySelector('#main .ppf-scroll');
  if (ex) { const pe = ex.parentElement; if (pe && pe.firstElementChild !== ex) pe.prepend(ex); return; } // keep it first, above the page hero
  const hero = document.querySelector('#main .phero'); if (!hero) return;
  const L = m[1] || 'en', T = PPF_T[L], base = '/satin/' + (m[1] ? m[1] + '/' : '') + 'vehicle-wraps/paint-protection-film/';
  const qa = [...hero.querySelectorAll('a[href]')].find(a => /quote|contact/i.test(a.getAttribute('href')));
  const qHref = qa ? qa.getAttribute('href') : '/satin/' + (m[1] ? m[1] + '/' : '') + 'quote/';
  if (!document.getElementById('ppf-scroll-css')) {
    const st = document.createElement('style'); st.id = 'ppf-scroll-css';
    st.textContent = `
.ppf-scroll{position:relative;height:460vh;background:#EDEDEF;margin:0}
.ppf-scroll~.lp-hero{display:none!important}
.ppf-stick{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;display:flex;align-items:center;justify-content:center}
.ppf-scroll video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#EDEDEF}
.ppf-cap{position:absolute;left:clamp(16px,5vw,72px);bottom:clamp(28px,9vh,96px);max-width:min(520px,calc(100% - 32px));padding:22px 26px;border-radius:18px;background:rgb(255 255 255 / 78%);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 10px 40px rgb(0 0 0 / 12%);color:#1D1D1F;opacity:0;transform:translateY(24px);transition:opacity .45s ease,transform .45s ease;pointer-events:none}
.ppf-cap.on{opacity:1;transform:none;pointer-events:auto}
.ppf-cap small{display:block;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin:0 0 8px}
.ppf-cap b{display:block;font-size:clamp(24px,3.2vw,40px);line-height:1.1;font-weight:800;letter-spacing:-.02em;margin:0 0 10px}
.ppf-cap p{margin:0;font-size:16px;line-height:1.55;color:#3E4A5C}
.ppf-cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.ppf-cta a{display:inline-flex;align-items:center;min-height:46px;padding:0 18px;border-radius:999px;font-weight:700;font-size:15px;text-decoration:none;border:1px solid #C9CBD1;color:#1D1D1F;background:#fff}
.ppf-cta a.pri{background:var(--accent);border-color:var(--accent);color:#fff}
.ppf-hint{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#1D1D1F;opacity:.75;transition:opacity .3s}
.ppf-hint i{width:2px;height:28px;border-radius:2px;background:linear-gradient(#1D1D1F,transparent);animation:ppfH 1.6s ease-in-out infinite}
@keyframes ppfH{0%{transform:scaleY(.3);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}100%{transform:scaleY(.3);transform-origin:bottom}}
.ppf-bar{position:absolute;left:0;right:0;top:0;height:3px;background:rgb(0 0 0 / 8%)}
.ppf-bar i{display:block;height:100%;width:100%;background:var(--accent);transform-origin:0 50%;transform:scaleX(0)}
[dir=rtl] .ppf-bar i{transform-origin:100% 50%}
[dir=rtl] .ppf-cap{left:auto;right:clamp(16px,5vw,72px)}
@media (max-width:760px) and (orientation:portrait){
 .ppf-scroll{height:380vh}
 .ppf-stick{flex-direction:column;justify-content:flex-start;padding-top:max(72px,12vh)}
 .ppf-scroll video{position:relative;inset:auto;height:auto;aspect-ratio:16/9;object-fit:cover}
 .ppf-cap{left:16px;right:16px;bottom:auto;top:calc(max(72px,12vh) + 56.25vw + 20px);max-width:none;padding:18px 20px;background:#fff}
 [dir=rtl] .ppf-cap{left:16px;right:16px}
 .ppf-cap b{font-size:26px}.ppf-cap p{font-size:15px}
}
@media (prefers-reduced-motion:reduce){.ppf-cap{transition:none}.ppf-hint i{animation:none}}`;
    document.head.append(st);
  }
  const small = matchMedia('(max-width:760px)').matches;
  const s = document.createElement('section');
  s.className = 'ppf-scroll'; s.setAttribute('data-cms-skip', ''); s.setAttribute('data-no-translate', '');
  s.setAttribute('aria-label', T.caps[0][0]);
  const RANGES = [[0, .24], [.52, .74], [.28, .46], [.84, 1.01]]; // film · torch · orbit · tunnel
  s.innerHTML = `<div class="ppf-stick"><div class="ppf-bar" aria-hidden="true"><i></i></div>
<video muted playsinline preload="auto" poster="/satin/video/ppf-v2-poster.jpg" aria-hidden="true" src="/satin/video/ppf-v2-${small ? 720 : 1080}.mp4"></video>
${T.caps.map((c, k) => `<div class="ppf-cap${k ? '' : ' on'}" data-k="${k}"><small>${c[0]}</small><b>${c[1]}</b>${c[2] ? `<p>${c[2]}</p>` : ''}${k === 3 ? `<div class="ppf-cta"><a class="pri" href="${qHref}">${T.quote}</a><a href="${base}partial/">${T.partial}</a><a href="${base}full/">${T.full}</a></div>` : ''}</div>`).join('')}
<div class="ppf-hint" aria-hidden="true">${T.hint}<i></i></div></div>`;
  hero.parentElement.prepend(s);
  const v = s.querySelector('video'), bar = s.querySelector('.ppf-bar i'), hint = s.querySelector('.ppf-hint'), caps = [...s.querySelectorAll('.ppf-cap')];
  let dur = 0, target = 0, cur = 0, raf = 0, last = -1;
  const prog = () => { const r = s.getBoundingClientRect(), span = r.height - innerHeight; return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0; };
  const unlock = () => { const p = v.play(); if (p && p.then) p.then(() => v.pause()).catch(() => { }); };
  v.addEventListener('loadedmetadata', () => { dur = v.duration || 0; target = prog() * dur; tick(); });
  addEventListener('touchstart', unlock, { once: true, passive: true });
  function tick() {
    raf = 0; if (!s.isConnected) return;
    const p = prog(); target = p * Math.max(0, dur - .05);
    bar.style.transform = `scaleX(${p})`; hint.style.opacity = p > .02 ? '0' : '.75';
    const k = RANGES.findIndex(r => p >= r[0] && p < r[1]);
    if (k !== last) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); last = k; }
    if (dur) {
      cur += (target - cur) * .18;
      if (Math.abs(target - cur) < .01) cur = target;
      if (!v.seeking && Math.abs(v.currentTime - cur) > .015) v.currentTime = cur;
      if (Math.abs(target - cur) > .005) raf = requestAnimationFrame(tick);
    }
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  v.addEventListener('seeked', onScroll);
  onScroll();
}

// Main menu (Nov 2026): one centred row; a click opens/closes each drop-down panel (the open item turns dark); Design Studio + 3D Studio in the top bar
let NX_L = 'en';
let NX_I = 0;
const nxT = a => (Array.isArray(a) ? a[NX_I] || a[0] : a);
const NX_EN_ONLY = ['vehicle-wraps/lettering/', 'print-shop/labels/', 'wallpaper/custom/', 'wallpaper/office/', 'design-studio/3d/']; // no translated page yet: link the English one
const nxU = p => '/satin/' + (NX_L === 'en' || NX_EN_ONLY.some(x => p.startsWith(x)) ? '' : NX_L + '/') + p;
const NX_MENU = [
  { k: 'wrap', d: ['Cars, vans & fleets', 'Autos, fourgons et flottes', 'Autos, vans y flotas', 'سواری، ون و ناوگان'],  main: true, t: ['Vehicle wraps', 'Wrapping', 'Rotulación', 'رپ خودرو'], href: 'vehicle-wraps/', cols: [
    { h: ['Get your price online', 'Prix en ligne', 'Precio en línea', 'قیمت آنلاین'], l: [
      ['vehicle-wraps/estimator/', ['All vehicles', 'Tous les véhicules', 'Todos los vehículos', 'همه‌ی خودروها'], 1],
      ['vehicle-wraps/estimator/sedan/', ['Car / sedan', 'Auto / berline', 'Auto / sedán', 'سواری / سدان']],
      ['vehicle-wraps/estimator/suv/', ['SUV', 'VUS', 'SUV', 'شاسی‌بلند (SUV)']],
      ['vehicle-wraps/estimator/pickup-truck/', ['Pickup truck', 'Camionnette', 'Pickup', 'وانت پیکاپ']],
      ['vehicle-wraps/estimator/minivan/', ['Minivan', 'Fourgonnette', 'Minivan', 'مینی‌ون']],
      ['vehicle-wraps/estimator/cargo-van/', ['Cargo van', 'Fourgon utilitaire', 'Van de carga', 'ون باری']],
      ['vehicle-wraps/estimator/transit-van/', ['Transit van', 'Transit', 'Transit', 'ون ترانزیت']],
      ['vehicle-wraps/estimator/sprinter-van/', ['Sprinter van', 'Sprinter', 'Sprinter', 'ون اسپرینتر']],
      ['vehicle-wraps/estimator/box-truck/', ['Box truck', 'Camion cube', 'Camión de caja', 'باکس‌ترک']],
      ['vehicle-wraps/estimator/trailer/', ['Trailer', 'Remorque', 'Remolque', 'تریلر']],
      ['vehicle-wraps/estimator/bus/', ['Bus', 'Autobus', 'Autobús', 'اتوبوس']]] },
    { h: ['Commercial & fleet', 'Commercial et flottes', 'Comercial y flotas', 'تجاری و ناوگان'], l: [
      ['vehicle-wraps/commercial/', ['Commercial wraps', 'Wrapping commercial', 'Rotulación comercial', 'رپ تجاری'], 1],
      ['vehicle-wraps/commercial/vans/', ['Vans', 'Fourgons', 'Vans', 'ون']],
      ['vehicle-wraps/commercial/pickups/', ['Pickups', 'Camionnettes', 'Pickups', 'پیکاپ']],
      ['vehicle-wraps/commercial/box-trucks/', ['Box trucks', 'Camions cubes', 'Camiones de caja', 'باکس‌ترک']],
      ['vehicle-wraps/commercial/trailers/', ['Trailers', 'Remorques', 'Remolques', 'تریلر']],
      ['vehicle-wraps/commercial/buses/', ['Buses', 'Autobus', 'Autobuses', 'اتوبوس']],
      ['vehicle-wraps/commercial/fleet-programs/', ['Fleet programs', 'Programmes de flotte', 'Programas de flota', 'برنامه‌ی ناوگان']],
      ['vehicle-wraps/lettering/', ['Lettering & decals', 'Lettrage et décalques', 'Rotulado y calcomanías', 'حروف و برچسب']]] },
    { h: ['Personal & protection', 'Personnel et protection', 'Personal y protección', 'شخصی و محافظ'], l: [
      ['vehicle-wraps/color-change/', ['Color change wrap', 'Changement de couleur', 'Cambio de color', 'تغییر رنگ']],
      ['vehicle-wraps/paint-protection-film/', ['Paint protection film (PPF)', 'Film de protection (PPF)', 'Film de protección (PPF)', 'برچسب محافظ رنگ (PPF)']],
      ['window-tint/vehicle/', ['Window tint', 'Teintage de vitres', 'Polarizado', 'دودی شیشه']],
      ['vehicle-wraps/visualizer/', ['Wrap visualizer', 'Visualiseur', 'Visualizador', 'نمایشگر رپ']],
      ['design-studio/', ['Design Studio', 'Design Studio', 'Design Studio', 'Design Studio']],
      ['portfolio/', ['Our work', 'Nos réalisations', 'Nuestro trabajo', 'نمونه‌کارها']]] }] },
  { k: 'print', d: ['Cards & banners', 'Cartes et bannières', 'Tarjetas y pancartas', 'کارت و بنر'],  t: ['Print & signs', 'Impression', 'Impresión', 'چاپ و تابلو'], href: 'print-shop/', cols: [
    { h: ['Printing', 'Impression', 'Impresión', 'چاپ'], l: [
      ['print-shop/offset/business-cards/', ['Business cards', 'Cartes professionnelles', 'Tarjetas de presentación', 'کارت ویزیت']],
      ['print-shop/offset/flyers/', ['Flyers', 'Dépliants', 'Volantes', 'تراکت']],
      ['print-shop/offset/postcards/', ['Postcards', 'Cartes postales', 'Postales', 'کارت پستال']],
      ['print-shop/offset/brochures/', ['Brochures', 'Brochures', 'Folletos', 'بروشور']],
      ['print-shop/offset/door-hangers/', ['Door hangers', 'Accroche-portes', 'Colgantes de puerta', 'آویز در']]] },
    { h: ['Signs & banners', 'Enseignes et bannières', 'Letreros y pancartas', 'تابلو و بنر'], l: [
      ['print-shop/large-format/vinyl-banners/', ['Vinyl banners', 'Bannières en vinyle', 'Pancartas de vinilo', 'بنر وینیل']],
      ['print-shop/large-format/roll-up-banner/', ['Roll-up banners', 'Bannières déroulantes', 'Banners roll-up', 'رول‌آپ']],
      ['print-shop/large-format/yard-signs/', ['Yard signs', 'Pancartes de terrain', 'Letreros de jardín', 'تابلو چمنی']],
      ['print-shop/large-format/a-frame-signs/', ['A-frame signs', 'Chevalets', 'Caballetes', 'استند A']],
      ['print-shop/large-format/flags/', ['Flags', 'Drapeaux', 'Banderas', 'پرچم']],
      ['print-shop/large-format/car-magnets/', ['Car magnets', 'Aimants de voiture', 'Imanes para auto', 'مگنت خودرو']]] },
    { h: ['Stickers & labels', 'Autocollants et étiquettes', 'Stickers y etiquetas', 'استیکر و لیبل'], l: [
      ['print-shop/labels/die-cut-stickers/', ['Die-cut stickers', 'Autocollants découpés', 'Stickers troquelados', 'استیکر برش‌خورده']],
      ['print-shop/labels/roll-labels/', ['Roll labels', 'Étiquettes en rouleau', 'Etiquetas en rollo', 'لیبل رولی']],
      ['print-shop/labels/sticker-sheets/', ['Sticker sheets', 'Feuilles d’autocollants', 'Hojas de stickers', 'برگه‌ی استیکر']],
      ['print-shop/', ['All print products', 'Tous les produits', 'Todos los productos', 'همه‌ی محصولات چاپی'], 1]] }] },
  { k: 'apparel', d: ['Tees & hoodies', 'T-shirts et kangourous', 'Camisetas y sudaderas', 'تی‌شرت و هودی'],  t: ['Apparel', 'Vêtements', 'Ropa', 'پوشاک'], href: 'apparel/', cols: [
    { h: ['Custom apparel', 'Vêtements personnalisés', 'Ropa personalizada', 'پوشاک سفارشی'], l: [
      ['apparel/t-shirts/', ['T-shirts', 'T-shirts', 'Camisetas', 'تی‌شرت']],
      ['apparel/hoodies/', ['Hoodies', 'Kangourous', 'Sudaderas con capucha', 'هودی']],
      ['apparel/sweatshirts/', ['Sweatshirts', 'Chandails', 'Sudaderas', 'سویشرت']],
      ['apparel/hats/', ['Hats', 'Casquettes', 'Gorras', 'کلاه']],
      ['apparel/workwear/', ['Workwear', 'Vêtements de travail', 'Ropa de trabajo', 'لباس کار']],
      ['apparel/', ['All apparel', 'Tous les vêtements', 'Toda la ropa', 'همه‌ی پوشاک'], 1]] }] },
  { k: 'walls', d: ['Film & wallpaper', 'Pellicule et papier peint', 'Vinilo y papel tapiz', 'فیلم و کاغذدیواری'],  t: ['Windows & walls', 'Vitres et murs', 'Ventanas', 'شیشه و دیوار'], href: 'window-graphics/', cols: [
    { h: ['Windows', 'Vitres', 'Ventanas', 'شیشه'], l: [
      ['window-graphics/frosted-vinyl/', ['Frosted film', 'Pellicule givrée', 'Vinilo esmerilado', 'فیلم مات']],
      ['window-graphics/window-decals/', ['Window decals', 'Décalques de vitrine', 'Calcomanías de ventana', 'برچسب شیشه']],
      ['window-graphics/perforated-vinyl/', ['Perforated vinyl', 'Vinyle perforé', 'Vinilo perforado', 'وینیل مشبک']],
      ['window-graphics/full-window-graphics/', ['Full window graphics', 'Graphiques pleine vitre', 'Gráficos de ventana completa', 'گرافیک کامل شیشه']],
      ['window-tint/commercial/', ['Commercial window tint', 'Teintage commercial', 'Polarizado comercial', 'دودی شیشه‌ی تجاری']]] },
    { h: ['Walls', 'Murs', 'Paredes', 'دیوار'], l: [
      ['wallpaper/custom/', ['Custom wallpaper', 'Papier peint sur mesure', 'Papel tapiz a medida', 'کاغذدیواری سفارشی']],
      ['wallpaper/office/', ['Office walls', 'Murs de bureau', 'Paredes de oficina', 'دیوار اداری']],
      ['wallpaper/', ['All wallpaper', 'Tout le papier peint', 'Todo el papel tapiz', 'همه‌ی کاغذدیواری‌ها'], 1]] }] },
  { k: 'more', d: ['Web, video & detailing', 'Web, vidéo et esthétique', 'Web, video y detallado', 'وب، ویدیو و دیتیلینگ'],  t: ['Services', 'Services', 'Servicios', 'خدمات'], cols: [
    { h: ['Services for everyone', 'Services pour tous', 'Servicios para todos', 'خدمات برای همه'], l: [
      ['auto-detailing/', ['Auto detailing', 'Esthétique auto', 'Detallado de autos', 'دیتیلینگ خودرو']],
      ['website-design/', ['Website design', 'Conception Web', 'Diseño web', 'طراحی وب‌سایت']],
      ['social-media-services/', ['Social media', 'Médias sociaux', 'Redes sociales', 'شبکه‌های اجتماعی']],
      ['videography/', ['Videography', 'Vidéographie', 'Videografía', 'فیلم‌برداری']],
      ['contact/', ['Contact us', 'Nous joindre', 'Contáctanos', 'تماس با ما']]] }] }
];
const NX_LINKS = { // plain tiles (no panel)
  ppf: ['vehicle-wraps/paint-protection-film/', ['PPF', 'PPF', 'PPF', 'PPF'], ['Paint protection', 'Protection peinture', 'Protección pintura', 'محافظ رنگ']],
  work: ['portfolio/', ['Our work', 'Réalisations', 'Trabajos', 'نمونه‌کارها'], ['Projects', 'Projets', 'Proyectos', 'پروژه‌ها']]
};
// Trade shop (Dec 2026): only approved reseller accounts see this menu (html.rs-on, set by resellerUI)
NX_MENU.push({ k: 'trade', d: ['Resellers only', 'Revendeurs', 'Revendedores', 'فقط همکاران'], t: ['Trade shop', 'Boutique pro', 'Tienda pro', 'فروشگاه همکاران'], href: 'shop/', cols: [
  { h: ['For resellers', 'Pour revendeurs', 'Para revendedores', 'برای همکاران'], l: [
    ['shop/vehicle-wrap-prints/', ['Wrap prints', 'Impressions wrap', 'Impresiones wrap', 'چاپ رپ']],
    ['shop/materials-tools/', ['Materials & tools', 'Matériaux et outils', 'Materiales y herramientas', 'متریال و ابزار']],
    ['shop/vehicle-wrap-designs/', ['Ready-made wrap designs', 'Designs prêts', 'Diseños listos', 'طرح‌های آماده']],
    ['shop/vehicle-templates/', ['Vehicle templates', 'Gabarits de véhicules', 'Plantillas de vehículos', 'تمپلیت ماشین']],
    ['shop/design-services/', ['Design services', 'Services de design', 'Servicios de diseño', 'خدمات طراحی']],
    ['shop/', ['All trade products', 'Tous les produits pro', 'Todos los productos', 'همه‌ی محصولات همکاران'], 1]] }] });
const NX_ORDER = ['wrap', 'ppf', 'print', 'apparel', 'walls', 'work', 'more', 'trade'];
const NX_STUDIO = [['design-studio/', 'Design Studio'], ['design-studio/3d/', '3D Studio']];
// menu: hover opens a panel, a click on the top item opens that category's page; each panel shows one featured product with a photo
const NX_HOVER = matchMedia('(hover: hover) and (pointer: fine)'); let nxTm;
const NX_ALL = ['See all', 'Tout voir', 'Ver todo', 'مشاهده‌ی همه'];
const NX_FEAT = {
  wrap: ['vehicle-wraps/commercial/', '/satin/img/job-greenlife-van-960.webp', ['Commercial van wraps', 'Wrapping de fourgons', 'Rotulación de vans', 'رپ ون تجاری'], ['Design it on your van — your price online in a minute', 'Concevez-le sur votre fourgon — prix en ligne en une minute', 'Diséñalo en tu van — precio en línea en un minuto', 'روی ون خودتان طراحی کنید — قیمت آنلاین در یک دقیقه']],
  print: ['print-shop/offset/business-cards/', '/satin/img/print-business-cards.optimized.webp', ['Business cards', 'Cartes professionnelles', 'Tarjetas de presentación', 'کارت ویزیت'], ['From $36 · 14 pt matte or 16 pt soft touch', 'Dès 36 $ · 14 pt mat ou 16 pt toucher doux', 'Desde $36 · 14 pt mate o 16 pt soft touch', 'از ۳۶ دلار · ۱۴ پوینت مات یا ۱۶ پوینت سافت‌تاچ']],
  apparel: ['apparel/t-shirts/', '/satin/img/satin-shirt-logo.webp', ['Custom T-shirts', 'T-shirts personnalisés', 'Camisetas personalizadas', 'تی‌شرت سفارشی'], ['Your logo, printed in our own shop', 'Votre logo, imprimé dans notre atelier', 'Tu logo, impreso en nuestro taller', 'لوگوی شما، چاپ در کارگاه خودمان']],
  walls: ['window-graphics/frosted-vinyl/', '/satin/img/window-vinyl.optimized.webp', ['Frosted window film', 'Pellicule givrée', 'Vinilo esmerilado', 'فیلم مات شیشه'], ['Privacy and branding for shops and offices', 'Intimité et image de marque pour commerces et bureaux', 'Privacidad y marca para tiendas y oficinas', 'حریم و برندینگ برای مغازه و دفتر']],
  more: ['auto-detailing/', '/satin/img/detail-hand-960.webp', ['Auto detailing', 'Esthétique auto', 'Detallado de autos', 'دیتیلینگ خودرو'], ['Interior, polish and ceramic — book online', 'Intérieur, polissage et céramique — réservez en ligne', 'Interior, pulido y cerámico — reserva en línea', 'داخلی، پولیش و سرامیک — رزرو آنلاین']]
};
function nxFeat(m) {
  const f = NX_FEAT[m.k]; if (!f) return '';
  const ar = NX_L === 'fa' ? '←' : '→';
  return `<div class="nx-fw"><a class="nx-feat" href="${nxU(f[0])}"><span class="nx-fi"><img src="${f[1]}" alt="" loading="lazy" decoding="async"></span><b>${nxT(f[2])}</b><span>${nxT(f[3])}</span></a>${m.href ? `<a class="nx-all" href="${nxU(m.href)}">${nxT(NX_ALL)}: ${nxT(m.t)} ${ar}</a>` : ''}</div>`;
}
const NX_CTA = ['Wrap price →', 'Prix wrapping →', 'Precio rotulación →', 'قیمت رپ ←'];
function navX() {
  const inner = document.querySelector('.hdr .xp-nav-in');
  if (!inner) return;
  NX_L = nxLang() || 'en'; NX_I = { en: 0, fr: 1, es: 2, fa: 3 }[NX_L];
  const hdr = inner.closest('.hdr');
  { // language changed without a reload: rebuild in the new language
    const old = inner.querySelector('.nx');
    if (old && old.dataset.lang !== NX_L) {
      const q = old.querySelector('.xp-quote'); if (q) inner.append(q);
      old.remove(); hdr && hdr.querySelectorAll('.nx-m,.nx-st,.nx-cta').forEach(m => m.remove());
    }
  }
  const path = location.pathname.replace(/^\/satin\/(fa|fr|es)(?=\/|$)/, '/satin');
  const isCur = p => path.startsWith('/satin/' + p.replace(/\/$/, ''));
  const curOf = k => { const m = NX_MENU.find(x => x.k === k); if (m) return (m.href && isCur(m.href)) || m.cols.some(c => c.l.some(l => isCur(l[0]) && !/^(portfolio|design-studio)\//.test(l[0]))); return isCur(NX_LINKS[k][0]); };
  const ex = inner.querySelector('.nx');
  if (ex) { // keep the "you are here" marks right after in-app navigation
    if (ex.dataset.p === path) return; ex.dataset.p = path;
    ex.querySelectorAll('.nx-it').forEach(it => it.classList.toggle('cur', !!curOf(it.dataset.k)));
    hdr && hdr.querySelectorAll('.nx-st').forEach((a, i) => a.classList.toggle('on', i ? path.includes('/design-studio/3d') : path.startsWith('/satin/design-studio') && !path.includes('/3d')));
    return;
  }
  if (!document.getElementById('nx-css')) {
    const st = document.createElement('style'); st.id = 'nx-css';
    st.textContent = `
.xp-nav-in>a,.xp-nav-in>.ice-s3w,.xp-nav-in>.xp-all{display:none!important}
.nx{display:contents}
.nx-row{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:2px 4px;width:100%;padding:7px 0}
.nx-it{position:static;display:flex}
.nx-btn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:0;border-radius:10px;background:none;font:inherit;font-size:15px;font-weight:600;color:var(--ink);cursor:pointer;text-decoration:none;white-space:nowrap;transition:background .15s,color .15s}
.nx-btn small{display:none}
.nx-btn b{display:inline-flex;align-items:center;gap:6px;font:inherit}
.nx-btn svg{width:11px;height:11px;transition:transform .2s;opacity:.75}
.nx-btn:hover{background:rgb(20 32 44 / 6%)}
.nx-it.cur>.nx-btn{box-shadow:inset 0 -2px 0 var(--accent);border-radius:10px 10px 0 0}
.nx-it.main>.nx-btn{font-weight:800;box-shadow:inset 0 -3px 0 var(--accent);border-radius:10px 10px 0 0}
.nx-it.open>.nx-btn{background:var(--ink);color:#fff;box-shadow:none;border-radius:10px}
.nx-it.open>.nx-btn svg{transform:rotate(180deg);opacity:1}
.nx-panel{position:absolute;left:0;right:0;top:100%;z-index:60;background:#fff;border-top:1px solid #E3E5EA;box-shadow:0 18px 40px rgb(16 24 40 / 14%);display:none;text-align:start}
.nx-it.open>.nx-panel{display:block}
.nx-pin{max-width:1200px;margin:0 auto;padding:20px 20px 22px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 32px}
.nx-col h4{margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#6A7380}
.nx-col a{display:block;padding:5px 0;font-size:15px;color:var(--ink);text-decoration:none}
.nx-col a:hover{color:var(--accent);text-decoration:underline}
.nx-col a.b{font-weight:700}
.nx-row>.xp-quote{margin-inline-start:10px}
.nx-cta{display:inline-flex;align-items:center;min-height:36px;padding:0 15px;border-radius:999px;background:var(--accent);color:#fff!important;font-size:14px;font-weight:700;text-decoration:none;white-space:nowrap}
.nx-cta:hover{filter:brightness(.92)}
.xp-nav{position:relative}
.hdr .xp-search span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hdr .bar .right>a,.hdr .bar .right>button{white-space:nowrap}
.hdr .bar .xp-search{min-width:0}
.nx-st{display:inline-flex;align-items:center;min-height:34px;padding:0 13px;border-radius:999px;border:1.5px solid var(--accent);color:var(--accent)!important;font-size:13.5px;font-weight:700;text-decoration:none;white-space:nowrap}
.nx-st:hover,.nx-st.on{background:var(--accent);color:#fff!important}
@media (max-width:1150px){.nx-btn{padding:0 10px;font-size:14px}.nx-st{padding:0 10px;font-size:13px}}
.nx-m{display:none}
@media (max-width:760px){#main input:not([type=checkbox]):not([type=radio]):not([type=range]),#main select,#main textarea{font-size:16px}}
@media (max-width:960px){
 .nx-st,.nx-cta{display:none}
 .nx-m{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:8px 16px 10px;border-top:1px solid rgb(20 32 44 / 8%);-webkit-overflow-scrolling:touch}
 .nx-m::-webkit-scrollbar{display:none}
 .nx-m a{flex:none;display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid #D9DCE2;background:#fff;color:var(--ink);font-size:14px;font-weight:600;text-decoration:none;white-space:nowrap}
 .nx-m a.main{background:var(--ink);border-color:var(--ink);color:#fff}
 .nx-m a.cta{background:var(--accent);border-color:var(--accent);color:#fff}
 .nx-m a.st{border-color:var(--accent);color:var(--accent)}
 .hdr.nx-scrolled .nx-m{display:none}
}`;
    document.head.append(st);
  }
  const chev = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const box = document.createElement('div'); box.className = 'nx'; box.setAttribute('data-cms-skip', ''); box.setAttribute('data-no-translate', ''); box.dataset.p = path; box.dataset.lang = NX_L;
  const tiles = NX_ORDER.map(k => {
    const m = NX_MENU.find(x => x.k === k), cur = curOf(k) ? ' cur' : '';
    if (!m) { const l = NX_LINKS[k]; return `<div class="nx-it${cur}" data-k="${k}"><a class="nx-btn" href="${nxU(l[0])}"><b>${nxT(l[1])}</b><small>${nxT(l[2])}</small></a></div>`; }
    const i = NX_MENU.indexOf(m);
    return `<div class="nx-it${m.main ? ' main' : ''}${cur}" data-k="${k}"><button type="button" class="nx-btn" aria-expanded="false" aria-controls="nx-p${i}"${m.href ? ` data-href="${nxU(m.href)}"` : ''}><b>${nxT(m.t)}${chev}</b><small>${nxT(m.d)}</small></button>
<div class="nx-panel" id="nx-p${i}" role="region" aria-label="${nxT(m.t)}"><div class="nx-pin">${m.cols.map(c => `<div class="nx-col"><h4>${nxT(c.h)}</h4>${c.l.map(l => `<a href="${nxU(l[0])}"${l[2] ? ' class="b"' : ''}>${nxT(l[1])}</a>`).join('')}</div>`).join('')}${nxFeat(m)}</div></div></div>`;
  }).join('');
  box.innerHTML = `<div class="nx-row">${tiles}</div>`;
  const quote = inner.querySelector('.xp-quote');
  inner.prepend(box);
  if (quote) box.querySelector('.nx-row').append(quote);
  // Design Studio + 3D Studio: always visible in the top bar, next to the account links
  const right = hdr && hdr.querySelector('.bar .right');
  if (right && !right.querySelector('.nx-cta')) { const c = document.createElement('a'); c.className = 'nx-cta'; c.href = nxU('vehicle-wraps/estimator/'); c.textContent = nxT(NX_CTA); c.setAttribute('data-cms-skip', ''); c.setAttribute('data-no-translate', ''); right.prepend(c); }
  if (right && !right.querySelector('.nx-st')) NX_STUDIO.slice().reverse().forEach(([p, t], i) => { const a = document.createElement('a'); a.className = 'nx-st'; a.href = nxU(p); a.textContent = t; a.setAttribute('data-cms-skip', ''); a.setAttribute('data-no-translate', ''); if (i ? path.startsWith('/satin/design-studio') && !path.includes('/3d') : path.includes('/design-studio/3d')) a.classList.add('on'); right.prepend(a); });
  const items = [...box.querySelectorAll('.nx-it')].filter(it => it.querySelector('.nx-panel'));
  const close = (except) => items.forEach(it => { if (it !== except) { it.classList.remove('open'); it.querySelector('.nx-btn').setAttribute('aria-expanded', 'false'); } });
  const open = it => { close(it); it.classList.add('open'); it.querySelector('.nx-btn').setAttribute('aria-expanded', 'true'); };
  items.forEach(it => {
    const b = it.querySelector('.nx-btn');
    b.addEventListener('click', e => { e.preventDefault(); if (b.dataset.href && NX_HOVER.matches) { close(); location.href = b.dataset.href; return; } it.classList.contains('open') ? close() : open(it); });
    it.addEventListener('mouseenter', () => { if (!NX_HOVER.matches) return; clearTimeout(nxTm); nxTm = setTimeout(() => open(it), 80); });
    it.addEventListener('mouseleave', () => { if (!NX_HOVER.matches) return; clearTimeout(nxTm); nxTm = setTimeout(() => { if (it.classList.contains('open') && !it.matches(':hover')) close(); }, 220); });
    it.querySelectorAll('.nx-panel a').forEach(a => a.addEventListener('click', () => close()));
  });
  document.addEventListener('click', e => { if (!box.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  if (hdr && !hdr.querySelector('.nx-m')) { // phones: the main categories as a swipeable row under the logo
    const m = document.createElement('nav'); m.className = 'nx-m'; m.setAttribute('aria-label', nxT(['Quick links', 'Liens rapides', 'Accesos rápidos', 'دسترسی سریع']));
    m.setAttribute('data-cms-skip', ''); m.setAttribute('data-no-translate', '');
    m.innerHTML = `<a class="main" href="${nxU('vehicle-wraps/')}">${nxT(NX_MENU[0].t)}</a><a class="cta" href="${nxU('vehicle-wraps/estimator/')}">${nxT(['Wrap price', 'Prix wrapping', 'Precio rotulación', 'قیمت رپ'])}</a>`
      + [[NX_LINKS.ppf[0], NX_LINKS.ppf[1]], ['print-shop/', NX_MENU[1].t], ['apparel/', NX_MENU[2].t], ['window-graphics/', NX_MENU[3].t], [NX_LINKS.work[0], NX_LINKS.work[1]]].map(x => `<a href="${nxU(x[0])}">${nxT(x[1])}</a>`).join('')
      + NX_STUDIO.map(([p, t]) => `<a class="st" href="${nxU(p)}">${t}</a>`).join('');
    (hdr.querySelector('.xp-nav') || inner).after(m);
  }
  const onS = () => hdr && hdr.classList.toggle('nx-scrolled', scrollY > 240);
  addEventListener('scroll', onS, { passive: true }); onS();
}
// the logo: crisp vector, no background, everywhere the site shows /satin/img/logo.png
function logoSwap() {
  document.querySelectorAll('img[src*="/satin/img/logo.png"],img[src*="/satin/img/logo.optimized.webp"]').forEach(i => { i.src = '/satin/img/logo.svg'; i.removeAttribute('srcset'); });
}

// Farsi pages use IBM Plex Sans Arabic (picked Nov 2026); Anton headlines keep Anton for Latin/digits and Plex for Persian
function faFont() {
  if (nxLang() !== 'fa' || document.getElementById('fa-font')) return;
  const l = document.createElement('link'); l.id = 'fa-font'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap';
  document.head.append(l);
  const st = document.createElement('style'); st.id = 'fa-font-css';
  st.textContent = `
html:lang(fa) body,html:lang(fa) body :is(p,a,span,b,strong,em,i,small,li,label,button,input,select,textarea,h1,h2,h3,h4,h5,h6,div,td,th,dt,dd,bdi,figcaption,blockquote,summary,legend,option){font-family:Manrope,'IBM Plex Sans Arabic',Tahoma,sans-serif!important}
html:lang(fa) :is(.bf-h,.bf-h *,.bf-off,.bf-off *,.vp-big,.vp-big *,.ice-vpick .ice-w,.ice-vpick i,.ps-word){font-family:Anton,'IBM Plex Sans Arabic',sans-serif!important;font-weight:700!important;letter-spacing:0!important}
html:lang(fa) .bf-h{line-height:1.3!important;padding-bottom:.1em}
html:lang(fa) .bf-band .bf-code b,html:lang(fa) code,html:lang(fa) kbd{font-family:ui-monospace,Menlo,Consolas,monospace!important}`;
  document.head.append(st);
}
// language picker: a proper menu instead of the browser's plain list (the hidden <select> still does the switching)
function langPick() {
  document.querySelectorAll('.hdr label.language-control').forEach(lab => {
    const sel = lab.querySelector('select'); if (!sel) return;
    if (lab.dataset.lp) { const old = lab.nextElementSibling; if (old && old.classList.contains('lp') && old.dataset.v !== sel.value) old.remove(); else return; }
    lab.dataset.lp = '1';
    if (!document.getElementById('lpick-css')) {
      const st = document.createElement('style'); st.id = 'lpick-css';
      st.textContent = `
.hdr label.language-control[data-lp]{display:none!important}
.lp{position:relative;display:inline-flex}
.lp-btn{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 13px;border:1px solid #E3E5EA;border-radius:999px;background:#fff;color:var(--ink);font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}
.lp-btn:hover,.lp.open .lp-btn{border-color:var(--ink)}
.lp-btn svg{width:17px;height:17px}
.lp-btn .ch{width:10px;height:10px;opacity:.6;transition:transform .2s}
.lp.open .lp-btn .ch{transform:rotate(180deg)}
.lp-pop{position:absolute;top:calc(100% + 8px);inset-inline-end:0;z-index:80;width:230px;background:#fff;border:1px solid #E3E5EA;border-radius:14px;box-shadow:0 18px 40px rgb(16 24 40 / 16%);padding:6px;display:none}
.lp.open .lp-pop{display:block}
.lp-it{display:flex;align-items:center;gap:12px;width:100%;padding:9px 10px;border:0;border-radius:10px;background:none;color:var(--ink);font:inherit;font-size:15px;font-weight:600;text-align:start;cursor:pointer}
.lp-it:hover{background:#F4F6F9}
.lp-it .c{flex:none;width:34px;height:24px;border-radius:6px;background:#F1F2F5;display:grid;place-items:center;font:700 11px Manrope,sans-serif;color:#5B6573;letter-spacing:.04em}
.lp-it small{display:block;font:500 12px Manrope,sans-serif;color:#6A7380}
.lp-it.on .c{background:var(--ink);color:#fff}
.lp-it .ck{margin-inline-start:auto;color:var(--accent);font-weight:800}
@media (max-width:960px){.lp-btn .nm{display:none}.lp-btn{padding:0 10px}}`;
      document.head.append(st);
    }
    const NAMES = { en: ['English', 'Canada'], fr: ['Français', 'Canada'], es: ['Español', ''], fa: ['فارسی', ''] };
    const cur = sel.value;
    const box = document.createElement('div'); box.className = 'lp'; box.setAttribute('data-cms-skip', ''); box.setAttribute('data-no-translate', ''); box.dataset.v = cur;
    box.innerHTML = `<button type="button" class="lp-btn" aria-haspopup="true" aria-expanded="false" aria-label="${sel.getAttribute('aria-label') || 'Language'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="nm">${(NAMES[cur] || [cur])[0]}</span><svg class="ch" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
<div class="lp-pop" role="menu">${[...sel.options].map(o => `<button type="button" role="menuitemradio" aria-checked="${o.value === cur}" class="lp-it${o.value === cur ? ' on' : ''}" data-v="${o.value}" lang="${o.getAttribute('lang') || o.value}" dir="${o.getAttribute('dir') || 'ltr'}"><span class="c">${o.value.toUpperCase()}</span><span>${(NAMES[o.value] || [o.text])[0]}${(NAMES[o.value] || [])[1] ? `<small>${NAMES[o.value][1]}</small>` : ''}</span>${o.value === cur ? '<span class="ck">✓</span>' : ''}</button>`).join('')}</div>`;
    lab.after(box);
    const btn = box.querySelector('.lp-btn');
    const set = v => { box.classList.toggle('open', v); btn.setAttribute('aria-expanded', String(v)); };
    btn.addEventListener('click', e => { e.stopPropagation(); set(!box.classList.contains('open')); });
    box.querySelectorAll('.lp-it').forEach(b => b.addEventListener('click', () => { set(false); if (b.dataset.v === sel.value) return; const v = b.dataset.v, home = '/satin/' + (v === 'en' ? '' : v + '/'); const to = location.pathname.replace(/^\/satin(\/(fa|fr|es))?(?=\/|$)/, '/satin' + (v === 'en' ? '' : '/' + v)); /* full page load: every part of the page (menus, header, footer) comes back in the new language */ fetch(to, { method: 'HEAD' }).then(r => { location.href = r.ok ? to + location.search + location.hash : home; }).catch(() => { location.href = home; }); }));
    document.addEventListener('click', e => { if (!box.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  });
}
// Brand look (Nov 2026): colours from the logo (near-black + logo red), one font family, the same button/card shapes everywhere
function brand() {
  if (document.getElementById('brand-css')) return;
  const st = document.createElement('style'); st.id = 'brand-css';
  st.textContent = `
:root,html.ice{--ink:#111318;--ink-2:#3A3F47;--accent:#ED1C24;--accent-2:#C8141B;--accent-soft:#FDECEC;--bg:#F5F6F8;--bg-2:#EEF0F3;--bg-3:#E6E8EC;--line:#E3E5E9;--line-soft:#ECEEF1;--card:#fff}
/* headings: one family, tight and strong */
html:not(:lang(fa)) #main :is(h1,h2,.d1,.d2){letter-spacing:-.02em}
#main :is(h1,h2,h3){color:var(--ink)}
/* one font: no Estedad/Inter on the public pages */
#main .home-numbers b,#main .home-numbers span{font-family:var(--font,Manrope),'IBM Plex Sans Arabic',sans-serif!important}
/* buttons: always pill-shaped */
#main .btn,#main .ps-btn,#main a.p,.hdr .xp-quote,#main .fin-band button,#main .bf-band button{border-radius:999px!important}
/* cards: one corner size */
#main :is(.card,.tile,.svc-card,.lineup-card,.pr-card){border-radius:16px}
/* financing band: no blue, brand colours */
#main .fin-band .fin-out{background:var(--bg)!important;border-color:var(--line)!important}
#main .fin-band button{background:#fff;color:var(--ink);border:1px solid var(--line)}
#main .fin-band button.on,#main .fin-band button[aria-pressed="true"]{background:var(--ink)!important;color:#fff!important;border-color:var(--ink)!important}
/* links in text: ink with a red hover, not blue */
#main p a:not(.btn):not(.p),#main li a:not(.btn){color:var(--ink);text-decoration-color:color-mix(in srgb,var(--accent) 55%,transparent)}
#main p a:not(.btn):not(.p):hover,#main li a:not(.btn):hover{color:var(--accent)}
/* van videos on a grey studio background: blend the background into the page (Nov 2026) */
.phero .hero-scrub{background:rgb(238,240,243)!important;isolation:isolate;box-shadow:none!important;border-radius:0!important}
.phero .hero-scrub video{mix-blend-mode:darken;filter:brightness(1.14) contrast(1.04);border-radius:0!important;background:transparent!important;clip-path:inset(0 3px 0 3px)}
/* Nov 25: the theme reds match the logo too; menu featured cards; apparel rack price */
:root,html.ice{--ice:#ED1C24;--ice-2:#C8141B;--ice-soft:#FDECEC}
.nx-pin{display:flex!important;justify-content:center;flex-wrap:wrap;gap:12px 40px}
.nx-col{flex:0 1 210px;min-width:160px}
.nx-fw{flex:0 0 270px;display:flex;flex-direction:column;gap:12px}
.nx-feat{display:block;text-decoration:none;color:var(--ink)!important;border-radius:14px;padding:8px;margin:-8px;transition:background .15s}
.nx-feat:hover{background:var(--bg)}
.nx-fi{display:block;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:var(--bg-2);margin-bottom:10px}
.nx-fi img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s}
.nx-feat:hover .nx-fi img{transform:scale(1.04)}
.nx-feat b{display:block;font-size:15px;font-weight:800}
.nx-feat span:not(.nx-fi){display:block;font-size:13px;color:var(--ink-2);margin-top:3px;line-height:1.45}
.nx-all{font-size:14px;font-weight:700;color:var(--accent)!important;text-decoration:none}
.nx-all:hover{text-decoration:underline}
.nx-col a:hover{color:var(--accent)!important}
#main input[type=radio],#main input[type=checkbox]{accent-color:var(--accent)}
.rule-cfg .artwork-options label:has(input:checked){box-shadow:none!important}
.ap-tip .ap-tp{display:block;font-size:15px;font-weight:800;color:var(--accent);margin:-6px 0 10px}
.ap-tip{transform:translate(-50%,12px)!important}.ap-tip.on{transform:translate(-50%,0)!important}
/* Nov 26: chosen options without the dark inner line; file pickers match the buttons; measurements line up on phones */
#main input:checked + .product-option-content{box-shadow:none!important}
#main input[type=file]{font-size:14px;max-width:100%}
#main input[type=file]::file-selector-button{margin-inline-end:12px;padding:9px 16px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:inherit;font-weight:700;cursor:pointer}
#main .fields{align-items:end}
#main .fields>.field{display:flex;flex-direction:column;justify-content:flex-end}
@media (max-width:640px){#main .fields.reference-measurements{display:grid!important;grid-template-columns:1fr 1fr!important;gap:12px!important}#main .fields.reference-measurements>.field:nth-child(3n){grid-column:1/-1}}
.sx-promo{background:var(--accent)!important}.cs-badge{background:#FFF3F3!important;color:var(--accent)!important}.scw-launch{box-shadow:0 12px 28px -10px rgb(237 28 36 / 35%)!important}`;
  document.head.append(st);
}
function bfBand() {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
  if (day > BF_END || !HOME_RE.test(location.pathname)) { document.getElementById('bf-css')?.remove(); document.querySelector('.bf-band')?.remove(); return; }
  if (document.querySelector('.bf-band')) return;
  const hero = document.querySelector('#main .hhero'); if (!hero) return;
  const live = day >= BF_START;
  if (!document.getElementById('bf-css')) { const st = document.createElement('style'); st.id = 'bf-css'; st.textContent = `
#main .hhero{display:none!important}
.bf-band,.bf-band *{translate:none!important}
.bf-band{padding:34px 20px 10px;background:#f4f5f7;color:var(--ink)}
.bf-in{max-width:1180px;margin:0 auto;text-align:center}
.bf-eb{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 6px;font-size:13px;letter-spacing:.42em;text-transform:uppercase;color:var(--ink)}
.bf-eb img{height:26px;width:auto;margin-right:6px}
.bf-pill{display:inline-block;letter-spacing:.08em;background:var(--accent);color:#fff;font-weight:800;font-size:12px;padding:5px 11px;border-radius:999px}
.bf-band .bf-h{margin:4px 0 0;font-family:Anton,"Archivo Black","Arial Black",Impact,sans-serif!important;font-weight:400!important;font-style:normal!important;font-size:clamp(58px,11vw,170px);white-space:nowrap;line-height:.92;letter-spacing:-1px;text-transform:uppercase;transform:skewX(-8deg)}
.bf-h span{display:inline-block}.bf-h .k{color:var(--ink)}.bf-h .r{color:var(--accent)}
.bf-sub{margin:16px auto 26px;max-width:640px;font-size:clamp(16px,1.8vw,20px);line-height:1.45;color:#3a4654}
.bf-sub b{color:var(--accent)}
.bf-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;text-align:left}
.bf-card{background:#fff;border-radius:18px;padding:20px 18px 16px;box-shadow:0 12px 30px -18px rgb(17 19 24 / 25%);border:1px solid #e6e8ee;display:flex;flex-direction:column;gap:6px}
.bf-off{font-family:Anton,"Archivo Black",Impact,sans-serif!important;font-size:46px;line-height:1;color:var(--accent);transform:skewX(-8deg);transform-origin:left}
.bf-off small{font-size:22px;margin-left:4px;color:var(--ink)}
.bf-what{font-weight:800;font-size:16px}
.bf-what em{display:block;font-style:normal;font-weight:500;font-size:13px;color:#5b6474;margin-top:2px}
.bf-code{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;border:2px dashed var(--accent);border-radius:12px;padding:8px 8px 8px 12px;background:#fff6f7}
.bf-code b{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:15px;letter-spacing:.06em;color:var(--ink)}
.bf-code button{border:0;background:var(--accent);color:#fff;font:inherit;font-size:12.5px;font-weight:800;padding:7px 11px;border-radius:9px;cursor:pointer}
.bf-code button.ok{background:#18a058}
.bf-extra{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:18px 0 0}
.bf-extra span{background:var(--ink);color:#fff;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:700}
.bf-extra span i{font-style:normal;color:#ff8597}
.bf-cta{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:22px 0 10px}
.bf-cta a{display:inline-flex;align-items:center;gap:8px;padding:14px 24px;border-radius:12px;font-weight:800;font-size:15px;text-decoration:none}
.bf-cta .p{background:var(--accent);color:#fff}.bf-cta .g{background:#fff;color:var(--ink);border:1.5px solid var(--ink)}
.bf-fine{font-size:12px;color:#7a8191;max-width:820px;margin:6px auto 0;line-height:1.5}
@media(max-width:900px){.bf-cards{grid-template-columns:1fr 1fr}}
@media(max-width:520px){.bf-band .bf-h{font-size:17vw}.bf-band{padding:22px 16px 6px}.bf-eb{letter-spacing:.24em;font-size:11px}.bf-cards{gap:10px}.bf-card{padding:14px 12px}.bf-off{font-size:36px}.bf-code{flex-direction:column;align-items:stretch;text-align:center;padding:8px}.bf-code b{font-size:13px}}
`; document.head.append(st); }
  const CODES = [['15', 'BFWRAP15', 'Vehicle wraps', 'Cars, vans, trucks & fleets'], ['20', 'BFPRINT20', 'Print', 'Cards, flyers, signs, banners & more'], ['15', 'BFAPPAREL15', 'Apparel', 'Custom tees, hoodies & hats'], ['15', 'BFFILM15', 'Frosted film & wallpaper', 'Window film and custom wallpaper']];
  const s = document.createElement('section'); s.className = 'bf-band'; s.setAttribute('data-no-translate', ''); s.id = 'black-friday'; s.setAttribute('data-cms-skip', ''); s.setAttribute('aria-label', 'Black Friday sale');
  s.innerHTML = `<div class="bf-in"><p class="bf-eb"><img src="/satin/img/logo.png" alt="Satin Graphic" width="120" height="26"><span>Nov 23 – 30</span>${live ? '<span class="bf-pill">On now</span>' : '<span class="bf-pill">Starts Sunday, Nov 23</span>'}</p>
    <p class="bf-h" role="heading" aria-level="2"><span class="k">Black</span> <span class="r">Friday</span></p>
    <p class="bf-sub">Up to <b>20% off</b> wraps, print, apparel, frosted film and wallpaper. Use your code at checkout or in our online price estimators.</p>
    <div class="bf-cards">${CODES.map(([p, c, w, d]) => `<div class="bf-card"><div class="bf-off">${p}%<small>off</small></div><div class="bf-what">${w}<em>${d}</em></div><div class="bf-code"><b>${c}</b><button type="button" data-bf-copy="${c}">Copy</button></div></div>`).join('')}</div>
    <div class="bf-extra"><span>Fleet: <i>3rd vehicle 50% off</i></span><span>Website design: <i>free logo</i></span></div>
    <div class="bf-cta"><a class="p" href="/satin/vehicle-wraps/estimator/">Get your wrap price →</a><a class="g" href="/satin/contact/">Get a quote</a><a class="g" href="/satin/black-friday/">Details &amp; terms</a></div>
    <p class="bf-fine">Codes work Nov 23–30, 2026 (Toronto time) on eligible items in their category. One code per order; codes can’t be combined with each other or other discount codes. Fleet and website design offers: ask for a quote and mention “Black Friday”. Taxes extra. <a href="/satin/black-friday/#terms">Full terms</a></p></div>`;
  hero.before(s);
  s.querySelectorAll('[data-bf-copy]').forEach(b => b.onclick = async () => { const c = b.dataset.bfCopy; try { await navigator.clipboard.writeText(c); } catch { const t = document.createElement('textarea'); t.value = c; document.body.append(t); t.select(); try { document.execCommand('copy'); } catch { } t.remove(); } b.textContent = 'Copied'; b.classList.add('ok'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1800); });
}

// Black Friday + financing bands: fr / es / fa text (the bands are built in English)
function nxLang() { return (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1]; } // current page language (changes without a reload)
let SG_L = (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1];
const SG_D = { // key: English text node -> [fr, es, fa]
  'Nov 23 – 30': ['Du 23 au 30 nov.', '23 – 30 de nov.', '۲۳ تا ۳۰ نوامبر'],
  'On now': ['En cours', 'Ya disponible', 'هم‌اکنون فعال'],
  'Starts Sunday, Nov 23': ['Dès le dimanche 23 nov.', 'Empieza el domingo 23 de nov.', 'شروع از یکشنبه ۲۳ نوامبر'],
  'Black': ['Black', 'Black', 'بلک'], 'Friday': ['Friday', 'Friday', 'فرایدی'],
  'Up to': ['Jusqu’à', 'Hasta', 'تا'],
  '20% off': ['20 % de rabais', '20% de descuento', '۲۰٪ تخفیف'],
  'wraps, print, apparel, frosted film and wallpaper. Use your code at checkout or in our online price estimators.': ['sur le wrapping, l’impression, les vêtements, la pellicule givrée et le papier peint. Utilisez votre code au paiement ou dans nos estimateurs de prix en ligne.', 'en rotulación, impresión, ropa, vinilo esmerilado y papel tapiz. Usa tu código al pagar o en nuestros cotizadores en línea.', 'روی رپ خودرو، چاپ، پوشاک، فیلم مات و کاغذدیواری. کد را هنگام پرداخت یا در محاسبه‌گر قیمت آنلاین وارد کنید.'],
  'off': ['de rabais', 'de descuento', 'تخفیف'],
  'Vehicle wraps': ['Wrapping de véhicules', 'Rotulación de vehículos', 'رپ خودرو'],
  'Cars, vans, trucks & fleets': ['Autos, fourgons, camions et flottes', 'Autos, furgonetas, camiones y flotas', 'سواری، ون، کامیون و ناوگان'],
  'Copy': ['Copier', 'Copiar', 'کپی'], 'Copied': ['Copié', 'Copiado', 'کپی شد'],
  'Print': ['Impression', 'Impresión', 'چاپ'],
  'Cards, flyers, signs, banners & more': ['Cartes, dépliants, enseignes, bannières et plus', 'Tarjetas, volantes, letreros, pancartas y más', 'کارت ویزیت، تراکت، تابلو، بنر و بیشتر'],
  'Apparel': ['Vêtements', 'Ropa', 'پوشاک'],
  'Custom tees, hoodies & hats': ['T-shirts, kangourous et casquettes personnalisés', 'Camisetas, sudaderas y gorras personalizadas', 'تی‌شرت، هودی و کلاه سفارشی'],
  'Frosted film & wallpaper': ['Pellicule givrée et papier peint', 'Vinilo esmerilado y papel tapiz', 'فیلم مات و کاغذدیواری'],
  'Window film and custom wallpaper': ['Pellicule pour vitres et papier peint sur mesure', 'Vinilo para ventanas y papel tapiz a medida', 'فیلم شیشه و کاغذدیواری سفارشی'],
  'Fleet:': ['Flottes :', 'Flotas:', 'ناوگان:'],
  '3rd vehicle 50% off': ['3e véhicule à 50 % de rabais', '3.er vehículo con 50% de descuento', 'خودروی سوم ۵۰٪ تخفیف'],
  'Website design:': ['Conception de site Web :', 'Diseño de sitio web:', 'طراحی وب‌سایت:'],
  'free logo': ['logo gratuit', 'logo gratis', 'لوگو رایگان'],
  'Get your wrap price →': ['Obtenez le prix de votre wrapping →', 'Calcula el precio de tu rotulación →', 'قیمت رپ خودروتان را ببینید ←'],
  'Get a quote': ['Demander une soumission', 'Pide una cotización', 'درخواست قیمت'],
  'Details & terms': ['Détails et conditions', 'Detalles y condiciones', 'جزئیات و شرایط'],
  'Codes work Nov 23–30, 2026 (Toronto time) on eligible items in their category. One code per order; codes can’t be combined with each other or other discount codes. Fleet and website design offers: ask for a quote and mention “Black Friday”. Taxes extra.': ['Codes valides du 23 au 30 novembre 2026 (heure de Toronto) sur les articles admissibles de leur catégorie. Un code par commande; les codes ne se combinent ni entre eux ni avec d’autres codes de rabais. Offres flottes et conception Web : demandez une soumission en mentionnant « Black Friday ». Taxes en sus.', 'Códigos válidos del 23 al 30 de noviembre de 2026 (hora de Toronto) en artículos elegibles de su categoría. Un código por pedido; no se pueden combinar entre sí ni con otros códigos de descuento. Ofertas de flotas y diseño web: pide una cotización y menciona “Black Friday”. Impuestos aparte.', 'کدها از ۲۳ تا ۳۰ نوامبر ۲۰۲۶ (به وقت تورنتو) روی محصولات واجد شرایط هر دسته کار می‌کنند. هر سفارش فقط یک کد؛ کدها با هم یا با کدهای تخفیف دیگر قابل جمع نیستند. پیشنهاد ناوگان و طراحی وب‌سایت: درخواست قیمت بدهید و «Black Friday» را ذکر کنید. مالیات جداگانه.'],
  'Full terms': ['Conditions complètes', 'Condiciones completas', 'شرایط کامل'],
  'Financing available': ['Financement offert', 'Financiamiento disponible', 'امکان پرداخت اقساطی'],
  'Wrap': ['Wrappez', 'Rotula', 'همین'], 'it': ['dès', 'hoy', 'حالا'], 'now.': ['maintenant.', 'mismo.', 'رپ کنید.'],
  'Pay': ['Payez', 'Paga', 'پرداخت'], 'over': ['en', 'a', 'به‌صورت'], 'time.': ['plusieurs fois.', 'plazos.', 'اقساطی.'],
  'Financing for': ['Financement', 'Financiamiento', 'پرداخت اقساطی'],
  'up to 24 months': ['jusqu’à 24 mois', 'hasta 24 meses', 'تا ۲۴ ماه'],
  'with Affirm on vehicle wraps, signs, print and more. Checking your eligibility won’t affect your credit score.': ['avec Affirm pour le wrapping, les enseignes, l’impression et plus. Vérifier votre admissibilité n’affecte pas votre cote de crédit.', 'con Affirm en rotulación, letreros, impresión y más. Consultar tu elegibilidad no afecta tu puntaje de crédito.', 'با Affirm برای رپ خودرو، تابلو، چاپ و موارد دیگر. بررسی واجد شرایط بودن روی امتیاز اعتباری شما اثری ندارد.'],
  '3 to 24 monthly payments': ['De 3 à 24 versements mensuels', 'De 3 a 24 pagos mensuales', '۳ تا ۲۴ قسط ماهانه'],
  'Quick online application, decision in seconds': ['Demande en ligne rapide, réponse en quelques secondes', 'Solicitud en línea rápida, respuesta en segundos', 'درخواست آنلاین سریع، پاسخ در چند ثانیه'],
  'Pay your deposit or full invoice — $50 to $30,000': ['Payez votre dépôt ou la facture complète — de 50 $ à 30 000 $', 'Paga tu depósito o la factura completa — de $50 a $30,000', 'پرداخت بیعانه یا کل فاکتور — از ۵۰ تا ۳۰٬۰۰۰ دلار'],
  'Calculate your monthly payment': ['Calculez votre paiement mensuel', 'Calcula tu pago mensual', 'قسط ماهانه‌تان را حساب کنید'],
  'Enter your project amount and pick a term.': ['Entrez le montant de votre projet et choisissez une durée.', 'Ingresa el monto de tu proyecto y elige un plazo.', 'مبلغ پروژه را وارد کنید و مدت را انتخاب کنید.'],
  'Monthly payment': ['Paiement mensuel', 'Pago mensual', 'قسط ماهانه'],
  'Every 2 weeks': ['Toutes les 2 semaines', 'Cada 2 semanas', 'هر ۲ هفته'],
  'Pay in 4': ['Payer en 4', 'Paga en 4', '۴ قسط'],
  '4 payments · first one due today': ['4 versements · le premier aujourd’hui', '4 pagos · el primero hoy', '۴ قسط · قسط اول امروز'],
  'Interest rate': ['Taux d’intérêt', 'Tasa de interés', 'نرخ بهره'],
  'Total interest': ['Intérêts totaux', 'Interés total', 'کل بهره'],
  'Total you pay': ['Total à payer', 'Total a pagar', 'مبلغ کل پرداختی'],
  'on shorter plans, if eligible': ['sur les plans plus courts, si admissible', 'en planes más cortos, si calificas', 'در طرح‌های کوتاه‌تر، در صورت واجد شرایط بودن'],
  'Loading Affirm’s offer…': ['Chargement de l’offre Affirm…', 'Cargando la oferta de Affirm…', 'در حال بارگذاری پیشنهاد Affirm…'],
  'Enter an amount from $50 to $30,000.': ['Entrez un montant de 50 $ à 30 000 $.', 'Ingresa un monto de $50 a $30,000.', 'مبلغی بین ۵۰ تا ۳۰٬۰۰۰ دلار وارد کنید.'],
  'Ask us about monthly payments with Affirm: (905) 695-9147.': ['Renseignez-vous sur les paiements mensuels avec Affirm : (905) 695-9147.', 'Pregúntanos por los pagos mensuales con Affirm: (905) 695-9147.', 'درباره پرداخت ماهانه با Affirm از ما بپرسید: (905) 695-9147.'],
  'Example payments use Affirm’s current plans and are subject to eligibility; not everyone qualifies for 0% APR. A down payment may be required. Checking eligibility won’t affect your credit score. Affirm shows your exact terms before you confirm.': ['Les paiements donnés en exemple reposent sur les plans actuels d’Affirm et dépendent de votre admissibilité; tout le monde n’est pas admissible au TAP de 0 %. Un acompte peut être exigé. Vérifier votre admissibilité n’affecte pas votre cote de crédit. Affirm affiche vos conditions exactes avant que vous confirmiez.', 'Los pagos de ejemplo usan los planes actuales de Affirm y están sujetos a elegibilidad; no todos califican para 0% TAE. Puede requerirse un pago inicial. Consultar tu elegibilidad no afecta tu puntaje de crédito. Affirm te muestra los términos exactos antes de confirmar.', 'مبالغ نمونه بر اساس طرح‌های فعلی Affirm است و به واجد شرایط بودن شما بستگی دارد؛ همه شامل بهره ۰٪ نمی‌شوند. ممکن است پیش‌پرداخت لازم باشد. بررسی واجد شرایط بودن روی امتیاز اعتباری اثری ندارد. Affirm پیش از تأیید، شرایط دقیق را نشان می‌دهد.'],
  'Financing is provided through Affirm and is subject to approval. Available on purchases from $50 to $30,000 CAD.': ['Le financement est offert par Affirm, sous réserve d’approbation. Offert sur les achats de 50 $ à 30 000 $ CA.', 'El financiamiento lo ofrece Affirm y está sujeto a aprobación. Disponible en compras de $50 a $30,000 CAD.', 'تأمین مالی از طریق Affirm و منوط به تأیید است. برای خریدهای ۵۰ تا ۳۰٬۰۰۰ دلار کانادا.'],
  'Project amount in Canadian dollars': ['Montant du projet en dollars canadiens', 'Monto del proyecto en dólares canadienses', 'مبلغ پروژه به دلار کانادا'],
  'Project amount': ['Montant du projet', 'Monto del proyecto', 'مبلغ پروژه'],
  'Term': ['Durée', 'Plazo', 'مدت'],
  'Black Friday sale': ['Soldes du Black Friday', 'Ofertas de Black Friday', 'حراج بلک فرایدی'],
  'Financing with Affirm': ['Financement avec Affirm', 'Financiamiento con Affirm', 'پرداخت اقساطی با Affirm']
};
const SG_R = [ // dynamic text: [regex, fr, es, fa]
  [/^(\d+) months$/, '$1 mois', '$1 meses', '$1 ماه'],
  [/^for (\d+) months$/, 'pendant $1 mois', 'durante $1 meses', 'به مدت $1 ماه'],
  [/^([\d.]+)% APR$/, '$1 % TAP', '$1% TAE', '$1٪ نرخ سالانه'],
  [/^0% APR$/, 'TAP de 0 %', '0% TAE', 'بهره ۰٪'],
  [/^on (\d+) and (\d+)-month plans, if eligible$/, 'sur les plans de $1 et $2 mois, si admissible', 'en planes de $1 y $2 meses, si calificas', 'در طرح‌های $1 و $2 ماهه، در صورت واجد شرایط بودن'],
  [/^on (\d+)-month plans, if eligible$/, 'sur le plan de $1 mois, si admissible', 'en el plan de $1 meses, si calificas', 'در طرح $1 ماهه، در صورت واجد شرایط بودن'],
  [/^(.*)\/mo$/, '$1/mois', '$1/mes', '$1/ماه']
];
function sgI18n() {
  SG_L = nxLang();
  if (!SG_L) return; const ix = { fr: 0, es: 1, fa: 2 }[SG_L];
  const tr = t => { const k = t.replace(/\s+/g, ' ').trim(); if (SG_D[k]) return SG_D[k][ix]; for (const r of SG_R) if (r[0].test(k)) return k.replace(r[0], r[1 + ix]); return null; };
  document.querySelectorAll('#main .bf-band, #main .fin-band').forEach(band => {
    const w = document.createTreeWalker(band, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (n.parentElement.closest('script,style,iframe,.fin-out')) continue; const v = tr(n.nodeValue); if (v != null && v !== n.nodeValue.trim()) { const m = n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/); n.nodeValue = m[1] + v + m[2]; } }
    band.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e => { for (const a of ['aria-label', 'placeholder', 'title']) { const o = e.getAttribute(a); if (o) { const v = tr(o); if (v != null && v !== o) e.setAttribute(a, v); } } });
  });
}
// Financing band (Affirm through Stripe): "pay over time" message + a monthly-payment calculator right under the hero.
// The example table uses a stated example APR (like other Canadian Affirm merchants); the official Affirm line (Stripe
// Payment Method Messaging Element) under it shows Affirm's own "as low as" figure and its "See if you qualify" link.
function financeBand() {
  if (document.querySelector('.fin-band')) return;
  if (!HOME_RE.test(location.pathname)) return;
  const after = document.querySelector('#main .hhero'); if (!after) return;
  const RATE = 9.99; // Affirm's plans for this shop (Stripe), read from Affirm's own modal: 0% APR on the shorter terms, 9.99% simple interest on the longest
  const plans = P => P < 50 ? [] : P < 100 ? [{ n: 4, p4: 1 }, { n: 3 }, { n: 6, i: 1 }] : P < 250 ? [{ n: 4, p4: 1 }, { n: 6 }, { n: 12, i: 1 }] : P < 700 ? [{ n: 3 }, { n: 6 }, { n: 12, i: 1 }] : P < 1700 ? [{ n: 3 }, { n: 12 }, { n: 18, i: 1 }] : [{ n: 6 }, { n: 12 }, { n: 24, i: 1 }];
  const c2 = x => Math.round(x * 100) / 100;
  const calc = (P, pl) => { // same maths as Affirm: interest accrues daily (365-day year) over the real calendar months from today, payments rounded to the cent, last payment settles the balance
    if (pl.p4) return { m: c2(P / 4), apr: 0, tot: P, int: 0 };
    if (!pl.i) return { m: c2(P / pl.n), apr: 0, tot: P, int: 0 };
    const t = new Date(), y = t.getFullYear(), mo = t.getMonth(), d = t.getDate(), ds = []; let prev = Date.UTC(y, mo, d);
    for (let k = 1; k <= pl.n; k++) { const x = new Date(Date.UTC(y, mo, d)); x.setUTCMonth(mo + k); ds.push((x - prev) / 864e5); prev = +x; }
    const left = m => { let b = P; for (const dd of ds) b = b * (1 + RATE / 100 * dd / 365) - m; return b; };
    let lo = 0, hi = P; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; left(mid) > 0 ? lo = mid : hi = mid; }
    const m = c2(lo), pays = []; let b = P;
    ds.forEach((dd, k) => { b = c2(b + c2(b * RATE / 100 * dd / 365)); const p = k === ds.length - 1 ? b : m; b = c2(b - p); pays.push(p); });
    const tot = c2(pays.reduce((a, x) => a + x, 0));
    let l = 0, h = 0.05; for (let k = 0; k < 60; k++) { const r = (l + h) / 2; pays.reduce((s, x, j) => s + x / Math.pow(1 + r, j + 1), 0) > P ? l = r : h = r; }
    return { m, apr: Math.round(l * 120000) / 100, tot, int: c2(tot - P) };
  };
  if (!document.getElementById('fin-band-css')) { const st = document.createElement('style'); st.id = 'fin-band-css'; st.textContent = `
.fin-band{padding:28px 20px 8px}
.fin-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1.05fr 1fr;gap:34px;align-items:center;padding:40px 44px;border-radius:24px;color:#fff;background:radial-gradient(120% 140% at 100% 0%,#3a3f47 0%,var(--ink) 38%,#0b0c0f 100%);box-shadow:0 24px 60px -24px #2c2cb399;position:relative;overflow:hidden}
.fin-in::after{content:"";position:absolute;left:-90px;bottom:-140px;width:360px;height:360px;border-radius:50%;background:#ffffff12}
.fin-l{position:relative;z-index:1}
.fin-eyebrow{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;opacity:.85;margin:0 0 10px}
.fin-h{font-size:clamp(28px,4vw,46px);line-height:1.04;letter-spacing:-.03em;font-weight:800;margin:0 0 14px}
.fin-p{font-size:17px;line-height:1.5;margin:0 0 18px;opacity:.95;max-width:520px}
.fin-p b{font-weight:800}
.fin-pts{list-style:none;margin:0 0 22px;padding:0;display:grid;gap:9px}
.fin-pts li{display:flex;gap:10px;align-items:flex-start;font-size:15px;font-weight:600}
.fin-pts li::before{content:"✓";flex:none;width:21px;height:21px;border-radius:50%;background:#fff;color:var(--ink);font-size:12px;font-weight:900;display:grid;place-items:center}
.fin-cta{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.fin-btn{display:inline-flex;align-items:center;gap:8px;background:#fff;color:#0b0c0f;font-weight:700;font-size:15px;padding:13px 22px;border-radius:12px;text-decoration:none;transition:transform .15s}
.fin-btn:hover{transform:translateY(-1px)}
.fin-calc{position:relative;z-index:1;background:#fff;color:#172337;border-radius:20px;padding:24px 24px 20px;box-shadow:0 30px 60px -30px #0b0b4dcc}
.fin-calc-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}
.fin-calc-h h3{margin:0;font-size:19px;letter-spacing:-.01em}
.fin-calc-h img{height:26px;width:auto;margin-top:-6px}
.fin-calc-sub{margin:0 0 16px;font-size:13.5px;color:#5b6474}
.fin-amt{display:flex;align-items:center;gap:6px;border:2px solid #e3e6ef;border-radius:14px;padding:6px 14px;transition:border-color .15s}
.fin-amt:focus-within{border-color:var(--ink)}
.fin-amt span{font-size:26px;font-weight:700;color:#8a91a1}
.fin-amt input{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:30px;font-weight:800;color:#172337;padding:6px 0;background:none}
.fin-range{width:100%;margin:16px 0 6px;accent-color:var(--ink)}
.fin-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}
.fin-chips button{border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:13px;font-weight:700;padding:7px 12px;border-radius:999px;cursor:pointer}
.fin-chips button:hover,.fin-chips button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.fx-terms{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;background:#f1f2f8;border-radius:12px;padding:4px;margin:0 0 14px}
.fx-terms button{border:0;background:none;font:inherit;font-size:13.5px;font-weight:700;color:#4b5263;padding:9px 0;border-radius:9px;cursor:pointer}
.fx-terms button.on{background:#fff;color:var(--ink);box-shadow:0 2px 8px -2px #2c2cb355}
.fx-res{border-radius:16px;background:linear-gradient(135deg,var(--ink),#2c2cb3);color:#fff;padding:18px 20px;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:center}
.fx-big small{display:block;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;opacity:.8}
.fx-big b{display:block;font-size:40px;line-height:1.05;font-weight:800;letter-spacing:-.02em}
.fx-big b span{font-size:16px;font-weight:700;opacity:.85}
.fx-big em{font-style:normal;font-size:12.5px;opacity:.85}
.fx-rows{display:grid;gap:7px;border-left:1px solid #ffffff33;padding-left:16px}
.fx-rows div{display:flex;justify-content:space-between;gap:8px;font-size:13.5px}
.fx-rows div span{opacity:.8}.fx-rows div b{font-weight:800}
.fx-zero{margin:10px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13.5px;font-weight:700;color:#0b0c0f;background:#eefbf3;border:1px solid #bfe8cf;border-radius:10px;padding:9px 12px}
.fx-zero i{font-style:normal;background:#18a058;color:#fff;border-radius:6px;padding:2px 7px;font-size:12px}
.fin-out{margin-top:10px;min-height:52px;border-radius:12px;background:var(--bg);border:1px solid var(--line);padding:12px 16px;display:grid;align-items:center}
.fin-out .fin-wait{font-size:14px;color:#5b6474}
.fin-note{margin:12px 0 0;font-size:11.5px;line-height:1.45;color:#7a8191}
.fin-fine{grid-column:1/-1;font-size:12px;opacity:.75;margin:2px 0 0;position:relative;z-index:1}
@media(max-width:860px){.fin-in{grid-template-columns:1fr;padding:28px 20px;gap:22px;border-radius:20px}.fin-p{font-size:16px}.fin-calc{padding:20px 18px}.fin-amt input{font-size:26px}}
@media(max-width:560px){.fx-res{grid-template-columns:1fr}.fx-rows{border-left:0;border-top:1px solid #ffffff33;padding:12px 0 0}.fx-big b{font-size:36px}}
`; document.head.append(st); }
  const s = document.createElement('section'); s.className = 'fin-band'; s.setAttribute('data-no-translate', ''); s.id = 'financing'; s.setAttribute('aria-label', 'Financing with Affirm');
  s.innerHTML = `<div class="fin-in"><div class="fin-l"><p class="fin-eyebrow">Financing available</p><h2 class="fin-h">Wrap it now.<br>Pay over time.</h2><p class="fin-p">Financing for <b>up to 24 months</b> with Affirm on vehicle wraps, signs, print and more. Checking your eligibility won’t affect your credit score.</p>
    <ul class="fin-pts"><li>3 to 24 monthly payments</li><li>Quick online application, decision in seconds</li><li>Pay your deposit or full invoice — $50 to $30,000</li></ul>
    <div class="fin-cta"><a class="fin-btn" href="/satin/vehicle-wraps/estimator/">Get your wrap price →</a></div></div>
    <div class="fin-calc"><div class="fin-calc-h"><h3>Calculate your monthly payment</h3><img src="https://cdn-assets.affirm.com/images/blue_logo-transparent_bg.png" alt="Affirm" height="26"></div><p class="fin-calc-sub">Enter your project amount and pick a term.</p>
      <label class="fin-amt"><span>$</span><input type="text" inputmode="numeric" autocomplete="off" aria-label="Project amount in Canadian dollars" value="6,000" data-fin-amt></label>
      <input class="fin-range" type="range" min="50" max="30000" step="50" value="6000" aria-label="Project amount" autocomplete="off" data-fin-range>
      <div class="fin-chips">${[1500, 3500, 6000, 10000].map(v => `<button type="button" data-fin-chip="${v}">$${v.toLocaleString('en-CA')}</button>`).join('')}</div>
      <div class="fx-terms" role="group" aria-label="Term" data-fx-terms></div>
      <div class="fx-res" aria-live="polite"><div class="fx-big"><small data-fx-l>Monthly payment</small><b data-fx-m>—</b><em data-fx-t>for 12 months</em></div><div class="fx-rows"><div><span>Interest rate</span><b data-fx-apr>—</b></div><div><span>Total interest</span><b data-fx-i>—</b></div><div><span>Total you pay</span><b data-fx-tot>—</b></div></div></div>
      <div class="fx-zero"><i>0% APR</i> <span data-fx-z>on shorter plans, if eligible</span></div>
      <div class="fin-out" data-fin-out><span class="fin-wait">Loading Affirm’s offer…</span></div>
      <p class="fin-note">Example payments use Affirm’s current plans and are subject to eligibility; not everyone qualifies for 0% APR. A down payment may be required. Checking eligibility won’t affect your credit score. Affirm shows your exact terms before you confirm.</p></div>
    <p class="fin-fine">Financing is provided through Affirm and is subject to approval. Available on purchases from $50 to $30,000 CAD.</p></div>`;
  after.after(s);
  const inp = s.querySelector('[data-fin-amt]'), rng = s.querySelector('[data-fin-range]'), out = s.querySelector('[data-fin-out]');
  let el = null, timer = 0, cfg = null, term = 12, sig = '';
  const money = v => '$' + v.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const val = () => Math.min(30000, Math.max(0, parseInt(String(inp.value).replace(/[^\d]/g, ''), 10) || 0));
  const table = () => {
    const P = val(), ps = plans(P), box = s.querySelector('[data-fx-terms]'), key = pl => (pl.p4 ? 'p' : 'm') + pl.n;
    s.querySelectorAll('[data-fin-chip]').forEach(b => b.classList.toggle('on', +b.dataset.finChip === P));
    const res = s.querySelector('.fx-res'), zero = s.querySelector('.fx-zero');
    if (!ps.length) { box.innerHTML = ''; res.style.display = zero.style.display = 'none'; return; }
    res.style.display = ''; 
    const now = ps.map(key).join();
    if (now !== sig) { sig = now; if (!ps.some(pl => key(pl) === term)) term = key(ps[ps.length > 2 ? 1 : 0]);
      box.style.gridTemplateColumns = `repeat(${ps.length},1fr)`;
      box.innerHTML = ps.map(pl => `<button type="button" data-fin-term="${key(pl)}">${pl.p4 ? 'Pay in 4' : pl.n + ' months'}</button>`).join('');
      box.querySelectorAll('[data-fin-term]').forEach(b => b.onclick = () => { term = b.dataset.finTerm; table(); }); }
    box.querySelectorAll('[data-fin-term]').forEach(b => b.classList.toggle('on', b.dataset.finTerm === term));
    const pl = ps.find(x => key(x) === term), q = calc(P, pl);
    s.querySelector('[data-fx-l]').textContent = pl.p4 ? 'Every 2 weeks' : 'Monthly payment';
    s.querySelector('[data-fx-m]').innerHTML = money(q.m).replace(/\.(\d\d)$/, `<span>.$1${pl.p4 ? '' : '/mo'}</span>`);
    s.querySelector('[data-fx-t]').textContent = pl.p4 ? '4 payments · first one due today' : `for ${pl.n} months`;
    s.querySelector('[data-fx-apr]').textContent = q.apr.toFixed(2) + '% APR';
    s.querySelector('[data-fx-i]').textContent = money(q.int);
    s.querySelector('[data-fx-tot]').textContent = money(q.tot);
    const zs = ps.filter(x => !x.i && !x.p4).map(x => x.n);
    zero.style.display = zs.length ? '' : 'none';
    s.querySelector('[data-fx-z]').textContent = `on ${zs.join(' and ')}-month plans, if eligible`;
  };
  const draw = async () => {
    const v = val();
    if (v < 50) { out.innerHTML = '<span class="fin-wait">Enter an amount from $50 to $30,000.</span>'; el = null; return; }
    try {
      cfg ||= await fetch('/api/payments/config', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : {});
      const A = cfg.affirm; if (!A?.pk) { out.innerHTML = '<span class="fin-wait">Ask us about monthly payments with Affirm: (905) 695-9147.</span>'; return; }
      if (!window.Stripe) await new Promise((res, rej) => { let sc = document.querySelector('script[src^="https://js.stripe.com/v3"]'); if (!sc) { sc = document.createElement('script'); sc.src = 'https://js.stripe.com/v3/'; document.head.append(sc); } sc.addEventListener('load', res); sc.addEventListener('error', rej); setTimeout(() => window.Stripe ? res() : rej(new Error('timeout')), 15000); });
      if (el && out.querySelector('iframe')) { el.update({ amount: v * 100 }); return; }
      out.innerHTML = ''; const slot = document.createElement('div'); out.append(slot);
      el = window.Stripe(A.pk).elements({ appearance: { variables: { fontSizeBase: '15px', colorText: '#172337', fontWeightNormal: '600' } } }).create('paymentMethodMessaging', { amount: v * 100, currency: 'CAD', paymentMethodTypes: ['affirm'], countryCode: 'CA' });
      el.mount(slot);
    } catch { out.innerHTML = '<span class="fin-wait">Ask us about monthly payments with Affirm: (905) 695-9147.</span>'; }
  };
  const later = () => { table(); clearTimeout(timer); timer = setTimeout(draw, 350); };
  inp.addEventListener('input', () => { const v = val(); inp.value = v ? v.toLocaleString('en-CA') : ''; rng.value = String(Math.max(50, v)); later(); });
  rng.addEventListener('input', () => { inp.value = (+rng.value).toLocaleString('en-CA'); later(); });
  s.querySelectorAll('[data-fin-chip]').forEach(b => b.onclick = () => { inp.value = (+b.dataset.finChip).toLocaleString('en-CA'); rng.value = b.dataset.finChip; later(); });
  table();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); draw(); } }, { rootMargin: '300px' }); io.observe(s);
}
// home stats that move: about 10 finished projects a week (1-2 a day, same for every visitor, never goes down), 3-8 in progress each week
function liveStats() {
  const g = document.querySelector('.home-numbers .counter-grid'); if (!g) return;
  const bs = g.querySelectorAll('.counter-item b, .counter-item strong'); if (bs.length < 2) return;
  const hs = n => { let x = Math.imul(n ^ 0x9e3779b9, 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return (x ^ (x >>> 13)) >>> 0; };
  const D0 = Date.UTC(2026, 10, 24) / 864e5, day = Math.floor((Date.now() - 5 * 36e5) / 864e5);
  let done = 1556; for (let d = D0 + 1; d <= day; d++) done += 1 + hs(d) % 2;
  const wk = Math.floor((day + 3) / 7), busy = 3 + hs(wk * 31 + 7) % 6;
  const fmt = (el, v) => { const fa = /[\u06F0-\u06F9]/.test(el.textContent); let s = v.toLocaleString('en-CA'); if (fa) s = s.replace(/\d/g, c => String.fromCharCode(0x06F0 + +c)).replace(/,/g, '\u066C'); if (el.textContent !== s) el.textContent = s; };
  fmt(bs[0], done); fmt(bs[1], busy);
}
// Design Studio: the starting price of the product being designed, next to its name (same price rules as the product pages)
const SP_C = {};
const SP_VEH = { 'vehicle-pickup': 'pickup-truck', 'vehicle-van': 'transit-van', 'vehicle-minivan': 'minivan', 'vehicle-sedan': 'sedan', 'vehicle-suv': 'suv', 'vehicle-sprinter': 'sprinter-van', 'vehicle-cargo-van': 'cargo-van', 'vehicle-box-truck': 'box-truck', 'vehicle-trailer': 'trailer' };
function spQuote(id) {
  return SP_C[id] || (SP_C[id] = (async () => {
    for (const k of [id, 'print-' + id]) {
      try { const r = await fetch('/api/rules/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: k, values: {} }) }); const j = await r.json(); if (j && j.quote && j.quote.subtotal > 0) return j.quote.subtotal / 100; } catch (e) {}
    }
    return 0;
  })());
}
function studioPrice() {
  if (!/^\/satin(?:\/(?:fa|fr|es))?\/design-studio\/?$/.test(location.pathname)) return;
  const t = document.querySelector('.studio-cv .cv-top .cv-title'); if (!t) return;
  const id = new URLSearchParams(location.search).get('product'), el = t.parentElement.querySelector('.cv-price');
  if (!id) { if (el) el.remove(); return; }
  if (el && el.dataset.p === id) return; if (el) el.remove();
  if (!document.getElementById('cvp-css')) {
    const st = document.createElement('style'); st.id = 'cvp-css';
    st.textContent = '.cv-price{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 13px;border-radius:999px;background:var(--accent-soft,#FDECEC);color:var(--accent,#ED1C24)!important;font-size:14px;font-weight:800;white-space:nowrap;text-decoration:none;margin-inline-start:12px;flex:none}'
      + '.cv-price small{font-weight:600;color:var(--ink-2,#3A3F47);font-size:12px}a.cv-price:hover{background:var(--accent,#ED1C24);color:#fff!important}'
      + '@media (max-width:900px){.cv-price small{display:none}.cv-price{margin-inline-start:6px;padding:0 10px;font-size:13px}}';
    document.head.append(st);
  }
  const L = nxLang() || 'en', P = { en: ['From', 'changes with your options', 'Get your wrap price'], fr: ['Dès', 'selon vos options', 'Prix du wrapping'], es: ['Desde', 'según tus opciones', 'Precio de rotulación'], fa: ['از', 'بسته به گزینه‌هایی که انتخاب می‌کنید', 'قیمت رپ'] }[L];
  const veh = SP_VEH[id], a = document.createElement(veh ? 'a' : 'span'); a.className = 'cv-price'; a.dataset.p = id; a.setAttribute('data-no-translate', ''); a.setAttribute('data-cms-skip', '');
  if (veh) { a.href = '/satin/' + (L === 'en' ? '' : L + '/') + 'vehicle-wraps/estimator/' + veh + '/'; a.textContent = P[2] + (L === 'fa' ? ' ←' : ' →'); t.after(a); return; }
  a.hidden = true; t.after(a);
  spQuote(id).then(v => { if (!v || !a.isConnected) return; a.innerHTML = P[0] + ' $' + v.toFixed(2) + ' <small>· ' + P[1] + '</small>'; a.hidden = false; });
}
// Custom wallpaper: drag an image straight onto the room preview, or upload it from there (it goes into the "Your artwork" field below)
function wallDrop() {
  if (!/^\/satin(?:\/(?:fa|fr|es))?\/wallpaper\/custom\/?$/.test(location.pathname)) return;
  const pv = document.querySelector('[data-room-preview]'), cv = pv && pv.querySelector('canvas'), fi = document.querySelector('input[data-art-upload]');
  if (!pv || !cv || !fi || pv.dataset.wd) return; pv.dataset.wd = '1';
  const L = { en: 0, fr: 1, es: 2, fa: 3 }[nxLang() || 'en'], T = a => a[L] || a[0];
  if (!document.getElementById('wd-css')) {
    const st = document.createElement('style'); st.id = 'wd-css';
    st.textContent = '[data-room-preview]{position:relative}'
      + '.wd-ov{position:absolute;left:0;right:0;z-index:4;display:grid;place-items:center;pointer-events:none;border-radius:16px;transition:background .2s,box-shadow .2s}'
      + '.wd-card{pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:min(420px,86%);padding:22px 26px;border-radius:18px;background:rgb(255 255 255 / 88%);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 20px 50px -20px rgb(17 19 24 / 45%);text-align:center}'
      + '.wd-card svg{width:34px;height:34px;color:var(--accent,#ED1C24)}'
      + '.wd-card b{font-size:18px;font-weight:800;color:var(--ink,#111318)}'
      + '.wd-card span{font-size:13px;color:var(--ink-2,#3A3F47)}'
      + '.wd-up{display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:0 20px;border:0;border-radius:999px;background:var(--accent,#ED1C24);color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}'
      + '.wd-up:hover{filter:brightness(.92)}'
      + '.wd-ov.has .wd-card{display:none}'
      + '.wd-ov.over{background:rgb(237 28 36 / 10%);box-shadow:inset 0 0 0 3px var(--accent,#ED1C24)}'
      + '.wd-ov.over .wd-card{display:flex}.wd-ov.over .wd-card .wd-up,.wd-ov.over .wd-card span{display:none}'
      + '.wall-controls .btn.wd-chg{background:var(--ink,#111318)!important;color:#fff!important;border-color:var(--ink,#111318)!important}'
      + '@media (max-width:640px){.wd-card{padding:14px 16px;gap:6px}.wd-card b{font-size:15px}.wd-card svg{width:26px;height:26px}}';
    document.head.append(st);
  }
  const ov = document.createElement('div'); ov.className = 'wd-ov'; ov.setAttribute('data-no-translate', ''); ov.setAttribute('data-cms-skip', '');
  ov.innerHTML = '<div class="wd-card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>'
    + '<b data-t="1">' + T(['Drag your image onto the wall', 'Glissez votre image sur le mur', 'Arrastra tu imagen a la pared', 'تصویرتان را روی دیوار بکشید']) + '</b>'
    + '<button type="button" class="wd-up">' + T(['Upload image', 'Téléverser une image', 'Subir imagen', 'آپلود تصویر']) + '</button>'
    + '<span>' + T(['JPG, PNG or WebP · you see it on the wall right away', 'JPG, PNG ou WebP · visible tout de suite sur le mur', 'JPG, PNG o WebP · se ve al instante en la pared', 'JPG، PNG یا WebP · فوراً روی دیوار می‌بینید']) + '</span></div>';
  pv.append(ov);
  const fit = () => { ov.style.top = cv.offsetTop + 'px'; ov.style.height = cv.offsetHeight + 'px'; };
  fit(); new ResizeObserver(fit).observe(cv);
  const ctl = pv.querySelector('.wall-controls');
  const chg = document.createElement('button'); chg.type = 'button'; chg.className = 'btn ghost sm wd-chg'; chg.setAttribute('data-no-translate', '');
  chg.textContent = T(['Upload image', 'Téléverser une image', 'Subir imagen', 'آپلود تصویر']);
  if (ctl) ctl.prepend(chg);
  const pick = () => fi.click();
  ov.querySelector('.wd-up').addEventListener('click', pick); chg.addEventListener('click', pick);
  const has = () => { const on = fi.files && fi.files.length > 0; ov.classList.toggle('has', on); chg.textContent = on ? T(['Change image', 'Changer d’image', 'Cambiar imagen', 'تغییر تصویر']) : T(['Upload image', 'Téléverser une image', 'Subir imagen', 'آپلود تصویر']); };
  fi.addEventListener('change', has); has();
  const dropT = T(['Drop it — we’ll put it on your wall', 'Déposez — on l’affiche sur le mur', 'Suéltala — la ponemos en la pared', 'رها کنید تا روی دیوار بنشیند']), idleT = ov.querySelector('[data-t]').textContent;
  let n = 0;
  const isFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  pv.addEventListener('dragenter', e => { if (!isFiles(e)) return; e.preventDefault(); n++; ov.classList.add('over'); ov.querySelector('[data-t]').textContent = dropT; });
  pv.addEventListener('dragover', e => { if (!isFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  const leave = () => { n = 0; ov.classList.remove('over'); ov.querySelector('[data-t]').textContent = idleT; };
  pv.addEventListener('dragleave', e => { if (!isFiles(e)) return; if (--n <= 0) leave(); });
  pv.addEventListener('drop', e => {
    if (!isFiles(e)) return; e.preventDefault(); leave();
    const imgs = [...e.dataTransfer.files].filter(f => /^image\/(png|jpe?g|webp)$/.test(f.type)); if (!imgs.length) return;
    const dt = new DataTransfer(); imgs.forEach(f => dt.items.add(f)); fi.files = dt.files;
    fi.dispatchEvent(new Event('input', { bubbles: true })); fi.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
// One red everywhere (Nov 2026): the site's stylesheets are cached for a year, so the old crimson / pink shades are swapped
// for the logo red right in the browser — every same-origin stylesheet and <style>, once each, including ones added later
// (not inline styles: garment and paint colour swatches must keep their real colours).
function rcMap(r, g, b) {
  const R = r / 255, G = g / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2;
  if (mx === mn) return null; const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === R ? ((G - B) / d + (G < B ? 6 : 0)) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h *= 60;
  if (!(h >= 318 && h < 357.5) || s < .35 || l >= .98) return null;
  if (r === 237 && g === 28 && b === 36) return null;
  if (l >= .955) return [255, 243, 243]; if (l >= .9) return [253, 236, 236];
  if (s > .9 && l >= .6 && l < .82) return [255, 75, 82]; // bright pinks on dark backgrounds: a light red instead
  if (l >= .75) return [248, 201, 203]; if (l >= .6) return [243, 154, 158];
  if (l >= .3) return [237, 28, 36]; if (l >= .2) return [142, 15, 20]; return [58, 20, 22];
}
function rcText(t) {
  return t.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(\s*[,/][^)]*)?\)/g, (c, R, G, B, A) => {
    let r, g, b;
    if (c[0] === '#') { let x = c.slice(1); if (x.length === 3) x = x.split('').map(y => y + y).join(''); r = parseInt(x.slice(0, 2), 16); g = parseInt(x.slice(2, 4), 16); b = parseInt(x.slice(4, 6), 16); }
    else { r = +R; g = +G; b = +B; }
    const m = rcMap(r, g, b); if (!m) return c;
    return c[0] === '#' ? '#' + m.map(v => v.toString(16).padStart(2, '0')).join('') : (c.startsWith('rgba') ? 'rgba(' : 'rgb(') + m.join(',') + (A || '') + ')';
  });
}
function oneRed() {
  const done = oneRed.done || (oneRed.done = new WeakSet());
  const walk = rules => { for (const r of rules) { if (r.cssRules && r.cssRules.length) walk(r.cssRules); if (r.style && r.style.length) { const t = r.style.cssText, n = rcText(t); if (n !== t) r.style.cssText = n; } } };
  for (const s of document.styleSheets) {
    if (done.has(s)) continue; let rules; try { rules = s.cssRules; } catch (e) { done.add(s); continue; }
    done.add(s); try { walk(rules); } catch (e) {}
  }
}

// Portfolio photos (Dec 7 2026): on the portfolio cards (cover) and on the project pages (photo gallery) the pictures don't open in a new
// tab, and the right-click menu, dragging and the long-press "save image" menu are off. Only there; the rest of the site is unchanged.
// This makes saving harder, but a picture shown on a public page can't be fully protected (screenshots still work).
if (!window.__pfCov) {
  window.__pfCov = 1;
  const PF = '.portfolio-card-photo, .portfolio-project-photos figure';
  const st = document.createElement('style'); st.id = 'pf-cov-css';
  st.textContent = '.portfolio-card-photo img,.portfolio-project-photos img{-webkit-user-drag:none;user-drag:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.portfolio-project-photos a{cursor:default}';
  document.head.append(st);
  const on = (e, sel) => e.target instanceof Element && e.target.closest(sel);
  document.addEventListener('contextmenu', e => { if (on(e, PF)) e.preventDefault(); }, true);
  document.addEventListener('dragstart', e => { if (on(e, PF)) e.preventDefault(); }, true);
  // older pages still wrap each gallery photo in a link to the full-size file: those links do nothing now
  const noOpen = e => { if (on(e, '.portfolio-project-photos a[href]')) { e.preventDefault(); e.stopImmediatePropagation(); } };
  document.addEventListener('click', noOpen, true); document.addEventListener('auxclick', noOpen, true);
}

// App-style navigation (Dec 2026): round service icons.
// Site theme (Dec 2026): "forest" (dark forest green + cream, Anton + Inter) or "classic" (the red theme).
// Admin → Site theme writes /site-theme.json; the choice is cached per browser so pages open in the right colours.
const SGF_RED = (r, g, b) => r > 170 && g < 95 && b < 105 && r - g > 110;
const SGF_SOFTRED = (r, g, b) => r > 238 && g > 200 && g < 238 && b > 200 && b < 240 && r - g > 10;
const SGF_COOLGREY = (r, g, b) => r >= 224 && b - r >= 3 && b - r <= 14 && Math.abs(g - r) < 10;
const SGF_RX = /#([0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*([\d.]+%?))?\s*\)/gi;
function sgfColour(tok, kind) {
  let r, g, b, a = null, m = /^#([0-9a-f]{3,6})$/i.exec(tok);
  if (m) { let h = m[1]; if (h.length === 3) h = h.replace(/./g, c => c + c); r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); }
  else { m = /rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*([\d.]+%?))?/i.exec(tok); if (!m) return null; r = +m[1]; g = +m[2]; b = +m[3]; a = m[4] || null; }
  let hex = null;
  if (SGF_RED(r, g, b)) hex = kind === 'bg' ? [47, 74, 53] : [111, 154, 98];
  else if (SGF_SOFTRED(r, g, b)) hex = [231, 238, 224];
  else if (kind === 'bg' && SGF_COOLGREY(r, g, b)) hex = r > 242 ? [247, 244, 238] : [239, 235, 226];
  if (!hex) return null;
  return a == null ? `rgb(${hex.join(',')})` : `rgba(${hex.join(',')},${a})`;
}
function sgfValue(v, kind) {
  if (!v || !/#|rgb/i.test(v)) return null;
  let changed = false;
  const out = v.replace(SGF_RX, t => { const n = sgfColour(t, kind); if (n) { changed = true; return n; } return t; });
  return changed ? out : null;
}
const sgfKind = p => /background|^fill$|^--.*(bg|surface|fill)/.test(p) ? 'bg' : 'tx';
function sgfStyle(st) {
  for (let i = 0; i < st.length; i++) {
    const p = st[i]; if (p.startsWith('--sgf')) continue;
    if (p === 'font-family') { const f = st.getPropertyValue(p); if (/Manrope|Plus Jakarta|^\s*-apple-system/i.test(f) && !/Anton/.test(f)) st.setProperty(p, 'Inter,Vazirmatn,"Segoe UI",system-ui,sans-serif', st.getPropertyPriority(p)); continue; }
    if (/^background/.test(p) && st.getPropertyValue(p).includes('/satin/img/')) { const v = st.getPropertyValue(p), w = sgfSwap(v); if (w !== v) st.setProperty(p, w, st.getPropertyPriority(p)); }
    const n = sgfValue(st.getPropertyValue(p), sgfKind(p));
    if (n) st.setProperty(p, n, st.getPropertyPriority(p));
  }
}
function sgfRules(list) {
  for (const r of list) {
    if (r.style) sgfStyle(r.style);
    if (r.cssRules) sgfRules(r.cssRules);
  }
}
const SGF_DONE = new WeakSet();
function sgfSheets() {
  for (const sh of document.styleSheets) {
    const node = sh.ownerNode;
    if (node && node.id === 'sgf-css') continue;
    let rules; try { rules = sh.cssRules; } catch (e) { continue; }
    const sig = rules.length + ':' + (node && node.textContent ? node.textContent.length : 0);
    if (SGF_DONE.has(sh) && sh.__sgf === sig) continue;
    try { sgfRules(rules); } catch (e) {}
    SGF_DONE.add(sh); sh.__sgf = rules.length + ':' + (node && node.textContent ? node.textContent.length : 0);
  }
}
// Forest copies of photos: same file name in a sibling folder (img/hero → img/hero-f). Classic keeps the originals.
const SGF_FSET = new Set(["print-business-cards.optimized.webp", "print-business-cards.png", "pr-vinyl-banner-960.webp", "pr-vinyl-banner-480.webp", "pr-vinyl-banner-1100.webp", "pr-vinyl-banner.jpg", "pr-car-magnet-480.webp", "pr-car-magnet-960.webp", "pr-car-magnet-1100.webp", "pr-car-magnet.jpg", "promo/print.webp", "est-box-wrap.webp", "flags/sizes.webp", "est-promaster-wrap.webp", "est-sprinter-wrap.webp", "est-bus-wrap.webp", "est-transit-wrap.webp", "print-postcards.png", "est-sedan-wrap.webp", "print-flyers.png", "est-trailer-wrap.webp", "labels/die-cut-stickers.webp", "est-suv-wrap.webp", "est-pickup-wrap.webp", "labels/sticker-sheets.webp", "est-minivan-wrap.webp", "hero-fleet-satin.webp", "print-brochures.png", "pr-rollup-480.webp", "pr-rollup-960.webp", "pr-rollup-1100.webp", "pr-rollup.jpg", "pr-xframe-480.webp", "pr-xframe-960.webp", "pr-xframe-1100.webp", "pr-xframe.jpg", "wrap-cat-trailer.webp", "wrap-cat-box.webp", "pr-flag-feather-960.webp", "pr-flag-feather-480.webp", "pr-flag-feather-1100.webp", "pr-flag-feather.jpg", "hero/hero-color-900.webp", "design-studio.png", "sprinter-wrapped.png", "sg-hero-480.webp", "sg-hero-960.webp", "landing/color.webp", "landing/commercial.webp", "landing/print.webp", "landing/wallpaper.webp", "landing/windows.webp", "landing/wraps.webp"]);
const SGF_URL = /\/satin\/img\/((?:hero\/hero2-(?:wraps|ppf|color|print|apparel|web|video)-(?:1536|900)\.webp)|[a-z0-9_\-\/.]+?\.(?:webp|png|jpe?g))(\?[^\s,"')]*)?/gi;
const sgfSwap = v => v.replace(SGF_URL, (all, rel, q) => /^hero\/hero2-/.test(rel) ? '/satin/img/hero-f/' + rel.slice(5) : SGF_FSET.has(rel) ? '/satin/img/f/' + rel : all);
function sgfPics(root) {
  const els = root.querySelectorAll ? root.querySelectorAll('img[src*="/satin/img/"],img[srcset*="/satin/img/"],source[srcset*="/satin/img/"],[style*="/satin/img/"]') : [];
  for (const e of els) {
    for (const at of ['src', 'srcset']) { const v = e.getAttribute(at); if (v && v.includes('/satin/img/')) { const n = sgfSwap(v); if (n !== v) e.setAttribute(at, n); } }
    if (e.style && e.style.backgroundImage && e.style.backgroundImage.includes('/satin/img/')) { const n = sgfSwap(e.style.backgroundImage); if (n !== e.style.backgroundImage) e.style.backgroundImage = n; }
  }
}
function sgfNodes(root) {
  sgfPics(root);
  const els = root.querySelectorAll ? root.querySelectorAll('[style],[fill],[stroke],[stop-color]') : [];
  for (const e of els) {
    if (e.closest && e.closest('[data-sg-keep]')) continue;
    if (e.style && e.style.length) sgfStyle(e.style);
    for (const at of ['fill', 'stroke', 'stop-color']) {
      const v = e.getAttribute(at); if (!v) continue;
      const n = sgfValue(v, at === 'stroke' ? 'tx' : 'bg'); if (n) e.setAttribute(at, n);
    }
  }
}
const SGF_CSS = `
html.sg-forest{--bg:#f7f4ee;--bg-2:#efebe2;--bg-3:#e8e3d7;--card:#fffdf9;--ink:#151a16;--ink-2:#2e3a31;--mut:#5d665e;--line:#e2dccf;--line-soft:#ece7dc;--btn:#151a16;--btn-ink:#eee7d6;--accent:#4f7a45;--accent-2:#2f4a35;--accent-soft:#e7eee0;--good:#2f6b3f;--glass:rgba(247,244,238,.86);--font:Inter,Vazirmatn,"Segoe UI",system-ui,sans-serif;--sgf-dark:#151a16;--sgf-dark2:#1d2420;--sgf-dark3:#232b25;--sgf-cream:#eee7d6;--sgf-sage:#a9c29a;--sgf-gold:#c08b3f}
html.sg-forest body{background:var(--bg);font-family:var(--font)}
html.sg-forest :is(h1,h2,h3){letter-spacing:-.02em}
html.sg-forest :is(h1,.hs h2,.hs-t){font-family:Anton,Vazirmatn,Impact,"Arial Narrow Bold",sans-serif!important;font-weight:400!important;text-transform:uppercase;letter-spacing:.004em!important;line-height:.98}
html.sg-forest :is(h2,h3){font-weight:800}
html.sg-forest header.hdr{background:rgba(21,26,22,.97)!important;border-bottom:1px solid #232b25!important;color:var(--sgf-cream)}
html.sg-forest header.hdr :is(a,button,span,b,svg):not(.sg-mg *):not(.mega *):not(.lp-pop *):not(.nx-panel *){color:var(--sgf-cream)}
html.sg-forest header.hdr :is(.lp-pop,.nx-panel){background:#fffdf9!important;color:#151a16!important}
html.sg-forest header.hdr :is(.lp-pop,.nx-panel) :is(a,button,span,b,small,p,h3,h4){color:#151a16!important}
html.sg-forest header.hdr :is(.lp-pop,.nx-panel) small{color:#5d665e!important}
html.sg-forest header.hdr .lp-pop .lp-it .c{background:#e8e3d7!important;color:#151a16!important}
html.sg-forest header.hdr .lp-pop .lp-it.on .c{background:#151a16!important;color:#eee7d6!important}
html.sg-forest header.hdr .lp-pop .lp-it .ck{color:#4f7a45!important}
html.sg-forest :is(.sg-mg,.mega) :is(b,strong,h2,h3,h4,.nm,.t){color:#151a16}
html.sg-forest :is(.sg-mg,.mega) .seg button.on,html.sg-forest :is(.sg-mg,.mega) [class*=seg] .on{background:#151a16!important;color:#eee7d6!important}
html.sg-forest :is(.sg-mg,.mega) [class*=seg] button:not(.on){color:#5d665e!important}
html.sg-forest :is(.sg-mg,.mega) .on :is(b,strong,.nm){color:#151a16!important}
html.sg-forest header.hdr .xp-search,html.sg-forest header.hdr input{background:#232b25!important;color:#d8d1bf!important;border-color:#2f3a32!important}
html.sg-forest header.hdr .nx-m,html.sg-forest header.hdr nav.nx-m{background:#151a16!important;border-color:#232b25!important}
html.sg-forest header.hdr :is(.nx-cta,.sg-allbtn){background:var(--sgf-cream)!important;color:#151a16!important}
html.sg-forest header.hdr :is(.nx-cta,.sg-allbtn) *{color:#151a16!important}
html.sg-forest header.hdr .nx-it.cur .nx-btn{background:#232b25!important;box-shadow:none!important}
html.sg-forest header.hdr .nx-it.cur .nx-btn,html.sg-forest header.hdr .nx-it.cur .nx-btn *{color:var(--sgf-sage)!important}
html.sg-forest .sg-ci.hot{background:var(--sgf-sage)!important;color:#151a16!important}
html.sg-forest .sg-mg .in{background:#fffdf9}
html.sg-forest footer.ftr{background:#101511!important;color:#cfc8b6!important;border-top:0!important}
html.sg-forest footer.ftr :is(h2,h3,h4,b,strong){color:var(--sgf-cream)!important}
html.sg-forest footer.ftr :is(a,p,li,span,small){color:#bdb7a6!important}
html.sg-forest footer.ftr a:hover{color:var(--sgf-sage)!important}
html.sg-forest footer.ftr :is(input,select){background:#1d2420!important;color:var(--sgf-cream)!important;border-color:#2f3a32!important}
html.sg-forest .fin-band,html.sg-forest .promo-band,html.sg-forest .home-numbers{background:var(--sgf-dark)!important;color:var(--sgf-cream)}
html.sg-forest :is(.fin-band,.promo-band,.home-numbers) :is(h2,h3,b,strong,.big):not(.fin-calc *){color:var(--sgf-cream)!important}
html.sg-forest :is(.fin-band,.promo-band,.home-numbers) :is(p,small,li):not(.fin-calc *){color:#cfc8b6!important}
html.sg-forest .xp-tabs{background:rgba(21,26,22,.97)!important;border-top:1px solid #232b25!important}
html.sg-forest .xp-tabs :is(a,button,span,svg){color:#d8d1bf!important}
html.sg-forest .xp-tabs .on,html.sg-forest .xp-tabs .on *{color:var(--sgf-sage)!important}
html.sg-forest .sg-sheet .sg-shd{background:#151a16!important}
html.sg-forest .sg-browse{background:#151a16!important;color:var(--sgf-cream)!important}
html.sg-forest header .logo img{mix-blend-mode:normal!important}
html.sg-forest header.hdr select{background:#232b25!important;color:var(--sgf-cream)!important;border-color:#2f3a32!important}
html.sg-forest header.hdr select option{color:#151a16;background:#fff}
html.sg-forest header.hdr .lp-btn{background:#232b25!important;border-color:#2f3a32!important;color:var(--sgf-cream)!important}
html.sg-forest header.hdr nav.xp-nav{background:#151a16!important;border-top:1px solid #232b25!important}
html.sg-forest .fx-res{background:linear-gradient(135deg,#151a16,#2f4a35)!important}
html.sg-forest .fin-in{box-shadow:0 24px 60px -24px rgba(0,0,0,.55)!important}
html.sg-forest .fin-calc{box-shadow:0 30px 60px -30px rgba(0,0,0,.6)!important}
html.sg-forest .fin-calc button.on{box-shadow:none!important}
html.sg-forest .mega{box-shadow:0 30px 70px -20px rgba(10,14,11,.35)!important}
html.sg-forest .sg-aff{background:linear-gradient(135deg,#151a16,#2f4a35)!important;border-color:#2f4a35!important}
html.sg-forest header.hdr .sg-allbtn svg,html.sg-forest header.hdr .sg-allbtn svg *{color:#2f4a35!important;stroke:#2f4a35!important}
html.sg-forest header.hdr .sg-allbtn svg rect{fill:#2f4a35!important}
html.sg-forest header.hdr nav.xp-nav :is(a,button,.nx-btn span,.nx-btn b,.sg-allbtn span){font-family:'Inter Tight',Inter,system-ui,sans-serif!important;font-weight:500!important;letter-spacing:-.01em!important;font-size:14px!important}
html.sg-forest header.hdr nav.xp-nav .nx-it.cur .nx-btn span{font-weight:600!important}
html.sg-forest img[src*="/satin/img/f/est-"]{filter:none!important}
html.sg-forest img[src*="/satin/img/est-"][src*="-decal"]{filter:hue-rotate(140deg) saturate(.45) brightness(.92)!important}
html.sg-forest ::selection{background:#a9c29a;color:#151a16}
`;
function sgfLogo() {
  document.querySelectorAll('img[src$="/satin/img/logo.svg"]').forEach(i => { i.src = '/satin/img/logo-forest.svg'; });
}
function sgfApply() {
  const h = document.documentElement;
  h.classList.add('sg-forest');
  if (!document.getElementById('sgf-font')) {
    const l = document.createElement('link'); l.id = 'sgf-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&family=Inter+Tight:wght@400;500;600&display=swap';
    document.head.appendChild(l);
  }
  if (!document.getElementById('sgf-css')) { const s = document.createElement('style'); s.id = 'sgf-css'; s.textContent = SGF_CSS; document.head.appendChild(s); }
  const run = () => { try { sgfSheets(); sgfNodes(document); sgfLogo(); } catch (e) {} };
  run();
  [150, 600, 1500, 3500, 7000].forEach(t => setTimeout(run, t));
  document.addEventListener('DOMContentLoaded', run);
  let q = 0;
  new MutationObserver(ms => {
    let sheets = false;
    for (const m of ms) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.tagName === 'STYLE' || n.tagName === 'LINK') { sheets = true; if (n.tagName === 'LINK') n.addEventListener('load', () => sgfSheets(), {once: true}); }
      else sgfNodes(n.parentNode || n);
    }
    if (m0(ms)) sheets = true;
    if (sheets && !q) q = setTimeout(() => { q = 0; sgfSheets(); }, 60);
    sgfLogo();
  }).observe(document.documentElement, {childList: true, subtree: true});
  function m0(ms) { return ms.some(m => m.target && m.target.tagName === 'STYLE'); }
}
function sgfBoot() {
  let t = null;
  const qs = (location.search.match(/[?&]theme=(forest|classic)\b/) || [])[1];
  try { t = qs || localStorage.getItem('sgTheme'); } catch (e) {}
  if (!t) t = 'forest';
  if (t === 'forest') sgfApply();
  if (qs) return;
  fetch('/site-theme.json?t=' + Math.floor(Date.now() / 60000), {cache: 'no-store'}).then(r => r.ok ? r.json() : {theme: 'forest'}).catch(() => null).then(j => {
    if (!j) return;
    const n = j.theme === 'classic' ? 'classic' : 'forest';
    try { localStorage.setItem('sgTheme', n); } catch (e) {}
    if (n !== t) { if (n === 'forest') sgfApply(); else location.reload(); }
  });
}
try { sgfBoot(); } catch (e) {}
//  * Phones (≤ 900 px): 8 round service icons at the top of the home page, a fixed bottom bar (Home · Services · Quote · Cart · Account)
//    and a "Services" sheet with every service and the quick tools.
//  * Computers: a row of 10 round icons above the home banner (hovering one shows its main pages, taken from the menu), and a round
//    icon in front of every top menu item on all pages; the current section's icon is red.
// Called from run() after every DOM change, so every write below only happens when something is missing (no MutationObserver loop).
const SG_ICONS = {
  car: '<path d="M4 20v-3.5l2.6-5.4A3 3 0 0 1 9.3 9.5h11.2a3 3 0 0 1 2.4 1.2l3.6 4.8 2 .7a1.5 1.5 0 0 1 1 1.4V20"/><path d="M3 20h26"/><circle cx="9.5" cy="21.5" r="2.6"/><circle cx="23" cy="21.5" r="2.6"/><path class="a" d="M8 15.5h7l2.5-3"/>',
  ppf: '<path d="M16 4l9 3.5v7c0 6-4 10.5-9 13.5-5-3-9-7.5-9-13.5v-7z"/><path class="a" d="M11.5 16l3.2 3.2 6-6.4"/>',
  color: '<path d="M16 4.5s-8 8.6-8 14a8 8 0 0 0 16 0c0-5.4-8-14-8-14z"/><path class="a" d="M12.2 19.5a4 4 0 0 0 3.8 3.5"/>',
  print: '<path d="M9 11V5h14v6"/><rect x="4.5" y="11" width="23" height="11" rx="2.5"/><path d="M9 18h14v9H9z"/><path class="a" d="M12 22h8M12 25h5"/>',
  shirt: '<path d="M11 5l-6.5 4 2.8 5.5L10 13v14h12V13l2.7 1.5L27.5 9 21 5c-.6 2-2.6 3.5-5 3.5S11.6 7 11 5z"/><path class="a" d="M13 17h6"/>',
  window: '<rect x="5" y="5" width="22" height="22" rx="2"/><path d="M16 5v22M5 16h22"/><path class="a" d="M8.5 12.5l3-3M19.5 23.5l3-3"/>',
  web: '<rect x="3.5" y="6" width="25" height="16" rx="2"/><path d="M11 27h10M16 22v5"/><path class="a" d="M12.5 11.5L10 14l2.5 2.5M19.5 11.5L22 14l-2.5 2.5"/>',
  video: '<rect x="3.5" y="9" width="18" height="14" rx="2.5"/><path d="M21.5 14l7-4v12l-7-4"/><circle class="a" cx="12.5" cy="16" r="2.6"/>',
  work: '<rect x="4" y="6" width="24" height="20" rx="2.5"/><circle class="a" cx="11" cy="12.5" r="2"/><path d="M4 22l7-6 5 4 4-3 8 6"/>',
  trade: '<rect x="4" y="10" width="24" height="16" rx="2.5"/><path d="M12 10V7.5A1.5 1.5 0 0 1 13.5 6h5A1.5 1.5 0 0 1 20 7.5V10"/><path class="a" d="M4 16.5h24M14 16.5v2.5h4v-2.5"/>',
  more: '<circle cx="9" cy="9" r="4"/><circle cx="23" cy="9" r="4"/><circle cx="9" cy="23" r="4"/><circle class="a" cx="23" cy="23" r="4"/>',
  calc: '<rect x="7" y="4" width="18" height="24" rx="2.5"/><rect class="a" x="10.5" y="7.5" width="11" height="5" rx="1"/><path d="M11 17h.01M16 17h.01M21 17h.01M11 21.5h.01M16 21.5h.01M21 21.5h.01"/>',
  pen: '<path d="M6 26l2.2-7L21 6.2a2.6 2.6 0 0 1 3.7 0l1.1 1.1a2.6 2.6 0 0 1 0 3.7L13 23.8z"/><path class="a" d="M18.5 8.7l4.8 4.8"/>',
  cube: '<path d="M16 3.5l11 6v13l-11 6-11-6v-13z"/><path class="a" d="M5 9.5l11 6 11-6M16 15.5v13"/>',
  wa: '<path d="M6 26l1.7-5.2A10.5 10.5 0 1 1 11 24.3z"/><path class="a" d="M12.5 11.5c0 4 3.5 8 8 8l1.5-2-2.5-1.5-1.2 1c-1.5-.6-2.7-1.8-3.3-3.3l1-1.2L14.5 10z"/>',
  home: '<path d="M4 14L16 4l12 10v12a1.5 1.5 0 0 1-1.5 1.5H20v-8h-8v8H5.5A1.5 1.5 0 0 1 4 26z"/>',
  grid: '<rect x="4" y="4" width="10" height="10" rx="2.5"/><rect x="18" y="4" width="10" height="10" rx="2.5"/><rect x="4" y="18" width="10" height="10" rx="2.5"/><rect x="18" y="18" width="10" height="10" rx="2.5"/>',
  plus: '<path d="M16 6v20M6 16h20"/>',
  cart: '<path d="M4 5h3.3l2.9 14.5h14.1L28 10H9.3"/><circle cx="12.5" cy="25.5" r="1.9"/><circle cx="22.5" cy="25.5" r="1.9"/>',
  globe: '<circle cx="16" cy="16" r="11.5"/><path d="M4.5 16h23"/><path class="a" d="M16 4.5c3.2 3.2 4.8 7 4.8 11.5S19.2 24.3 16 27.5c-3.2-3.2-4.8-7-4.8-11.5S12.8 7.7 16 4.5z"/>',
  search: '<circle cx="14" cy="14" r="8.5"/><path class="a" d="M20.5 20.5L27 27"/>',
  phone: '<path d="M9 4h5l2 6-3 2a15 15 0 0 0 7 7l2-3 6 2v5a2 2 0 0 1-2 2C14.5 25 7 17.5 7 6a2 2 0 0 1 2-2z"/>',
  user: '<circle cx="16" cy="10.5" r="5.5"/><path d="M5.5 28c1.6-5.3 5.7-8 10.5-8s8.9 2.7 10.5 8"/>'
};
const sgSvg = k => `<svg viewBox="0 0 32 32" aria-hidden="true">${SG_ICONS[k] || ''}</svg>`;
// [key, icon, path under /satin/(lang/), labels en/fr/es/fa, top-menu item whose panel it shows]
const SG_SVC = [
  ['wrap', 'car', 'vehicle-wraps/', ['Vehicle wraps', 'Covering', 'Rotulación', 'رپ خودرو'], 'wrap'],
  ['ppf', 'ppf', 'vehicle-wraps/paint-protection-film/', ['PPF', 'PPF', 'PPF', 'PPF'], ''],
  ['color', 'color', 'vehicle-wraps/color-change/', ['Colour change', 'Changement de couleur', 'Cambio de color', 'تغییر رنگ'], ''],
  ['print', 'print', 'print-shop/', ['Print shop', 'Imprimerie', 'Imprenta', 'چاپخانه'], 'print'],
  ['apparel', 'shirt', 'apparel/', ['Apparel', 'Vêtements', 'Ropa', 'پوشاک'], 'apparel'],
  ['walls', 'window', 'window-graphics/', ['Windows & walls', 'Vitres et murs', 'Ventanas y paredes', 'شیشه و دیوار'], 'walls'],
  ['web', 'web', 'website-design/', ['Web & CRM apps', 'Web et applis CRM', 'Web y apps CRM', 'وب‌سایت و اپ CRM'], ''],
  ['video', 'video', 'videography/', ['Videography', 'Vidéographie', 'Videografía', 'فیلم‌برداری'], ''],
  ['work', 'work', 'portfolio/', ['Our work', 'Réalisations', 'Trabajos', 'نمونه‌کارها'], ''],
  ['trade', 'trade', 'shop/', ['Trade shop', 'Boutique pro', 'Tienda pro', 'فروشگاه همکاران'], 'trade']];
const SG_NAV_ICON = { wrap: 'car', ppf: 'ppf', print: 'print', apparel: 'shirt', walls: 'window', work: 'work', more: 'more', trade: 'trade' };
const SG_NAV_ON = { wrap: /^\/vehicle-wraps\/(?!paint-protection-film)/, ppf: /^\/vehicle-wraps\/paint-protection-film/, print: /^\/print-shop\//, apparel: /^\/apparel\//,
  walls: /^\/(?:window-graphics|wallpaper|window-tint)\//, work: /^\/portfolio\//, more: /^\/(?:website-design|videography|social-media-services|auto-detailing)\//, trade: /^\/shop\// };
const SG_T = {
  need: ['What do you need?', 'De quoi avez-vous besoin ?', '¿Qué necesitas?', 'چه خدمتی لازم دارید؟'],
  all: ['All services', 'Tous les services', 'Todos los servicios', 'همه‌ی خدمات'],
  tools: ['Quick tools', 'Outils rapides', 'Herramientas', 'ابزارهای سریع'],
  price: ['Wrap price', 'Prix du covering', 'Precio rotulación', 'قیمت رپ'],
  studio: ['Design Studio', 'Design Studio', 'Design Studio', 'Design Studio'],
  s3d: ['3D Studio', '3D Studio', '3D Studio', '3D Studio'],
  wa: ['WhatsApp us', 'WhatsApp', 'WhatsApp', 'واتس‌اپ'],
  home: ['Home', 'Accueil', 'Inicio', 'خانه'], svc: ['Services', 'Services', 'Servicios', 'خدمات'], quote: ['Quote', 'Devis', 'Cotizar', 'قیمت'],
  cart: ['Cart', 'Panier', 'Carrito', 'سبد'], acct: ['Account', 'Compte', 'Cuenta', 'حساب'], seeAll: ['See all', 'Tout voir', 'Ver todo', 'مشاهده‌ی همه'],
  close: ['Close', 'Fermer', 'Cerrar', 'بستن'], b2b: ['B2B', 'B2B', 'B2B', 'B2B'],
  menu: ['Menu', 'Menu', 'Menú', 'منو'], browse: ['Browse products', 'Parcourir les produits', 'Ver productos', 'مرور محصولات'], find: ['Search products & services', 'Rechercher un produit', 'Buscar productos', 'جستجوی محصولات و خدمات'],
  full: ['Full site menu', 'Menu complet', 'Menú completo', 'منوی کامل سایت'], contact: ['Contact us', 'Nous joindre', 'Contacto', 'تماس با ما'], more: ['More', 'Plus', 'Más', 'بیشتر']
};
function sgAppNav() {
  const L = { en: 0, fr: 1, es: 2, fa: 3 }[nxLang() || 'en'] || 0, T = k => SG_T[k][L] || SG_T[k][0], B = '/satin' + (L ? '/' + ['', 'fr', 'es', 'fa'][L] : '');
  if (!document.getElementById('sg-nav-css')) {
    const st = document.createElement('style'); st.id = 'sg-nav-css';
    st.textContent = `
.sg-ci{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;background:#fff;position:relative;transition:transform .2s,box-shadow .2s,background .2s;box-shadow:0 1px 0 rgb(0 0 0/4%),0 8px 18px -12px rgb(17 19 24/35%)}
.sg-ci svg,.sg-ni svg,.sg-tb svg{fill:none;stroke:#111318;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.sg-ci svg{width:30px;height:30px}.sg-ci .a,.sg-ni .a{stroke:var(--accent,#ED1C24)}
.sg-ci.hot{background:var(--accent,#ED1C24)}.sg-ci.hot svg,.sg-ci.hot .a{stroke:#fff}
.sg-it{display:flex;flex-direction:column;align-items:center;gap:7px;text-decoration:none!important;color:#111318!important;position:relative;-webkit-tap-highlight-color:transparent}
.sg-it{min-width:0}.sg-it>span{font-size:12px;font-weight:700;text-align:center;line-height:1.2;overflow-wrap:anywhere;max-width:100%}
.sg-it:active .sg-ci{transform:scale(.94)}
.sg-b2b{position:absolute;top:-3px;right:-6px;background:#111318;color:#fff;font-size:9px;font-weight:800;padding:2px 6px;border-radius:999px;font-style:normal;letter-spacing:.02em}
/* phones only: icons on the home page, bottom bar, services sheet */
.sg-home,.sg-tabs,.sg-sheet,.sg-browse{display:none}
@media (max-width:900px){
 .sg-home{display:block;padding:16px 16px 4px;max-width:640px;margin:0 auto}
 .sg-home h2{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 12px;font-size:17px;font-weight:800;color:#111318;letter-spacing:-.01em}
 .sg-home h2 button{border:0;background:none;padding:0;font:inherit;font-size:13px;font-weight:700;color:var(--accent,#ED1C24);cursor:pointer}
 .sg-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 4px}
 .sg-grid .sg-it>span{font-size:11.5px}
 /* bottom bar */
 body.sg-has-tabs{padding-bottom:calc(88px + env(safe-area-inset-bottom))}
 .sg-tabs{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));height:66px;z-index:900;border-radius:22px;background:rgb(255 255 255/94%);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 14px 30px -14px rgb(17 19 24/45%),0 0 0 1px rgb(17 19 24/5%);display:grid;grid-template-columns:repeat(5,1fr);align-items:center}
 .sg-tb{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;padding:0;font:inherit;font-size:10.5px;font-weight:700;color:#6b7280!important;text-decoration:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent;position:relative}
 .sg-tb svg{width:24px;height:24px;stroke:currentColor}
 .sg-tb.on{color:#111318!important}.sg-tb.on svg{stroke:var(--accent,#ED1C24)}
 .sg-tb.mid{top:-15px}.sg-tb.mid i{width:56px;height:56px;border-radius:50%;background:var(--accent,#ED1C24);display:grid;place-items:center;box-shadow:0 12px 22px -8px rgb(237 28 36/70%)}
 .sg-tb.mid svg{stroke:#fff;width:26px;height:26px;stroke-width:2.2}.sg-tb.mid span{color:#111318}
 .sg-tb .sg-cnt{position:absolute;top:-4px;left:calc(50% + 4px);min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:var(--accent,#ED1C24);color:#fff;font-size:10px;font-weight:800;display:grid;place-items:center}
 .sx-fab,.scw-btn,.scw>button,.scw>a{bottom:calc(92px + env(safe-area-inset-bottom))!important}
 /* services sheet */
 .sg-sheet{position:fixed;inset:0;z-index:2100;display:none}
 .sg-sheet.open{display:block}
 .sg-sheet .bg{position:absolute;inset:0;background:rgb(17 19 24/45%);animation:sgfade .2s ease}
 .sg-sheet .pn{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;background:#f4f5f7;padding:0 14px calc(28px + env(safe-area-inset-bottom));animation:sgup .22s ease}
 .sg-sheet .pn{background:#fff!important}
 .sg-shd{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;margin:0 -14px;padding:calc(14px + env(safe-area-inset-top)) 14px 10px;background:#fff}
 .sg-shd b{flex:1;font-size:22px;font-weight:800;letter-spacing:-.02em;color:#111318}
 .sg-shd .rb{flex:none;border:1px solid #e3e5e9;background:#fff;color:#111318;width:44px;height:44px;border-radius:50%;font-size:24px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}
 .sg-shd .rb svg{width:19px;height:19px;fill:none;stroke:#111318;stroke-width:1.9;stroke-linecap:round}.sg-shd .rb .a{stroke:#111318}
 .sg-acc{display:flex;justify-content:space-between;gap:10px;margin:4px 0 12px}
 .sg-acc a,.sg-acc label{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border:1px solid #e3e5e9;border-radius:999px;font-size:14px;font-weight:700;color:#111318!important;text-decoration:none!important;background:#fff;position:relative}
 .sg-acc svg{width:18px;height:18px;fill:none;stroke:#111318;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.sg-acc .a{stroke:#111318}
 .sg-acc select{border:0;background:none;font:inherit;font-weight:700;color:#111318;-webkit-appearance:none;appearance:none;padding:0;outline:0}
 .sg-sheet .sg-mseg{margin:0 0 12px!important;background:#eef0f3}
 .sg-sheet .sg-mseg button{padding:10px 0;font-size:13.5px}
 .sg-chips{display:flex;gap:8px;overflow-x:auto;margin:0 -14px 14px;padding:2px 14px 12px;border-bottom:1px solid #eceef1;scrollbar-width:none;-webkit-overflow-scrolling:touch}
 .sg-chips::-webkit-scrollbar{display:none}
 .sg-chip{flex:none;height:38px;padding:0 15px;border:1px solid #e3e5e9;border-radius:999px;background:#f6f7f9;font:inherit;font-size:13.5px;font-weight:700;color:#3b3f47;cursor:pointer;white-space:nowrap}
 .sg-chip.on{background:#111318;border-color:#111318;color:#fff}
 .sg-chd{display:flex;align-items:center;gap:12px;margin:4px 0 6px}
 .sg-chd .th{width:56px;height:56px;border-radius:12px;overflow:hidden;border:1px solid #eceef1;display:grid;place-items:center;background:#f4f5f7;flex:none}
 .sg-chd .th img{width:100%;height:100%;object-fit:cover}.sg-chd .th svg{width:26px;height:26px;fill:none;stroke:#111318;stroke-width:1.7}
 .sg-chd b{display:block;font-size:20px;font-weight:800;color:#111318;letter-spacing:-.01em}.sg-chd small{font-size:13px;color:#6b7280;font-weight:600}
 .sg-shopall{display:inline-block;margin:2px 0 12px;font-size:14px;font-weight:800;color:var(--accent,#ED1C24)!important;text-decoration:none!important}
 .sg-rows{display:flex;flex-direction:column;gap:10px}
 .sg-row{display:flex;align-items:center;gap:14px;padding:10px 14px 10px 10px;border:1px solid #e6e8ec;border-radius:14px;background:#fff;text-decoration:none!important;color:#111318!important}
 .sg-row .th{flex:none;width:64px;height:52px;border-radius:10px;overflow:hidden;background:#f4f5f7;display:grid;place-items:center}
 .sg-row .th img{width:100%;height:100%;object-fit:cover}.sg-row .th svg{width:24px;height:24px;fill:none;stroke:#111318;stroke-width:1.7}.sg-row .th .a{stroke:var(--accent,#ED1C24)}
 .sg-row .tx{flex:1;min-width:0}.sg-row b{display:block;font-size:15px;font-weight:800}.sg-row small{display:block;font-size:12.5px;color:#6b7280;font-weight:600;margin-top:2px}
 .sg-row i{font-style:normal;color:#9aa0a8;font-size:20px}
 html[dir=rtl] .sg-row i{transform:scaleX(-1)}
 .sg-row.big{justify-content:center;padding:18px;background:var(--accent,#ED1C24);border-color:transparent;color:#fff!important}.sg-row.big b{color:#fff}
 .sg-sheet .sg-links,.sg-sheet .sg-tool{background:#f4f5f7;box-shadow:none}
 /* header: the "Browse products" bar replaces the row of menu pills */
 header.hdr nav.nx-m{display:none!important}
 .sg-browse{display:flex;align-items:center;gap:10px;width:calc(100% - 28px);height:46px;margin:2px 14px 10px;padding:0 14px;border:0;border-radius:12px;background:#111318;color:#fff;font:inherit;font-size:15px;font-weight:800;cursor:pointer;text-align:start}
 .sg-browse .ic{width:28px;height:28px;border-radius:8px;background:var(--accent,#ED1C24);display:grid;place-items:center}
 .sg-browse svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2}
 .sg-browse span:nth-child(2){flex:1}.sg-browse i{font-style:normal;font-size:18px;opacity:.8}
 .sg-msearch{display:flex;align-items:center;gap:10px;width:100%;height:46px;border:0;border-radius:14px;background:#fff;padding:0 14px;margin-bottom:12px;font:inherit;font-size:14px;font-weight:600;color:#6b7280;cursor:pointer;box-shadow:0 6px 16px -14px rgb(0 0 0/45%)}
 .sg-msearch svg{width:19px;height:19px;fill:none;stroke:#111318;stroke-width:1.9;stroke-linecap:round}.sg-msearch .a{stroke:var(--accent,#ED1C24)}
 .sg-sheet .sg-h{font-size:12px!important;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#6b7280!important;margin:18px 4px 8px!important}
 .sg-links{background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 6px 16px -14px rgb(0 0 0/45%)}
 .sg-links a,.sg-links button{display:flex;align-items:center;gap:12px;width:100%;height:52px;padding:0 14px;border:0;border-top:1px solid #eef0f2;background:none;font:inherit;font-size:14.5px;font-weight:700;color:#111318!important;text-decoration:none!important;text-align:start;cursor:pointer}
 .sg-links>*:first-child{border-top:0}
 .sg-links svg{width:21px;height:21px;fill:none;stroke:#111318;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.sg-links .a{stroke:var(--accent,#ED1C24)}
 .sg-links span{flex:1}.sg-links i{font-style:normal;color:#b0b4bb;font-size:18px}
 html[dir=rtl] .sg-links i{transform:scaleX(-1)}
 .sg-sheet .grab{width:42px;height:5px;border-radius:3px;background:#c9ccd3;margin:0 auto 12px}
 .sg-sheet h3{display:flex;justify-content:space-between;align-items:center;margin:6px 2px 12px;font-size:17px;font-weight:800;color:#111318}
 .sg-sheet h3 button{border:0;background:#fff;width:34px;height:34px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer;color:#111318}
 .sg-tools{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 .sg-tool{display:flex;align-items:center;gap:10px;height:52px;padding:0 12px;border-radius:16px;background:#fff;font-size:13.5px;font-weight:700;color:#111318!important;text-decoration:none!important}
 .sg-tool svg{width:22px;height:22px;fill:none;stroke:#111318;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.sg-tool .a{stroke:var(--accent,#ED1C24)}
 html.sg-lock,html.sg-lock body{overflow:hidden}
}
@keyframes sgup{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}@keyframes sgfade{from{opacity:0}to{opacity:1}}
/* computers: icon row above the home banner */
.sg-dock{display:none}
@media (min-width:901px){
 .sg-dock{display:none!important;max-width:1240px;margin:18px auto 0;padding:0 20px}
 .sg-dk{background:#fff;border-radius:22px;padding:14px 16px 12px;display:grid;grid-template-columns:repeat(10,1fr);gap:4px;box-shadow:0 1px 0 rgb(0 0 0/3%),0 18px 36px -30px rgb(17 19 24/45%)}
 .sg-dk .sg-it{padding:8px 2px 6px;border-radius:16px}
 .sg-dk .sg-ci{background:#f4f5f7;box-shadow:none}.sg-dk .sg-ci.hot{background:var(--accent,#ED1C24)}
 .sg-dk .sg-it:hover{background:#f4f5f7}.sg-dk .sg-it:hover .sg-ci{background:#fff;box-shadow:0 10px 22px -12px rgb(17 19 24/45%);transform:translateY(-2px)}
 .sg-dk .sg-it:hover .sg-ci.hot{background:var(--accent,#ED1C24)}
 .sg-dk .sg-it>span{font-size:12.5px}
 .sg-pop{position:absolute;top:100%;left:50%;transform:translate(-50%,6px);width:290px;padding:12px;border-radius:18px;background:#fff;box-shadow:0 26px 50px -20px rgb(17 19 24/45%);z-index:60;text-align:left;opacity:0;visibility:hidden;transition:opacity .15s,transform .15s,visibility 0s linear .15s}
 .sg-wrapit{position:relative}
 .sg-wrapit:hover .sg-pop,.sg-wrapit:focus-within .sg-pop{opacity:1;visibility:visible;transform:translate(-50%,10px);transition:opacity .15s,transform .15s}
 .sg-pop:before{content:"";position:absolute;top:-6px;left:50%;margin-left:-7px;width:14px;height:14px;background:#fff;transform:rotate(45deg)}
 .sg-pop a{position:relative;display:block;padding:9px 10px;border-radius:10px;font-size:13.5px;font-weight:700;color:#111318!important;text-decoration:none!important}
 .sg-pop a:hover{background:#f4f5f7}
 .sg-pop a.go{margin-top:6px;background:var(--accent,#ED1C24);color:#fff!important;text-align:center}
 /* round icon in front of each top menu item */
 .nx-btn{display:inline-flex!important;align-items:center;gap:7px!important;padding-left:8px!important;padding-right:9px!important}
 .nx-btn .sg-ni{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#f4f5f7;transition:background .2s}
 .nx-btn .sg-ni svg{width:16px!important;height:16px!important;stroke-width:1.9}
 .nx-it.sg-on .sg-ni{background:var(--accent,#ED1C24)}.nx-it.sg-on .sg-ni svg,.nx-it.sg-on .sg-ni .a{stroke:#fff}
 .nx-it:hover .sg-ni{background:#e9ebee}.nx-it.sg-on:hover .sg-ni{background:var(--accent,#ED1C24)}
}
/* Dec 15: the red line under the current menu item sits a little below the item (it was an inset shadow touching the text) */
@media (min-width:901px){.nx-it .nx-btn{box-shadow:none!important;position:relative}
 .nx-it.cur .nx-btn::after{content:"";position:absolute;left:14px;right:14px;bottom:-6px;height:2.5px;border-radius:2px;background:var(--accent,#ED1C24);pointer-events:none}}
/* Dec 15: bigger round icons in the top menu */
@media (min-width:901px){.nx-btn .sg-ni{width:36px!important;height:36px!important}.nx-btn .sg-ni svg{width:20px!important;height:20px!important}}
/* Dec 15: the chat bubble is off (WhatsApp stays) */
.scw{display:none!important}
/* Dec 15: calmer home page: the service icons replace the banner's tab row */
.sg-dock ~ .hs .hs-tabs,.sg-home ~ .hs .hs-tabs{display:none!important}
/* Dec 15: financing band, compact calculator */
.fin-band .fin-h,.fin-band .fin-h *{color:#fff!important;-webkit-text-fill-color:#fff!important}
.fin-band .fin-calc{max-width:420px;width:100%;padding:20px 22px 16px!important;border-radius:20px!important;justify-self:end}
.fin-band .fin-calc-sub,.fin-band .fin-chips,.fin-band .fin-out{display:none!important}
.fin-band .fin-calc-h h3{font-size:17px!important}.fin-band .fin-calc-h img{height:20px!important;width:auto!important}
.fin-band .fin-amt{margin:12px 0 8px!important;min-height:0!important}.fin-band .fin-amt input{font-size:24px!important;height:48px!important;padding-top:0!important;padding-bottom:0!important}
.fin-band .fin-range{margin:6px 0 12px!important}
.fin-band .fx-terms{padding:3px!important;margin-bottom:10px!important}.fin-band .fx-terms button{height:36px!important;min-height:0!important;font-size:13px!important}
.fin-band .fx-res{padding:14px 16px!important;border-radius:16px!important;gap:14px!important}.fin-band .fx-big b{font-size:32px!important;line-height:1!important}.fin-band .fx-big b span{font-size:14px!important}
.fin-band .fx-rows div{font-size:12.5px!important}
.fin-band .fx-zero{margin:10px 0 0!important;padding:8px 12px!important;font-size:12.5px!important;min-height:0!important}
.fin-band .fin-note{font-size:11px!important;line-height:1.4!important;margin-top:10px!important;opacity:.8}
/* Dec 16: financing band made much smaller (desktop and phones): no bullet list, no interest table, short notes */
.fin-band ul,.fin-band .fx-rows,.fin-band .fin-fine,.fin-band .fin-wait{display:none!important}
.fin-band .fin-h{font-size:clamp(26px,3.2vw,40px)!important;line-height:1.08!important;margin:6px 0 10px!important}
.fin-band .fin-btn{margin-top:6px!important}
.fin-band .fx-res{padding:12px 14px!important}.fin-band .fx-big b{font-size:28px!important}
@media (min-width:901px){.fin-band{padding-top:36px!important;padding-bottom:36px!important}.fin-band .fin-calc{max-width:380px}}
@media (max-width:900px){.fin-band{padding-top:28px!important;padding-bottom:28px!important}
 .fin-band .fin-calc{max-width:none!important;justify-self:stretch!important;padding:16px!important;margin-top:14px!important}
 .fin-band .fin-amt input{font-size:20px!important;height:44px!important}
 .fin-band .fin-note,.fin-band .fin-range,.fin-band .fx-zero{display:none!important}
 .fin-band{padding-left:12px!important;padding-right:12px!important}.fin-band .fin-in{padding:26px 18px 18px!important;gap:0!important;border-radius:24px!important}
 .fin-band p{font-size:14px!important;line-height:1.45!important}
 .fin-band .fin-calc-h h3{font-size:15.5px!important}
 .fin-band{overflow:hidden!important;max-width:100vw!important}
 .fin-band .fin-in{display:block!important;width:auto!important;max-width:100%!important;grid-template-columns:minmax(0,1fr)!important;box-sizing:border-box!important}
 .fin-band .fin-in>*,.fin-band .fin-calc,.fin-band .fin-calc *{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
 .fin-band .fin-calc{width:100%!important;margin-left:0!important;margin-right:0!important}
 .fin-band .fin-amt input{width:100%!important}
 .fin-band .fx-terms{display:flex!important}.fin-band .fx-terms button{flex:1 1 0!important;padding:0 4px!important;white-space:nowrap}
 .fin-band .fin-h{font-size:28px!important}}
@media (min-width:1260px){.xp-nav-in{max-width:1280px!important}.nx-row{flex-wrap:nowrap!important;column-gap:2px!important}}
html[dir=rtl] .sg-b2b{right:auto;left:-6px}`;
    document.head.append(st);
  }
  const path = location.pathname, home = HOME_RE.test(path);
  const itemHtml = (s, hot) => `<span class="sg-ci${hot ? ' hot' : ''}">${sgSvg(s[1])}${s[0] === 'trade' ? `<em class="sg-b2b">${T('b2b')}</em>` : ''}</span><span>${s[3][L] || s[3][0]}</span>`;
  const href = s => B + '/' + s[2];
  // ---- phones: icons on the home page (before the banner)
  const hs = document.querySelector('#main .hs');
  if (home && hs && !document.querySelector('.sg-home')) {
    const sec = document.createElement('section'); sec.className = 'sg-home'; sec.setAttribute('data-no-translate', ''); sec.setAttribute('data-cms-skip', '');
    sec.innerHTML = `<h2><span>${T('need')}</span><button type="button" data-sg-open>${T('all')}</button></h2><div class="sg-grid">${SG_SVC.slice(0, 8).map((s, i) => `<a class="sg-it" href="${href(s)}">${itemHtml(s, i === 0)}</a>`).join('')}</div>`;
    hs.before(sec);
  }
  // ---- computers: icon row above the banner, with the menu's links in a small panel
  // Dec 16: the icon row above the banner is no longer built on computers (the mega menu does the same job)
  if (false && home && hs && !document.querySelector('.sg-dock')) {
    const pop = s => {
      if (!s[4]) return '';
      const links = [...document.querySelectorAll(`.nx-it[data-k="${s[4]}"] .nx-pin a[href]`)].filter(a => (a.textContent || '').trim()).slice(0, 5);
      if (!links.length) return '';
      return `<span class="sg-pop">${links.map(a => `<a href="${a.getAttribute('href')}">${(a.querySelector('b,strong') || a).textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}</a>`).join('')}<a class="go" href="${href(s)}">${T('seeAll')} →</a></span>`;
    };
    const d = document.createElement('section'); d.className = 'sg-dock'; d.setAttribute('data-no-translate', ''); d.setAttribute('data-cms-skip', '');
    d.innerHTML = `<div class="sg-dk">${SG_SVC.map((s, i) => `<span class="sg-wrapit" data-k="${s[0]}"><a class="sg-it" href="${href(s)}">${itemHtml(s, i === 0)}</a>${pop(s)}</span>`).join('')}</div>`;
    hs.before(d);
  }
  // the menu builds its panels a moment later: add a dock panel once its links exist
  document.querySelectorAll('.sg-wrapit').forEach(w => {
    if (w.querySelector('.sg-pop')) return;
    const s = SG_SVC.find(x => x[0] === w.dataset.k); if (!s || !s[4]) return;
    const links = [...document.querySelectorAll(`.nx-it[data-k="${s[4]}"] .nx-pin a[href]`)].filter(a => (a.textContent || '').trim()).slice(0, 5);
    if (links.length) w.insertAdjacentHTML('beforeend', `<span class="sg-pop">${links.map(a => `<a href="${a.getAttribute('href')}">${(a.querySelector('b,strong') || a).textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}</a>`).join('')}<a class="go" href="${href(s)}">${T('seeAll')} →</a></span>`);
  });
  // ---- computers: round icon in each top menu item (all pages); the current section is red
  document.querySelectorAll('.nx-it').forEach(it => {
    const k = it.dataset.k, btn = it.querySelector('.nx-btn,.nx-a,:scope > a'); if (!btn || !SG_NAV_ICON[k]) return;
    if (!btn.querySelector('.sg-ni')) btn.insertAdjacentHTML('afterbegin', `<i class="sg-ni">${sgSvg(SG_NAV_ICON[k])}</i>`);
    const on = !home && !!SG_NAV_ON[k] && SG_NAV_ON[k].test(path.replace(/^\/satin(?:\/(?:fa|fr|es))?/, ''));
    if (it.classList.contains('sg-on') !== !!on) it.classList.toggle('sg-on', !!on);
  });
  // ---- phones: bottom bar + services sheet (all pages except checkout and the studios, which have their own bars)
  try { sgMega(L, B); } catch (e) { /* the menu keeps working without the mega panel */ }
  try { sgPPF(L); } catch (e) { }
  try { sgFreeDesign(L); } catch (e) { }
  try { sgEstCards(); } catch (e) { }
  const skip = /\/(?:checkout|design-studio|cart)\//.test(path) || /^\/(?:checkout|studio|admin|invoice|pay|esign)\//.test(path);
  // Dec 16: the site's own bottom bar (.xp-tabs: Home · Categories · Search · Cart) stays; our extra bar is not built any more
  const oldBar = document.querySelector('.sg-tabs'); if (oldBar) { oldBar.remove(); document.body.classList.remove('sg-has-tabs'); }
  if (skip) return;
  // services sheet (built once)
  if (!document.querySelector('.sg-sheet')) {
    const sh = document.createElement('div'); sh.className = 'sg-sheet'; sh.setAttribute('data-no-translate', ''); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', T('all'));
    const LG = [['', 'English'], ['fr', 'Français'], ['es', 'Español'], ['fa', 'فارسی']], rest = location.pathname.replace(/^\/satin(?:\/(?:fa|fr|es))?/, '') || '/';
    sh.innerHTML = `<div class="bg" data-sg-close></div><div class="pn"><div class="sg-shd"><b>${T('browse')}</b><button type="button" class="rb" data-sg-search aria-label="${T('find')}">${sgSvg('search')}</button><button type="button" class="rb" data-sg-close aria-label="${T('close')}">×</button></div>
<div class="sg-acc"><a href="${B}/account/">${sgSvg('user')}<span>${T('acct')}</span></a><label>${sgSvg('globe')}<select aria-label="Language">${LG.map((l, i) => `<option value="/satin${l[0] ? '/' + l[0] : ''}${rest}"${i === L ? ' selected' : ''}>${l[1]}</option>`).join('')}</select></label></div>
<div class="sg-mbox"></div>
<h3 class="sg-h">${T('tools')}</h3><div class="sg-tools">
<a class="sg-tool" href="${B}/vehicle-wraps/estimator/">${sgSvg('calc')}${T('price')}</a><a class="sg-tool" href="${B}/design-studio/">${sgSvg('pen')}${T('studio')}</a>
<a class="sg-tool" href="${B}/design-studio/3d/">${sgSvg('cube')}${T('s3d')}</a><a class="sg-tool" href="https://wa.me/19059626222" target="_blank" rel="noopener">${sgSvg('wa')}${T('wa')}</a></div>
<h3 class="sg-h">${T('more')}</h3><div class="sg-links">
<a href="${B}/account/">${sgSvg('user')}<span>${T('acct')}</span><i>›</i></a><a href="${B}/portfolio/">${sgSvg('work')}<span>${SG_SVC[8][3][L] || SG_SVC[8][3][0]}</span><i>›</i></a>
<a href="${B}/contact/">${sgSvg('phone')}<span>${T('contact')}</span><i>›</i></a><button type="button" data-sg-full>${sgSvg('grid')}<span>${T('full')}</span><i>›</i></button></div>
<button type="button" data-sg-open hidden></button></div>`;
    document.body.append(sh);
    const close = () => { sh.classList.remove('open'); document.documentElement.classList.remove('sg-lock'); };
    sh.addEventListener('click', e => { if (e.target.closest('[data-sg-close]') || e.target.closest('a')) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', e => { if (e.target.closest('[data-sg-open]')) { sh.classList.add('open'); document.documentElement.classList.add('sg-lock'); } });
    let bypass = false;
    document.addEventListener('click', e => {
      if (!matchMedia('(max-width:900px)').matches) return;
      const t = e.target.closest('.xp-tabs [data-t="cats"], header [data-burger]');
      if (!t || bypass) return;
      e.preventDefault(); e.stopImmediatePropagation();
      sh.querySelector('[data-sg-open]').click();
    }, true);
    sh.querySelector('.sg-acc select').addEventListener('change', e => { location.href = e.target.value; });
    sh.addEventListener('click', e => {
      if (e.target.closest('[data-sg-search]')) { close(); const b = document.querySelector('.xp-tabs [data-t="search"], header .sx-search, header [data-search], header button[aria-label*="earch"]'); if (b) b.click(); return; }
      if (e.target.closest('[data-sg-full]')) { close(); const b = document.querySelector('header [data-burger]'); if (b) { bypass = true; b.click(); bypass = false; } }
    });
  }
  try { sgMega(L, B); } catch (e) { }
}

// Mega menu (Dec 16 2026): one big panel for every service, opened from the top menu on computers and from "Services" on phones.
//  * Left: every category with its round icon and how many items it has; a Products / By industry switch on top.
//  * Right: the category's pages as cards (product photo when the shop has one, otherwise the category icon).
//  * The pages come from the existing menu panels (.nx-it .nx-pin a), so the menu stays the single source of links and labels.
Object.assign(SG_ICONS, {
  tool: '<path d="M19.5 5.5a6 6 0 0 0-7.3 7.6L4.5 20.8a2.5 2.5 0 0 0 3.5 3.5l7.7-7.7a6 6 0 0 0 7.6-7.3l-3.8 3.8-3.4-.6-.6-3.4z"/><path class="a" d="M7 22.2l.01.01"/>',
  food: '<path d="M9 4v8a3 3 0 0 0 6 0V4M12 4v24"/><path class="a" d="M22 28V4c-2.8 1.6-4 4.6-4 8.5V17h4"/>',
  house: '<path d="M4 15L16 5l12 10"/><path d="M7.5 12.5V27h17V12.5"/><rect class="a" x="13" y="18" width="6" height="9"/>',
  store: '<path d="M5 11l2-6h18l2 6"/><path d="M5 11h22a3.7 3.7 0 0 1-7.3 0 3.7 3.7 0 0 1-7.4 0A3.7 3.7 0 0 1 5 11z"/><path d="M7 15v12h18V15"/><path class="a" d="M13 27v-6h6v6"/>',
  star: '<path d="M16 4l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L16 22.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z"/><path class="a" d="M16 12v5"/>',
  truck: '<path d="M3.5 8h15v13h-15zM18.5 13h5.5l4.5 4.5V21h-10"/><circle cx="9" cy="23" r="2.5"/><circle cx="23.5" cy="23" r="2.5"/><path class="a" d="M7 12.5h7"/>'
});
const MG_T = {
  prod: ['Products', 'Produits', 'Productos', 'محصولات'], ind: ['By industry', 'Par secteur', 'Por sector', 'بر اساس صنف'],
  shop: ['Shop by category', 'Par catégorie', 'Por categoría', 'دسته‌بندی‌ها'], who: ['Who is it for?', 'Pour qui ?', '¿Para quién?', 'برای چه کسب‌وکاری؟'],
  items: ['items', 'articles', 'artículos', 'مورد'], order: ['Order online', 'Commander', 'Pedir en línea', 'سفارش آنلاین'],
  quote: ['Get a price', 'Obtenir un prix', 'Pedir precio', 'استعلام قیمت'], open: ['Open page', 'Ouvrir', 'Abrir', 'باز کردن صفحه'],
  back: ['Back', 'Retour', 'Atrás', 'بازگشت'], browse: ['Browse products', 'Parcourir les produits', 'Ver productos', 'مرور محصولات'], shopall: ['Shop all', 'Tout voir :', 'Ver todo:', 'همه‌ی'], ppftint: ['PPF & window tint', 'PPF et teintage', 'PPF y polarizado', 'PPF و تینت شیشه'], web: ['Web, video & more', 'Web, vidéo et plus', 'Web, video y más', 'وب، فیلم و بیشتر']
};
// [category key, icon, menu item with its pages, index in SG_SVC for the label and link]
const MG_CATS = [['wrap', 'car', 'wrap', 0], ['ppf', 'ppf', '', 1], ['color', 'color', '', 2], ['print', 'print', 'print', 3], ['apparel', 'shirt', 'apparel', 4],
  ['walls', 'window', 'walls', 5], ['web', 'web', 'more', 6], ['work', 'work', '', 8], ['trade', 'trade', 'trade', 9]];
// industries: pages (under /satin/, without language) taken from the menu; any page the menu does not have is left out
const MG_IND = [
  ['trades', 'tool', ['Contractors & trades', 'Entrepreneurs', 'Contratistas', 'پیمانکار و خدمات فنی'], ['vehicle-wraps/commercial/vans/', 'vehicle-wraps/lettering/', 'apparel/workwear/', 'print-shop/offset/business-cards/', 'print-shop/large-format/yard-signs/', 'print-shop/large-format/car-magnets/', 'print-shop/offset/door-hangers/']],
  ['food', 'food', ['Restaurants & food', 'Restaurants', 'Restaurantes', 'رستوران و غذا'], ['window-graphics/window-decals/', 'print-shop/offset/flyers/', 'print-shop/large-format/a-frame-signs/', 'print-shop/labels/roll-labels/', 'apparel/t-shirts/', 'apparel/hats/', 'print-shop/labels/die-cut-stickers/']],
  ['realty', 'house', ['Real estate', 'Immobilier', 'Bienes raíces', 'املاک'], ['print-shop/large-format/yard-signs/', 'print-shop/offset/business-cards/', 'print-shop/offset/postcards/', 'print-shop/offset/door-hangers/', 'print-shop/offset/brochures/', 'print-shop/large-format/car-magnets/']],
  ['retail', 'store', ['Retail & offices', 'Commerces et bureaux', 'Tiendas y oficinas', 'فروشگاه و دفتر'], ['window-graphics/full-window-graphics/', 'window-graphics/frosted-vinyl/', 'wallpaper/custom/', 'wallpaper/office/', 'print-shop/large-format/vinyl-banners/', 'print-shop/large-format/roll-up-banner/', 'print-shop/labels/sticker-sheets/']],
  ['events', 'star', ['Events & promotions', 'Événements', 'Eventos', 'رویداد و تبلیغات'], ['print-shop/large-format/roll-up-banner/', 'print-shop/large-format/flags/', 'print-shop/large-format/vinyl-banners/', 'apparel/t-shirts/', 'apparel/hoodies/', 'print-shop/labels/die-cut-stickers/']],
  ['fleet', 'truck', ['Fleets & logistics', 'Flottes', 'Flotas', 'ناوگان و حمل‌ونقل'], ['vehicle-wraps/commercial/box-trucks/', 'vehicle-wraps/commercial/trailers/', 'vehicle-wraps/commercial/pickups/', 'vehicle-wraps/commercial/fleet-programs/', 'vehicle-wraps/lettering/', 'apparel/workwear/']]
];
// photos for menu pages that have no shop photo (made for the menu, Dec 16 2026): page under /satin/ → /satin/img/mega/mg-<name>.webp
const MG_IMG = { 'vehicle-wraps/estimator/sedan/': 'sedan', 'vehicle-wraps/estimator/suv/': 'suv', 'vehicle-wraps/estimator/pickup-truck/': 'pickup',
  'vehicle-wraps/estimator/minivan/': 'minivan', 'vehicle-wraps/estimator/cargo-van/': 'cargo-van', 'vehicle-wraps/estimator/transit-van/': 'transit-van',
  'vehicle-wraps/estimator/sprinter-van/': 'sprinter-van', 'vehicle-wraps/estimator/box-truck/': 'box-truck', 'vehicle-wraps/estimator/trailer/': 'trailer',
  'vehicle-wraps/estimator/bus/': 'bus', 'vehicle-wraps/commercial/vans/': 'sprinter-van', 'vehicle-wraps/commercial/pickups/': 'pickup',
  'vehicle-wraps/commercial/box-trucks/': 'box-truck', 'vehicle-wraps/commercial/trailers/': 'trailer', 'vehicle-wraps/commercial/buses/': 'bus',
  'vehicle-wraps/commercial/fleet-programs/': 'fleet', 'vehicle-wraps/lettering/': 'lettering', 'vehicle-wraps/color-change/': 'color-change',
  'vehicle-wraps/paint-protection-film/': 'ppf', 'window-tint/vehicle/': 'tint', 'vehicle-wraps/visualizer/': 'visualizer', 'design-studio/': 'designer',
  'portfolio/': 'portfolio', 'print-shop/large-format/car-magnets/': 'car-magnets', 'apparel/t-shirts/': 't-shirts', 'apparel/hoodies/': 'hoodies',
  'apparel/sweatshirts/': 'sweatshirts', 'apparel/hats/': 'hats', 'apparel/workwear/': 'workwear', 'window-tint/commercial/': 'commercial-tint',
  'wallpaper/custom/': 'wallpaper-custom', 'wallpaper/': 'wallpaper', 'website-design/': 'web', 'social-media-services/': 'social',
  'videography/': 'video', 'contact/': 'contact', 'auto-detailing/': 'detailing' };
const SGPPF_MENU = [
  ['vehicle-wraps/paint-protection-film/', ['Paint protection film', 'Film de protection', 'Film de protección', 'فیلم محافظ رنگ (PPF)'], '/satin/img/mega/mg-ppf.webp'],
  ['vehicle-wraps/paint-protection-film/estimator/', ['PPF price estimator', 'Estimateur de prix PPF', 'Estimador de precio PPF', 'محاسبه‌گر قیمت PPF'], '/satin/img/ppf/ppf-cov-1.webp'],
  ['window-tint/vehicle/', ['Window tint price estimator', 'Estimateur de prix teintage', 'Estimador de precio polarizado', 'محاسبه‌گر قیمت تینت'], '/satin/img/mega/mg-tint.webp']];
const MG_CAT_IMG = { ppf: 'ppf', color: 'color-change', work: 'portfolio' };
const MGF_IMG = { 'vehicle-wraps/commercial/': 'fleet', 'vehicle-wraps/': 'transit-van', 'print-shop/offset/business-cards/': 'business-cards', 'print-shop/offset/flyers/': 'flyers', 'print-shop/offset/postcards/': 'postcards',
  'print-shop/offset/brochures/': 'brochures', 'print-shop/offset/door-hangers/': 'door-hangers', 'print-shop/large-format/vinyl-banners/': 'vinyl-banners',
  'print-shop/large-format/roll-up-banner/': 'roll-up-banner', 'print-shop/large-format/yard-signs/': 'yard-signs', 'print-shop/large-format/a-frame-signs/': 'a-frame-signs',
  'print-shop/large-format/flags/': 'flags', 'print-shop/labels/die-cut-stickers/': 'die-cut-stickers', 'print-shop/labels/roll-labels/': 'roll-labels', 'print-shop/labels/sticker-sheets/': 'die-cut-stickers' };
const sgfOn = () => document.documentElement.classList.contains('sg-forest');
const mgPic = n => n ? (sgfOn() ? '/satin/img/mega-f/mg-' : '/satin/img/mega/mg-') + n + '.webp' : '';
const mgRel = h => { try { return new URL(h, location.href).pathname.replace(/^\/satin(?:\/(?:fa|fr|es))?\//, '').replace(/\/?$/, '/'); } catch (e) { return ''; } };
const mgEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let mgImgs = null, mgImgsLoading = false;
function mgLoadImgs(done) {
  if (mgImgs || mgImgsLoading) return; mgImgsLoading = true;
  fetch('/api/products').then(r => r.json()).then(j => {
    const m = {}; (j.products || []).forEach(p => { if (p.path && p.images && p.images[0]) m[mgRel(p.path)] = p.images[0]; }); mgImgs = m; done();
  }).catch(() => { mgImgs = {}; });
}
// pages of one menu item: [{h, t, img}], without the "All …" / "See all" links
function mgItems(navKey, rootRel) {
  const seen = {}, out = [];
  document.querySelectorAll(`.nx-it[data-k="${navKey}"] .nx-pin a[href]`).forEach(a => {
    const h = a.getAttribute('href'), rel = mgRel(h), img = a.querySelector('img');
    if (seen[rel]) { if (img && !seen[rel].img) seen[rel].img = img.getAttribute('src'); return; }
    let t = '';
    for (const n of a.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { t = n.textContent.trim(); break; }
    if (!t) { const leaf = [...a.querySelectorAll('*')].filter(e => !e.children.length).map(e => e.textContent.trim()).filter(x => x && !/^(soon|new|b2b|bientôt|nouveau|pronto|nuevo|به‌زودی|جدید)$/i.test(x)); t = leaf.sort((x, y) => y.length - x.length)[0] || ''; if (leaf.length > 1) t = leaf.find(x => x.length > 3 && x.length < 40) || t; }
    t = t.replace(/\s+/g, ' ').trim();
    if (!t || rel === rootRel || /^(all |see all|tous|toutes|tout voir|todos|todo|ver todo|همه|مشاهده)/i.test(t)) return;
    const soon = /soon|bientôt|pronto|به‌زودی/i.test(a.textContent) && !/^soon/i.test(t);
    const it = { h, t: t.slice(0, 42), img: img ? img.getAttribute('src') : '', rel, soon }; seen[rel] = it; out.push(it);
  });
  return out;
}
function sgMega(L, B) {
  const T = k => MG_T[k][L] || MG_T[k][0], ST = k => SG_T[k][L] || SG_T[k][0];
  const svc = i => SG_SVC[i], label = c => c[0] === 'web' ? T('web') : c[0] === 'ppf' ? T('ppftint') : (svc(c[3])[3][L] || svc(c[3])[3][0]), root = c => B + '/' + svc(c[3])[2];
  const nav = document.querySelector('header .xp-nav'), row = document.querySelector('.nx-row');
  if (!document.getElementById('sg-mega-css')) {
    const st = document.createElement('style'); st.id = 'sg-mega-css';
    st.textContent = `
.sg-mg svg,.sg-allbtn svg,.sg-mc svg{fill:none;stroke:#111318;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.sg-mg .a,.sg-mc .a{stroke:var(--accent,#ED1C24)}
.sg-mseg{display:flex;background:#eceef1;border-radius:999px;padding:3px;margin-bottom:12px}
.sg-mseg button{flex:1;border:0;background:none;font:inherit;font-size:12.5px;font-weight:800;padding:8px 0;border-radius:999px;color:#6b7280;cursor:pointer}
.sg-mseg button.on{background:#fff;color:#111318;box-shadow:0 2px 6px -3px rgb(0 0 0/30%)}
.sg-cards{display:grid;gap:12px}
.sg-card{display:flex;flex-direction:column;border:1px solid #e8e9ec;border-radius:16px;overflow:hidden;background:#fff;text-decoration:none!important;color:#111318!important;transition:box-shadow .2s,transform .2s,border-color .2s}
.sg-card:hover{border-color:transparent;box-shadow:0 16px 30px -18px rgb(17 19 24/45%);transform:translateY(-2px)}
.sg-card .ph{height:104px;display:grid;place-items:center;background:linear-gradient(145deg,#f4f5f7,#e8eaee);overflow:hidden;position:relative}
.sg-card .ph img{width:100%;height:100%;object-fit:cover}
.sg-card .ph svg{width:40px;height:40px;opacity:.85}
.sg-card b{display:block;font-size:13.5px;font-weight:800;padding:10px 12px 2px;line-height:1.25}
.sg-card small{display:block;font-size:11.5px;color:var(--accent,#ED1C24);font-weight:800;padding:0 12px 11px}
.sg-card .tag{position:absolute;top:8px;left:8px;background:#111318;color:#fff;font-size:9.5px;font-weight:800;padding:3px 8px;border-radius:999px;font-style:normal}
.sg-cat{display:flex;align-items:center;gap:11px;width:100%;padding:8px 10px;border:0;background:none;border-radius:14px;margin-bottom:2px;font:inherit;text-align:start;color:#111318;cursor:pointer;text-decoration:none!important}
.sg-cat .ic{flex:none;width:38px;height:38px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 1px 0 rgb(0 0 0/5%)}
.sg-cat .ic svg{width:19px;height:19px}
.sg-cat b{display:block;font-size:13.5px;font-weight:800}.sg-cat small{display:block;font-size:11.5px;color:#6b7280;font-weight:600}
.sg-cat .ch{margin-inline-start:auto;color:#b0b4bb;font-size:16px}
html[dir=rtl] .sg-cat .ch{transform:scaleX(-1)}
.sg-cat.on{background:#fff;box-shadow:inset 3px 0 0 var(--accent,#ED1C24),0 6px 16px -12px rgb(0 0 0/40%)}
html[dir=rtl] .sg-cat.on{box-shadow:inset -3px 0 0 var(--accent,#ED1C24),0 6px 16px -12px rgb(0 0 0/40%)}
.sg-cat.on .ic{background:var(--accent,#ED1C24)}.sg-cat.on .ic svg,.sg-cat.on .ic .a{stroke:#fff}
.sg-empty{display:flex;align-items:center;gap:18px;padding:26px;border-radius:18px;background:linear-gradient(145deg,#f4f5f7,#e8eaee)}
.sg-empty .pic{width:260px;height:170px;object-fit:cover;border-radius:14px;flex:none}.sg-empty .pic+.ic{display:none}
.sg-empty .ic{width:72px;height:72px;border-radius:50%;background:#fff;display:grid;place-items:center}.sg-empty .ic svg{width:34px;height:34px}
.sg-empty a{display:inline-flex;margin-top:10px;height:40px;align-items:center;padding:0 18px;border-radius:999px;background:var(--accent,#ED1C24);color:#fff!important;font-weight:800;text-decoration:none!important}
@media (min-width:901px){
 header .xp-nav{background:#111318!important;position:relative}
 header .xp-nav .nx-panel{display:none!important}
 header .xp-nav .nx-btn,header .xp-nav .nx-btn *{color:#d6d8dd!important}
 header .xp-nav .nx-btn{border-radius:10px!important;background:none!important}
 header .xp-nav .nx-it:hover .nx-btn,header .xp-nav .nx-it.sg-hov .nx-btn{background:rgb(255 255 255/8%)!important}
 header .xp-nav .nx-it:hover .nx-btn,header .xp-nav .nx-it:hover .nx-btn *,header .xp-nav .nx-it.sg-hov .nx-btn *{color:#fff!important}
 header .xp-nav .nx-btn .sg-ni{background:rgb(255 255 255/9%)!important}
 header .xp-nav .nx-btn .sg-ni svg{stroke:#e6e7ea}
 header .xp-nav .nx-btn .sg-ni .a{stroke:#ff5a60}
 header .xp-nav .nx-it.sg-on .nx-btn{background:#fff!important}
 header .xp-nav .nx-it.sg-on .nx-btn,header .xp-nav .nx-it.sg-on .nx-btn *{color:#111318!important}
 header .xp-nav .nx-it.sg-on .sg-ni{background:var(--accent,#ED1C24)!important}
 header .xp-nav .nx-it.sg-on .sg-ni svg,header .xp-nav .nx-it.sg-on .sg-ni .a{stroke:#fff}
 header .xp-nav .nx-it.cur .nx-btn::after{display:none!important}
 .sg-allbtn{flex:none;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 15px;margin-inline-end:8px;border:0;border-radius:10px;background:var(--accent,#ED1C24);color:#fff;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer;white-space:nowrap;align-self:center}
 .sg-allbtn svg{width:17px;height:17px;stroke:#fff}
 .sg-mg{position:absolute;left:0;right:0;top:100%;z-index:80;padding:0 20px;display:none;pointer-events:none}
 .sg-mg .in{pointer-events:auto}
 .sg-mg.open{display:block}
 .sg-mg .in{max-width:1240px;margin:0 auto;background:#fff;border-radius:0 0 22px 22px;box-shadow:0 40px 70px -30px rgb(17 19 24/55%);display:grid;grid-template-columns:268px 1fr;overflow:hidden;max-height:calc(100vh - 150px)}
 .sg-mg .side{background:#f7f8fa;border-inline-end:1px solid #e8e9ec;padding:16px 12px;overflow:auto}
 .sg-mg .lab{font-size:11px;font-weight:800;letter-spacing:.1em;color:#6b7280;margin:4px 8px 8px;text-transform:uppercase}
 .sg-mg .main{padding:18px 22px 22px;overflow:auto}
 .sg-mg .mt{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:14px}
 .sg-mg .mt small{font-size:11.5px;color:#6b7280;font-weight:700}.sg-mg .mt h3{font-size:22px;font-weight:800;margin:2px 0 0;color:#111318}
 .sg-mg .mt a{font-size:13px;font-weight:800;color:var(--accent,#ED1C24)!important;text-decoration:none!important;white-space:nowrap}
 .sg-mg .sg-cards{grid-template-columns:repeat(auto-fill,minmax(168px,1fr))}
 .sg-mdim{position:fixed;inset:0;background:rgb(17 19 24/35%);z-index:49;display:none}
 .sg-mdim.open{display:block}
}
@media (min-width:1260px){.sg-mg .sg-cards{grid-template-columns:repeat(5,1fr)}}
@media (max-width:900px){
 .sg-sheet .sg-mseg{margin:0 2px 12px}
 .sg-mc{display:flex;align-items:center;gap:12px;width:100%;background:#fff;border:0;border-radius:18px;padding:10px 12px;margin-bottom:8px;box-shadow:0 6px 16px -14px rgb(0 0 0/45%);font:inherit;text-align:start;color:#111318!important;text-decoration:none!important;cursor:pointer}
 .sg-mc .ic{flex:none;width:46px;height:46px;border-radius:50%;background:#f4f5f7;display:grid;place-items:center}.sg-mc .ic svg{width:23px;height:23px}
 .sg-mc.hot .ic{background:var(--accent,#ED1C24)}.sg-mc.hot .ic svg,.sg-mc.hot .ic .a{stroke:#fff}
 .sg-mc b{display:block;font-size:14.5px;font-weight:800}.sg-mc small{display:block;font-size:12px;color:#6b7280;font-weight:600}
 .sg-mc .ch{margin-inline-start:auto;color:#b0b4bb;font-size:18px}
 html[dir=rtl] .sg-mc .ch{transform:scaleX(-1)}
 .sg-sheet .sg-cards{grid-template-columns:1fr 1fr;gap:10px}
 .sg-sheet .sg-card .ph{height:104px}
 .sg-mback{display:inline-flex;align-items:center;gap:6px;border:0;background:#fff;border-radius:999px;height:36px;padding:0 14px;font:inherit;font-size:13px;font-weight:800;color:#111318;margin-bottom:10px;cursor:pointer}
 .sg-sheet .sg-mall{display:block;text-align:center;margin-top:12px;height:44px;line-height:44px;border-radius:14px;background:var(--accent,#ED1C24);color:#fff!important;font-weight:800;text-decoration:none!important}
 .sg-sheet .sg-mtitle{font-size:18px;font-weight:800;margin:0 2px 10px;color:#111318}
}`;
    document.head.append(st);
  }
  // shared builders
  const cats = () => {
    const out = MG_CATS.map(c => ({ c, items: c[2] ? mgItems(c[2], c[0] === 'web' ? '' : mgRel(root(c))) : [] }));
    const ppf = out.find(x => x.c[0] === 'ppf');
    if (ppf && !ppf.items.length) ppf.items = SGPPF_MENU.map(([rel, t, img]) => ({ h: B + '/' + rel, t: t[L] || t[0], img, rel, soon: false }));
    const web = out.find(x => x.c[0] === 'web'), wrap = out.find(x => x.c[0] === 'wrap');
    if (web) {
      const det = web.items.filter(it => it.rel === 'auto-detailing/');
      web.items = web.items.filter(it => it.rel !== 'auto-detailing/' && it.rel !== 'contact/');
      if (wrap) det.forEach(it => { if (!wrap.items.find(x => x.rel === it.rel)) wrap.items.push(it); });
    }
    return out;
  };
  const card = (it, ic) => {
    const src = (sgfOn() && (MGF_IMG[it.rel] || MG_IMG[it.rel]) ? mgPic(MGF_IMG[it.rel] || MG_IMG[it.rel]) : '') || it.img || (mgImgs && mgImgs[it.rel]) || mgPic(MG_IMG[it.rel]);
    const sub = (mgImgs && mgImgs[it.rel]) ? T('order') : T('quote');
    return `<a class="sg-card" href="${mgEsc(it.h)}"><span class="ph">${src ? `<img src="${mgEsc(src)}" alt="" loading="lazy" draggable="false">` : sgSvg(ic)}${it.soon ? '<em class="tag">Soon</em>' : ''}</span><b>${mgEsc(it.t)}</b><small>${sub} →</small></a>`;
  };
  const indItems = ind => {
    const all = {}; MG_CATS.forEach(c => { if (c[2]) mgItems(c[2], '').forEach(it => { if (!all[it.rel]) all[it.rel] = { it, ic: c[1] }; }); });
    return ind[3].map(r => all[r]).filter(Boolean);
  };
  const count = n => n ? `${n} ${T('items')}` : T('open');
  // ---- computers
  if (nav && row) {
    if (!row.querySelector('.sg-allbtn')) {
      row.insertAdjacentHTML('afterbegin', `<button type="button" class="sg-allbtn" aria-haspopup="true" aria-expanded="false">${sgSvg('grid')}${ST('all')}</button>`);
    }
    let mg = nav.querySelector('.sg-mg');
    if (!mg) {
      mg = document.createElement('div'); mg.className = 'sg-mg'; mg.setAttribute('data-no-translate', ''); mg.setAttribute('data-cms-skip', '');
      mg.innerHTML = '<div class="in"><div class="side"></div><div class="main"></div></div>';
      nav.append(mg);
      const dim = document.createElement('div'); dim.className = 'sg-mdim'; document.body.append(dim);
      let mode = 'prod', sel = 'wrap', timer = 0;
      const draw = () => {
        const side = mg.querySelector('.side'), main = mg.querySelector('.main');
        const seg = `<div class="sg-mseg"><button type="button" data-m="prod" class="${mode === 'prod' ? 'on' : ''}">${T('prod')}</button><button type="button" data-m="ind" class="${mode === 'ind' ? 'on' : ''}">${T('ind')}</button></div>`;
        if (mode === 'prod') {
          const cs = cats(); if (!cs.find(x => x.c[0] === sel)) sel = 'wrap';
          side.innerHTML = seg + `<div class="lab">${T('shop')}</div>` + cs.map(({ c, items }) => `<a class="sg-cat${c[0] === sel ? ' on' : ''}" data-c="${c[0]}" href="${root(c)}"><span class="ic">${sgSvg(c[1])}</span><span><b>${mgEsc(label(c))}</b><small>${count(items.length)}</small></span><span class="ch">›</span></a>`).join('');
          const cur = cs.find(x => x.c[0] === sel), c = cur.c;
          main.innerHTML = `<div class="mt"><div><small>${T('prod')}</small><h3>${mgEsc(label(c))}</h3></div><a href="${root(c)}">${ST('seeAll')} →</a></div>` +
            (cur.items.length ? `<div class="sg-cards">${cur.items.slice(0, 15).map(it => card(it, c[1])).join('')}</div>`
              : `<div class="sg-empty">${MG_CAT_IMG[c[0]] ? `<img class="pic" src="${mgPic(MG_CAT_IMG[c[0]])}" alt="" draggable="false">` : ''}<span class="ic">${sgSvg(c[1])}</span><div><h3 style="margin:0;font-size:20px">${mgEsc(label(c))}</h3><a href="${root(c)}">${T('open')} →</a></div></div>`);
        } else {
          if (!MG_IND.find(x => x[0] === sel)) sel = MG_IND[0][0];
          side.innerHTML = seg + `<div class="lab">${T('who')}</div>` + MG_IND.map(d => `<button type="button" class="sg-cat${d[0] === sel ? ' on' : ''}" data-c="${d[0]}"><span class="ic">${sgSvg(d[1])}</span><span><b>${mgEsc(d[2][L] || d[2][0])}</b><small>${count(indItems(d).length)}</small></span><span class="ch">›</span></button>`).join('');
          const d = MG_IND.find(x => x[0] === sel);
          main.innerHTML = `<div class="mt"><div><small>${T('ind')}</small><h3>${mgEsc(d[2][L] || d[2][0])}</h3></div></div><div class="sg-cards">${indItems(d).map(x => card(x.it, x.ic)).join('')}</div>`;
        }
      };
      const btn = row.querySelector('.sg-allbtn');
      const open = k => {
        clearTimeout(timer); timer = 0;
        if (k) { mode = 'prod'; sel = k; }
        mgLoadImgs(() => mg.classList.contains('open') && draw());
        draw(); mg.classList.add('open'); dim.classList.add('open');
        const b = row.querySelector('.sg-allbtn'); if (b) b.setAttribute('aria-expanded', 'true');
      };
      const close = () => {
        mg.classList.remove('open'); dim.classList.remove('open');
        document.querySelectorAll('.nx-it.sg-hov').forEach(x => x.classList.remove('sg-hov'));
        const b = row.querySelector('.sg-allbtn'); if (b) b.setAttribute('aria-expanded', 'false');
      };
      const later = () => { clearTimeout(timer); timer = setTimeout(() => { timer = 0; close(); }, 220); };
      const wide = () => matchMedia('(min-width:901px)').matches;
      const keyOf = it => { const c = MG_CATS.find(x => x[2] && x[2] === it.dataset.k); return c ? c[0] : (it.dataset.k === 'ppf' ? 'ppf' : ''); };
      nav.addEventListener('mouseover', e => {
        if (!wide()) return;
        const b = e.target.closest('.sg-allbtn'); if (b) { if (!mg.classList.contains('open')) open(''); return; }
        const it = e.target.closest('.nx-it');
        if (it) {
          const k = keyOf(it);
          document.querySelectorAll('.nx-it.sg-hov').forEach(x => x !== it && x.classList.remove('sg-hov'));
          if (k) { it.classList.add('sg-hov'); open(k); } else later();
          return;
        }
        if (e.target.closest('.sg-mg')) { clearTimeout(timer); timer = 0; const c = e.target.closest('.sg-cat'); if (c && c.dataset.c !== sel) { sel = c.dataset.c; draw(); } }
      });
      nav.addEventListener('mouseleave', () => { if (wide()) later(); });
      nav.addEventListener('click', e => {
        const b = e.target.closest('.sg-allbtn'); if (b) { e.preventDefault(); mg.classList.contains('open') ? close() : open(''); return; }
        const m = e.target.closest('.sg-mseg button'); if (m) { e.preventDefault(); mode = m.dataset.m; sel = ''; draw(); return; }
        const c = e.target.closest('button.sg-cat'); if (c) { sel = c.dataset.c; draw(); }
      });
      nav.addEventListener('focusin', e => { if (!wide()) return; const it = e.target.closest('.nx-it'); if (it && keyOf(it)) open(keyOf(it)); });
      dim.addEventListener('mouseenter', later); dim.addEventListener('click', close);
      // close when the pointer or a click goes anywhere outside the menu bar and the panel
      document.addEventListener('pointermove', e => { if (mg.classList.contains('open') && !e.target.closest('header .xp-nav .nx-row, .sg-mg .in')) { if (!timer) later(); } else if (e.target.closest('header .xp-nav .nx-row, .sg-mg .in')) { clearTimeout(timer); timer = 0; } }, { passive: true });
      document.addEventListener('click', e => { if (mg.classList.contains('open') && !e.target.closest('header .xp-nav .nx-row, .sg-mg .in')) close(); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && mg.classList.contains('open')) { close(); const b = row.querySelector('.sg-allbtn'); if (b) b.focus(); } });
    }
  }
  // ---- phones: the menu panel (SinaLite style): category chips → the category's pages as rows with a photo
  const sh = document.querySelector('.sg-sheet');
  if (sh && !sh.dataset.mg) {
    sh.dataset.mg = '1';
    let box = sh.querySelector('.sg-mbox');
    if (!box) { box = document.createElement('div'); box.className = 'sg-mbox'; const g = sh.querySelector('.pn > .sg-grid'); if (g) g.replaceWith(box); else sh.querySelector('.pn').append(box); }
    let mode = 'prod', sel = '';
    const thumb = (it, ic) => { const src = (sgfOn() && (MGF_IMG[it.rel] || MG_IMG[it.rel]) ? mgPic(MGF_IMG[it.rel] || MG_IMG[it.rel]) : '') || it.img || (mgImgs && mgImgs[it.rel]) || mgPic(MG_IMG[it.rel]); return src ? `<img src="${mgEsc(src)}" alt="" loading="lazy" draggable="false">` : sgSvg(ic); };
    const draw = () => {
      const list = mode === 'prod'
        ? cats().map(({ c, items }) => ({ k: c[0], ic: c[1], name: label(c), items: items.map(it => ({ it, ic: c[1] })), root: root(c), pic: mgPic(MG_CAT_IMG[c[0]]) }))
        : MG_IND.map(d => ({ k: d[0], ic: d[1], name: d[2][L] || d[2][0], items: indItems(d), root: '' }));
      if (!list.find(x => x.k === sel)) { const cur = list.find(x => x.root && SG_NAV_ON[x.k] && SG_NAV_ON[x.k].test(location.pathname.replace(/^\/satin(?:\/(?:fa|fr|es))?/, ''))); sel = (cur || list[0]).k; }
      const cur = list.find(x => x.k === sel);
      const seg = `<div class="sg-mseg"><button type="button" data-m="prod" class="${mode === 'prod' ? 'on' : ''}">${T('prod')}</button><button type="button" data-m="ind" class="${mode === 'ind' ? 'on' : ''}">${T('ind')}</button></div>`;
      const chips = `<div class="sg-chips">${list.map(x => `<button type="button" class="sg-chip${x.k === sel ? ' on' : ''}" data-c="${x.k}">${mgEsc(x.name)}</button>`).join('')}</div>`;
      const first = cur.items[0];
      const headPic = cur.pic ? `<img src="${cur.pic}" alt="">` : first ? thumb(first.it, first.ic) : sgSvg(cur.ic);
      const head = `<div class="sg-chd"><span class="th">${headPic}</span><div><b>${mgEsc(cur.name)}</b><small>${cur.items.length ? `${cur.items.length} ${T('items')}` : ''}</small></div></div>${cur.root ? `<a class="sg-shopall" href="${cur.root}">${T('shopall')} ${mgEsc(cur.name)} →</a>` : ''}`;
      const rows = cur.items.length
        ? `<div class="sg-rows">${cur.items.map(({ it, ic }) => `<a class="sg-row" href="${mgEsc(it.h)}"><span class="th">${thumb(it, ic)}</span><span class="tx"><b>${mgEsc(it.t)}</b><small>${(mgImgs && mgImgs[it.rel]) ? T('order') : T('quote')}</small></span><i>›</i></a>`).join('')}</div>`
        : `<a class="sg-row big" href="${cur.root}"><span class="tx"><b>${T('open')} →</b></span></a>`;
      box.innerHTML = seg + chips + head + rows;
      const on = box.querySelector('.sg-chip.on'); if (on) { const cs = box.querySelector('.sg-chips'); cs.scrollLeft = on.offsetLeft - 14; }
    };
    box.addEventListener('click', e => {
      const m = e.target.closest('.sg-mseg button'); if (m) { mode = m.dataset.m; sel = ''; draw(); return; }
      const c = e.target.closest('.sg-chip'); if (c) { sel = c.dataset.c; draw(); }
    });
    document.addEventListener('click', e => { if (e.target.closest('[data-sg-open]')) { sel = ''; mode = 'prod'; draw(); mgLoadImgs(() => sh.classList.contains('open') && draw()); } });
    draw();
  }
  // ---- phones: a "Browse products" bar under the header search replaces the old row of menu pills
  const hdr = document.querySelector('header.hdr');
  if (hdr && !hdr.querySelector('.sg-browse')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sg-browse'; b.setAttribute('data-sg-open', ''); b.setAttribute('data-no-translate', '');
    b.innerHTML = `<span class="ic">${sgSvg('grid')}</span><span>${T('browse')}</span><i>⌄</i>`;
    const m = hdr.querySelector('nav.nx-m'); if (m) m.after(b); else hdr.append(b);
  }

}

// PPF price estimator (Dec 22 2026): the PPF page's own price form (rule "ppf": vehicle × coverage × film × finish + extras)
// becomes "PPF price estimator", moves up under the coverage list, and gets a top-view car that shows the protected panels.
const SGPPF_T = { h: ['PPF price estimator', 'Estimateur de prix PPF', 'Estimador de precio PPF', 'محاسبه‌گر قیمت PPF'],
  cap: ['Highlighted: panels covered with film', 'En couleur : panneaux protégés', 'Resaltado: paneles con film', 'رنگی: قسمت‌هایی که فیلم می‌خورند'] };
// panels of the top-view car (front at the top); [id, svg element, painted?]
const SGPPF_PANELS = [
  ['bumperF', '<path d="M52 14Q100 4 148 14L156 44H44Z"/>'], ['lights', '<rect x="50" y="36" width="24" height="9" rx="4"/><rect x="126" y="36" width="24" height="9" rx="4"/>'],
  ['hoodP', '<path d="M48 46H152L152 82H48Z"/>'], ['hoodR', '<path d="M48 82H152L150 136H50Z"/>'],
  ['fenderP', '<path d="M34 50L46 46V82H32Z"/><path d="M166 50L154 46V82H168Z"/>'], ['fenderR', '<path d="M32 82H46V136H32Z"/><path d="M168 82H154V136H168Z"/>'],
  ['mirrors', '<ellipse cx="22" cy="150" rx="9" ry="6"/><ellipse cx="178" cy="150" rx="9" ry="6"/>'],
  ['pillars', '<path d="M50 138L44 138L50 178L56 178Z"/><path d="M150 138L156 138L150 178L144 178Z"/>'],
  ['roofEdge', '<path d="M56 178H144V190H56Z"/>'], ['roof', '<path d="M56 190H144V256H56Z"/>'],
  ['doors', '<path d="M32 138H46V262H32Z"/><path d="M168 138H154V262H168Z"/>'],
  ['rockers', '<path d="M26 146H31V276H26Z"/><path d="M174 146H169V276H174Z"/>'],
  ['arches', '<path d="M32 262H46V292H32Z"/><path d="M168 262H154V292H168Z"/>'], ['quarters', '<path d="M32 292H46V350H34Z"/><path d="M168 292H154V350H166Z"/>'],
  ['trunk', '<path d="M52 290H148L150 350H50Z"/>'], ['bumperR', '<path d="M44 352H156L150 384Q100 394 50 384Z"/>']];
const SGPPF_COVER = [['bumperF', 'lights', 'hoodP', 'fenderP', 'mirrors'], ['bumperF', 'lights', 'hoodP', 'hoodR', 'fenderP', 'fenderR', 'mirrors'],
  ['bumperF', 'lights', 'hoodP', 'hoodR', 'fenderP', 'fenderR', 'mirrors', 'pillars', 'roofEdge', 'rockers', 'arches'], SGPPF_PANELS.map(p => p[0])];
// Wrap estimator index (Dec 2026): Forest shows the full green/cream vehicle photos, and every card's "From $…" is worked out from the live price rule.
const SGEST_PIC = { sedan: 'sedan', suv: 'suv', pickup: 'pickup', minivan: 'minivan', transit: 'transit-van', sprinter: 'sprinter-van', promaster: 'cargo-van', box: 'box-truck', trailer: 'trailer', bus: 'bus' };
function sgEstCards() {
  if (!/\/vehicle-wraps\/estimator\/?$/.test(location.pathname)) return;
  const pics = () => {
    if (!document.documentElement.classList.contains('sg-forest')) return;
    document.querySelectorAll('#main .art.photo img').forEach(i => {
      const m = /est-([a-z]+)-wrap\.webp/.exec(i.getAttribute('src') || ''); if (!m || !SGEST_PIC[m[1]]) return;
      i.src = '/satin/img/mega-f/mg-' + SGEST_PIC[m[1]] + '.webp'; i.removeAttribute('srcset'); i.closest('.art').classList.add('sg-estpic');
    });
  };
  if (!document.getElementById('sg-est-css')) { const st = document.createElement('style'); st.id = 'sg-est-css'; st.textContent = '.art.photo.sg-estpic{background:#f1ece1!important}.art.photo.sg-estpic img{object-fit:contain!important;object-position:center!important;padding:6px 0}'; document.head.appendChild(st); }
  let done = false;
  const prices = async () => {
    if (done) return; const cards = [...document.querySelectorAll('#main a.card[href*="/vehicle-wraps/estimator/"]')]; if (!cards.length) return; done = true;
    let prods = []; try { prods = (await (await fetch('/api/products')).json()).products || []; } catch (e) { return; }
    for (const a of cards) {
      const path = new URL(a.href, location.href).pathname.replace(/\/(fr|es|fa)\//, '/').replace(/\/$/, '');
      const p = prods.find(x => (x.path || '').replace(/\/$/, '') === path); if (!p || !p.ruleId) continue;
      try {
        const j = await (await fetch('/api/rules?id=' + encodeURIComponent(p.ruleId))).json(); const r = j.rule || j, c = r.constants || {};
        let v = Number(c.base) || 0; if (!v) continue;
        for (const f of r.fields || []) { const k = f.key || f.id || ''; if (!f.options || /coverage/.test(k)) continue; v *= Math.min(...f.options.map(o => Number(o.value) || 1)); }
        v = Math.round(v * (Number(c.fullWrapFactor) || 1) / 10) * 10;
        const el = a.querySelector('.price'); if (el && v > 0) el.textContent = el.textContent.replace(/\$[\d,]+/, '$' + v.toLocaleString('en-CA'));
      } catch (e) {}
    }
  };
  const run = () => { pics(); prices(); };
  run(); new MutationObserver(run).observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
}

// Vehicle wrap estimators (Dec 2026): design is free — a badge next to the price, with a small terms line.
function sgFreeDesign(L) {
  if (!/\/vehicle-wraps\/estimator\/[a-z0-9-]+\/?$/.test(location.pathname)) return;
  const T = { en: ['Design is included in this price', 'Terms and conditions may apply'], fr: ['Le design est inclus dans ce prix', 'Des conditions peuvent s’appliquer'],
    es: ['El diseño está incluido en este precio', 'Pueden aplicarse términos y condiciones'], fa: ['هزینه‌ی طراحی در این قیمت لحاظ شده است', 'شرایط و ضوابط ممکن است اعمال شود'] }[L] || null;
  const t = T || ['Design is included in this price', 'Terms and conditions may apply'];
  if (!document.getElementById('sg-fd-css')) { const st = document.createElement('style'); st.id = 'sg-fd-css'; st.textContent = `.sg-fd{display:flex;gap:10px;align-items:flex-start;margin:12px 0;padding:12px 14px;border-radius:14px;background:#e7eee0;border:1px solid #cddcc4;color:#1f3424}
.sg-fd i{flex:none;width:26px;height:26px;border-radius:50%;background:#2f4a35;color:#eee7d6;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:14px}
.sg-fd b{display:block;font-size:14.5px;font-weight:800;line-height:1.3}.sg-fd small{display:block;margin-top:3px;font-size:11.5px;opacity:.7}`; document.head.appendChild(st); }
  const put = () => {
    const sec = document.querySelector('#main .rule-cfg'); if (!sec || sec.querySelector('.sg-fd')) return;
    const btn = [...sec.querySelectorAll('.btn.block')].find(b => !b.closest('details')); if (!btn) return;
    const d = document.createElement('div'); d.className = 'sg-fd'; d.innerHTML = '<i>✓</i><span><b>' + t[0] + '</b><small>* ' + t[1] + '</small></span>';
    btn.parentNode.insertBefore(d, btn);
    sec.querySelectorAll('label').forEach(l => { if (/^\s*(design|طراحی)/i.test(l.textContent) && l.querySelector('input[type=checkbox]') && !l.closest('.sg-fd')) l.style.display = 'none'; });
  };
  put(); new MutationObserver(put).observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
}

function sgPPF(L) {
  const B = '/satin' + (L ? '/' + ['', 'fr', 'es', 'fa'][L] : ''), EST = B + '/vehicle-wraps/paint-protection-film/estimator/';
  const CALC = ['Calculate estimate', 'Calculer un prix', 'Calcular precio', 'محاسبه‌ی قیمت'][L] || 'Calculate estimate';
  // the "Two ways to cover it" cards: "See plans" → "Calculate estimate" on the estimator, with that coverage picked
  if (/\/paint-protection-film\/?$/.test(location.pathname)) document.querySelectorAll('#main a[href*="/paint-protection-film/partial"], #main a[href*="/paint-protection-film/full"]').forEach(a => {
    if (a.dataset.sgEst || a.closest('.sg-mg,.sg-sheet,header,footer')) return;
    a.dataset.sgEst = '1'; const kind = /\/full/.test(a.getAttribute('href')) ? 'full' : 'partial';
    a.setAttribute('href', EST + '?cov=' + kind);
    const t = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (t) t.textContent = CALC + ' '; else if (!a.querySelector('svg')) a.textContent = CALC;
  });
  // the PPF page (information) and the old package pages: no price form there, a button to the estimator instead
  const info = location.pathname.match(/\/paint-protection-film\/(?:(partial|full)\/?)?$/);
  if (info) {
    document.documentElement.classList.add('sg-ppf-sub');
    if (!document.getElementById('sg-ppfgo-css')) { const st = document.createElement('style'); st.id = 'sg-ppfgo-css'; st.textContent = `html.sg-ppf-sub #main .rule-cfg{display:none!important}.sg-ppfgo{display:flex;flex-direction:column;gap:6px;max-width:720px;margin:24px auto;padding:22px 24px;border-radius:20px;background:#111318;color:#fff!important;text-decoration:none!important}.sg-ppfgo b{font-size:22px;font-weight:800}.sg-ppfgo span{opacity:.8;font-weight:600}.sg-ppfgo em{font-style:normal;align-self:flex-start;margin-top:8px;background:#ED1C24;padding:10px 18px;border-radius:999px;font-weight:800}.sg-ppfgo-wrap{padding:0 16px}`; document.head.append(st); }
    if (!document.querySelector('.sg-ppfgo')) {
      const f = document.querySelector('#main .rule-cfg');
      const two = document.querySelector('#main a[data-sg-est]'); const after = f || (two && two.closest('section'));
      if (after) {
        const a = document.createElement('a'); a.className = 'sg-ppfgo'; a.href = EST + (info[1] ? '?cov=' + info[1] : ''); a.setAttribute('data-no-translate', '');
        a.innerHTML = `<b>${SGPPF_T.h[L] || SGPPF_T.h[0]}</b><span>${['See your price for your vehicle, film and finish right away.', 'Voyez votre prix selon le véhicule, le film et la finition.', 'Ve tu precio según vehículo, film y acabado.', 'قیمت را بر اساس ماشین، فیلم و فینیش همان لحظه ببینید.'][L]}</span><em>${CALC} →</em>`;
        if (f) f.after(a); else { const w = document.createElement('div'); w.className = 'sg-ppfgo-wrap'; w.append(a); after.after(w); }
      }
    }
    return;
  }
  const onEst = /\/paint-protection-film\/estimator\/?$/.test(location.pathname);
  if (!/^\/satin(?:\/(?:fa|fr|es))?\/vehicle-wraps\/paint-protection-film(?:\/estimator)?\/?$/.test(location.pathname)) return;
  const cov = document.querySelector('#main .rule-cfg input[data-rf="coverage"]'); if (!cov) return;
  const sec = cov.closest('section'), cfg = cov.closest('.rule-cfg'); if (!sec || !cfg) return;
  if (!document.getElementById('sg-ppf-css')) {
    const st = document.createElement('style'); st.id = 'sg-ppf-css';
    st.textContent = `.sg-ppfcar{display:flex;align-items:center;gap:18px;background:#f4f5f7;border-radius:18px;padding:14px 18px;margin:4px 0 16px}
.sg-ppfcar .ph{position:relative;flex:0 0 46%;aspect-ratio:3/2;border-radius:14px;overflow:hidden;background:#fff}
.sg-ppfcar .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .3s}
.sg-ppfcar .ph img.on{opacity:1}
.sg-ppfcar b{display:block;font-size:17px;font-weight:800;color:#111318;margin-bottom:4px}
.sg-ppfcar p{margin:0 0 8px;font-size:13.5px;line-height:1.45;color:#4b5563;font-weight:600}
.sg-ppfcar small{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#6b7280}
.sg-ppfcar small i{width:12px;height:12px;border-radius:3px;background:#7ED321}
@media(max-width:560px){.sg-ppfcar{flex-direction:column;align-items:stretch;gap:10px;padding:10px}.sg-ppfcar .ph{flex:none;width:100%}}`;
    document.head.append(st);
  }
  if (onEst && !document.body.dataset.sgPpfEst) {
    // the estimator page: hero + estimator + questions only
    document.body.dataset.sgPpfEst = '1';
    const h1 = document.querySelector('#main .phero h1, #main h1'); if (h1) h1.textContent = SGPPF_T.h[L] || SGPPF_T.h[0];
    const lead = h1 && h1.parentElement.querySelector('p'); if (lead) lead.textContent = ['Pick your vehicle, coverage and film to see your PPF price right away.', 'Choisissez votre véhicule, la couverture et le film pour voir votre prix.', 'Elige tu vehículo, la cobertura y el film para ver tu precio.', 'نوع ماشین، پوشش و فیلم را انتخاب کنید تا قیمت را همان لحظه ببینید.'][L];
    document.title = (SGPPF_T.h[L] || SGPPF_T.h[0]) + ' | Satin Graphic';
    document.querySelectorAll('#main section.sec').forEach(x => { if (x !== sec && !x.contains(sec) && !/Questions|questions|Preguntas|سؤال/.test(x.querySelector('h2')?.textContent || '')) x.style.display = 'none'; });
    const ps = document.querySelector('#main .ppf-scroll'); if (ps) ps.style.display = 'none';
  }
  if (onEst && !sec.dataset.sgPpfPick) {
    sec.dataset.sgPpfPick = '1';
    const want = new URLSearchParams(location.search).get('cov'), ix = { partial: 0, front: 1, full: 2 }[want];
    const r = ix != null && cfg.querySelector(`input[data-rf="coverage"][data-option-index="${ix}"]`);
    if (r && !r.checked) setTimeout(() => r.click(), 60);
  }
  if (!sec.dataset.sgPpf) {
    sec.dataset.sgPpf = '1'; sec.id = 'ppf-estimator';
    const h = cfg.querySelector('h2'); if (h) h.textContent = SGPPF_T.h[L] || SGPPF_T.h[0];
    // move it under the coverage list
    const list = [...document.querySelectorAll('#main section.sec')].find(s => s !== sec && s.querySelectorAll('h3,strong,b').length > 2 && /Choose how much|protéger|proteger|محافظت/i.test(s.textContent));
    if (list && list.nextElementSibling !== sec) list.after(sec);
  }
  const fields = cfg.querySelector('.rule-fields');
  if (fields && !cfg.querySelector('.sg-ppfcar')) {
    const fig = document.createElement('div'); fig.className = 'sg-ppfcar'; fig.setAttribute('data-no-translate', '');
    fig.innerHTML = `<span class="ph">${[0, 1, 2].map(i => `<img src="/satin/img/ppf/ppf-cov-${i}.webp" alt="" data-i="${i}" loading="lazy" draggable="false">`).join('')}</span><div><b></b><p></p><small><i></i>${SGPPF_T.cap[L] || SGPPF_T.cap[0]}</small></div>`;
    fields.before(fig);
  }
  const fig = cfg.querySelector('.sg-ppfcar'); if (!fig) return;
  const c = cfg.querySelector('input[data-rf="coverage"]:checked'), idx = c ? +c.dataset.optionIndex || 0 : 1;
  const fin = cfg.querySelector('input[data-rf="finish"]:checked'), fl = fin ? (fin.closest('label')?.textContent || '').toLowerCase() : '';
  const finKey = /matte|mat\b|مات/.test(fl) ? 'matte' : /colou?r|couleur|rang|رنگی/.test(fl) ? 'colour' : 'gloss';
  if (fig.dataset.fin !== finKey) fig.dataset.fin = finKey;
  const want = SGPPF_COVER[Math.min(idx, 3)] || [];
  void want; const ci = String(Math.min(idx, 2)); fig.querySelectorAll('.ph img').forEach(im => { const on = im.dataset.i === ci; if (im.classList.contains('on') !== on) im.classList.toggle('on', on); });
  const lab = c ? (c.closest('label')?.querySelector('strong')?.textContent || '') : '', help = c ? (c.closest('label')?.querySelector('small,span:not(.product-option-content)')?.textContent || '') : '';
  const b = fig.querySelector('b'), p = fig.querySelector('p');
  if (b.textContent !== lab) b.textContent = lab;
  const desc = ['The front third of the hood and front fenders, mirror caps', 'Front bumper, full hood, full fenders, mirrors, headlights', 'Every painted panel of the vehicle'][Math.min(idx, 2)];
  if (p.textContent !== desc) p.textContent = desc;
  const fullBody = idx >= 2, EXTRAS = ['doorcups', 'edges', 'rockers', 'ledge', 'pillars'];
  cfg.querySelectorAll('input[type=checkbox][data-rf]').forEach(i => {
    if (!EXTRAS.includes(i.dataset.rf)) return; const lb = i.closest('label'); if (!lb) return;
    if (lb.classList.contains('sg-inc') !== fullBody) lb.classList.toggle('sg-inc', fullBody);
    if (!lb.querySelector('.sg-incb')) lb.insertAdjacentHTML('beforeend', `<em class="sg-incb">${['Included', 'Inclus', 'Incluido', 'شامل است'][L] || 'Included'}</em>`);
  });
  if (!document.getElementById('sg-inc-css')) { const st = document.createElement('style'); st.id = 'sg-inc-css'; st.textContent = `.sg-incb{display:none;font-style:normal;font-size:11px;font-weight:800;color:#2e7d32;background:#e8f5e9;border-radius:999px;padding:2px 8px;margin-inline-start:6px}label.sg-inc .sg-incb{display:inline-block}label.sg-inc{opacity:.85}`; document.head.append(st); }
  if (!cfg.dataset.sgPpfL) { cfg.dataset.sgPpfL = '1'; const again = () => { sgPPF(L); setTimeout(() => sgPPF(L), 120); }; cfg.addEventListener('change', again); cfg.addEventListener('click', again); }
  // Affirm: monthly payments for the current estimate (total with HST)
  const sum = cfg.querySelector('.rule-summary') || sec.querySelector('.rule-summary'); if (!sum) return;
  const money = t => { const m = String(t || '').replace(/[,\s]/g, '').match(/\$?(\d+(?:\.\d+)?)/); return m ? +m[1] : 0; };
  let total = 0;
  const lab2 = [...sum.querySelectorAll('span,dt,th')].find(e => /^(estimated total|total)$/i.test(e.textContent.trim()));
  if (lab2 && lab2.nextElementSibling) total = money(lab2.nextElementSibling.textContent);
  if (!total) { const big = sum.querySelector('b,.product-order-total'); const n = big ? money(big.textContent) : 0; total = n ? Math.round(n * 113) / 100 : 0; }
  let box = sum.querySelector('.sg-aff');
  if (!box) {
    box = document.createElement('div'); box.className = 'sg-aff'; box.setAttribute('data-no-translate', ''); box.dataset.term = '12';
    box.innerHTML = `<div class="hd"><b>${['Pay over time with Affirm', 'Payez en plusieurs fois avec Affirm', 'Paga a plazos con Affirm', 'پرداخت قسطی با Affirm'][L] || 'Pay over time with Affirm'}</b></div><div class="tm">${[6, 12, 24].map(n => `<button type="button" data-n="${n}"${n === 12 ? ' class="on"' : ''}>${n} ${['months', 'mois', 'meses', 'ماه'][L] || 'months'}</button>`).join('')}</div><div class="mo"></div><p class="nt"></p>`;
    box.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; box.dataset.term = b.dataset.n; box.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); sgPPF(L); });
    if (!document.getElementById('sg-aff-css')) { const st = document.createElement('style'); st.id = 'sg-aff-css'; st.textContent = `.sg-aff{margin:12px 0;padding:14px;border-radius:16px;background:linear-gradient(135deg,#161a42,#2c2f8c);color:#fff}
.sg-aff .hd b{font-size:14px;font-weight:800}.sg-aff .tm{display:flex;gap:6px;margin:10px 0}
.sg-aff .tm button{flex:1;height:34px;border:1px solid rgb(255 255 255/25%);border-radius:999px;background:none;color:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.sg-aff .tm button.on{background:#fff;color:#161a42;border-color:#fff}
.sg-aff .mo{font-size:26px;font-weight:800;letter-spacing:-.01em}.sg-aff .mo small{font-size:13px;opacity:.75;font-weight:700}
.sg-aff .nt{margin:6px 0 0;font-size:11.5px;line-height:1.4;opacity:.8}`; document.head.append(st); }
  }
  // place it right above the main buttons (Add to cart / Get exact quote), never inside the notes panel
  const main = [...sum.querySelectorAll('.btn.block, button.btn')].find(x => !x.closest('details'));
  if (box.closest('details') || !box.parentElement) { if (main) main.before(box); else sum.append(box); }
  box.hidden = !total;
  const n = +box.dataset.term || 12, mo = total ? Math.ceil(total / n * 100) / 100 : 0;
  const fmt = x => '$' + x.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const moHtml = n === 24 ? `${fmt(mo)}<small>/mo + interest</small>` : `${fmt(mo)}<small>/mo · 0% APR</small>`;
  const nt = n === 24 ? 'Interest rate on 24-month plans is set by Affirm when you apply. Checking eligibility won’t affect your credit score.' : '0% APR on 6 and 12-month plans, if eligible. Checking eligibility won’t affect your credit score. Choose Affirm at checkout.';
  const mEl = box.querySelector('.mo'), nEl = box.querySelector('.nt');
  if (mEl.innerHTML !== moHtml) mEl.innerHTML = moHtml;
  if (nEl.textContent !== nt) nEl.textContent = nt;
}