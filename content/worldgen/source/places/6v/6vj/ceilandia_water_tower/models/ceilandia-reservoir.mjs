/** Reservatório Elevado de Ceilândia: a slim ribbed shaft that opens into a wide funnel. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  ribs: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metalness: 0.2 },
};
// Since 2018 at the latest one coat of beige covers the whole tower.
const beige = rgb('d0bf9f'),
  ribTone = rgb('d5c5a7'),
  gray = rgb('8f9392'),
  light = rgb('d6d5cf'),
  red = rgb('a5503d'),
  dark = rgb('3b3e40');

// Sixteen ribs, turned as on the map.
const RIBS = 16,
  PHASE = (-6.1 * Math.PI) / 180;
const FOOT = -1.2;
// Concrete between the ribs: height, radius, and the first level that keeps the ring.
const shaft = [
  [FOOT, 1.45],
  [19, 1.45],
];
const funnel = [
  [19, 1.45, 0],
  [19.2, 1.78, 1],
  [24.45, 9.02, 0],
];
const shoulder = [
  [24.45, 9.02, 0],
  [24.62, 9.24, 2],
  [24.85, 9.4, 1],
  [25.15, 9.42, 0],
  [25.45, 9.2, 2],
  [25.7, 8.85, 1],
  [26.18, 7.75, 0],
  [26.52, 6.2, 1],
  [26.75, 4, 0],
];
const TOP = 26.88;
// A rib: height and radius of its outer and inner edge. It follows the funnel, turns over the
// shoulder and ends in a free point above the cover.
const rib = [
  [FOOT, 1.7, FOOT, 1.4, 0],
  [19, 1.7, 19.05, 1.4, 0],
  [19.12, 1.94, 19.35, 1.85, 1],
  [23.72, 9.35, 24.45, 8.85, 0],
  [23.95, 9.95, 24.7, 9.1, 1],
  [24.4, 10.3, 24.9, 9.2, 0],
  [24.9, 10.25, 25.1, 9.2, 1],
  [25.3, 9.85, 25.35, 9.05, 2],
  [25.6, 9.25, 25.55, 8.75, 0],
  [26.35, 8, 26, 8, 0],
  [27, 6.95, 26.84, 6.98, 0],
];

// Two lattice masts: east and south of the middle, half width, foot, end of the red part, top.
const masts = [
  [2.45, 1.5, 0.3, 26.7, 29.2, 36.8],
  [-0.1, 2.5, 0.32, 26.7, 29.4, 33.2],
];
// Single poles: east, south, foot, top, radius. Two stand on the points of ribs.
const poles = [
  [2.45, 1.5, 36.8, 37.6, 0.035],
  [1.6, 1.6, 26.75, 35.6, 0.06],
  [-1.5, 2.3, 26.7, 32.6, 0.08],
  [-0.5, 0.1, 26.8, 31.2, 0.05],
  [4.36, -5.4, 26.8, 31.2, 0.035],
  [-5.4, -4.36, 26.8, 31.2, 0.035],
  [-6.2, 0.8, 26.4, 29.3, 0.04],
];
// Dishes: center, direction, radius and shade. The first five are kept in the far level.
const dishes = [
  [1.25, 34.8, 1.5, [-0.4, 0, -0.9], 0.42, light],
  [-0.4, 32.2, 2.1, [0.35, 0, -0.93], 0.45, light],
  [-1.7, 32.2, 2, [-0.5, 0, -0.87], 0.45, light],
  [-0.65, 31.2, 2, [0.1, 0, -1], 0.42, dark],
  [-0.2, 29.6, 3.05, [0.3, 0, 0.95], 0.5, light],
  [3.2, 29.9, 1.4, [0.9, 0, -0.4], 0.36, gray],
  [-1.5, 29.7, 1.85, [-0.3, 0, -0.95], 0.38, light],
  [2.7, 30.9, 1.95, [0.4, 0, 0.92], 0.36, light],
];

function mast(out, tier, [x, z, w, y0, y1, y2]) {
  if (!tier) {
    tube(out, 'metal', [x, y0, z], [x, y1, z], w * 0.6, red, 3);
    tube(out, 'metal', [x, y1, z], [x, y2, z], w * 0.6, light, 3);
    return;
  }
  const leg = (i, y) => {
    const a = (2 * Math.PI * (i % 3)) / 3;
    return [x + w * Math.cos(a), y, z + w * Math.sin(a)];
  };
  for (let i = 0; i < 3; i++) {
    tube(out, 'metal', leg(i, y0), leg(i, y1), 0.04, red, 3);
    tube(out, 'metal', leg(i, y1), leg(i, y2), 0.04, light, 3);
  }
  // Cross rods between the legs, one turn around the mast in every bay.
  const bays = Math.round((y2 - y0) / (tier === 2 ? 0.85 : 2.4));
  const y = (k) => y0 + ((y2 - y0) * k) / bays;
  for (let k = 0; k < bays; k++)
    for (let i = 0; i < 3; i++)
      tube(out, 'metal', leg(i, y(k)), leg(i + 1, y(k + 1)), 0.022, y(k) < y1 ? red : light, 3);
}

function antennas(out, tier) {
  const sides = [3, 4, 6][tier];
  for (const m of masts) mast(out, tier, m);
  for (const [x, z, y0, y1, r] of poles)
    tube(out, 'metal', [x, y0, z], [x, y1, z], tier ? r : r * 1.3, light, sides);
  for (const [x, y, z, d, r, tint] of tier ? dishes : dishes.slice(0, 5)) {
    const back = [x - d[0] * 0.24, y - d[1] * 0.24, z - d[2] * 0.24];
    tube(out, 'metal', back, [x, y, z], r, tint, [5, 8, 14][tier]);
  }
  if (!tier) return;
  // Arms that carry the dishes, and a dark group of small antennas on the tall mast.
  for (const [a, b] of [
    [
      [2.45, 34.7, 1.5],
      [1.3, 34.7, 1.65],
    ],
    [
      [-0.1, 32.1, 2.5],
      [-1.6, 32.1, 2.25],
    ],
    [
      [-6.2, 29, 0.8],
      [-5.2, 29, 0.8],
    ],
  ])
    tube(out, 'metal', a, b, 0.04, gray, sides);
  for (const [x, y, z] of [
    [2.1, 32.3, 1.3],
    [2.75, 32.8, 1.3],
    [2.5, 33.3, 1.9],
  ])
    tube(out, 'metal', [x, y, z], [x, y + 0.7, z], 0.13, dark, 4);
}

function build(out, tier) {
  const step = [1, 2, 4][tier];
  const n = RIBS * step;
  const at = (i, [y, r]) => {
    const a = PHASE + (2 * Math.PI * i) / n;
    return [r * Math.cos(a), y, r * Math.sin(a)];
  };
  const lathe = (list, slot, tint) => {
    const rings = list.filter((p) => (p[2] ?? 0) <= tier);
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < n; i++)
        quad4(
          out,
          slot,
          at(i + 1, rings[j - 1]),
          at(i, rings[j - 1]),
          at(i, rings[j]),
          at(i + 1, rings[j]),
          tint,
        );
  };
  lathe(shaft, 'concrete', beige);
  lathe(funnel, 'concrete', beige);
  lathe(shoulder, 'roof', beige);
  const last = shoulder.at(-1);
  for (let i = 0; i < n; i++) tri(out, 'roof', [0, TOP, 0], at(i + 1, last), at(i, last), beige);

  const edges = rib.filter((p) => p[4] <= tier);
  for (let k = 0; k < RIBS; k++) {
    const a = PHASE + (2 * Math.PI * k) / RIBS,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const p = (y, r, side, half) => [r * c - side * half * s, y, r * s + side * half * c];
    const half = (y) => (y < 19.1 ? 0.1 : 0.14);
    for (let j = 1; j < edges.length; j++) {
      const [y0, r0, v0, q0] = edges[j - 1],
        [y1, r1, v1, q1] = edges[j];
      const [h0, h1] = [half(y0), half(y1)];
      quad4(
        out,
        'ribs',
        p(y0, r0, 1, h0),
        p(y0, r0, -1, h0),
        p(y1, r1, -1, h1),
        p(y1, r1, 1, h1),
        ribTone,
      );
      quad4(
        out,
        'ribs',
        p(v0, q0, 1, h0),
        p(y0, r0, 1, h0),
        p(y1, r1, 1, h1),
        p(v1, q1, 1, h1),
        ribTone,
      );
      quad4(
        out,
        'ribs',
        p(y0, r0, -1, h0),
        p(v0, q0, -1, h0),
        p(v1, q1, -1, h1),
        p(y1, r1, -1, h1),
        ribTone,
      );
    }
    // The free point: end face and underside.
    const [y, r, v, q] = edges.at(-1),
      [, , v2, q2] = edges.at(-2);
    quad4(
      out,
      'ribs',
      p(y, r, 1, 0.14),
      p(y, r, -1, 0.14),
      p(v, q, -1, 0.14),
      p(v, q, 1, 0.14),
      ribTone,
    );
    quad4(
      out,
      'ribs',
      p(v, q, 1, 0.14),
      p(v, q, -1, 0.14),
      p(v2, q2, -1, 0.14),
      p(v2, q2, 1, 0.14),
      ribTone,
    );
  }
  antennas(out, tier);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
