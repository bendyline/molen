import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.81, metallic: 0 },
  lattice: { graph: 'metal_painted', slot: 'trim', roughness: 0.65, metallic: 0.16 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'petrol blue window joints',
    slot: 'window',
    roughness: 0.25,
    metallic: 0.2,
  },
  roof: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.76, metallic: 0.16 },
};

const limestone = [0.7, 0.67, 0.59],
  white = [0.83, 0.81, 0.74],
  cool = [0.21, 0.32, 0.35];
const sides = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
  [-1, 0, 0],
];
const layers = [
  [0, 20, 15, 0],
  [14, 17.8, 14.5, 0.9],
  [42, 15.9, 13.6, 0.7],
  [78, 15.6, 13.2, 1.5],
  [104, 15.9, 13.6, 2.1],
  [110, 13.7, 12.4, 3.6],
];

function plan(t, side, row, delta = 0) {
  const [y, a, b, cx] = row;
  if (side === 0) return [cx + a * t, y, b + delta];
  if (side === 1) return [cx + a + delta, y, -b * t];
  if (side === 2) return [cx - a * t, y, -b - delta];
  return [cx - a - delta, y, b * t];
}

function surface(out, slot, corners, intent, color) {
  const n = normalFor(...corners.slice(0, 3));
  const order =
    n.reduce((v, value, i) => v + value * intent[i], 0) > 0 ? corners : corners.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}

function row(y) {
  const n = layers.findIndex((level) => level[0] >= y);
  if (n <= 0) return layers[Math.max(0, n)];
  const lo = layers[n - 1],
    hi = layers[n],
    t = (y - lo[0]) / (hi[0] - lo[0]);
  return lo.map((v, k) => v + (hi[k] - v) * t);
}

function frame(out, detail) {
  prism(
    out,
    'concrete',
    [
      [-25, -17],
      [19, -18],
      [24, -8],
      [24, 14],
      [14, 19],
      [-20, 18],
      [-25, 7],
    ],
    0,
    2.2,
    limestone,
  );
  for (let side = 0; side < 4; side++) {
    const facing = sides[side];
    for (let i = 1; i < layers.length; i++) {
      const a = layers[i - 1],
        b = layers[i];
      surface(
        out,
        'glass',
        [plan(-1, side, a), plan(1, side, a), plan(1, side, b), plan(-1, side, b)],
        facing,
        cool,
      );
    }
    const caps = [111.3, 122, 115.3, 119.6];
    const p = plan(-1, side, layers.at(-1));
    const q = plan(1, side, layers.at(-1));
    const pTop = [p[0] + (0.2 + 0.7 * facing[0]), caps[side], p[2] + 0.8 * facing[2]];
    const qTop = [q[0] + (0.2 + 0.7 * facing[0]), caps[(side + 1) % 4], q[2] + 0.8 * facing[2]];
    surface(out, 'glass', [p, q, qTop, pTop], facing, cool);
    tube(
      out,
      'lattice',
      [pTop[0], pTop[1] - 0.51, pTop[2]],
      [qTop[0], qTop[1] - 0.51, qTop[2]],
      0.47,
      white,
      4,
    );
    const center = [3.3, 111, 0];
    const n = normalFor(pTop, qTop, center);
    const tri = n[1] > 0 ? [pTop, qTop, center] : [qTop, pTop, center];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      tri,
      normalFor(...tri),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      limestone,
    );
    const interval = detail ? 17.3 : 35;
    for (let y = 2; y < 96; y += interval) {
      const a = row(y),
        b = row(y + 0.5 * interval),
        c = row(y + interval);
      for (const hand of [-1, 1]) {
        const start = plan(hand * 0.98, side, a, 0.61);
        const join = plan((side % 2 ? 0.24 : -0.24) * hand, side, b, 0.61);
        const end = plan(hand * 0.98, side, c, 0.61);
        tube(out, 'lattice', start, join, detail ? 0.45 : 0.61, white, 4);
        tube(out, 'lattice', join, end, detail ? 0.45 : 0.61, white, 4);
      }
    }
    for (let i = 0; i + 1 < layers.length; i++) {
      const start = plan(-0.985, side, layers[i], 0.6);
      if (i === 0) start[1] = 0.6;
      tube(out, 'lattice', start, plan(-0.985, side, layers[i + 1], 0.6), 0.43, white, 4);
    }
    if (detail > 1)
      for (let floor = 4; floor < 107; floor += 3.82) {
        const a = row(floor);
        tube(
          out,
          'lattice',
          plan(-0.965, side, a, 0.024),
          plan(0.965, side, a, 0.024),
          0.045,
          white,
          4,
        );
      }
  }
  box(out, 'lattice', [-23.7, 4.3, 12.9], [18.5, 4.86, 17.3], white);
}

export const buildSkyline = (out) => frame(out, 0);
export const buildDistrict = (out) => frame(out, 1);
export const buildMaster = (out) => frame(out, 2);
