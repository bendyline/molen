/** White wave bands and continuous glazing of Fliport's 2019 Wutong waterfront venue. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  band: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark recessed glazing',
    roughness: 0.44,
  },
};
const white = rgb('deded3'),
  ivory = rgb('e6e4d8');
const dark = rgb('566c70');
const base = rgb('aca99c'),
  seam = rgb('b6bdb7');

// OSM way 905682726 in the local frame. The broad end is at +X.
const perimeter = [
  [94, 74],
  [75, 86],
  [43, 79],
  [-3, 69],
  [-50, 60],
  [-91, 66],
  [-114, -23],
  [-82, -33],
  [-60, -29],
  [0, -41],
  [67, -57],
  [98, -63],
  [110, -54],
  [104, 11],
];
function venue(out, detail) {
  const steps = [1, 3, 6, 10][detail],
    n = steps * perimeter.length;
  const levels = [
    [-4, 1],
    [1, 1],
    [4, 0.956],
    [4.4, 0.987],
    [5.3, 0.987],
    [5.6, 0.956],
    [9, 0.95],
    [9.4, 0.986],
    [10.3, 0.986],
    [10.6, 0.95],
    [14, 0.945],
    [14.4, 0.98],
    [15.3, 0.98],
    [15.6, 0.945],
    [18.3, 0.94],
    [21, 0.68],
    [23, 0.42],
    [23.9, 0.18],
  ];
  function ring(y, scale) {
    return Array.from({ length: n }, (_, i) => {
      const t = i / steps,
        j = Math.floor(t),
        s = t - j,
        a = perimeter[j],
        b = perimeter[(j + 1) % perimeter.length];
      const x = a[0] + s * (b[0] - a[0]),
        z = a[1] + s * (b[1] - a[1]);
      const wave = y > 2 && y < 20 ? 1.2 * Math.sin((4 * Math.PI * i) / n) : 0;
      return [x * scale, y + wave, z * scale];
    });
  }
  const rows = levels.map(([y, s]) => ring(y, s));
  for (let j = 1; j < rows.length; j++) {
    const below = rows[j - 1],
      above = rows[j];
    const window = [2, 6, 10, 14].includes(j);
    const slot = j === 1 ? 'wall' : window ? 'glass' : j <= 14 ? 'band' : 'roof';
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const points = [below[i], above[i], above[k], below[k]];
      const tint = j === 1 ? base : window ? dark : j <= 14 ? white : ivory;
      quad(out, slot, points, normalFor(...points), tint);
      if (detail && window && i % (detail === 1 ? 3 : 1) === 0) {
        beam(out, 'band', below[i], above[i], 0.16, 0.16, seam);
      }
    }
  }
  for (const [slot, row, sign, color] of [
    ['wall', rows[0], -1, base],
    ['roof', rows.at(-1), 1, white],
  ]) {
    for (let i = 0; i < n; i++) {
      const v = row[i],
        w = row[(i + 1) % n];
      out.addTriangle(
        slot,
        'palette:#ffffff',
        [[0, v[1], 0], ...(sign > 0 ? [w, v] : [v, w])],
        [0, sign, 0],
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        color,
      );
    }
  }
}
export const buildSkyline = (out) => venue(out, 0);
export const buildDistrict = (out) => venue(out, 1);
export const buildStreet = (out) => venue(out, 2);
export const buildCloseup = (out) => venue(out, 3);
