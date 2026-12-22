/** The small three-nave neo-Gothic church facing the Río Cali boulevard. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, prism } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.34 },
  iron: { slot: 'trim', graph: 'metal_painted', metallic: 0.41, roughness: 0.69 },
};
const white = rgb('ece7dc');
const pale = rgb('f8f2e7');
const stone = rgb('b6afa6');
const roof = rgb('82766d');
const shade = rgb('232b2b');
const brass = rgb('88774b');
const red = rgb('553934');
const glass = ['526766', '66647c', '795850', '6e684b'].map(rgb);
const front = 14.04;
const footing = -1.68;

export const baseParts = [
  [
    [-5.0, -11.86],
    [5.12, -11.86],
    [5.19, 13.94],
    [-4.97, 14.13],
  ],
  [
    [-9.04, -11.63],
    [-4.94, -11.84],
    [-4.94, -7.61],
    [-9.03, -7.51],
  ],
  [
    [-0.91, -14.43],
    [9.36, -14.43],
    [9.34, -7.96],
    [-0.91, -7.96],
  ],
  [
    [-8.16, 8.77],
    [-4.94, 8.81],
    [-4.94, 14.13],
    [-8.3, 14.16],
  ],
];
export const stepBox = [-0.65, 13.99, 1.62, 17.52];

function gabled(out, left, right, back, front, eaves, ridge) {
  const x = (left + right) / 2;
  const a = [left, eaves, back],
    b = [right, eaves, back],
    c = [right, eaves, front],
    d = [left, eaves, front];
  const p = [x, ridge, back],
    q = [x, ridge, front];
  quad4(out, 'tile', a, d, q, p, roof);
  quad4(out, 'tile', b, p, q, c, roof);
  tri(out, 'plaster', a, p, b, white);
  tri(out, 'plaster', d, c, q, white);
}

function coping(out, x, z, y, width, height, tint = pale) {
  const h = width / 2;
  box(out, 'stone', [x - h, y, z - h], [x + h, y + height, z + h], tint);
}

function finial(out, x, z, y, w, h) {
  const ring = [
    [x - w, y, z - w],
    [x + w, y, z - w],
    [x + w, y, z + w],
    [x - w, y, z + w],
  ];
  for (let i = 0; i < 4; i++) tri(out, 'stone', ring[i], ring[(i + 1) % 4], [x, y + h, z], pale);
  coping(out, x, z, y - 0.19, 2 * w + 0.14, 0.2);
}

function lancet(out, point, w, bottom, top, tier, fill = shade, bands = 1) {
  const spring = bottom + (top - bottom) * 0.76;
  const n = [3, 5, 7, 10][tier];
  const arc = (dir, t, width, bleed) => [
    dir * width * (1 - t),
    spring + (top - spring + bleed) * t * (1.55 - 0.55 * t),
  ];
  const draw = (a, d) => point(a[0], a[1], d);
  const l = point(-w, bottom, 0),
    r = point(w, bottom, 0),
    L = point(-w, spring, 0),
    R = point(w, spring, 0);
  quad4(out, 'glass', l, r, R, L, fill);
  const center = point(0, spring, 0);
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    tri(out, 'glass', center, draw(arc(1, a, w, 0), 0), draw(arc(1, b, w, 0), 0), fill);
    tri(out, 'glass', center, draw(arc(-1, b, w, 0), 0), draw(arc(-1, a, w, 0), 0), fill);
  }
  for (let band = 0; band < bands; band++) {
    const wi = w + band * 0.105,
      wo = wi + 0.105;
    const depth = 0.043 + band * 0.026;
    for (const side of [-1, 1]) {
      const x = side * wi,
        X = side * wo;
      const jamb = [
        [x, bottom],
        [X, bottom],
        [X, spring],
        [x, spring],
      ].map((p) => draw(p, depth));
      if (side < 0) jamb.reverse();
      quad4(out, 'stone', ...jamb, pale);
      for (let i = 0; i < n; i++) {
        const lo = i / n,
          hi = (i + 1) / n;
        const points = [
          arc(side, lo, wi, band * 0.16),
          arc(side, lo, wo, (band + 1) * 0.16),
          arc(side, hi, wo, (band + 1) * 0.16),
          arc(side, hi, wi, band * 0.16),
        ].map((p) => draw(p, depth));
        if (side < 0) points.reverse();
        quad4(out, 'stone', ...points, pale);
      }
    }
  }
  if (tier) {
    beam(
      out,
      'stone',
      point(0, bottom - 0.03, 0.075),
      point(0, top - 0.1, 0.075),
      0.048,
      0.05,
      pale,
    );
    if (tier >= 2)
      for (const dy of [0.34, 0.58]) {
        const y = bottom + (top - bottom) * dy;
        beam(out, 'stone', point(-w, y, 0.07), point(w, y, 0.07), 0.043, 0.041, pale);
      }
  }
}

function rosette(out, x, y, z, r, tier) {
  const n = [10, 16, 24, 32][tier];
  const p = (a, k, h = 0) => [x + k * Math.cos(a), y + k * Math.sin(a), z + h];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(out, 'glass', [x, y, z], p(a, r), p(b, r), glass[i % glass.length]);
    quad4(
      out,
      'stone',
      p(a, r, 0.042),
      p(a, r + 0.12, 0.042),
      p(b, r + 0.12, 0.042),
      p(b, r, 0.042),
      pale,
    );
  }
  if (tier)
    for (let i = 0; i < (tier === 1 ? 6 : 8); i++) {
      const a = (2 * Math.PI * i) / (tier === 1 ? 6 : 8);
      beam(out, 'stone', [x, y, z + 0.057], p(a, r, 0.057), 0.045, 0.041, pale);
    }
}

function spire(out, tier) {
  box(out, 'plaster', [-1.83, 7.02, 10.25], [1.83, 17.24, front + 0.01], white);
  box(out, 'stone', [-1.96, 16.44, 10.08], [1.96, 16.69, front + 0.15], pale);
  box(out, 'plaster', [-1.38, 16.67, 10.8], [1.38, 21.12, 13.69], white);
  box(out, 'stone', [-1.5, 20.64, 10.68], [1.5, 20.9, 13.81], pale);
  const at = (dx, y, d) => [dx, y, front + 0.023 + d];
  lancet(out, at, 1.27, 9.3, 14.66, tier, shade, tier === 3 ? 3 : 2);
  rosette(out, 0, 15.77, front + 0.037, 0.55, tier);
  const bell = (dx, y, d) => [dx, y, 13.703 + d];
  lancet(out, bell, 0.7, 17.2, 20.2, tier, shade, 1);
  const z = 12.25,
    y = 20.86;
  const ring = [
    [-1.33, -1.33],
    [1.33, -1.33],
    [1.33, 1.33],
    [-1.33, 1.33],
  ];
  const atLevel = ([x, dz], h, s) => [x * s, y + h, z + dz * s];
  for (let i = 0; i < 4; i++) {
    const ft = atLevel(ring[i], 0, 1),
      top = atLevel(ring[i], 8.39, 0.09);
    beam(out, 'stone', ft, top, 0.19, 0.18, pale);
    if (tier) finial(out, ft[0], ft[2], 20.87, 0.2, 1.68);
  }
  const levels = tier
    ? [
        [0.14, 0.99],
        [1.93, 0.76],
        [4.0, 0.54],
        [6.1, 0.3],
        [8.35, 0.09],
      ]
    : [
        [0.14, 0.99],
        [4.0, 0.54],
        [8.35, 0.09],
      ];
  for (const [h, s] of levels) {
    const points = ring.map((p) => atLevel(p, h, s));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      beam(out, 'stone', points[i], points[j], tier === 0 ? 0.13 : 0.095, 0.1, pale);
      if (tier >= 2 && h < 6.0) {
        const higher = atLevel(ring[j], h + 1.51, s - 0.176);
        beam(out, 'stone', points[i], higher, 0.061, 0.058, pale);
      }
    }
  }
  box(out, 'iron', [-0.051, 29.15, z - 0.059], [0.051, 30.57, z + 0.059], brass);
  box(out, 'iron', [-0.38, 29.95, z - 0.057], [0.38, 30.075, z + 0.057], brass);
}

function build(out, tier) {
  const heights = [7.34, 4.78, 4.91, 6.91];
  for (let i = 0; i < baseParts.length; i++) {
    prism(out, 'base', baseParts[i], footing, 0.54, stone);
    prism(out, 'plaster', baseParts[i], 0.54, heights[i], white);
    prism(out, 'stone', baseParts[i], heights[i], heights[i] + 0.19, pale);
  }
  box(out, 'plaster', [-2.88, 0.54, -11.64], [2.88, 10.18, front - 0.08], white);
  gabled(out, -3.0, 3.0, -11.79, front - 0.12, 10.16, 13.29);
  gabled(out, -5.08, -2.77, -7.46, 12.98, 7.49, 8.98);
  gabled(out, 2.77, 5.26, -7.46, 12.98, 7.49, 8.98);
  gabled(out, -0.68, 9.24, -14.31, -8.1, 5.08, 6.6);
  box(out, 'plaster', [-4.82, 0.57, 12.92], [4.83, 7.64, front + 0.13], white);
  box(out, 'plaster', [-2.25, 0.64, 12.72], [2.25, 10.28, front + 0.18], white);
  box(out, 'stone', [-5.15, 6.27, 13.4], [5.15, 6.55, front + 0.24], pale);
  const threshold = front + 0.145;
  for (const [x, w, y, fill] of [
    [-3.48, 0.82, 4.44, red],
    [0, 1.26, 6.71, red],
    [3.48, 0.82, 4.44, red],
  ]) {
    const point = (dx, y, d) => [x + dx, y, (x === 0 ? front + 0.186 : threshold) + d];
    lancet(out, point, w, 0.56, y, tier, fill, [1, 2, 3, 3][tier]);
    if (x && tier) rosette(out, x, 5.33, front + 0.147, 0.43, tier);
  }
  for (const x of [-4.91, -2.17, 2.17, 4.91]) {
    const big = Math.abs(x) < 3;
    const y = big ? 9.17 : 7.63;
    box(out, 'stone', [x - 0.29, 0.56, 13.65], [x + 0.29, y, front + 0.49], white);
    finial(out, x, front + 0.11, y, 0.29, big ? 2.36 : 1.72);
  }
  for (const sign of [-1, 1]) {
    for (const z of tier ? [-6.89, -2.31, 2.27, 6.85, 11.39] : [-6.89, 11.39]) {
      const x = sign * 5.11;
      const x0 = sign > 0 ? x - 0.05 : x - 0.51,
        x1 = sign > 0 ? x + 0.51 : x + 0.05;
      box(out, 'stone', [x0, 0.54, z - 0.26], [x1, 7.17, z + 0.26], white);
      finial(out, (x0 + x1) / 2, z, 7.12, 0.23, 1.3);
    }
    if (tier)
      for (const z of [-4.62, -0.04, 4.54, 9.11]) {
        const x = sign > 0 ? 5.18 : -5.015;
        const point = (dx, y, d) => [x + sign * d, y, z - sign * dx];
        lancet(out, point, 0.81, 2.28, 5.75, tier, glass[(Math.round(z) + 8) % glass.length], 1);
      }
    if (tier >= 2)
      for (const z of [-5.45, -0.9, 3.65, 8.34]) {
        const point = (dx, y, d) => [sign * (2.898 + d), y, z - sign * dx];
        lancet(out, point, 0.59, 8.38, 9.72, tier, shade, 1);
      }
  }
  const n = [3, 4, 5, 6][tier];
  for (let i = 0; i < n; i++)
    box(
      out,
      'base',
      [stepBox[0], -0.29, stepBox[1]],
      [stepBox[2], 0.12 + (0.48 * i) / n, stepBox[3] - ((stepBox[3] - stepBox[1]) * 0.85 * i) / n],
      stone,
    );
  spire(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildMaster = outward((out) => build(out, 3), { grade: -2 });
