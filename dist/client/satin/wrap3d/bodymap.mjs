// Which 3D model belongs to a Design Studio vehicle body. Only exact (or the same vehicle, same cab / roof / length) matches:
// a body without its own model shows the 2D sides only — never a different car.
export const BODY3D = {
  'sedan-model3': 'tesla_model_3', 'sedan-camry': 'camry', 'sedan-elantra': 'elantra',
  'suv-rav4': 'rav4_19', 'suv-fullsize-3row': 'santafe21',
  'pickup-ram-crew': 'ram2019', 'pickup-tacoma-double': 'tacoma16', 'pickup-hd-crew': 'f250', 'pickup-santa-cruz': 'santacruz',
  'pickup-cybertruck': 'cybertruck', 'pickup-sierra-3500hd-dually': 'sierra', 'pickup-ram-3500-dually': 'ram3500', 'pickup-tundra-trd': 'tundra',
  'transit-148-medium': 'transit',
  'sprinter-144-std': 'sprinter', 'sprinter-144-high': 'sprinter_144h', 'sprinter-170-high': 'sprinter_170h',
  'express-135': 'express03', 'minivan-fullsize-cargo': 'express03',
  'minivan-sienna': 'sienna', 'minivan-odyssey-2015': 'odyssey', 'minivan-odyssey-2022': 'odyssey',
  'box-16': 'hino_300_box_2012'
};
export function modelForBody(body) { return body ? BODY3D[String(body.id || '')] || null : null; }
export const has3DModel = id => !!BODY3D[id];
