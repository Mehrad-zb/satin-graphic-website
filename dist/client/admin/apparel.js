/* Satin Admin — Apparel products: which garments the website sells (apparel page rack + cards, Design Studio product list).
   Add / remove / reorder garments, rename (English + Farsi), choose the catalog product that sets the price and colours,
   the default colour, the 3D shape, and upload an own 3D model (.g3dz) or picture. API: /api/admin/apparel… (satin-new/apparel_admin.php). */
(() => {
'use strict';
const A = () => window.SatinAdmin;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const KINDS = [['tshirt', 'T-shirt'], ['vneck', 'V-neck T-shirt'], ['polo', 'Polo'], ['sweatshirt', 'Sweatshirt'], ['hoodie', 'Hoodie'], ['cap', 'Cap'], ['beanie', 'Beanie'], ['tank', 'Tank top'], ['joggers', 'Joggers'], ['bucket', 'Bucket hat']];
let LIST = [], CAT = [], COLOURS = {};
// the built-in list (same as satin/apparel/lineup.mjs) until the first save
const DEFAULT_LINEUP = [
  {"id": "tshirt", "name": "Classic Cotton Tee", "fa": "تی‌شرت نخی کلاسیک", "kind": "tshirt", "product": "apparel-men-g500", "colour": "White", "note": "Gildan Heavy Cotton G500", "model": "/satin/apparel/models/tshirt.glb", "enabled": true, "ink": {"front": [[12, 16], [0, 0.12], [0.36, 0.48]], "back": [[12, 16], [0, 0.18], [0.36, 0.48]]}},
  {"id": "tee-premium", "name": "Premium Soft Tee", "fa": "تی‌شرت سافت پریمیوم", "kind": "tshirt", "product": "apparel-men-g640", "colour": "Black", "note": "Gildan Softstyle G640", "model": "/satin/apparel/models/tee-premium.glb", "enabled": true, "ink": {"front": [[12, 16], [0.015, 0.15], [0.32, 0.427]], "back": [[12, 16], [0.015, 0.19], [0.32, 0.427]]}},
  {"id": "hoodie", "name": "Heavy Blend Hoodie", "fa": "هودی ضخیم", "kind": "hoodie", "product": "apparel-men-g185", "colour": "Black", "note": "Gildan Heavy Blend G185", "model": "/satin/apparel/models/hoodie.glb", "enabled": true, "ink": {"front": [[12, 12], [0, 0.11], [0.32, 0.32]], "back": [[12, 16], [0, -0.02], [0.34, 0.453]]}},
  {"id": "crewneck", "name": "Crewneck Sweatshirt", "fa": "سویشرت یقه‌گرد", "kind": "sweatshirt", "product": "apparel-men-g180", "colour": "Navy", "note": "Gildan Heavy Blend G180", "model": "/satin/apparel/models/crewneck.glb", "enabled": true, "ink": {"front": [[12, 16], [0, 0.15], [0.32, 0.427]], "back": [[12, 16], [0, 0.2], [0.32, 0.427]]}},
  {"id": "polo", "name": "Performance Polo", "fa": "پولو اسپرت", "kind": "polo", "product": "apparel-men-88181", "colour": "True Royal", "note": "Core 365 88181", "model": "/satin/apparel/models/polo.glb", "enabled": true, "ink": {"front": [[10, 13.3], [0, 0.1], [0.3, 0.4]], "back": [[12, 16], [0, 0.17], [0.33, 0.44]]}},
  {"id": "polo-pocket", "name": "Pocket Polo", "fa": "پولو جیب‌دار", "kind": "polo", "product": "apparel-men-7006", "colour": "Light Blue Heather", "note": "M&O 7006", "model": "/satin/apparel/models/polo-pocket.glb", "enabled": true, "ink": {"front": [[10, 13.3], [0, 0.1], [0.3, 0.4]], "back": [[12, 16], [0, 0.17], [0.33, 0.44]]}},
  {"id": "cap", "name": "Structured Baseball Cap", "fa": "کلاه نقاب‌دار", "kind": "cap", "product": "apparel-hats-6277", "colour": "Black", "note": "Flexfit 6277", "model": "/satin/apparel/models/cap.glb", "enabled": true, "ink": {"front": [[4.5, 2.25], [0, 0.08], [0.5, 0.25]]}},
  {"id": "hoodie-premium", "name": "Premium Pullover Hoodie", "fa": "هودی پریمیوم", "kind": "hoodie", "product": "apparel-men-3719", "colour": "Dk Gray Heather", "note": "Bella + Canvas 3719", "model": "/satin/apparel/models/hoodie-premium.glb", "enabled": true, "ink": {"front": [[12, 12], [0, 0.07], [0.3, 0.3]], "back": [[12, 16], [0, -0.105], [0.34, 0.453]]}},
  {"id": "polo-classic", "name": "Classic Piqué Polo", "fa": "پولو پیکه کلاسیک", "kind": "polo", "product": "apparel-men-7002", "colour": "", "note": "M&O 7002", "model": "/satin/apparel/models/polo-classic.glb", "enabled": true, "ink": {"front": [[10, 13.3], [0, 0], [0.3, 0.4]], "back": [[12, 16], [0, 0.11], [0.33, 0.44]]}},
  {"id": "vneck-tee", "name": "V-Neck Tee", "fa": "تی‌شرت یقه هفت", "kind": "vneck", "product": "apparel-men-g64v", "colour": "Navy", "note": "Gildan Softstyle V-neck G64V", "model": "/satin/apparel/models/vneck-tee.glb", "enabled": true, "ink": {"front": [[12, 16], [0, 0.055], [0.32, 0.427]], "back": [[12, 16], [0, 0.2], [0.32, 0.427]]}},
  {"id": "hoodie-oversized", "name": "Oversized Hoodie", "fa": "هودی اورسایز", "kind": "hoodie", "product": "apparel-men-s700", "colour": "Black", "note": "Champion S700", "model": "/satin/apparel/models/hoodie-oversized.glb", "enabled": true, "ink": {"front": [[12, 12], [0, -0.07], [0.3, 0.3]], "back": [[12, 16], [0, -0.085], [0.34, 0.453]]}},
  {"id": "zip-hoodie", "name": "Zip-Up Hoodie", "fa": "هودی زیپ‌دار", "kind": "hoodie", "product": "apparel-men-g185", "colour": "Navy", "note": "Priced as Gildan G185", "model": "/satin/apparel/models/zip-hoodie.glb", "enabled": true, "ink": {"front": [[4, 4], [0.12, 0.08], [0.1, 0.1]], "back": [[12, 16], [0, -0.025], [0.34, 0.453]]}},
  {"id": "crop-hoodie", "name": "Women's Cropped Hoodie", "fa": "هودی کراپ زنانه", "kind": "hoodie", "product": "apparel-youth-g185b", "colour": "Light Pink", "note": "Priced as Gildan G185B", "model": "/satin/apparel/models/crop-hoodie.glb", "enabled": true, "ink": {"front": [[10, 10], [0, -0.07], [0.3, 0.3]], "back": [[11, 11], [0, -0.06], [0.32, 0.32]]}},
  {"id": "tank-women", "name": "Women's Fitted Tank", "fa": "تاپ زنانه", "kind": "tank", "product": "apparel-women-b8800", "colour": "Black", "note": "Bella + Canvas B8800", "model": "/satin/apparel/models/tank-women.glb", "enabled": true, "ink": {"front": [[10, 13.3], [0, 0.115], [0.32, 0.427]], "back": [[10, 13.3], [0, 0.2], [0.32, 0.427]]}},
  {"id": "joggers", "name": "Fleece Joggers", "fa": "شلوار اسلش", "kind": "joggers", "product": "apparel-men-g180", "colour": "Black", "note": "Priced as Gildan G180", "model": "/satin/apparel/models/joggers.glb", "enabled": true, "ink": {"front": [[4, 5], [0.09, 0.25], [0.1, 0.125]]}},
  {"id": "bucket-hat", "name": "Bucket Hat", "fa": "کلاه باکت", "kind": "bucket", "product": "apparel-hats-6245cm", "colour": "Black", "note": "Priced as Yupoong 6245CM", "model": "/satin/apparel/models/bucket-hat.glb", "enabled": true, "ink": {"front": [[4.5, 2.25], [0, 0.06], [0.6, 0.3]]}}
];
const STAGE = 'https://new.satingraphic.ca'; // renders live on the staging site until it is published
const CSS = `.apa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.apa-card{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--line,#e3e6ea);border-radius:14px;background:var(--card,#fff)}
.apa-card.off{opacity:.55}.apa-top{display:flex;gap:12px;align-items:center}
.apa-th{position:relative;flex:none;width:72px;height:72px;border-radius:12px;background:#f2f4f8;overflow:hidden}
.apa-th>i{position:absolute;inset:7%;background:var(--c);-webkit-mask:var(--img) center/contain no-repeat;mask:var(--img) center/contain no-repeat}
.apa-th>i::after{content:"";position:absolute;inset:0;background:var(--img) center/contain no-repeat;mix-blend-mode:multiply}
.apa-th>img{position:absolute;inset:6%;width:88%;height:88%;object-fit:contain}
.apa-card label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut,#5b6472)}
.apa-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.apa-row>label{flex:1;min-width:120px}
.apa-files{display:flex;gap:6px;flex-wrap:wrap;font-size:12px}.apa-files span{color:#2a6aa8;word-break:break-all}
.apa-price{font-size:13px;font-weight:700;color:#0f172a}`;
const kindLabel = k => (KINDS.find(x => x[0] === k) || [k, k])[1];
const garment = id => CAT.find(g => g.id === id);
function colourHex(it) { const g = garment(it.product), i = g ? Math.max(0, g.colors.indexOf(it.colour)) : 0; return (COLOURS[it.product] || [])[i] || '#1b2a4a'; }
function thumb(it) {
  if (it.thumb) return `<span class="apa-th"><img src="${STAGE}${esc(it.thumb)}" alt=""></span>`;
  return `<span class="apa-th"><img src="${STAGE}/studio/models/renders/${esc({tank: 'tshirt', joggers: 'sweatshirt', bucket: 'cap'}[it.kind] || it.kind || 'tshirt')}-front.webp" alt=""><b style="position:absolute;right:5px;bottom:5px;width:16px;height:16px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #cbd5e1;background:${colourHex(it)}"></b></span>`;
}
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'garment';

async function route() {
  if (!document.getElementById('apa-css')) { const st = document.createElement('style'); st.id = 'apa-css'; st.textContent = CSS; document.head.append(st); }
  const c = A().shell('Apparel products', 'Website', '<div class="card empty">Loading…</div>', '/apparel-products');
  $('[data-actions]').innerHTML = '<button class="btn sm ghost" data-add>+ Add garment</button> <button class="btn sm" data-save>Save changes</button>';
  try {
    const [res, data, cols] = await Promise.all([A().api('/apparel'), import('/apparel-data.mjs'), import('/apparel-colours.mjs')]);
    CAT = data.GARMENTS; COLOURS = cols.APPAREL_COLOURS;
    LIST = (res.items && res.items.length ? res.items : DEFAULT_LINEUP).map(x => ({...x}));
  } catch (e) { c.innerHTML = `<div class="card err">${esc(e.message)}</div>`; return; }
  const price = {};
  const priceOf = id => price[id] || (price[id] = fetch('/api/rules/quote', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id, values: {}})}).then(r => r.json()).then(j => (j?.quote?.subtotal ?? 0) / 100).catch(() => 0));
  const catOptions = sel => CAT.map(g => `<option value="${esc(g.id)}" ${g.id === sel ? 'selected' : ''}>${esc(g.name.replace(/\s*\|.*$/, '').slice(0, 70))} · ${esc(g.id.replace(/^apparel-/, ''))}</option>`).join('');
  const draw = () => {
    c.innerHTML = `<p class="hint">${LIST.filter(m => m.enabled !== false).length} of ${LIST.length} garments are shown on the website (apparel page and Design Studio). The price and the colours come from the catalog product you choose; change prices in Catalog. A 3D model (.glb from inkdin, or .g3dz) or picture you upload replaces the standard one for that garment.</p>
      <div class="apa-grid">${LIST.map((m, i) => `<div class="apa-card ${m.enabled !== false ? '' : 'off'}" data-i="${i}">
        <div class="apa-top">${thumb(m)}<div style="flex:1;min-width:0"><b>${esc(m.name)}</b><div class="apa-price" data-price="${esc(m.product)}">…</div><div class="hint" style="margin:0">${esc(kindLabel(m.kind))}</div></div></div>
        <div class="apa-row"><label>Name<input class="input" data-f="name" value="${esc(m.name)}"></label><label>Name (Farsi)<input class="input" data-f="fa" dir="rtl" value="${esc(m.fa || '')}"></label></div>
        <label>Catalog product (price, sizes, colours)<select class="input" data-f="product">${catOptions(m.product)}</select></label>
        <div class="apa-row"><label>3D shape<select class="input" data-f="kind">${KINDS.map(([k, l]) => `<option value="${k}" ${k === m.kind ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Default colour<select class="input" data-f="colour">${(garment(m.product)?.colors || []).map(n => `<option ${n === m.colour ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
        <div class="apa-row"><label>Short note<input class="input" data-f="note" value="${esc(m.note || '')}"></label><label style="flex:0 0 110px">Turn 3D model<select class="input" data-f="rot">${[0, 90, 180, 270].map(d => `<option value="${d}" ${+(m.rot || 0) === d ? 'selected' : ''}>${d}°</option>`).join('')}</select></label></div>
        <div class="apa-files"><label class="btn sm ghost" style="flex-direction:row">3D model…<input type="file" accept=".glb,.g3dz" hidden data-up="model"></label><label class="btn sm ghost" style="flex-direction:row">Picture…<input type="file" accept="image/png,image/jpeg,image/webp" hidden data-up="thumb"></label>
          ${m.model ? `<span>3D: ${esc(m.model.split('/').pop())} <a href="#" data-clear="model">remove</a></span>` : ''}${m.thumb ? `<span>Picture: ${esc(m.thumb.split('/').pop())} <a href="#" data-clear="thumb">remove</a></span>` : ''}</div>
        <div class="apa-row"><label style="flex-direction:row;align-items:center;gap:6px;color:inherit"><input type="checkbox" data-on ${m.enabled !== false ? 'checked' : ''}> Show on website</label><span style="flex:1"></span>
          <button class="btn sm ghost" data-up-btn ${i ? '' : 'disabled'}>↑</button><button class="btn sm ghost" data-down ${i < LIST.length - 1 ? '' : 'disabled'}>↓</button><button class="btn sm ghost" data-rm>Remove</button></div></div>`).join('')}</div>`;
    c.querySelectorAll('[data-price]').forEach(el => priceOf(el.dataset.price).then(v => { el.textContent = v ? 'From $' + v.toFixed(2) : 'No price in the catalog'; }));
    c.querySelectorAll('.apa-card').forEach(card => {
      const i = +card.dataset.i, m = LIST[i];
      card.querySelectorAll('[data-f]').forEach(el => el.onchange = el.oninput = () => {
        m[el.dataset.f] = el.value;
        if (el.dataset.f === 'product') { const g = garment(m.product); if (g && !g.colors.includes(m.colour)) m.colour = g.colors[0]; if (!m.note) m.note = g?.name.split('|').pop().trim() || ''; draw(); }
        if (el.dataset.f === 'kind' || el.dataset.f === 'colour') draw();
      });
      $('[data-on]', card).onchange = e => { m.enabled = e.target.checked; card.classList.toggle('off', !m.enabled); };
      $('[data-up-btn]', card).onclick = () => { [LIST[i - 1], LIST[i]] = [LIST[i], LIST[i - 1]]; draw(); };
      $('[data-down]', card).onclick = () => { [LIST[i + 1], LIST[i]] = [LIST[i], LIST[i + 1]]; draw(); };
      $('[data-rm]', card).onclick = () => A().confirmBox('Remove ' + m.name + '?', 'It disappears from the website after you save. You can add it again with “+ Add garment”.', () => { LIST.splice(i, 1); draw(); }, {yesLabel: 'Remove', danger: true});
      card.querySelectorAll('[data-clear]').forEach(a => a.onclick = e => { e.preventDefault(); m[a.dataset.clear] = ''; draw(); });
      card.querySelectorAll('[data-up]').forEach(inp => inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return; A().toast('Uploading ' + f.name + '…');
        const fd = new FormData(); fd.append('file', f);
        try { const r = await A().apiForm('/apparel/upload', fd); m[inp.dataset.up] = r.url; A().toast(f.name + ' uploaded. Save changes to use it.'); draw(); } catch (e) { A().toast(f.name + ': ' + e.message); }
      });
    });
  };
  $('[data-add]').onclick = () => {
    const g = CAT.find(x => x.category === 't-shirts') || CAT[0];
    let id = 'new-garment', n = 2; while (LIST.some(x => x.id === id)) id = 'new-garment-' + n++;
    LIST.push({id, name: 'New garment', fa: '', kind: 'tshirt', product: g.id, colour: g.colors[0], note: g.name.split('|').pop().trim(), enabled: true}); draw();
    c.lastElementChild?.lastElementChild?.scrollIntoView({behavior: 'smooth', block: 'center'});
  };
  $('[data-save]').onclick = async () => {
    const seen = {}; LIST.forEach(m => { if (!m.id || /^new-garment/.test(m.id)) m.id = slug(m.name); let id = m.id, k = 2; while (seen[id]) id = m.id + '-' + k++; m.id = id; seen[id] = 1; });
    try { LIST = (await A().api('/apparel/save', {items: LIST})).items; A().toast('Saved. new.satingraphic.ca shows the new list now.'); draw(); }
    catch (e) { A().toast(e.message); }
  };
  draw();
}
window.SatinApparelProducts = { route };
})();
