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
  const after = document.querySelector('#main .hhero'); // order: 3D hero → "What will your wrap cost?" → "See your vehicle wrapped"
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
  if (seen.has(el)) return; seen.add(el);
  const m = el.textContent.match(/^([^\d]*)([\d,.]+)(.*)$/); if (!m) return;
  const end = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length; if (!isFinite(end)) return;
  const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect(); const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = m[1] + v.toLocaleString('en-CA', {minimumFractionDigits: dec, maximumFractionDigits: dec}) + m[3]; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); });
  o.observe(el);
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
.ice-tools-g a{position:relative;display:flex;flex-direction:column;gap:6px;padding:20px 18px 44px;border-radius:18px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec);color:var(--ink,#14202c);text-decoration:none;box-shadow:var(--shadow);transition:transform .25s,box-shadow .25s,border-color .25s}
.ice-tools-g a:hover{transform:translateY(-3px);box-shadow:var(--shadow-lg);border-color:var(--accent,#d71f3a)}
.ice-tools-ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:var(--accent-soft,#fdecee);color:var(--accent,#d71f3a);margin-bottom:6px}
.ice-tools-g b{font-size:16px}.ice-tools-g small{font-size:13px;line-height:1.45;color:var(--mut,#667385)}
.ice-tools-g em{position:absolute;left:18px;bottom:14px;font-style:normal;font-weight:700;color:var(--accent,#d71f3a)}
[dir=rtl] .ice-tools-g em{left:auto;right:18px;transform:scaleX(-1)}
@media(max-width:1100px){.ice-tools-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:720px){.ice-tools-g{grid-template-columns:1fr;gap:10px}.ice-tools-g a{display:grid;grid-template-columns:44px 1fr auto;grid-template-rows:auto auto;column-gap:14px;row-gap:2px;padding:14px 16px;align-items:center}
 .ice-tools-ic{grid-row:1/3;margin:0}.ice-tools-g em{position:static;grid-row:1/3;grid-column:3}}
.ice-ftools{border-bottom:1px solid rgba(127,127,127,.25);padding:14px 0;margin-bottom:8px}
.ice-ftools .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
.ice-ftools b{font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-inline-end:6px}
.ice-ftools a{font-size:13.5px;font-weight:600;padding:7px 13px;border-radius:999px;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.3);color:inherit;text-decoration:none}
.ice-ftools a:hover{border-color:var(--accent,#d71f3a);color:var(--accent,#d71f3a)}`;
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
.ice-ftpl-g a{display:flex;gap:16px;align-items:center;padding:16px;border-radius:18px;background:var(--card,#fff);border:1px solid var(--line,#dfe5ec);color:var(--ink,#14202c);text-decoration:none;box-shadow:var(--shadow);transition:transform .25s,border-color .25s}
.ice-ftpl-g a:hover{transform:translateY(-3px);border-color:var(--accent,#d71f3a)}
.ice-ftpl-g svg{flex:none;width:34px;height:88px}.ice-ftpl-g b{display:block;font-size:16px}.ice-ftpl-g small{display:block;color:var(--mut,#667385);margin:2px 0 8px}
.ice-ftpl-g em{font-style:normal;font-weight:700;font-size:13px;color:var(--accent,#d71f3a)}
.ice-ftpl ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px;padding:0;margin:0 0 16px;list-style:none}
.ice-ftpl li{position:relative;padding-inline-start:22px;font-size:14.5px}.ice-ftpl li:before{content:"";position:absolute;inset-inline-start:0;top:.45em;width:10px;height:10px;border-radius:50%;background:var(--accent,#d71f3a)}
@media(max-width:760px){.ice-ftpl-g,.ice-ftpl ul{grid-template-columns:1fr}}`; document.head.append(st); }
}
const FLAG_SVG = '<svg viewBox="0 0 34 88" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 86V4" stroke-linecap="round"/><path d="M5 4c14 0 24 10 24 28v40H5" fill="var(--accent-soft,#fdecee)" stroke="var(--accent,#d71f3a)"/></svg>';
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
.ice-tpl-steps i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--accent,#d71f3a);color:#fff;font-style:normal;font-weight:700;margin-bottom:10px}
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
const FLAGP = (x = 46, top = 10, h = 96) => `<path d="M${x} ${top + h}V${top}" stroke-width="3"/><path d="M${x} ${top}c26 0 40 16 40 44v${h - 54}H${x}" fill="var(--accent-soft,#fdecee)" stroke="var(--accent,#d71f3a)"/>`;
const ART = {
  spike: fsvg(`${FLAGP()}<path d="M46 106v18l-4 6M46 124l4 6"/><path d="M14 124h92" stroke-dasharray="3 5"/>`),
  cross: fsvg(`${FLAGP()}<path d="M46 106v14M20 126l26-6 26 6M30 132l16-12 16 12"/>`),
  both: fsvg(`${FLAGP(40)}<path d="M40 106v14M18 126l22-6 22 6"/><path d="M92 92v26l-3 5M92 118l3 5" stroke="var(--accent,#d71f3a)"/>`),
  flag: fsvg(`<path d="M40 14c32 0 48 18 48 50v62H40Z" fill="var(--accent-soft,#fdecee)" stroke="var(--accent,#d71f3a)"/><path d="M40 14v112" stroke-dasharray="4 5"/>`),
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
  if (!document.getElementById('ice-msearch-css')) { const st = document.createElement('style'); st.id = 'ice-msearch-css'; st.textContent = `.ice-msearch{display:none;align-items:center;justify-content:center;width:42px;height:42px;border:0;border-radius:12px;background:rgba(20,32,44,.06);color:var(--ink,#14202c);cursor:pointer;flex:none}
@media(max-width:960px){.ice-msearch{display:inline-flex}}`; document.head.append(st); }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ice-msearch'; b.setAttribute('aria-label', LANG === 'fa' ? 'جستجو' : LANG === 'fr' ? 'Rechercher' : LANG === 'es' ? 'Buscar' : 'Search');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  b.onclick = () => { if (window.satinOpenSearch) window.satinOpenSearch(); else (document.querySelector('.hdr .xp-search') || document.querySelector('.sx-hbtn'))?.click(); };
  right.prepend(b);
}
function run() { try { if (HOME_RE.test(location.pathname)) holdVideo(); heroUp(); placePicker(); promo(); apparel(); landing(); studio3d(); tools(); flagTemplates(); flagInfo(); templatesPage(); document.querySelectorAll('.ice-msearch').forEach(b => b.remove()); /* one search on phones: the search field in the header (the extra magnifier button was removed) */ motion(); parallax(); } catch (e) { console.warn('ice theme', e); } }
document.documentElement.classList.add('ice');
const onScroll = () => document.documentElement.classList.toggle('ice-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive: true}); onScroll();
run();
let q = 0; new MutationObserver(() => { if (q) return; q = setTimeout(() => { q = 0; run(); }, 120); }).observe(document.body, {childList: true, subtree: true});
addEventListener('popstate', () => setTimeout(run, 80));
