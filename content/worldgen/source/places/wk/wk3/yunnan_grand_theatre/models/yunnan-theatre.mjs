import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  fabric: { slot: 'wall', graph: 'metal_perforated_round', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.74 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const warm = ['a78a56', 'b1925d', 'aa8d5a', '9c8354', 'b39768'].map(rgb);
const metal = ['867f71', '8f8572', '968771', '897f70'].map(rgb);
const glazing = ['626f71', '586569', '687477', '606b68'].map(rgb);
const stone = rgb('a2a19a'),
  dark = rgb('726455');
function envelope(a, f) {
  return [0.1043 + 71.25 * f * Math.cos(a), 0.6805 + 71.25 * f * Math.sin(a)];
}
function wall(out, slot, n, p, q, colors) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, slot, p(a), q(a), q(b), p(b), colors[i % colors.length]);
  }
}
function ringPoint(a, f, y) {
  const [x, z] = envelope(a, f);
  return [x, y, z];
}
function brimY(a) {
  return 19.5 + 2.7 * Math.sin(a - 0.28) + 1.9 * Math.sin(2 * a + 0.68) + 0.73 * Math.cos(3 * a);
}
function brimTop(a, r, under = 0) {
  return ringPoint(a, r, brimY(a) + 5.6 * (1 - r) + under + 2.2 * Math.sin((1 - r) * 3.4));
}
function canopy(out, n) {
  for (let k = 0; k < 4; k++) {
    const r = 0.12 + k * 0.22,
      R = r + 0.22;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        b = ((i + 1) * 2 * Math.PI) / n;
      const p = brimTop(a, r),
        q = brimTop(b, r),
        s = brimTop(b, R),
        t = brimTop(a, R);
      tri(out, 'roof', p, q, s, metal[k]);
      tri(out, 'roof', p, s, t, metal[k]);
      const P = brimTop(a, r, -2.0),
        Q = brimTop(b, r, -2.0),
        S = brimTop(b, R, -2.0),
        T = brimTop(a, R, -2.0);
      tri(out, 'bronze', P, S, Q, dark);
      tri(out, 'bronze', P, T, S, dark);
      if (k === 0) {
        tri(out, 'roof', [0, 28.9, 0], q, p, metal[0]);
        tri(out, 'bronze', [0, 26.9, 0], P, Q, dark);
      }
    }
  }
  wall(
    out,
    'fabric',
    n,
    (a) => brimTop(a, 1, -2.0),
    (a) => brimTop(a, 1),
    warm,
  );
}
function roundHall(out, n, detail) {
  const top = (a) => ringPoint(a, 0.81, brimY(a) - 1.88);
  wall(out, 'glass', n, (a) => ringPoint(a, 0.77, 1.62), top, glazing);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    for (const y of detail === 'skyline' ? [8.3] : [1.7, 7.2, 12.5]) {
      const q = ringPoint(a, 0.783, y),
        s = ringPoint(b, 0.783, y);
      beam(out, 'gold', q, s, 0.13, 0.18, dark);
    }
    if (detail !== 'skyline')
      beam(out, 'gold', ringPoint(a, 0.776, 1.58), top(a), 0.17, 0.17, warm[0]);
  }
}
function edgePipes(out, n) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    const h = brimY(a),
      rise = 0.1 + 1.4 * (0.5 + 0.5 * Math.sin(a * 19));
    const lower = h - 5.2 - 3.2 * (0.5 + 0.5 * Math.cos(a * 4 - 1));
    const thickness = 0.2 + 0.12 * (i % 3);
    beam(
      out,
      'gold',
      ringPoint(a, 1.003, lower),
      ringPoint(a, 1.003, h + rise),
      thickness,
      thickness,
      warm[i % 5],
    );
  }
}
// The mapped rear hall and two lateral halls fix the Northwest plaza axis.
export const plinthOutline = [
  [-71.3728, 0.3573],
  [-70.7583, -8.3388],
  [-69.174, -16.9242],
  [-66.5879, -25.0175],
  [-63.0319, -33],
  [-58.4422, -40.1089],
  [-53.0573, -46.9003],
  [-46.8454, -52.9928],
  [-40.1879, -58.3543],
  [-32.6713, -62.6353],
  [-24.9159, -66.3601],
  [-16.4761, -68.7977],
  [-8.147, -70.2655],
  [0.453, -70.7955],
  [9.1491, -70.181],
  [17.7345, -68.5967],
  [25.8277, -66.0105],
  [33.6355, -62.2479],
  [40.9191, -57.8649],
  [47.7106, -52.48],
  [53.8031, -46.2681],
  [59.1646, -39.6106],
  [63.4456, -32.094],
  [66.9956, -24.1318],
  [69.6079, -15.8988],
  [71.0757, -7.5697],
  [71.6057, 1.0303],
  [70.9912, 9.7264],
  [69.4069, 18.3118],
  [66.8208, 26.405],
  [63.0581, 34.2129],
  [58.6751, 41.4965],
  [53.2903, 48.2879],
  [47.0784, 54.3804],
  [40.4209, 59.7419],
  [32.9043, 64.0229],
  [25, 67.5472],
  [25, 56.95],
  [-25, 56.95],
  [-25, 67.5882],
  [-25.5948, 67.3981],
  [-33.4026, 63.6354],
  [-40.6862, 59.2524],
  [-47.4776, 53.8676],
  [-53.5701, 47.6557],
  [-58.9316, 40.9982],
  [-63.2127, 33.4816],
  [-66.7627, 25.5194],
  [-69.375, 17.2864],
  [-70.8428, 8.9572],
];
export const crownForms = [
  {
    center: [-3.657, -18.9248],
    top: 41.7,
    ring: [
      [17.4635, 5.9607],
      [9.6673, 20.6386],
      [-3.4934, 24.0488],
      [-18.0897, 19.5115],
      [-23.1192, 9.9446],
      [-29.5582, -16.4087],
      [-29.066, -42.5755],
      [-13.9104, -58.8319],
      [8.4734, -57.6378],
      [22.0912, -41.8765],
      [21.963, -18.2375],
    ],
  },
  {
    center: [41.8798, -3.5299],
    top: 37.8,
    ring: [
      [58.0316, 4.0911],
      [43.0682, 22.6365],
      [36.6612, 21.8298],
      [28.4719, 18.0991],
      [21.8552, 12.5075],
      [26.5935, -11.1344],
      [39.6814, -29.1381],
      [52.1925, -28.8439],
      [60.6876, -19.1839],
    ],
  },
  {
    center: [-49.1937, -3.8319],
    top: 36.8,
    ring: [
      [-33.8946, -10.8579],
      [-29.3165, 13.9228],
      [-34.448, 19.1561],
      [-43.3479, 22.977],
      [-52.5216, 21.25],
      [-65.4754, -0.33],
      [-68.6993, -20.4219],
      [-61.8379, -30.2188],
      [-47.1484, -29.147],
    ],
  },
];
const foundation = -5.1;
const landing = 1.5;
export const frontStair = {
  edge: 56.9,
  toe: 71.9,
  points: [
    [-22, -2.48],
    [-20, -2.392],
    [-16, -2.203],
    [-8, -1.827],
    [0, -1.45],
    [8, -0.939],
    [16, -0.48],
    [20, -0.48],
    [22, -0.48],
  ],
};

function plinth(out) {
  extrude(out, 'base', plinthOutline, foundation, landing, stone, { top: false });
  const indices = earcut(plinthOutline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((index) => plinthOutline[index]);
    const up = (b[1] - a[1]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[1] - a[1]);
    const face = up ? [a, b, c] : [a, c, b];
    tri(out, 'base', ...face.map(([x, z]) => [x, landing, z]), stone);
  }
}

function jewel(out, form) {
  const {
    center: [cx, cz],
    top,
    ring,
  } = form;
  const level = (point, f, y) => [cx + (point[0] - cx) * f, y, cz + (point[1] - cz) * f];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const low0 = level(a, 0.83, 23.8),
      low1 = level(b, 0.83, 23.8);
    const outer0 = level(a, 1, 30.2),
      outer1 = level(b, 1, 30.2);
    const top0 = level(a, 0.5, top - 1.2),
      top1 = level(b, 0.5, top - 1.2);
    quad4(out, 'bronze', low0, outer0, outer1, low1, warm[i % warm.length]);
    quad4(out, 'roof', outer0, top0, top1, outer1, metal[i % metal.length]);
    tri(out, 'roof', top0, [cx + 0.38, top, cz - 0.3], top1, metal[(i + 1) % metal.length]);
  }
}

function entryStair(out, detail) {
  const { edge, toe, points } = frontStair;
  const count = detail === 'master' ? 18 : detail === 'district' ? 9 : 3;
  const height = (base, i) => base + ((landing - base) * i) / count;
  const sections = detail === 'skyline' ? [points[0], points[4], points[8]] : points;
  const [left, ly] = sections[0];
  const [right, ry] = sections.at(-1);
  for (let i = 0; i < count; i++) {
    const front = toe - ((toe - edge) * i) / count;
    const back = toe - ((toe - edge) * (i + 1)) / count;
    for (let j = 1; j < sections.length; j++) {
      const [x0, y0] = sections[j - 1],
        [x1, y1] = sections[j];
      const a = [x0, height(y0, i), front],
        b = [x1, height(y1, i), front];
      const c = [x1, height(y1, i), back],
        d = [x0, height(y0, i), back];
      quad4(out, 'base', a, b, c, d, stone);
      quad4(out, 'base', d, c, [x1, height(y1, i + 1), back], [x0, height(y0, i + 1), back], stone);
    }
    quad4(
      out,
      'base',
      [left, height(ly, i), front],
      [left, height(ly, i), back],
      [left, foundation, back],
      [left, foundation, front],
      stone,
    );
    quad4(
      out,
      'base',
      [right, height(ry, i), back],
      [right, height(ry, i), front],
      [right, foundation, front],
      [right, foundation, back],
      stone,
    );
  }
  for (let i = 1; i < sections.length; i++) {
    const [x0, y0] = sections[i - 1],
      [x1, y1] = sections[i];
    quad4(
      out,
      'base',
      [x0, foundation, toe],
      [x1, foundation, toe],
      [x1, y1, toe],
      [x0, y0, toe],
      stone,
    );
  }
}

function entranceFrame(out, detail) {
  if (detail === 'skyline') return;
  const angles = [0.93, 1.16, 1.36, 1.78, 1.98, 2.21];
  for (const angle of angles) {
    const head = ringPoint(angle, 0.94, brimY(angle) - 0.7);
    const foot = ringPoint(angle, 0.84, Math.abs(angle - Math.PI / 2) < 0.3 ? 0 : 1.5);
    beam(out, 'bronze', foot, head, 0.47, 0.55, dark);
  }
  for (const x of [-10.5, -6.3, -2.1, 2.1, 6.3, 10.5]) {
    const z = 0.6805 + Math.sqrt(71.25 * 0.778 * (71.25 * 0.778) - x * x);
    abox(out, 'glass', [x - 1.6, 1.5, z], [x + 1.6, 4.95, z + 0.2], glazing[0]);
  }
}

function make(out, detail) {
  const n = detail === 'master' ? 112 : detail === 'district' ? 34 : 14;
  plinth(out);
  roundHall(out, n, detail);
  canopy(out, n);
  if (detail !== 'skyline') edgePipes(out, detail === 'master' ? 224 : 48);
  for (const form of crownForms) jewel(out, form);
  entryStair(out, detail);
  entranceFrame(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
