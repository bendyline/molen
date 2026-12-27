import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  seam: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  ceramic: { slot: 'wall', graph: 'tile_ceramic', roughness: 0.74 },
  slat: { slot: 'trim', graph: 'tile_glazed', roughness: 0.65 },
  soffit: { slot: 'trim', graph: 'concrete_plain', roughness: 0.84 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
// Mapped hall outlines of OSM ways 1547649659 through 1547649663,
// rounded to whole meters in the local east and south frame.
const petals = [
  [
    [-58, -177],
    [-66, -177],
    [-71, -174],
    [-75, -171],
    [-75, -164],
    [-69, -140],
    [-58, -123],
    [-46, -108],
    [-35, -100],
    [-20, -93],
    [-9, -88],
    [-6, -115],
    [-8, -135],
    [-13, -151],
    [-24, -165],
    [-35, -172],
    [-46, -177],
  ],
  [
    [-21, -49],
    [-35, -71],
    [-51, -89],
    [-74, -101],
    [-85, -106],
    [-109, -111],
    [-125, -109],
    [-142, -104],
    [-152, -97],
    [-163, -86],
    [-171, -75],
    [-165, -62],
    [-155, -49],
    [-144, -35],
    [-133, -26],
    [-116, -15],
    [-99, -9],
    [-79, -5],
    [-67, -5],
    [-59, -4],
    [-49, -8],
    [-27, -15],
    [-12, -27],
  ],
  [
    [-53, 5],
    [-63, 8],
    [-72, 16],
    [-78, 25],
    [-82, 37],
    [-83, 51],
    [-82, 63],
    [-70, 66],
    [-48, 66],
    [-28, 58],
    [-15, 49],
    [-7, 40],
    [-1, 29],
    [7, 15],
    [-13, 3],
    [-36, 0],
  ],
  [
    [79, 80],
    [63, 80],
    [50, 84],
    [38, 87],
    [26, 95],
    [14, 107],
    [6, 119],
    [0, 130],
    [-1, 140],
    [-3, 156],
    [2, 171],
    [8, 183],
    [16, 190],
    [30, 185],
    [45, 175],
    [58, 164],
    [69, 147],
    [74, 137],
    [78, 125],
    [78, 120],
    [79, 102],
  ],
  [
    [132, 202],
    [137, 193],
    [144, 180],
    [149, 152],
    [148, 134],
    [139, 108],
    [128, 92],
    [118, 76],
    [110, 82],
    [96, 101],
    [89, 122],
    [88, 135],
    [88, 152],
    [92, 171],
    [105, 191],
    [117, 199],
    [126, 202],
  ],
];
const heights = [31, 44, 33, 31, 31];
const white = rgb('e0dfd9'),
  stone = rgb('aeaaa4'),
  metal = rgb('b2b8b8'),
  glass = rgb('64777e');
function make(out, detail) {
  for (const [index, plan] of petals.entries()) {
    const center = plan.reduce((p, v) => p.map((x, i) => x + v[i] / plan.length), [0, 0]);
    const h = heights[index],
      steps = [1, 2, 5][detail],
      n = plan.length * steps;
    const makeRing = (scale, y, sweep = 0) =>
      Array.from({ length: n }, (_, i) => {
        const j = Math.floor(i / steps),
          t = i / steps - j;
        const p = plan[j],
          q = plan[(j + 1) % plan.length];
        const x = (p[0] + t * (q[0] - p[0]) - center[0]) * scale;
        const z = (p[1] + t * (q[1] - p[1]) - center[1]) * scale;
        return [
          center[0] + x,
          y + (sweep * (x * center[0] + z * center[1])) / Math.hypot(...center),
          center[1] + z,
        ];
      });
    const base = makeRing(1, -6),
      deck = makeRing(1, 4.8);
    const eave = makeRing(1, h * 0.76, 0.08),
      crown = makeRing(0.48, h, 0.06);
    const start = makeRing(0.9, 4.8),
      lobby = makeRing(0.9, 11);
    const end = makeRing(0.99, 12);
    const levels = detail
      ? [base, deck, start, lobby, end, eave, crown]
      : [base, deck, eave, crown];
    const slots = detail
      ? ['paving', 'paving', 'glass', 'soffit', 'ceramic', 'seam']
      : ['paving', 'ceramic', 'seam'];
    for (let k = 1; k < levels.length; k++) {
      if (!detail && k === 3) continue;
      const a = levels[k - 1],
        b = levels[k],
        slot = slots[k - 1];
      for (let j = 0; j < n; j++) {
        const r = (j + 1) % n;
        quad4(
          out,
          slot,
          a[j],
          a[r],
          b[r],
          b[j],
          slot === 'paving' ? stone : slot === 'glass' ? glass : slot === 'soffit' ? metal : white,
        );
        if (detail && slot === 'ceramic' && (detail === 2 || j % 3 === 0))
          beam(out, 'slat', a[j], b[j], 0.25, 0.38, metal);
        if (detail === 2 && slot === 'glass' && j % 2 === 0)
          beam(out, 'frame', a[j], b[j], 0.18, 0.2, metal);
      }
    }
    const top = detail ? crown : eave;
    for (let j = 0; j < n; j++) {
      const r = (j + 1) % n;
      tri(
        out,
        'seam',
        top[j],
        top[r],
        [center[0], h + 1.5, center[1]],
        j % 4 ? white : rgb('cdd0cd'),
      );
      tri(out, 'paving', base[r], base[j], [center[0], -6, center[1]], stone);
    }
  }
}
export const buildMaster = (out) => make(out, 2);
export const buildDistrict = (out) => make(out, 1);
export const buildSkyline = (out) => make(out, 0);
