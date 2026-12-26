/**
 * Black Star Gate in the roundabout north of Black Star Square: two solid end blocks, two free
 * piers before and behind the drive, a cornice and an attic, and four black stars back to back.
 * Plan from OpenStreetMap; heights measured on an open photograph against the mapped width.
 */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.1 },
};
const pale = rgb('d6c9ae'),
  moulding = rgb('cdbf9f'),
  plinth = rgb('9d968a'),
  white = rgb('ece9e1'),
  black = rgb('25282c'),
  stroke = rgb('4a443a'),
  dark = rgb('3b352c');

// Metres: half the length and depth, the inner edge of an end block, the free piers, the heights.
const W = 12.4,
  D = 4.95,
  BLOCK = 6.78,
  PIER = [3.58, 4.75],
  PIER_DEPTH = 1.95;
const LINTEL = 10.3,
  CORNICE = 11.85,
  ATTIC = 12.5,
  TOP = 15.9,
  STAR_BASE = 17.75;
const STAR = 2.87;

const rect = (y, x, z) => [
  [-x, y, -z],
  [-x, y, z],
  [x, y, z],
  [x, y, -z],
];

/** Four stars on the sides of a cube. Each narrows to the middle, so the white backs show between. */
function stars(out, plate) {
  const y = STAR_BASE + STAR * Math.cos(Math.PI / 5),
    face = STAR * Math.sin((2 * Math.PI) / 5);
  const ring = Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI * i) / 5,
      r = i % 2 ? STAR * 0.382 : STAR;
    return [r * Math.sin(angle), y + r * Math.cos(angle)];
  });
  const triangle = (points, color) =>
    out.addTriangle(
      'metal',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  for (let side = 0; side < 4; side++) {
    const c = [1, 0, -1, 0][side],
      s = [0, 1, 0, -1][side];
    const at = ([x, h], z) => [x * c + z * s, h, -x * s + z * c];
    for (let i = 0; i < 10; i++) {
      const a = ring[i],
        b = ring[(i + 1) % 10],
        k = (face - plate) / face,
        back = ([x, h]) => [x * k, y + (h - y) * k];
      triangle([at([0, y], face), at(b, face), at(a, face)], black);
      if (plate) {
        const rim = [at(a, face), at(b, face), at(back(b), face - plate), at(back(a), face - plate)];
        quad(out, 'metal', rim, normalFor(rim[0], rim[1], rim[2]), black);
      }
      triangle([at(back(a), face - plate), at(back(b), face - plate), [0, y, 0]], white);
    }
  }
}
const alphabet = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.43, 0.78, 0.43],
  ],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  D: [
    [0, 0, 0, 1],
    [0, 1, 0.65, 1],
    [0.65, 1, 1, 0.72],
    [1, 0.72, 1, 0.28],
    [1, 0.28, 0.65, 0],
    [0.65, 0, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.74, 0.5],
    [0, 0, 1, 0],
  ],
  F: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.53, 0.7, 0.53],
  ],
  I: [[0.5, 0, 0.5, 1]],
  J: [
    [1, 1, 1, 0],
    [1, 0, 0, 0],
    [0, 0, 0, 0.28],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.45],
    [0.5, 0.45, 1, 1],
    [1, 1, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  O: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.52],
    [1, 0.52, 0, 0.52],
    [0, 0.52, 1, 0],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.51],
    [0, 0.51, 1, 0.51],
    [1, 0.51, 1, 0],
    [1, 0, 0, 0],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  1: [
    [0.26, 0.8, 0.53, 1],
    [0.53, 1, 0.53, 0],
    [0.12, 0, 0.94, 0],
  ],
  5: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.52],
    [0, 0.52, 1, 0.52],
    [1, 0.52, 1, 0],
    [1, 0, 0, 0],
  ],
  7: [
    [0, 1, 1, 1],
    [1, 1, 0.27, 0],
  ],
  9: [
    [1, 0, 1, 1],
    [1, 1, 0, 1],
    [0, 1, 0, 0.52],
    [0, 0.52, 1, 0.52],
  ],
};
/** Letters `h` high and `w` wide on a `pitch`, centred on the wall that faces `sign` z. */
function inscription(out, text, y, w, h, pitch, z, sign) {
  const start = -0.5 * (pitch * (text.length - 1) + w);
  for (const [i, char] of [...text].entries()) {
    const x = start + i * pitch;
    for (const [a, b, c, d] of alphabet[char] ?? [])
      beam(
        out,
        'metal',
        [sign * (x + a * w), y + b * h, z],
        [sign * (x + c * w), y + d * h, z],
        0.085,
        0.05,
        stroke,
      );
  }
}
/** A bronze wreath against a wall: `along` runs with the wall, `out` leaves it. */
function wreath(out, center, along, away, segments, sides) {
  const radius = 0.36,
    tube = 0.09;
  const point = (j, i) => {
    const a = (j / segments) * Math.PI * 2,
      t = (i / sides) * Math.PI * 2,
      r = radius + tube * Math.cos(t);
    return center.map(
      (v, n) => v + along[n] * r * Math.cos(a) + (n === 1 ? r * Math.sin(a) : 0) + away[n] * tube * Math.sin(t),
    );
  };
  for (let j = 0; j < segments; j++)
    for (let i = 0; i < sides; i++) {
      const p = [point(j, i), point(j + 1, i), point(j + 1, i + 1), point(j, i + 1)];
      const n = normalFor(p[0], p[1], p[2]);
      const mid = point(j + 0.5, i + 0.5),
        a = ((j + 0.5) / segments) * Math.PI * 2;
      const core = center.map((v, k) => v + along[k] * radius * Math.cos(a) + (k === 1 ? radius * Math.sin(a) : 0));
      const outside = n.reduce((sum, v, k) => sum + v * (mid[k] - core[k]), 0) > 0;
      const q = outside ? p : [...p].reverse();
      quad(out, 'metal', q, normalFor(q[0], q[1], q[2]), dark);
    }
}
function gate(out, detail) {
  for (const side of [-1, 1]) {
    const span = (a, b) => (side < 0 ? [-b, -a] : [a, b]);
    // The ground falls about two metres to the south-east end, so the foundation goes below it.
    const [f0, f1] = span(PIER[0] - 0.3, W + 0.35);
    box(out, 'trim', [f0, -3, -D - 0.35], [f1, 0.5, D + 0.35], plinth);
    const [b0, b1] = span(BLOCK, W);
    box(out, 'stone', [b0, 0.5, -D], [b1, LINTEL, D], pale);
    const [p0, p1] = span(...PIER);
    for (const z of [-D, D - PIER_DEPTH])
      box(out, 'stone', [p0, 0.5, z], [p1, LINTEL, z + PIER_DEPTH], pale);
    if (detail >= 2) {
      const [d0, d1] = span(BLOCK - 0.06, BLOCK + 0.1);
      box(out, 'metal', [d0, 0.52, -0.55], [d1, 2.75, 0.55], dark);
    }
  }
  box(out, 'stone', [-W, LINTEL, -D], [W, CORNICE, D], pale);
  loft(
    out,
    'trim',
    [
      rect(CORNICE, W + 0.12, D + 0.12),
      rect(CORNICE + 0.28, W + 0.9, D + 0.9),
      rect(ATTIC - 0.12, W + 1, D + 1),
      rect(ATTIC, W + 0.85, D + 0.85),
    ],
    moulding,
  );
  const cap = TOP - 0.55;
  box(out, 'stone', [-W + 0.1, ATTIC, -D + 0.1], [W - 0.1, cap, D - 0.1], pale);
  box(out, 'trim', [-W - 0.08, cap, -D - 0.08], [W + 0.08, TOP, D + 0.08], moulding);
  for (const sign of [-1, 1]) {
    const layer = (x0, x1, y0, y1, near, far, slot, color) =>
      box(
        out,
        slot,
        [x0, y0, sign > 0 ? near : -far],
        [x1, y1, sign > 0 ? far : -near],
        color,
      );
    if (detail) {
      // The middle of the attic steps forward and carries the framed date.
      layer(-4.86, 4.86, ATTIC, cap, D - 0.1, D + 0.06, 'stone', pale);
      layer(-4.86, 4.86, cap, TOP + 0.03, D + 0.08, D + 0.24, 'trim', moulding);
    }
    if (detail >= 2) {
      for (const [x0, x1, y0, y1] of [
        [-4.5, 4.5, 13.34, 13.46],
        [-4.5, 4.5, 14.84, 14.96],
        [-4.5, -4.38, 13.46, 14.84],
        [4.38, 4.5, 13.46, 14.84],
      ])
        layer(x0, x1, y0, y1, D + 0.06, D + 0.14, 'trim', moulding);
      inscription(out, 'AD 1957', 13.86, 0.42, 0.6, 0.88, sign * (D + 0.08), sign);
      inscription(out, 'FREEDOM AND JUSTICE', 10.85, 0.42, 0.58, 0.82, sign * (D + 0.02), sign);
    }
  }
  if (detail >= 2) {
    const [segments, sides] = detail > 2 ? [20, 6] : [12, 4];
    for (const sign of [-1, 1]) {
      for (const x of [-11.72, -7.5, -4.165, 4.165, 7.5, 11.72])
        wreath(out, [x, 9.05, sign * D], [1, 0, 0], [0, 0, sign], segments, sides);
      for (const z of [-4.15, 4.15])
        wreath(out, [sign * W, 9.05, z], [0, 0, 1], [sign, 0, 0], segments, sides);
    }
  }
  box(out, 'metal', [-3.6, TOP, -3.5], [3.6, STAR_BASE - 0.35, 3.5], white);
  box(out, 'metal', [-3.25, STAR_BASE - 0.35, -3.2], [3.25, STAR_BASE, 3.2], white);
  stars(out, detail ? 0.14 : 0);
}
export const buildSkyline = (out) => gate(out, 0);
export const buildDistrict = (out) => gate(out, 1);
export const buildStreet = (out) => gate(out, 2);
export const buildCloseup = (out) => gate(out, 3);
