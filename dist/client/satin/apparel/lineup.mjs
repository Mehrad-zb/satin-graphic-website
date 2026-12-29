// Apparel line-up: the garments the website sells (rack, apparel page cards, Design Studio product list).
// Edited in Admin › Apparel products, saved as /satin/apparel/lineup.json; this default is used until that file exists.
// item: {id, name, fa?, kind: tshirt|vneck|polo|sweatshirt|hoodie|cap|tank|joggers|bucket (print areas + fallback model), product: catalog id (prices + ordering),
//        colour (default colour on the rack), rot? (turn the own model, degrees), note?, model? (own 3D model: .glb from inkdin or .g3dz), thumb? (picture url), enabled}
import {APPAREL_COLOURS} from '/apparel-colours.mjs';
import {GARMENTS} from '/apparel-data.mjs';

export const DEFAULT_LINEUP = [
  {"id": "tshirt", "name": "Classic Cotton Tee", "fa": "تی‌شرت نخی کلاسیک", "kind": "tshirt", "product": "apparel-men-g500", "colour": "White", "note": "Gildan Heavy Cotton G500", "model": "/satin/apparel/models/tshirt.glb", "enabled": true, "ink": {"front": [[12, 16], [0, 0.12], [0.36, 0.48]], "back": [[12, 16], [0, 0.18], [0.36, 0.48]]}},
  {"id": "tee-premium", "name": "Premium Soft Tee", "fa": "تی‌شرت سافت پریمیوم", "kind": "tshirt", "product": "apparel-men-g640", "colour": "Black", "note": "Gildan Softstyle G640", "model": "/satin/apparel/models/tee-premium.glb", "enabled": true, "ink": {"front": [[12, 16], [0.015, 0.15], [0.32, 0.427]], "back": [[12, 16], [0.015, 0.19], [0.32, 0.427]]}},
  {"id": "hoodie", "name": "Heavy Blend Hoodie", "fa": "هودی ضخیم", "kind": "hoodie", "product": "apparel-men-g185", "colour": "Black", "note": "Gildan Heavy Blend G185", "model": "/satin/apparel/models/hoodie.glb", "enabled": true, "ink": {"front": [[12, 12], [0, 0.11], [0.32, 0.32]], "back": [[12, 16], [0, -0.02], [0.34, 0.453]]}},
  {"id": "crewneck", "name": "Crewneck Sweatshirt", "fa": "سویشرت یقه‌گرد", "kind": "sweatshirt", "product": "apparel-men-g180", "colour": "Navy", "note": "Gildan Heavy Blend G180", "model": "/satin/apparel/models/crewneck.glb", "enabled": true, "ink": {"front": [[12, 16], [0, 0.15], [0.32, 0.427]], "back": [[12, 16], [0, 0.2], [0.32, 0.427]]}},
  {"id": "polo", "name": "Performance Polo", "fa": "پولو اسپرت", "kind": "polo", "product": "apparel-men-88181", "colour": "True Royal", "note": "Core 365 88181", "model": "/satin/apparel/models/polo.glb", "enabled": true, "ink": {"front": [[10, 13.3], [0, 0.1], [0.3, 0.4]], "back": [[12, 16], [0, 0.17], [0.33, 0.44]]}},
  {"id": "polo-pocket", "name": "Pocket Polo", "fa": "پولو جیب‌دار", "kind": "polo", "product": "apparel-men-7006", "colour": "Light Blue Heather", "note": "M&O 7006", "model": "/satin/apparel/models/polo-pocket.glb", "enabled": false, "ink": {"front": [[10, 13.3], [0, 0.1], [0.3, 0.4]], "back": [[12, 16], [0, 0.17], [0.33, 0.44]]}},
  {"id": "cap", "name": "Structured Baseball Cap", "fa": "کلاه نقاب‌دار", "kind": "cap", "product": "apparel-hats-6277", "colour": "Black", "note": "Flexfit 6277", "model": "/satin/apparel/models/cap.glb", "enabled": true, "ink": {"front": [[4.5, 2.25], [0, 0.08], [0.5, 0.25]]}},
  {"id": "hoodie-premium", "name": "Premium Pullover Hoodie", "fa": "هودی پریمیوم", "kind": "hoodie", "product": "apparel-men-3719", "colour": "Dk Gray Heather", "note": "Bella + Canvas 3719", "model": "/satin/apparel/models/hoodie-premium.glb", "enabled": true, "ink": {"front": [[12, 12], [0, 0.07], [0.3, 0.3]], "back": [[12, 16], [0, -0.105], [0.34, 0.453]]}},
  {"id": "polo-classic", "name": "Classic Piqué Polo", "fa": "پولو پیکه کلاسیک", "kind": "polo", "product": "apparel-men-7002", "colour": "", "note": "M&O 7002", "model": "/satin/apparel/models/polo-classic.glb", "enabled": true, "ink": {"front": [[10, 13.3], [0, 0], [0.3, 0.4]], "back": [[12, 16], [0, 0.11], [0.33, 0.44]]}},
  {"id": "vneck-tee", "name": "V-Neck Tee", "fa": "تی‌شرت یقه هفت", "kind": "vneck", "product": "apparel-men-g64v", "colour": "Navy", "note": "Gildan Softstyle V-neck G64V", "model": "/satin/apparel/models/vneck-tee.glb", "enabled": true, "ink": {"front": [[12, 16], [0, 0.055], [0.32, 0.427]], "back": [[12, 16], [0, 0.2], [0.32, 0.427]]}},
  {"id": "hoodie-oversized", "name": "Oversized Hoodie", "fa": "هودی اورسایز", "kind": "hoodie", "product": "apparel-men-s700", "colour": "Black", "note": "Champion S700", "model": "/satin/apparel/models/hoodie-oversized.glb", "enabled": false, "ink": {"front": [[12, 12], [0, -0.07], [0.3, 0.3]], "back": [[12, 16], [0, -0.085], [0.34, 0.453]]}},
  {"id": "zip-hoodie", "name": "Zip-Up Hoodie", "fa": "هودی زیپ‌دار", "kind": "hoodie", "product": "apparel-men-g185", "colour": "Navy", "note": "Priced as Gildan G185", "model": "/satin/apparel/models/zip-hoodie.glb", "enabled": true, "ink": {"front": [[4, 4], [0.12, 0.08], [0.1, 0.1]], "back": [[12, 16], [0, -0.025], [0.34, 0.453]]}},
  {"id": "crop-hoodie", "name": "Women's Cropped Hoodie", "fa": "هودی کراپ زنانه", "kind": "hoodie", "product": "apparel-youth-g185b", "colour": "Light Pink", "note": "Priced as Gildan G185B", "model": "/satin/apparel/models/crop-hoodie.glb", "enabled": true, "ink": {"front": [[10, 10], [0, -0.07], [0.3, 0.3]], "back": [[11, 11], [0, -0.06], [0.32, 0.32]]}},
  {"id": "tank-women", "name": "Women's Fitted Tank", "fa": "تاپ زنانه", "kind": "tank", "product": "apparel-women-b8800", "colour": "Black", "note": "Bella + Canvas B8800", "model": "/satin/apparel/models/tank-women.glb", "enabled": true, "ink": {"front": [[10, 13.3], [0, 0.115], [0.32, 0.427]], "back": [[10, 13.3], [0, 0.2], [0.32, 0.427]]}},
  {"id": "joggers", "name": "Fleece Joggers", "fa": "شلوار اسلش", "kind": "joggers", "product": "apparel-men-g180", "colour": "Black", "note": "Priced as Gildan G180", "model": "/satin/apparel/models/joggers.glb", "enabled": true, "ink": {"front": [[4, 5], [0.09, 0.25], [0.1, 0.125]]}},
  {"id": "bucket-hat", "name": "Bucket Hat", "fa": "کلاه باکت", "kind": "bucket", "product": "apparel-hats-6245cm", "colour": "Black", "note": "Priced as Yupoong 6245CM", "model": "/satin/apparel/models/bucket-hat.glb", "enabled": true, "ink": {"front": [[4.5, 2.25], [0, 0.06], [0.6, 0.3]]}}
];

async function load() {
  try {
    const r = await fetch('/satin/apparel/lineup.json', {cache: 'no-cache'});
    if (r.ok) { const j = await r.json(); if (Array.isArray(j?.items) && j.items.length) return j.items.map(i => i.ink || !DEFAULT_LINEUP.some(d => d.id === i.id) ? i : {...i, ink: DEFAULT_LINEUP.find(d => d.id === i.id).ink}); }
  } catch {}
  return DEFAULT_LINEUP;
}
const ALL = await load();
export const LINEUP_ALL = ALL;
export const LINEUP = ALL.filter(i => i.enabled !== false && i.product);
export const LINEUP_IDS = LINEUP.map(i => i.product);
export const lineupFor = (productId, itemId) => LINEUP.find(i => i.id === itemId && i.product === productId) || LINEUP.find(i => i.product === productId) || null;
export const lineupName = (i, lang = 'en') => (lang === 'fa' && i.fa) || i.name;

// "From" price: the server quote for one piece with the default options (catalog price, cached for the visit)
const PRICE = {};
export function fromPrice(productId) {
  if (PRICE[productId]) return PRICE[productId];
  let cached = null; try { cached = JSON.parse(sessionStorage.getItem('ap-from:' + productId) || 'null'); } catch {}
  if (cached && Date.now() - cached.t < 36e5) return (PRICE[productId] = Promise.resolve(cached.v));
  return (PRICE[productId] = fetch('/api/rules/quote', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id: productId, values: {}})})
    .then(r => r.json()).then(j => { const v = (j?.quote?.subtotal ?? 0) / 100; try { sessionStorage.setItem('ap-from:' + productId, JSON.stringify({v, t: Date.now()})); } catch {} return v; })
    .catch(() => 0));
}
export const money = v => v ? '$' + v.toFixed(2) : '';

// colour swatch of an item (catalog colour name -> hex) and a small tinted 3D-render thumbnail
export const garmentOf = item => GARMENTS.find(g => g.id === item.product) || null;
export function colourHex(item, name = item.colour) {
  const g = garmentOf(item), i = g ? Math.max(0, g.colors.indexOf(name)) : 0;
  return (APPAREL_COLOURS[item.product] || [])[i] || '#14202c';
}
export const THUMB_CSS = `.apl-th{position:relative;display:block;flex:none;width:58px;height:58px;border-radius:12px;background:#f2f4f8;overflow:hidden}
.apl-th>i{position:absolute;inset:7%;background:var(--c);-webkit-mask:var(--img) center/contain no-repeat;mask:var(--img) center/contain no-repeat}
.apl-th>i::after{content:"";position:absolute;inset:0;background:var(--img) center/contain no-repeat;mix-blend-mode:multiply}
.apl-th>img{position:absolute;inset:6%;width:88%;height:88%;object-fit:contain}`;
export function thumbHTML(item, colour) {
  if (item.thumb) return `<span class="apl-th"><img src="${item.thumb}" alt="" loading="lazy"></span>`;
  const RK = {tank: 'tshirt', joggers: 'sweatshirt', bucket: 'cap'}, img = `url('/studio/models/renders/${RK[item.kind] || item.kind || 'tshirt'}-front.webp')`;
  return `<span class="apl-th"><i style="--c:${colour || colourHex(item)};--img:${img}"></i></span>`;
}
