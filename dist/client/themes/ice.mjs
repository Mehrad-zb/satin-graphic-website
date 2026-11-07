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
  import('/satin/wrap3d/showcase3d.mjs?v=7').then(m => { m.mount(document.querySelector('#main .ice-vpick') || sec); }).catch(e => console.warn('home 3D', e));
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
  import('/satin/apparel/rack.mjs?v=8').then(m => m.mountRackPage(main)).catch(e => console.warn('apparel rack', e));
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
function run() { try { heroUp(); placePicker(); promo(); apparel(); landing(); studio3d(); motion(); parallax(); } catch (e) { console.warn('ice theme', e); } }
document.documentElement.classList.add('ice');
const onScroll = () => document.documentElement.classList.toggle('ice-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive: true}); onScroll();
run();
let q = 0; new MutationObserver(() => { if (q) return; q = setTimeout(() => { q = 0; run(); }, 120); }).observe(document.body, {childList: true, subtree: true});
addEventListener('popstate', () => setTimeout(run, 80));
