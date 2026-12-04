/** Wave roof and sea-blue east facades of Chengdu's Global Center. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.6, metallic: 0.2 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.14 },
  window: {
    slot: 'window',
    localRef: 'palette:#4b7182',
    name: 'sea-blue curtain wall',
    roughness: 0.27,
    metallic: 0.17,
  },
  entry: {
    slot: 'door',
    localRef: 'palette:#364d59',
    name: 'sheltered door glazing',
    roughness: 0.47,
    metallic: 0.08,
  },
};
const base = [0.5, 0.51, 0.48];
const white = [0.74, 0.75, 0.72];
const silver = [
  [0.57, 0.61, 0.61],
  [0.59, 0.63, 0.64],
  [0.61, 0.65, 0.64],
  [0.58, 0.61, 0.61],
];
const glass = [
  [0.23, 0.36, 0.44],
  [0.28, 0.42, 0.49],
  [0.3, 0.43, 0.48],
  [0.26, 0.38, 0.46],
];

function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function ridge(x, z) {
  const u = x / 199,
    v = z / 248;
  const main = 67.5 + 28.9 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) * 1.2, 2)), 1.77);
  const wings = 9.2 * Math.exp(-Math.pow((Math.abs(u) - 0.82) / 0.16, 2));
  return main + wings + 3.6 * (1 - v * v) - 12.9 * Math.pow(Math.abs(v), 3);
}
function roof(out, detail) {
  const divisions = { master: 40, district: 20, skyline: 12 }[detail];
  const strips = [-248, -239, -202, -164, -89, 0, 83, 164, 203, 239, 248];
  const faces = detail === 'skyline' ? [-248, -164, 0, 164, 248] : strips;
  for (let i = 0; i < divisions; i++) {
    const a = -199 + (398 * i) / divisions,
      b = -199 + (398 * (i + 1)) / divisions;
    for (let j = 0; j < faces.length - 1; j++) {
      const front = faces[j],
        back = faces[j + 1];
      const p = (x, z) => [x, ridge(x, z), z];
      const slot = j === 0 || j === faces.length - 2 ? 'trim' : 'roof';
      face(
        out,
        slot,
        [p(a, front), p(a, back), p(b, back), p(b, front)],
        slot === 'trim' ? white : silver[(i + j) % silver.length],
      );
    }
    const aft = ridge(a, 248),
      bft = ridge(b, 248);
    face(
      out,
      'trim',
      [
        [a, aft - 4.2, 248],
        [b, bft - 4.2, 248],
        [b, bft, 248],
        [a, aft, 248],
      ],
      white,
    );
    face(
      out,
      'trim',
      [
        [b, bft - 4.2, -248],
        [a, aft - 4.2, -248],
        [a, aft, -248],
        [b, bft, -248],
      ],
      white,
    );
  }
  if (detail === 'skyline') return;
  for (const z of [-237, -187, -111, -20, 78, 160, 228]) {
    const count = detail === 'master' ? 24 : 11;
    const points = Array.from({ length: count }, (_, i) => {
      const x = -197 + (394 * i) / (count - 1);
      return [x, ridge(x, z) + 0.18, z];
    });
    beamPath(out, 'trim', points, 1.17, 0.69, white);
  }
}

function facade(out, sign, detail) {
  const count = { master: 69, district: 30, skyline: 14 }[detail];
  const rows = { master: 7, district: 4, skyline: 1 }[detail];
  const z = sign * 244.3;
  const at = (a, t) => [a, 4 + t * (ridge(a, z) - 6.2), z];
  for (let i = 0; i < count; i++) {
    const a = -197.4 + (394.8 * i) / count,
      b = -197.4 + (394.8 * (i + 1)) / count;
    for (let j = 0; j < rows; j++) {
      const y = j / rows,
        top = (j + 1) / rows;
      const q = [at(a, y), at(b - 0.33, y), at(b - 0.33, top), at(a, top)];
      face(out, 'window', sign > 0 ? q : q.reverse(), glass[(i + j * 3) % glass.length]);
    }
    if (detail === 'skyline') continue;
    const end = at(a, 1)[1];
    box(out, 'trim', [a - 0.16, 4, z - 0.27], [a + 0.18, end, z + 0.27], white);
  }
  if (detail === 'skyline') return;
  for (const y of [10.9, 20.3, 31.2, 42.3])
    box(out, 'trim', [-197.4, y, z - 0.32], [197.4, y + 0.45, z + 0.32], [0.53, 0.6, 0.62]);
}

function wings(out, detail) {
  const count = { master: 38, district: 19, skyline: 7 }[detail];
  for (const sign of [-1, 1]) {
    const x = sign * 197.8;
    for (let i = 0; i < count; i++) {
      const a = -244 + (488 * i) / count,
        b = -244 + (488 * (i + 1)) / count - 0.28;
      const q = [
        [x, 4, a],
        [x, 4, b],
        [x, ridge(x, b) - 1, b],
        [x, ridge(x, a) - 1, a],
      ];
      face(out, 'window', sign < 0 ? q : q.reverse(), glass[(i + 1) % glass.length]);
    }
    if (detail === 'skyline') continue;
    for (const y of [11, 21, 31, 41, 50])
      box(out, 'trim', [x - 0.28, y, -242], [x + 0.28, y + 0.73, 242], white);
  }
}

function entry(out, detail) {
  box(out, 'base', [-199.7, 0, -249.7], [199.7, 3.84, 249.7], base);
  box(out, 'entry', [-76, 3.76, 243.6], [76, 15.6, 246.1], [0.18, 0.27, 0.31]);
  for (const x of [-55, 0, 55]) {
    box(out, 'trim', [x - 24, 15, 243], [x + 24, 16.1, 249.5], white);
    for (const offset of [-20, 20])
      box(out, 'trim', [x + offset - 0.55, 3.8, 248], [x + offset + 0.55, 15.2, 249.4], white);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < 9; i++) {
    const x = -72 + 17.4 * i;
    box(out, 'trim', [x, 3.84, 245.4], [x + 0.29, 13.9, 246.3], white);
  }
}

function build(out, detail) {
  entry(out, detail);
  facade(out, 1, detail);
  facade(out, -1, detail);
  wings(out, detail);
  roof(out, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
