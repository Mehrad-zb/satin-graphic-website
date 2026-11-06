/* Landing heroes for the main service pages (print shop, colour change wraps, commercial wraps): giant type behind a cut-out
   picture, like the apparel page. Loaded by /themes/ice.mjs. Pictures: /satin/img/landing/<key>.webp (made with ChatGPT).
   variant light: ice / white background, pink + navy type; dark: black studio with glowing outlined words behind the car. */
const LANG = (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1] || 'en';
const PRE = LANG === 'en' ? '/satin' : '/satin/' + LANG;
const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const L = (en, fa, fr, es) => ({en, fa, fr, es}[LANG] || en);

export const PAGES = [
  {key: 'print', re: /^\/satin(?:\/(?:fa|fr|es))?\/print-shop\/?$/, variant: 'light',
    k: L('Print shop · Vaughan', 'چاپخانه · وان', 'Imprimerie · Vaughan', 'Imprenta · Vaughan'),
    a: L('Print', 'چاپی', 'Imprimez', 'Imprime'), b: L('that sells', 'که می‌فروشد', 'ce qui vend', 'lo que vende'),
    l: L('Cards · Flyers', 'کارت · تراکت', 'Cartes · Flyers', 'Tarjetas · Flyers'), r: L('Banners · Signs', 'بنر · تابلو', 'Bannières · Enseignes', 'Lonas · Letreros'),
    p: L('Business cards, flyers, brochures, banners, stickers and signs — designed with you or from your file, printed in our Vaughan shop and ready fast.', 'کارت ویزیت، تراکت، بروشور، بنر، استیکر و تابلو؛ با طراحی ما یا فایل شما، چاپ در کارگاه وان، تحویل سریع.', 'Cartes, flyers, brochures, bannières, autocollants et enseignes — conçus avec vous ou depuis votre fichier, imprimés à Vaughan.', 'Tarjetas, flyers, folletos, lonas, stickers y letreros — diseñados contigo o desde tu archivo, impresos en Vaughan.'),
    c1: [L('Design it now', 'همین حالا طراحی کنید', 'Créer maintenant', 'Diseñar ahora'), PRE + '/design-studio/'], c2: [L('See prices', 'دیدن قیمت‌ها', 'Voir les prix', 'Ver precios'), '#main section:nth-of-type(2)'],
    img: '/satin/img/landing/print.webp'},
  {key: 'color', re: /^\/satin(?:\/(?:fa|fr|es))?\/vehicle-wraps\/color-change\/?$/, variant: 'dark',
    k: L('Colour change wraps · Vaughan', 'تغییر رنگ خودرو · وان', 'Covering couleur · Vaughan', 'Cambio de color · Vaughan'),
    a: L('New colour', 'رنگ جدید', 'Nouvelle couleur', 'Nuevo color'), b: L('No paint', 'بدون رنگ', 'Sans peinture', 'Sin pintura'), glow: L('Colour', 'رنگ', 'Couleur', 'Color'),
    l: L('Satin · Gloss · Matte', 'ساتن · براق · مات', 'Satiné · Brillant · Mat', 'Satinado · Brillo · Mate'), r: L('3M · Avery · Inozetek', '3M · Avery · Inozetek', '3M · Avery · Inozetek', '3M · Avery · Inozetek'),
    p: L('Hundreds of premium films, installed by certified hands and fully removable. See your car in any colour in our 3D Studio first.', 'صدها فیلم ممتاز، نصب توسط متخصص و کاملاً قابل برداشت. اول ماشینتان را در استودیوی سه‌بعدی با هر رنگی ببینید.', 'Des centaines de films haut de gamme, posés par des pros, entièrement amovibles. Voyez votre voiture en 3D d’abord.', 'Cientos de vinilos premium, instalados por expertos y removibles. Mira tu auto en 3D primero.'),
    c1: [L('Try colours in 3D', 'رنگ‌ها را سه‌بعدی ببینید', 'Essayer en 3D', 'Probar en 3D'), PRE + '/design-studio/3d/?mode=color'], c2: [L('Get a quote', 'دریافت قیمت', 'Obtenir un prix', 'Pedir precio'), PRE + '/vehicle-wraps/estimator'],
    img: '/satin/img/landing/color.webp'},
  {key: 'commercial', re: /^\/satin(?:\/(?:fa|fr|es))?\/vehicle-wraps\/commercial\/?$/, variant: 'ice',
    k: L('Commercial & fleet wraps', 'روکش تجاری و ناوگان', 'Covering commercial & flottes', 'Rotulación comercial y flotas'),
    a: L('Your van', 'ون شما', 'Votre van', 'Tu furgoneta'), b: L('sells 24/7', 'شبانه‌روز می‌فروشد', 'vend 24/7', 'vende 24/7'),
    l: L('Free design', 'طراحی رایگان', 'Design gratuit', 'Diseño gratis'), r: L('Printed in-house', 'چاپ در کارگاه خودمان', 'Imprimé chez nous', 'Impreso aquí'),
    p: L('Vans, pickups, trucks and trailers wrapped with your brand. Design it on your exact vehicle in our Design Studio, approve the proof, and we print and install.', 'ون، پیکاپ، کامیون و تریلر با برند شما. روی همان ماشین در دیزاین استودیو طراحی کنید، تأیید کنید، ما چاپ و نصب می‌کنیم.', 'Vans, pick-up, camions et remorques à vos couleurs. Créez sur votre véhicule exact, approuvez, on imprime et pose.', 'Furgonetas, pickups, camiones y remolques con tu marca. Diseña sobre tu vehículo exacto, aprueba y lo instalamos.'),
    c1: [L('Design your vehicle', 'طراحی ماشین شما', 'Créer votre véhicule', 'Diseña tu vehículo'), PRE + '/design-studio/?product=vehicle-van'], c2: [L('See it in 3D', 'دیدن سه‌بعدی', 'Voir en 3D', 'Ver en 3D'), PRE + '/design-studio/3d/'],
    img: '/satin/img/landing/commercial.webp'},
  {key: 'wraps', re: /^\/satin(?:\/(?:fa|fr|es))?\/vehicle-wraps\/?$/, variant: 'light',
    k: L('Vehicle wraps · Vaughan', 'روکش خودرو · وان', 'Covering de véhicules · Vaughan', 'Rotulación de vehículos · Vaughan'),
    a: L('Wrap it', 'بپوشانید', 'Habillez-le', 'Envuélvelo'), b: L('Own the road', 'جاده مال شما', 'La route est à vous', 'Domina la calle'),
    l: L('Commercial · Colour', 'تجاری · تغییر رنگ', 'Commercial · Couleur', 'Comercial · Color'), r: L('PPF · Tint', 'PPF · دودی', 'PPF · Teintage', 'PPF · Polarizado'),
    p: L('Commercial fleet graphics, colour change wraps, paint protection film and window tint — designed, printed and installed in our Vaughan shop.', 'گرافیک ناوگان تجاری، تغییر رنگ، PPF و دودی شیشه؛ طراحی، چاپ و نصب در کارگاه وان.', 'Graphisme de flotte, covering couleur, PPF et teintage — conçus, imprimés et posés à Vaughan.', 'Gráficos de flota, cambio de color, PPF y polarizado — diseñados, impresos e instalados en Vaughan.'),
    c1: [L('See it in 3D', 'دیدن سه‌بعدی', 'Voir en 3D', 'Ver en 3D'), PRE + '/design-studio/3d/'], c2: [L('Price estimator', 'محاسبه‌ی قیمت', 'Estimateur', 'Calculadora'), PRE + '/vehicle-wraps/estimator'],
    img: '/satin/img/landing/wraps.webp'},
  {key: 'ppf', re: /^\/satin(?:\/(?:fa|fr|es))?\/vehicle-wraps\/paint-protection-film\/?$/, variant: 'dark',
    k: L('Paint protection film', 'فیلم محافظ رنگ (PPF)', 'Film de protection', 'Film de protección'),
    a: L('Invisible', 'نامرئی', 'Invisible', 'Invisible'), b: L('Armour', 'زره', 'Armure', 'Armadura'), glow: 'PPF',
    l: L('Self-healing', 'خودترمیم', 'Auto-cicatrisant', 'Autorreparable'), r: L('Gloss · Matte', 'براق · مات', 'Brillant · Mat', 'Brillo · Mate'),
    p: L('Clear, self-healing film that keeps stone chips, scratches and bugs off your paint. Full front, track pack or the whole car.', 'فیلم شفاف خودترمیم که رنگ را از سنگ‌ریزه، خط و خش و حشرات حفظ می‌کند.', 'Film transparent auto-cicatrisant contre gravillons, rayures et insectes.', 'Film transparente autorreparable contra piedras, rayones e insectos.'),
    c1: [L('Get a quote', 'دریافت قیمت', 'Obtenir un prix', 'Pedir precio'), PRE + '/vehicle-wraps/estimator'], c2: [L('Contact us', 'تماس', 'Nous joindre', 'Contacto'), PRE + '/contact/'],
    img: '/satin/img/landing/ppf.webp'},
  {key: 'tint', re: /^\/satin(?:\/(?:fa|fr|es))?\/window-tint(?:\/vehicle)?\/?$/, variant: 'dark',
    k: L('Window tint · Vaughan', 'دودی شیشه · وان', 'Teintage de vitres · Vaughan', 'Polarizado · Vaughan'),
    a: L('Cooler', 'خنک‌تر', 'Plus frais', 'Más fresco'), b: L('Darker', 'تیره‌تر', 'Plus sombre', 'Más oscuro'), glow: L('Tint', 'دودی', 'Teinte', 'Tinte'),
    l: L('Ceramic film', 'فیلم سرامیکی', 'Film céramique', 'Film cerámico'), r: L('99% UV', '۹۹٪ UV', '99 % UV', '99 % UV'),
    p: L('Ceramic and carbon window films for cars and buildings: less heat, less glare, more privacy.', 'فیلم‌های سرامیکی و کربنی برای خودرو و ساختمان: گرمای کمتر، خیرگی کمتر، حریم بیشتر.', 'Films céramiques et carbone : moins de chaleur, moins d’éblouissement, plus d’intimité.', 'Films cerámicos y de carbono: menos calor, menos reflejo, más privacidad.'),
    c1: [L('Get a quote', 'دریافت قیمت', 'Obtenir un prix', 'Pedir precio'), PRE + '/contact/'], c2: [L('Book a visit', 'رزرو', 'Réserver', 'Reservar'), PRE + '/contact/'],
    img: '/satin/img/landing/tint.webp'},
  {key: 'windows', re: /^\/satin(?:\/(?:fa|fr|es))?\/window-graphics\/?$/, variant: 'light',
    k: L('Window graphics', 'گرافیک ویترین', 'Graphiques de vitrine', 'Gráficos de vidriera'),
    a: L('Your window', 'ویترین شما', 'Votre vitrine', 'Tu vidriera'), b: L('works 24/7', 'شبانه‌روز کار می‌کند', 'travaille 24/7', 'trabaja 24/7'),
    l: L('Perforated · Frosted', 'سوراخ‌دار · مات', 'Perforé · Givré', 'Perforado · Esmerilado'), r: L('Decals · Full', 'برچسب · کامل', 'Décalques · Plein', 'Calcos · Completo'),
    p: L('Storefront graphics, frosted privacy film, perforated one-way vision and decals, printed and installed by us.', 'گرافیک ویترین، فیلم مات، پرفوریت و برچسب؛ چاپ و نصب توسط ما.', 'Graphiques de vitrine, givré, microperforé et décalques, imprimés et posés par nous.', 'Gráficos de vidriera, esmerilado, microperforado y calcos, impresos e instalados por nosotros.'),
    c1: [L('Design it now', 'همین حالا طراحی کنید', 'Créer maintenant', 'Diseñar ahora'), PRE + '/design-studio/'], c2: [L('Get a quote', 'دریافت قیمت', 'Obtenir un prix', 'Pedir precio'), PRE + '/contact/'],
    img: '/satin/img/landing/windows.webp'},
  {key: 'wallpaper', re: /^\/satin(?:\/(?:fa|fr|es))?\/wallpaper\/?$/, variant: 'light',
    k: L('Custom wallpaper', 'کاغذ دیواری سفارشی', 'Papier peint sur mesure', 'Papel tapiz a medida'),
    a: L('Walls that', 'دیوارهایی که', 'Des murs qui', 'Paredes que'), b: L('Speak', 'حرف می‌زنند', 'parlent', 'hablan'),
    l: L('Home · Office', 'خانه · دفتر', 'Maison · Bureau', 'Casa · Oficina'), r: L('Any size', 'هر اندازه', 'Toute taille', 'Cualquier tamaño'),
    p: L('Murals and printed wallpaper made to your wall size, from your photo or our designs, installed by our team.', 'نقاشی دیواری و کاغذ دیواری چاپی به اندازه‌ی دیوار شما، با عکس شما یا طرح‌های ما، با نصب.', 'Murales et papier peint imprimé à la taille de votre mur, posés par notre équipe.', 'Murales y papel tapiz impreso a la medida de tu pared, instalados por nuestro equipo.'),
    c1: [L('Preview on my wall', 'پیش‌نمایش روی دیوار', 'Aperçu sur mon mur', 'Ver en mi pared'), PRE + '/wallpaper?space=custom'], c2: [L('Get a quote', 'دریافت قیمت', 'Obtenir un prix', 'Pedir precio'), PRE + '/contact/'],
    img: '/satin/img/landing/wallpaper.webp'},
  {key: 'detailing', re: /^\/satin(?:\/(?:fa|fr|es))?\/auto-detailing\/?$/, variant: 'dark',
    k: L('Auto detailing · Vaughan', 'دیتیلینگ خودرو · وان', 'Esthétique auto · Vaughan', 'Detallado · Vaughan'),
    a: L('Like new', 'مثل روز اول', 'Comme neuf', 'Como nuevo'), b: L('Again', 'دوباره', 'à nouveau', 'otra vez'), glow: L('Shine', 'برق', 'Éclat', 'Brillo'),
    l: L('Correction · Ceramic', 'پولیش · سرامیک', 'Correction · Céramique', 'Corrección · Cerámico'), r: L('Inside & out', 'داخل و بیرون', 'Intérieur & extérieur', 'Dentro y fuera'),
    p: L('Interior and exterior detailing, paint correction and ceramic coating — book a time that suits you.', 'دیتیلینگ داخل و بیرون، پولیش و پوشش سرامیک؛ زمان مناسب خود را رزرو کنید.', 'Esthétique intérieure et extérieure, correction et céramique — réservez en ligne.', 'Detallado interior y exterior, corrección y cerámico — reserva en línea.'),
    c1: [L('Book now', 'رزرو', 'Réserver', 'Reservar'), PRE + '/auto-detailing/booking'], c2: [L('See packages', 'پکیج‌ها', 'Forfaits', 'Paquetes'), PRE + '/auto-detailing#packages'],
    img: '/satin/img/landing/detailing.webp'}
];

const CSS = `.lp-hero{position:relative;overflow:hidden;isolation:isolate;padding:clamp(26px,3.4vw,48px) 0 0;text-align:center}
.lp-hero.light{background:radial-gradient(70% 60% at 88% 30%,#fde4e7 0%,rgba(255,225,237,0) 62%),radial-gradient(55% 55% at 6% 85%,#eef0f3 0%,rgba(228,234,246,0) 70%),#fbfbfd}
.lp-hero.ice{background:linear-gradient(180deg,#f6f7f9 0%,#f7fafd 55%,#fff 100%)}
.lp-hero.ice::before{content:"";position:absolute;inset:auto -10% -30% -10%;height:60%;background:radial-gradient(ellipse at 50% 0%,rgba(215,31,58,.35),transparent 70%);z-index:-1}
.lp-hero.dark{background:radial-gradient(60% 70% at 50% 20%,#2a2f3a 0%,#0c0e13 60%,#07080b 100%);color:#fff}
.lp-hero.dark::after{content:"";position:absolute;left:8%;top:-20%;width:40%;height:120%;background:linear-gradient(115deg,rgba(255,255,255,.12),transparent 60%);transform:skewX(-14deg);pointer-events:none;z-index:0}
.lp-in{position:relative;max-width:1240px;margin:0 auto;padding:0 20px}
.lp-k{font-size:13px;font-weight:700;letter-spacing:.42em;text-transform:uppercase;color:#14202c;margin:0 0 10px}
.lp-hero.dark .lp-k{color:#cfd6e2}
.lp-stage{position:relative;display:grid;justify-items:center}
.lp-t{position:absolute;inset:0 0 auto;display:grid;justify-items:center;line-height:.84;font-weight:900;text-transform:uppercase;letter-spacing:-.02em;margin:0;z-index:1;color:#d71f3a}
.lp-hero.ice .lp-t{color:#14202c}.lp-hero.ice .lp-b{color:#d71f3a}
.lp-a{font-size:clamp(44px,7vw,110px)}
.lp-b{font-size:clamp(52px,11.6vw,190px);white-space:nowrap;letter-spacing:-.035em}
.lp-row{display:flex;justify-content:space-between;width:min(100%,1120px);font-size:clamp(24px,3.8vw,62px);margin-top:.18em;color:#14202c}
.lp-hero.ice .lp-row{color:#b5162f}
.lp-hero.dark .lp-t{color:#fff}
.lp-hero.dark .lp-glow{position:absolute;inset:4% 0 auto;display:grid;justify-items:center;z-index:0;line-height:.86;font-weight:900;text-transform:uppercase;letter-spacing:.02em;font-size:clamp(70px,14vw,230px);color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.18)}
.lp-hero.dark .lp-glow span:nth-child(3){color:#fff;-webkit-text-stroke:0;text-shadow:0 0 18px rgba(255,255,255,.9),0 0 60px rgba(215,31,58,.65),0 0 120px rgba(215,31,58,.45)}
.lp-hero.dark .lp-t{inset:auto 0 6%;top:auto;z-index:3}
.lp-hero.dark .lp-a{font-size:clamp(30px,4.4vw,70px);color:#d71f3a}.lp-hero.dark .lp-b{font-size:clamp(40px,7vw,118px)}
.lp-hero.dark .lp-row{color:#cfd6e2;font-size:clamp(16px,2vw,30px);letter-spacing:.04em}
.lp-img{position:relative;z-index:2;width:clamp(300px,52vw,820px);margin-top:clamp(70px,9vw,150px);pointer-events:none;filter:drop-shadow(0 30px 34px rgba(15,23,42,.22))}
.lp-hero.light .lp-img{width:clamp(280px,40vw,600px)}
.lp-hero.dark .lp-img{margin-top:clamp(40px,6vw,110px);margin-bottom:clamp(130px,15vw,240px);filter:drop-shadow(0 40px 40px rgba(0,0,0,.7))}
.lp-img img{display:block;width:100%;height:auto}
.lp-p{position:relative;z-index:3;max-width:620px;margin:0 auto;padding:22px 20px 0;font-size:16.5px;line-height:1.55;color:#334155}
.lp-hero.dark .lp-p{color:#cbd3df}
.lp-cta{position:relative;z-index:3;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;padding:18px 20px clamp(34px,4vw,64px)}
.lp-cta a{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 26px;border-radius:999px;font-weight:700;font-size:15.5px;text-decoration:none;transition:transform .2s}
.lp-cta a:first-child{background:#d71f3a;color:#fff;box-shadow:0 10px 26px rgba(215,31,58,.32)}
.lp-cta a:last-child{background:#14202c;color:#fff}.lp-hero.dark .lp-cta a:last-child{background:#fff;color:#0c0e13}
.lp-cta a:hover{transform:translateY(-2px)}
.lp-hero:not(.has-img) .lp-img{display:none}.lp-hero:not(.has-img) .lp-stage{min-height:clamp(200px,24vw,380px)}
@media(max-width:720px){.lp-k{letter-spacing:.24em;font-size:11.5px}.lp-row{display:none}.lp-b{font-size:clamp(30px,min(13.5vw,calc(146vw / var(--n,8))),90px)}.lp-a{font-size:clamp(32px,10vw,60px)}.lp-img,.lp-hero.light .lp-img{width:min(88vw,460px);margin-top:16vw}.lp-hero.dark .lp-img{margin-bottom:34vw}}
@media(prefers-reduced-motion:no-preference){.lp-img{animation:lpIn .9s cubic-bezier(.2,.8,.2,1) both}.lp-t>*,.lp-glow>*{animation:lpUp .8s cubic-bezier(.2,.8,.2,1) both}.lp-b{animation-delay:.08s}.lp-row{animation-delay:.16s}}
@keyframes lpIn{from{opacity:0;transform:translateY(30px) scale(.97)}to{opacity:1;transform:none}}@keyframes lpUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}`;

export function mountLanding() {
  const pg = PAGES.find(x => x.re.test(location.pathname)); if (!pg) return false;
  const main = document.querySelector('#main .page-enter') || document.querySelector('#main'); if (!main || main.querySelector('.lp-hero')) return true;
  if (!document.getElementById('lp-css')) { const st = document.createElement('style'); st.id = 'lp-css'; st.textContent = CSS; document.head.append(st); }
  const h = document.createElement('section'); h.className = 'lp-hero ' + pg.variant; h.dataset.cmsSkip = '';
  const glow = pg.variant === 'dark' ? `<div class="lp-glow" aria-hidden="true">${[0, 1, 2, 3].map(() => `<span>${pg.glow}</span>`).join('')}</div>` : '';
  h.innerHTML = `<div class="lp-in"><p class="lp-k">${pg.k}</p><div class="lp-stage">${glow}<p class="lp-t" aria-hidden="true"><span class="lp-a par">${pg.a}</span><span class="lp-b par" style="--n:${Math.max(8, String(pg.b).length)}">${pg.b}</span><span class="lp-row"><span>${pg.l}</span><span>${pg.r}</span></span></p>
    <div class="lp-img"><img src="${pg.img}?v=1" alt="" fetchpriority="high"></div></div></div><p class="lp-p">${pg.p}</p><div class="lp-cta"><a href="${pg.c1[1]}">${pg.c1[0]} ${ARROW}</a><a href="${pg.c2[1]}">${pg.c2[0]}</a></div>`;
  const img = h.querySelector('.lp-img img'); img.onload = () => h.classList.add('has-img'); img.onerror = () => h.classList.remove('has-img');
  const c2 = h.querySelector('.lp-cta a:last-child'); if (c2.getAttribute('href').startsWith('#')) c2.onclick = e => { e.preventDefault(); h.nextElementSibling?.nextElementSibling?.scrollIntoView({behavior: 'smooth'}); };
  // the page's own heading section stays (search engines, the editor) just below the hero
  main.prepend(h);
  return true;
}
