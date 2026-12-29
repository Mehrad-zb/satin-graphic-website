// Home page: "See your vehicle wrapped" — two tabs.
//  Commercial: vans and pickups (models.json entries with ready-made designs = on), body colour white / black / red and
//    full-wrap trade designs ("YOUR BRAND HERE" + trade mascot + trade pattern). A design is laid out from each vehicle's own
//    side boxes (models.json › layout), so it stays the same when the vehicle changes. CTA: Design Studio.
//  Color change: the cars / SUVs (ready-made designs = off), popular wrap colours and finishes. CTA: 3D Studio.
// three.js and the models load only when the section scrolls into view. Models: /satin/wrap3d/models.json (Admin › 3D models).
import {loadThree, fetchModel, materials, buildModel, contactShadow, modelList} from './engine.mjs?v=1';
const BASE = '/satin/wrap3d/';

export const BODY = [ // commercial body colours
  {key: 'white', name: 'White', hex: '#f3f4f1', f: {r: .2, m: .05, cc: .8, ccr: .08}},
  {key: 'black', name: 'Black', hex: '#141518', f: {r: .3, m: .1, cc: .8, ccr: .1}},
  {key: 'red', name: 'Red', hex: '#b3121b', f: {r: .22, m: .08, cc: .8, ccr: .08}}
];
export const WRAPS = [ // colour change: popular wrap films
  {key: 'gwhite', name: 'Gloss White', hex: '#f3f4f1', f: {r: .16, m: .04, cc: 1, ccr: .05}},
  {key: 'sblack', name: 'Satin Black', hex: '#1a1b1e', f: {r: .45, m: .12, cc: .35, ccr: .45}},
  {key: 'mblack', name: 'Matte Black', hex: '#141517', f: {r: .82, m: 0, cc: 0, ccr: 1}},
  {key: 'dgrey', name: 'Satin Dark Grey', hex: '#3d4147', f: {r: .42, m: .3, cc: .4, ccr: .4}},
  {key: 'nardo', name: 'Nardo Grey', hex: '#8a8d90', f: {r: .28, m: .05, cc: 1, ccr: .06}},
  {key: 'mred', name: 'Matte Red', hex: '#a3161c', f: {r: .8, m: 0, cc: 0, ccr: 1}},
  {key: 'gred', name: 'Gloss Racing Red', hex: '#c8141c', f: {r: .14, m: .1, cc: 1, ccr: .04}},
  {key: 'green', name: 'Satin Military Green', hex: '#4b5a3b', f: {r: .5, m: .1, cc: .3, ccr: .5}},
  {key: 'blue', name: 'Gloss Midnight Blue', hex: '#1c2e55', f: {r: .16, m: .55, cc: 1, ccr: .04}},
  {key: 'ice', name: 'Ice Blue Metallic', hex: '#6fa6d6', f: {r: .22, m: .62, cc: 1, ccr: .05}},
  {key: 'chrome', name: 'Satin Chrome Silver', hex: '#c9ccd0', f: {r: .25, m: 1, cc: .5, ccr: .2}},
  {key: 'shift', name: 'Colour Shift', hex: '#6a46d8', f: {r: .16, m: .7, cc: 1, ccr: .03, ir: 1}, swatch: 'linear-gradient(135deg,#5b2bd6,#1fa3b5 50%,#7a2a8c)'}
];
// ready-made full-wrap trade designs; the customer's own name, logo, phone and website replace "YOUR BRAND HERE" on the real wrap
export const DESIGNS = [
  {key: 'none', name: 'No design'},
  {key: 'plumber', name: 'Plumber', co: ['YOUR BRAND', 'HERE'], c1: '#0b5fd6', c2: '#28b9f2', c3: '#062f6b', tl: '#0b5fd6', td: '#7cc8ff', motif: 'water'},
  {key: 'electrician', name: 'Electrician', co: ['YOUR BRAND', 'HERE'], c1: '#f6b500', c2: '#ff7a00', c3: '#15171c', tl: '#c27c00', td: '#ffc21a', motif: 'bolt'},
  {key: 'carpenter', name: 'Carpenter', co: ['YOUR BRAND', 'HERE'], c1: '#9c4f1c', c2: '#e9a23b', c3: '#4a230a', tl: '#9c4f1c', td: '#f0aa45', motif: 'wood'},
  {key: 'hvac', name: 'HVAC', co: ['YOUR BRAND', 'HERE'], c1: '#1c6be0', c2: '#ef3b2d', c3: '#0b2a5c', tl: '#1c6be0', td: '#7ab4ff', motif: 'hvac'},
  {key: 'landscaper', name: 'Landscaper', co: ['YOUR BRAND', 'HERE'], c1: '#1c9a48', c2: '#9ad13a', c3: '#0b4a22', tl: '#1c8a42', td: '#9be36f', motif: 'leaf'},
  {key: 'painter', name: 'Painter', co: ['YOUR BRAND', 'HERE'], c1: '#7b39ec', c2: '#f43f5e', c3: '#2a0f5c', tl: '#6d2fd9', td: '#c4a3ff', motif: 'paint'}
];
const START = {tab: 'commercial', veh: 'transit', vehColor: 'g63', des: 'plumber'};
const FONT = '"Plus Jakarta Sans", Manrope, Inter, system-ui, sans-serif';
const mascots = {}; // trade -> Promise<HTMLImageElement>
export const mascot = k => mascots[k] || (mascots[k] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = BASE + 'mascots/' + k + '.webp'; }));
const LANG = (location.pathname.match(/^\/satin\/(fa|fr|es)(?=\/|$)/) || [])[1] || 'en', PRE = LANG === 'en' ? '/satin' : '/satin/' + LANG;

const CSS = `.home-3d{padding-top:clamp(28px,5vw,64px);padding-bottom:clamp(28px,5vw,64px)}
.h3d{display:grid;grid-template-columns:minmax(260px,380px) 1fr;gap:clamp(18px,3vw,40px);align-items:center}
.h3d-copy{display:flex;flex-direction:column;gap:14px;min-width:0}
.h3d-copy h2{margin:0;font-size:clamp(28px,3.2vw,42px);line-height:1.1}.h3d-copy .lede{margin:0}
.h3d-tabs{display:inline-flex;padding:4px;border-radius:999px;background:rgba(255,255,255,.7);border:1px solid var(--line,#dfe3ea);align-self:flex-start;gap:2px}
.h3d-tabs button{font:inherit;font-size:14px;font-weight:700;padding:9px 18px;border-radius:999px;border:0;background:transparent;color:inherit;cursor:pointer;transition:.2s}
.h3d-tabs button[aria-selected=true]{background:var(--ink,#17191e);color:#fff;box-shadow:0 6px 16px -8px rgba(0,0,0,.5)}
.h3d-lbl{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2,#5b6472);margin:6px 0 -4px}
.h3d-veh,.h3d-des{display:flex;flex-wrap:wrap;gap:8px}
.h3d-veh button,.h3d-des button{font:inherit;font-size:14px;font-weight:600;padding:9px 14px;border-radius:999px;border:1px solid var(--line,#dfe3ea);background:rgba(255,255,255,.6);color:inherit;cursor:pointer;transition:.15s}
.h3d-veh button:hover,.h3d-des button:hover{border-color:currentColor}
.h3d-des button{display:inline-flex;align-items:center;gap:6px}.h3d-des img{width:22px;height:22px;object-fit:contain;margin:-4px 0 -4px -6px}
.h3d-veh button{font-size:13px;padding:8px 12px}
.h3d-veh button[aria-pressed=true],.h3d-des button[aria-pressed=true]{background:var(--ink,#17191e);color:#fff;border-color:var(--ink,#17191e)}
.h3d-col{display:flex;gap:10px 6px;flex-wrap:wrap}
.h3d-col button{display:flex;flex-direction:column;align-items:center;gap:5px;border:0;background:none;cursor:pointer;font:inherit;font-size:11.5px;line-height:1.2;color:inherit;padding:0;width:62px;text-align:center}
.h3d-col i{display:block;width:36px;height:36px;border-radius:50%;box-shadow:inset 0 0 0 1px #0002,0 2px 6px #0002;transition:.15s}
.h3d-col button[aria-pressed=true] i{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--ice,#3b82c4)}
.h3d-stage{position:relative;aspect-ratio:16/10.5;min-height:340px;touch-action:pan-y}
.h3d-stage canvas{position:absolute;inset:-4% -3%;width:106%;height:108%;display:block;outline:none;cursor:grab}
.h3d-stage canvas:active{cursor:grabbing}
.h3d-wait{position:absolute;inset:0;display:grid;place-items:center;font-size:14px;color:var(--ink-2,#5b6472);pointer-events:none}
.h3d-hint{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font-size:12px;color:var(--ink-2,#5b6472);background:#ffffffb8;padding:4px 10px;border-radius:999px;pointer-events:none;white-space:nowrap}
.h3d-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
.h3d [hidden]{display:none!important}
@media(max-width:860px){.h3d-veh,.h3d-des,.h3d-col{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:2px 16px}.h3d-veh::-webkit-scrollbar,.h3d-des::-webkit-scrollbar,.h3d-col::-webkit-scrollbar{display:none}.h3d-veh button,.h3d-des button,.h3d-col button{flex:none}.h3d{grid-template-columns:1fr}.h3d-stage{order:-1;aspect-ratio:4/3;min-height:260px}}`;

const swatches = (list, sel) => list.map(c => `<button type="button" data-col="${c.key}" aria-pressed="${c.key === sel}" title="${c.name}"><i style="background:${c.swatch || c.hex}"></i>${c.name}</button>`).join('');
function sectionHTML() {
  return `<section class="sec home-3d" data-cms-skip data-home3d><div class="wrap h3d">
  <div class="h3d-copy">
    <span class="eyebrow">Try it in 3D</span>
    <h2 class="d2">See your vehicle wrapped.</h2>
    <p class="lede" data-h3d-lede>Pick a work vehicle and a ready-made full-wrap design. Drag to turn it around.</p>
    <div class="h3d-tabs" role="tablist"><button type="button" role="tab" data-tab="commercial" aria-selected="true">Commercial</button><button type="button" role="tab" data-tab="color" aria-selected="false">Color change</button></div>
    <p class="h3d-lbl">Vehicle</p><div class="h3d-veh" data-vehs></div>
    <p class="h3d-lbl" data-collbl>Vehicle colour</p><div class="h3d-col" data-cols>${swatches(BODY, 'white')}</div>
    <div data-deswrap><p class="h3d-lbl">Full-wrap design</p><div class="h3d-des">${DESIGNS.map(d => `<button type="button" data-des="${d.key}" aria-pressed="${d.key === START.des}">${d.co ? `<img src="${BASE}mascots/${d.key}.webp" alt="" width="22" height="22" loading="lazy">` : ''}${d.name}</button>`).join('')}</div></div>
    <div class="h3d-cta"><a class="btn" href="${PRE}/vehicle-wraps/estimator/">Price my wrap</a><a class="btn ghost" data-h3d-open href="${PRE}/design-studio/">Open Design Studio</a></div>
  </div>
  <div class="h3d-stage"><canvas aria-label="3D vehicle preview — drag to rotate"></canvas><div class="h3d-wait">Loading 3D…</div><div class="h3d-hint">Drag to rotate</div></div>
</div></section>`;
}

/* ---------- full-wrap trade designs, laid out per vehicle ----------
   lay = models.json › layout: per side, boxes kept clear of handles, trim, seams, windows and wheel arches (x/y/w/h as fractions
   of the side, x from the FRONT, y from the TOP). Vans: name box + mascot box; pickups: name box (doors) + contact box (bed).
   The whole side gets the trade colours and pattern; "YOUR BRAND HERE" sits on a body-colour card inside the name box.
   base: 'white' | 'black' | 'red' (or any non-white key = dark); baseHex: the body colour (card behind the brand). */
export function drawDesign(d, L, aspect, frontLeft, base, img, baseHex, hideBrand) {
  const lay = Object.assign({kind: L.kind}, L.sides[frontLeft ? 0 : 1]);
  const W = 2048, H = Math.round(W / aspect), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), dark = base !== 'white', red = base === 'red';
  const CARD = baseHex || (red ? '#b3121b' : dark ? '#16171a' : '#f3f4f1'), INK = dark ? '#ffffff' : '#15171c', HI = red ? '#ffffff' : dark ? d.td : d.tl;
  const X = t => (frontLeft ? t : 1 - t) * W, Y = t => t * H; // t: 0 = front / top
  const box = r => { const [bx, by, bw, bh] = r, x0 = frontLeft ? bx : 1 - bx - bw; return {x: x0 * W, y: by * H, w: bw * W, h: bh * H}; };
  const path = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath(); };
  const N = lay.name, M = lay.mascot, C = lay.contact;
  // 1) the whole side is wrapped: dark trade colour, faint trade pattern, then angular "tech" bands (trade colour, body colour,
  //    accent) rising from the front bumper to the rear roof — like a full commercial wrap; nothing is left plain
  angular(x, path, W, H, d, CARD, frontLeft);
  // 3) brand card (body colour) behind the name box, slanted towards the rear, with an accent edge
  // shrink the name box to the brand text it will hold (a big box would make a big empty card)
  const brandL = [[d.co[0], 800, 1], [d.co[1], 800, .78]], nb0 = box(N), nbw = lay.kind === 'van' ? nb0.w : nb0.w * .66;
  let kk = nb0.h * .88 / (1.78 + .12), tw = 0; for (const [t, wt, r2] of brandL) { x.font = `${wt} ${100 * r2}px ${FONT}`; const w = x.measureText(t).width / 100; tw = Math.max(tw, w * r2 / r2); if (w * kk > nbw * .88) kk = nbw * .88 / w; }
  const th = Math.min(nb0.h, kk * 1.9 / .88), twp = Math.min(nb0.w, Math.max(...brandL.map(([t, wt, r2]) => { x.font = `${wt} ${100 * r2}px ${FONT}`; return x.measureText(t).width / 100 * kk; })) / .88 + (lay.kind === 'van' ? 0 : nb0.w - nbw));
  const nb = hideBrand ? {...nb0} : {x: frontLeft ? nb0.x : nb0.x + nb0.w - twp, y: nb0.y + (nb0.h - th) / 2, w: twp, h: th}, sl = nb.h * .35, pad = nb.h * .12, cx0 = nb.x - pad, cx1 = nb.x + nb.w + pad, cy0 = nb.y - pad, cy1 = nb.y + nb.h + pad;
  const card = (dx, col) => { x.beginPath(); if (frontLeft) { x.moveTo(cx0, cy0); x.lineTo(cx1 + sl + dx, cy0); x.lineTo(cx1 + dx, cy1); x.lineTo(cx0, cy1); } else { x.moveTo(cx1, cy0); x.lineTo(cx0 - sl - dx, cy0); x.lineTo(cx0 - dx, cy1); x.lineTo(cx1, cy1); } x.closePath(); x.fillStyle = col; x.fill(); };
  x.save(); x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = 24; card(nb.h * .14, d.c2); x.restore(); card(0, CARD);
  // fit lines of text into a pixel box b: [text, weight, size ratio, colour]
  const fit = (b, lines, toFront) => {
    const p = Math.min(b.w, b.h) * .06, w = b.w - p * 2, h = b.h - p * 2, gap = .12;
    const tot = lines.reduce((s, l) => s + l[2], 0) + gap * (lines.length - 1);
    let k = h / tot;
    for (const [t, wt, r2] of lines) { x.font = `${wt} ${100 * r2}px ${FONT}`; const tw = x.measureText(t).width / 100; if (tw * k > w) k = w / tw; }
    let y = b.y + p + (h - k * tot) / 2; x.textBaseline = 'top';
    const left = toFront ? frontLeft : !frontLeft; x.textAlign = left ? 'left' : 'right';
    for (const [t, wt, r2, col] of lines) { x.font = `${wt} ${Math.round(k * r2)}px ${FONT}`; x.fillStyle = col; x.fillText(t, left ? b.x + p : b.x + b.w - p, y); y += k * (r2 + gap); }
  };
  const put = b => { // mascot: as large as the box allows, standing on its bottom; returns the width used
    if (!img) return 0;
    const s = Math.min(b.w / img.width, b.h / img.height), w = img.width * s, h = img.height * s;
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 18; x.shadowOffsetY = 6; x.drawImage(img, b.x + (b.w - w) / 2, b.y + b.h - h, w, h); x.restore(); return w;
  };
  const brand = [[d.co[0], 800, 1, INK], [d.co[1], 800, .78, HI]];
  // with your own artwork on this side the card stays (empty, the whole name box) for your text; the mascot stays too
  if (lay.kind === 'van') {
    if (!hideBrand) fit(nb, brand, true);
    const b = box(M), p = b.h * .02; put({x: b.x - b.w * .08, y: b.y - p, w: b.w * 1.16, h: b.h + 2 * p});
  } else {
    const p = nb.h * .04, mh = (nb.h + 2 * pad) * 1.25, mw = img ? Math.min(nb.w * .34, mh * img.width / img.height) : 0;
    put({x: frontLeft ? nb.x + p : nb.x + nb.w - p - mw, y: cy1 - mh, w: mw, h: mh}); // mascot at the front end of the lock-up, a little taller than the card
    if (!hideBrand) fit({x: frontLeft ? nb.x + mw + p : nb.x, y: nb.y, w: nb.w - mw - p, h: nb.h}, brand, true);
    if (C) { const cb = box(C); fit(cb, [[d.name.toUpperCase(), 800, 1, '#ffffff']], false); }
  }
  return c;
}
// angular full-wrap background shared by every surface (sides; the hood/roof, front and rear use wrapSurface)
function angular(x, path, W, H, d, base, fl) {
  x.fillStyle = d.c3; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = .12; x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff'; motif(x, d.motif, W, H, fl, d); x.restore();
  const F = (pts, col, a = 1) => { path(pts); x.globalAlpha = a; x.fillStyle = col; x.fill(); x.globalAlpha = 1; };
  F([[-.02, .44], [.2, .34], [.24, .39], [.5, .24], [.54, .29], [1.02, .02], [1.02, .17], [.56, .4], [.52, .35], [.26, .5], [.22, .45], [-.02, .56]], d.c1); // trade colour band
  F([[-.02, .58], [.18, .5], [.22, .55], [.46, .41], [.5, .46], [.74, .31], [.78, .36], [1.02, .21], [1.02, .5], [.8, .6], [.76, .55], [.52, .7], [.48, .65], [.24, .8], [.2, .75], [-.02, .86]], base); // body-colour band
  F([[.6, .58], [.72, .52], [.7, .6], [.58, .66]], d.c1); F([[.82, .5], [.95, .44], [.93, .52], [.8, .58]], d.c2);   // small angular cuts
  F([[-.02, .9], [.3, .79], [.34, .83], [1.02, .57], [1.02, .62], [.36, .87], [.32, .83], [-.02, .95]], d.c2);       // accent stripe
  F([[-.02, .97], [.28, .87], [.3, .9], [-.02, 1.02]], d.c1);                                                     // front lower wedge
  F([[.62, -.02], [1.02, -.02], [1.02, .1], [.9, .16], [.86, .1]], d.c2, .9);                                       // rear top flash
}
/* hood & roof (T: x across the width, y along the length, top = front), front (F) and rear (B) of a full wrap */
export function wrapSurface(d, k, W, H, base, baseHex, img, hideBrand) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const CARD = baseHex || (base === 'red' ? '#b3121b' : base === 'white' ? '#f3f4f1' : '#16171a');
  const path = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a * W, b * H) : x.moveTo(a * W, b * H)); x.closePath(); };
  const F = (pts, col, a = 1) => { path(pts); x.globalAlpha = a; x.fillStyle = col; x.fill(); x.globalAlpha = 1; };
  x.fillStyle = d.c3; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = .1; x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff'; motif(x, d.motif, W, H, true, d); x.restore();
  if (k === 'T') { // two racing stripes down the length + chevrons on the hood
    F([[.18, -.02], [.36, -.02], [.36, 1.02], [.18, 1.02]], d.c1); F([[.64, -.02], [.82, -.02], [.82, 1.02], [.64, 1.02]], d.c1);
    F([[.4, -.02], [.44, -.02], [.44, 1.02], [.4, 1.02]], CARD); F([[.56, -.02], [.6, -.02], [.6, 1.02], [.56, 1.02]], CARD);
    for (let i = 0; i < 3; i++) { const y = .04 + i * .06; F([[.5, y], [.86, y + .1], [.86, y + .13], [.5, y + .03], [.14, y + .13], [.14, y + .1]], d.c2); }
  } else { // front / rear: angular wings from both sides, body-colour band, accent line
    F([[-.02, .3], [.5, .52], [1.02, .3], [1.02, .5], [.5, .72], [-.02, .5]], CARD);
    F([[-.02, .12], [.5, .36], [1.02, .12], [1.02, .24], [.5, .48], [-.02, .24]], d.c1);
    F([[-.02, .78], [.5, .9], [1.02, .78], [1.02, .82], [.5, .94], [-.02, .82]], d.c2);
    if (k === 'B' && d.co && !hideBrand) { // rear: small brand lock-up on the doors / tailgate
      const fs = Math.min(W * .1, H * .1), INK = base === 'white' ? '#15171c' : '#ffffff';
      x.font = `800 ${fs}px ${FONT}`; const tw = Math.max(x.measureText(d.co[0]).width, x.measureText(d.co[1]).width);
      x.fillStyle = CARD; x.fillRect(W / 2 - tw / 2 - fs * .5, H * .36, tw + fs, fs * 2.4); x.fillStyle = d.c2; x.fillRect(W / 2 - tw / 2 - fs * .5, H * .36 + fs * 2.4, tw + fs, fs * .14);
      x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = INK; x.fillText(d.co[0], W / 2, H * .36 + fs * .2); x.fillStyle = base === 'red' ? '#fff' : base === 'white' ? d.tl : d.td; x.fillText(d.co[1], W / 2, H * .36 + fs * 1.2);
    }
  }
  return c;
}
// all five surfaces of a full wrap for one vehicle: {L, R, T, F, B} canvases (sides from the vehicle's layout)
export function wrapCanvases(d, entry, size, base, baseHex, img, hide = {}) {
  const L = size.z, Wd = size.x, Hh = size.y * .97, out = {};
  out.L = drawDesign(d, entry.layout, L / Hh, true, base, img, baseHex, hide.L); out.R = drawDesign(d, entry.layout, L / Hh, false, base, img, baseHex, hide.R);
  out.T = wrapSurface(d, 'T', 768, Math.round(768 * L / Wd), base, baseHex, img); out.F = wrapSurface(d, 'F', 768, Math.round(768 * Hh / Wd), base, baseHex, img); out.B = wrapSurface(d, 'B', 768, Math.round(768 * Hh / Wd), base, baseHex, img, hide.B);
  return out;
}
// shader chunk: five surface pictures projected on the body (object space: x = width, y = up, z = length, front = +z)
export function wrapShader(sh, U) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = 'varying vec3 vOP; varying vec3 vON;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; vON = objectNormal;');
  sh.fragmentShader = 'varying vec3 vOP; varying vec3 vON; uniform sampler2D tL, tR, tT, tF, tB; uniform vec3 bMin, bMax; uniform float uOn;\n' +
    'vec4 tk(sampler2D t, vec2 uv){ return (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) ? texture2D(t, uv) : vec4(0.0); }\n' +
    sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (uOn > 0.5 && gl_FrontFacing) { vec3 n = normalize(vON); vec3 s = bMax - bMin; vec3 q = (vOP - bMin) / s; float y0 = bMin.y + s.y * 0.03; float qy = (vOP.y - y0) / (bMax.y - y0);
    vec4 t;
    t = tk(tT, vec2(1.0 - q.x, q.z)); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a * smoothstep(0.3, 0.6, n.y));
    if (vOP.z > 0.0) { t = tk(tF, vec2(q.x, qy)); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a * smoothstep(0.3, 0.6, n.z)); }
    else { t = tk(tB, vec2(1.0 - q.x, qy)); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a * smoothstep(0.3, 0.6, -n.z)); }
    if (n.x * vOP.x > 0.0) { t = n.x > 0.0 ? tk(tL, vec2(1.0 - q.z, qy)) : tk(tR, vec2(q.z, qy)); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a * smoothstep(0.25, 0.5, abs(n.x))); } }`);
}
// faint trade pattern over the side (drawn in white with low alpha by the caller)
function motif(x, kind, W, H, fl, d) {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7 + kind.length * 13);
  const R = H / 9;
  if (kind === 'water') { x.lineWidth = H / 70; for (let r = 0; r < 7; r++) { x.beginPath(); for (let i = 0; i <= 64; i++) { const t = i / 64, y = H * (.12 + r * .13) + Math.sin(t * Math.PI * 6 + r) * H * .025; i ? x.lineTo(t * W, y) : x.moveTo(t * W, y); } x.stroke(); }
    for (let i = 0; i < 18; i++) { const cx = rnd() * W, cy = rnd() * H, r = R * (.2 + rnd() * .35); x.beginPath(); x.moveTo(cx, cy - r * 1.6); x.quadraticCurveTo(cx + r, cy, cx, cy + r); x.quadraticCurveTo(cx - r, cy, cx, cy - r * 1.6); x.fill(); } }
  else if (kind === 'bolt') { for (let i = 0; i < 16; i++) { const cx = rnd() * W, cy = rnd() * H, s = R * (.5 + rnd() * .8); x.beginPath(); x.moveTo(cx + s * .2, cy - s); x.lineTo(cx - s * .35, cy + s * .1); x.lineTo(cx + s * .02, cy + s * .1); x.lineTo(cx - s * .2, cy + s); x.lineTo(cx + s * .4, cy - s * .15); x.lineTo(cx + s * .05, cy - s * .15); x.closePath(); x.fill(); }
    x.lineWidth = H / 120; for (let i = 0; i < 9; i++) { const y = rnd() * H; x.beginPath(); x.moveTo(0, y); for (let k = 1; k < 12; k++) x.lineTo(k * W / 11, y + (k % 2 ? 1 : -1) * H * .03); x.stroke(); } }
  else if (kind === 'wood') { x.lineWidth = H / 160; for (let r = 0; r < 26; r++) { const y0 = r * H / 25; x.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80; x.lineTo(t * W, y0 + Math.sin(t * 9 + r * 1.7) * H * .012 + Math.sin(t * 31 + r) * H * .004); } x.stroke(); }
    for (let i = 0; i < 6; i++) { const cx = rnd() * W, cy = rnd() * H; for (let k = 1; k < 5; k++) { x.beginPath(); x.ellipse(cx, cy, R * .5 * k, R * .16 * k, 0, 0, Math.PI * 2); x.stroke(); } } }
  else if (kind === 'hvac') { x.lineWidth = H / 90; for (let i = 0; i < 12; i++) { const cx = rnd() * W * .55 + (fl ? 0 : W * .45), cy = rnd() * H, s = R * (.4 + rnd() * .5); for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * s, cy + Math.sin(an) * s); x.stroke(); } }
    for (let i = 0; i < 10; i++) { const cx = rnd() * W * .5 + (fl ? W * .5 : 0), cy = H * (.4 + rnd() * .55), s = R * (.6 + rnd() * .6); x.beginPath(); x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * .8, cy + s * .2, cx - s * .2, cy - s * .4, cx, cy - s); x.bezierCurveTo(cx + s * .3, cy - s * .2, cx + s * .8, cy + s * .2, cx, cy + s); x.fill(); } }
  else if (kind === 'leaf') { for (let i = 0; i < 26; i++) { const cx = rnd() * W, cy = rnd() * H, s = R * (.35 + rnd() * .55), an = rnd() * Math.PI; x.save(); x.translate(cx, cy); x.rotate(an); x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * .7, s, 0); x.quadraticCurveTo(0, s * .7, -s, 0); x.fill(); x.restore(); }
    x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 40; i++) { const t = i / 40; x.lineTo(t * W, H * (.72 + Math.sin(t * 5) * .06)); } x.lineTo(W, H); x.closePath(); x.fill(); }
  else if (kind === 'paint') { for (let i = 0; i < 14; i++) { const cx = rnd() * W, cy = rnd() * H, s = R * (.4 + rnd() * .9); x.beginPath(); for (let a = 0; a < 18; a++) { const an = a / 18 * Math.PI * 2, rr = s * (a % 2 ? .55 + rnd() * .2 : 1 + rnd() * .5); x.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); } x.closePath(); x.fill(); }
    x.lineWidth = H / 22; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { const y = rnd() * H; x.beginPath(); x.moveTo(rnd() * W * .3, y); x.bezierCurveTo(W * .4, y - H * .1, W * .6, y + H * .1, W * (.7 + rnd() * .3), y); x.stroke(); } }
}

async function start(sec) {
  const {THREE, OrbitControls, RoomEnvironment} = await loadThree();
  const list = (await modelList()).models.filter(m => m.enabled !== false);
  const COM = list.filter(m => m.home ? m.home === 'com' : m.designs && m.layout), COL = list.filter(m => m.home ? m.home === 'col' : !m.designs);
  const stage = sec.querySelector('.h3d-stage'), canvas = stage.querySelector('canvas'), wait = stage.querySelector('.h3d-wait');
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0); // no background: the page shows through
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(28, 1, 5, 10000), controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false; controls.maxPolarAngle = Math.PI * .49; controls.autoRotate = true; controls.autoRotateSpeed = .9;
  controls.addEventListener('start', () => { controls.autoRotate = false; sec.querySelector('.h3d-hint')?.remove(); });
  const key = new THREE.DirectionalLight(0xffffff, 1.35); key.position.set(400, 800, 300);
  const fill = new THREE.DirectionalLight(0xdfeeff, .55); fill.position.set(-500, 300, -400);
  scene.add(key, fill, new THREE.HemisphereLight(0xffffff, 0x7d8896, .55));
  const shadow = contactShadow(THREE, .32); scene.add(shadow);
  const mats = materials(THREE);
  // paint with the design projected on both sides (object space: x = width, y = up, z = length, front = +z)
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const U = {tL: {value: blank}, tR: {value: blank}, tT: {value: blank}, tF: {value: blank}, tB: {value: blank}, bMin: {value: new THREE.Vector3()}, bMax: {value: new THREE.Vector3()}, uOn: {value: 0}};
  const paintMat = mats.P({});
  paintMat.onBeforeCompile = sh => wrapShader(sh, U);
  paintMat.customProgramCacheKey = () => 'h3dwrap5';

  const state = {tab: START.tab, veh: {commercial: COM.find(m => m.key === START.veh)?.key || COM[0]?.key, color: COL.find(m => m.key === START.vehColor)?.key || COL[0]?.key}, col: {commercial: 'white', color: 'gwhite'}, des: START.des}, cache = {};
  let car = null, box = null, loadSeq = 0, paintSeq = 0;
  const vehList = () => state.tab === 'commercial' ? COM : COL, cur = () => vehList().find(m => m.key === state.veh[state.tab]);
  async function model(entry) {
    if (cache[entry.key]) return cache[entry.key];
    const data = await fetchModel(entry); return cache[entry.key] = buildModel(THREE, data, mats, paintMat);
  }
  function frame(m, first) {
    const r = Math.max(m.size.x, m.size.y, m.size.z); controls.target.set(0, m.size.y * .42, 0);
    shadow.scale.set(m.size.x * 1.5, m.size.z * 1.25, 1);
    const dist = r * (camera.aspect < 1 ? 1.75 : 1.32);
    if (first) camera.position.set(dist * .66, m.size.y * .42 + dist * .24, dist * .72); else { const d = camera.position.clone().sub(controls.target).setLength(dist); camera.position.copy(controls.target).add(d); }
    controls.update();
  }
  function paint() {
    const com = state.tab === 'commercial', c = (com ? BODY : WRAPS).find(x => x.key === state.col[state.tab]), f = c.f;
    paintMat.color.set(c.hex); paintMat.roughness = f.r; paintMat.metalness = f.m; paintMat.clearcoat = f.cc; paintMat.clearcoatRoughness = f.ccr;
    paintMat.iridescence = f.ir ? 1 : 0; paintMat.iridescenceIOR = 2.0; paintMat.iridescenceThicknessRange = [380, 1150];
    const v = cur(), d = DESIGNS.find(x => x.key === state.des), lay = v?.layout;
    const on = com && lay && d.co && box, seq = ++paintSeq;
    if (!on) { U.uOn.value = 0; return; }
    Promise.all([mascot(d.key).catch(() => null), document.fonts ? document.fonts.load(`800 40px ${FONT}`).catch(() => 0) : 0]).then(([img]) => {
      if (seq !== paintSeq) return;
      const cs = wrapCanvases(d, v, box.size, c.key, c.hex, img);
      for (const k of ['L', 'R', 'T', 'F', 'B']) { const u = U['t' + k]; if (u.value !== blank) u.value.dispose(); const t = new THREE.CanvasTexture(cs[k]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; u.value = t; }
      U.bMin.value.set(...box.min); U.bMax.value.set(...box.max); U.uOn.value = 1;
    });
  }
  async function show(first) {
    const entry = cur(); if (!entry) return;
    const seq = ++loadSeq; wait.hidden = false; wait.textContent = 'Loading ' + entry.name + '…';
    try {
      const m = await model(entry); if (seq !== loadSeq) return;
      if (car) scene.remove(car); car = m.g; scene.add(car); box = m; frame(m, first); paint(); wait.hidden = true;
    } catch (e) { console.warn('home 3D', e); wait.textContent = 'The 3D preview could not load.'; }
  }
  const SHORT = {transit: 'Transit 148″', sprinter_144h: 'Sprinter 144″', express03: 'Express Van', rebel: 'RAM Rebel', ram2019: 'RAM 1500', sierra_at4: 'Sierra AT4', g63: 'G-Wagon', modelx: 'Model X', cybertruck: 'Cybertruck', taycan: 'Porsche Taycan', amggtr: 'AMG GT R', aventador: 'Aventador', supra: 'GR Supra', shelby: 'Mustang Shelby'};
  const short = m => SHORT[m.key] || m.short || m.name.replace(/^(Mercedes-Benz|Mercedes-AMG|Chevrolet|Ford|GMC|Tesla|Toyota|Lamborghini|Porsche)\s+/, '').replace(/\s*\(\d{4}\)$/, '').replace(' Medium Roof', '').replace(' High Roof', ' HR').replace(' Panel Van', ' Van');
  function renderTab() {
    const com = state.tab === 'commercial';
    sec.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === state.tab));
    sec.querySelector('[data-vehs]').innerHTML = vehList().map(m => `<button type="button" data-veh="${m.key}" aria-pressed="${m.key === state.veh[state.tab]}" title="${m.name}">${short(m)}</button>`).join('');
    sec.querySelector('[data-cols]').innerHTML = swatches(com ? BODY : WRAPS, state.col[state.tab]);
    sec.querySelector('[data-collbl]').textContent = com ? 'Vehicle colour' : 'Wrap colour';
    sec.querySelector('[data-deswrap]').hidden = !com;
    sec.querySelector('[data-h3d-lede]').textContent = com ? 'Pick a work vehicle and a ready-made full-wrap design. Drag to turn it around.' : 'Pick a car and try popular colour-change wrap films. Drag to turn it around.';
    const o = sec.querySelector('[data-h3d-open]'); o.textContent = com ? 'Open Design Studio' : 'Open 3D Studio'; o.href = com ? PRE + '/design-studio/' : PRE + '/design-studio/3d/?mode=color';
  }
  sec.addEventListener('click', e => {
    const t = e.target.closest('button[data-tab]'); if (t) { if (t.dataset.tab !== state.tab) { state.tab = t.dataset.tab; renderTab(); show(); } return; }
    const b = e.target.closest('button[data-veh],button[data-col],button[data-des]'); if (!b) return;
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (b.dataset.veh) { state.veh[state.tab] = b.dataset.veh; show(); }
    if (b.dataset.col) { state.col[state.tab] = b.dataset.col; paint(); }
    if (b.dataset.des) { state.des = b.dataset.des; paint(); }
  });
  renderTab();
  const size = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size();
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(() => { if (!visible || document.hidden) return; controls.update(); renderer.render(scene, camera); });
  show(true);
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
