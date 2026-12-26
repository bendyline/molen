/**
 * Syrian National Library, Damascus: a long travertine block whose floors overhang the ones below, cut
 * by dark ribbons, over a wide flight of steps.
 *
 * Meters. +Z is the entrance front (southwest), +X runs along it to the southeast. The origin is the
 * middle of the block, y = 0 the pavement at the foot of the steps. The plan is OpenStreetMap way
 * 564818331 (101.4 by 36.2 m) with its low annex, way 1076370789. The order of the bands comes from an
 * open photograph of the front, their heights and the roof from an open photograph from the mountain.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'stone_travertine', slot: 'wall', roughness: 0.85, metallic: 0 },
  trim: { graph: 'stone_travertine', slot: 'trim', roughness: 0.8, metallic: 0 },
  steps: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  bronze: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.05 },
  green: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.95, metallic: 0 },
};

const C = {
  stone: rgb('d9bfa6'),
  band: rgb('e0c9b2'),
  groove: rgb('b89c83'),
  soffit: rgb('b89f88'),
  pillar: rgb('dcd0c0'),
  step: rgb('d8cfc2'),
  riser: rgb('b5aa9b'),
  white: rgb('e6e1d8'),
  glass: rgb('231f20'),
  pane: rgb('37302f'),
  bronze: rgb('453a34'),
  roof: rgb('dfdacf'),
  tent: rgb('b3a996'),
  plant: rgb('6b6a66'),
  bush: rgb('4b6335'),
};

const L = 50.7,
  D = 18.1,
  FOOT = -4;
const TERRACE = 3.4;
/** Heights of the bands, bottom to top. */
const Y = { soffit: 8.6, fins: 12.5, band1: 15.3, ribbon: 17.8, band2: 20.9, slit: 21.9, top: 31.4 };

/** The walls of a rectangle of half-size (l, d) as facades: front, right, back, left. */
const sides = (l, d) => [
  { F: facade([0, d], [1, 0]), half: l },
  { F: facade([l, 0], [0, -1]), half: d },
  { F: facade([0, -d], [-1, 0]), half: l },
  { F: facade([-l, 0], [0, 1]), half: d },
];
const slab = (out, slot, l, d, y0, y1, color, bottom = true) =>
  abox(out, slot, [-l, y0, -d], [l, y1, d], color, { bottom });

function block(out, level) {
  // Core behind the ribbons and the entrance, then the overhanging stone bands.
  slab(out, 'glass', L - 2, D - 2, Y.soffit - 0.2, Y.ribbon + 0.2, C.glass, true);
  slab(out, 'trim', L - 0.9, D - 0.9, Y.fins, Y.band1, C.band);
  slab(out, 'stone', L, D, Y.ribbon, Y.band2, C.stone);
  slab(out, 'glass', L - 0.35, D - 0.35, Y.band2 - 0.1, Y.slit + 0.1, C.glass, false);
  slab(out, 'stone', L, D, Y.slit, Y.top - 0.7, C.stone);
  const rim = (l, d, y0, y1) => {
    for (const { F, half } of sides(l, d)) fbox(out, 'trim', F, -half, half, y0, y1, -0.6, 0.1, C.band);
  };
  rim(L, D, Y.top - 0.7, Y.top);
  // The back is one plain wall; the ribbons stop short of it.
  abox(out, 'stone', [-L, FOOT, -D - 0.02], [L, Y.slit + 0.05, -D + 2.4], C.stone);
  // Floor slab over the entrance, floor under the fins.
  slab(out, 'trim', L - 0.7, D - 0.7, Y.soffit, Y.soffit + 0.35, C.soffit);
  slab(out, 'steps', L - 0.7, D - 0.7, FOOT, TERRACE, C.step, false);

  const bays = level === 0 ? 1.07 : level === 1 ? 2.1 : 4.2;
  const lines = level === 0 ? 1.52 : level === 1 ? 3.04 : 0;
  for (const [i, { F, half }] of sides(L, D).entries()) {
    if (i !== 2 && level < 3) {
      const n = Math.round((2 * half - 2.4) / bays);
      for (let k = 0; k <= n; k++) {
        const u = -half + 1.2 + (k / n) * (2 * half - 2.4);
        const w = level > 1 ? 0.5 : 0.11;
        fbox(out, 'bronze', F, u - w, u + w, Y.soffit + 0.3, Y.fins + 0.02, level > 1 ? -1.95 : -1.7, -0.95, C.bronze);
      }
    }
    if (!lines) continue;
    const m = Math.round((2 * half) / lines);
    for (let k = 1; k < m; k++) {
      // Grooves in pairs, as in the photograph: every third joint is missing.
      if (level === 0 && k % 3 === 0) continue;
      const u = -half + (k / m) * 2 * half;
      const strip = (y0, y1) =>
        quad4(out, 'stone', F.P(u - 0.07, y0, 0.03), F.P(u + 0.07, y0, 0.03), F.P(u + 0.07, y1, 0.03), F.P(u - 0.07, y1, 0.03), C.groove);
      strip(Y.slit + 0.05, Y.top - 0.75);
      if (i !== 2) strip(Y.ribbon + 0.1, Y.band2 - 0.05);
    }
  }
}

/** Ground floor: an open entrance hall behind three pillars, two rows of windows beside it. */
function ground(out, level) {
  const z = D - 2.6;
  const E0 = -8,
    E1 = 14.6;
  slab(out, 'glass', L - 3.4, D - 5, TERRACE, Y.soffit, C.glass, false);
  const wing = (F, u0, u1) => {
    fbox(out, 'steps', F, u0, u1, FOOT, 3.9, -1, 0, C.pillar);
    fbox(out, 'trim', F, u0, u1, 5.7, 6.75, -1, 0, C.band, { bottom: true });
    fbox(out, 'trim', F, u0, u1, 8.3, Y.soffit, -1, 0, C.band, { bottom: true });
    for (const [a, b] of [
      [3.9, 5.7],
      [6.75, 8.3],
    ]) {
      quad4(out, 'glass', F.P(u0, a, -0.3), F.P(u1, a, -0.3), F.P(u1, b, -0.3), F.P(u0, b, -0.3), C.pane);
      if (level > 1) continue;
      const n = Math.round((u1 - u0) / (level ? 4 : 2));
      for (let k = 0; k <= n; k++) {
        const u = u0 + (k / n) * (u1 - u0);
        fbox(out, 'bronze', F, Math.max(u0, u - 0.06), Math.min(u1, u + 0.06), a, b, -0.3, -0.16, C.bronze);
      }
    }
  };
  const front = facade([0, z], [1, 0]);
  wing(front, -(L - 2.6), E0);
  wing(front, E1, L - 2.6);
  wing(facade([L - 2.6, 0], [0, -1]), -(D - 2.6), D - 2.4);
  wing(facade([-L + 2.6, 0], [0, 1]), -(D - 2.4), D - 2.6);
  for (const x of [-5.4, 1.3, 8]) {
    abox(out, 'steps', [x - 0.55, TERRACE, D - 2.3], [x + 0.55, Y.soffit, D - 1.1], C.pillar);
  }
  if (level > 1) return;
  const door = facade([0, D - 5], [1, 0]);
  for (let x = -7.6; x < 14.4; x += level ? 4 : 2) fbox(out, 'bronze', door, x - 0.07, x + 0.07, TERRACE, Y.soffit, 0, 0.12, C.bronze);
  for (const x of [-2.1, 4.6]) fbox(out, 'bronze', door, x - 1.6, x + 1.6, TERRACE, 6.2, 0.02, 0.2, C.pane);
  fbox(out, 'bronze', door, -7.9, 14.5, 6.2, 6.4, 0, 0.16, C.bronze);
}

/** Terrace and the wide steps, with white cheeks, planters down the middle and a water cascade. */
function approach(out, level) {
  const x0 = -8,
    x1 = 37,
    z0 = D - 0.7,
    zt = D + 4.6;
  abox(out, 'steps', [x0 - 1, FOOT, z0], [x1 + 1, TERRACE, zt], C.step, { bottom: false });
  const n = level === 0 ? 20 : level === 1 ? 10 : 4;
  const run = 7.6;
  if (level > 2) {
    const a = [x0, 0, zt + run],
      b = [x1, 0, zt + run],
      c = [x1, TERRACE, zt],
      d = [x0, TERRACE, zt];
    quad4(out, 'steps', a, b, c, d, C.step);
    fan(out, 'steps', [b, [x1, 0, zt], c], C.step);
    fan(out, 'steps', [[x0, 0, zt], a, d], C.step);
    return;
  }
  for (let k = 0; k < n; k++) {
    const z = zt + (run * (n - k)) / n;
    abox(out, 'steps', [x0, FOOT, zt - 0.1], [x1, (TERRACE * (k + 0.5)) / n, z], k % 2 ? C.step : C.white, { bottom: false });
  }
  for (const [a, b] of [
    [x0 - 1, x0 + 0.1],
    [x1 - 0.1, x1 + 1],
  ]) {
    abox(out, 'steps', [a, FOOT, zt - 2.4], [b, TERRACE + 1, zt + 1.4], C.white, { bottom: false });
    // Sloping top of the cheek.
    const [p, q] = [zt + 1.4, zt + run + 0.5];
    quad4(out, 'steps', [a, 0.9, q], [b, 0.9, q], [b, TERRACE + 1, p], [a, TERRACE + 1, p], C.white);
    quad4(out, 'steps', [a, FOOT, q], [b, FOOT, q], [b, 0.9, q], [a, 0.9, q], C.white);
    quad4(out, 'steps', [b, FOOT, q], [b, FOOT, p], [b, TERRACE + 1, p], [b, 0.9, q], C.white);
    quad4(out, 'steps', [a, FOOT, p], [a, FOOT, q], [a, 0.9, q], [a, TERRACE + 1, p], C.white);
  }
  if (level > 1) return;
  const pots = level ? 3 : 6;
  for (let k = 0; k < pots; k++) {
    const t = (k + 0.5) / pots;
    const y = TERRACE * (1 - t),
      z = zt + run * t;
    abox(out, 'steps', [3.9, y - 1, z - 0.6], [5.3, y + 0.55, z + 0.6], C.white);
    abox(out, 'green', [4.05, y + 0.5, z - 0.45], [5.15, y + 1.15, z + 0.45], C.bush);
  }
  for (let k = 0; k < 4; k++) {
    const y = TERRACE + 0.5 - k * 0.95,
      z = zt + k * 1.9;
    abox(out, 'steps', [21.5 - k * 0.7, FOOT, z - 0.4], [27.5 + k * 0.7, y, z + 1.6], C.riser, { bottom: false });
    abox(out, 'glass', [21.8 - k * 0.7, y - 0.2, z - 0.1], [27.2 + k * 0.7, y + 0.04, z + 1.3], rgb('7e979b'));
  }
}

function annex(out, level) {
  abox(out, 'stone', [-37.4, FOOT, D - 1], [-9.1, 13, D + 16.9], C.band, { bottom: false });
  if (level > 2) return;
  const y = 13;
  for (const [a, b] of [
    [[-37.4, D + 16.5], [-9.1, D + 16.9]],
    [[-37.4, D], [-37, D + 16.9]],
    [[-9.5, D], [-9.1, D + 16.9]],
  ])
    abox(out, 'trim', [a[0], y - 0.02, a[1]], [b[0], y + 0.7, b[1]], C.band);
  abox(out, 'roof', [-37, y - 0.1, D], [-9.5, y + 0.05, D + 16.5], C.roof);
  if (level > 1) return;
  const walls = [
    [facade([-23.25, D + 16.9], [1, 0]), 13],
    [facade([-37.4, D + 8.5], [0, 1]), 7.4],
    [facade([-9.1, D + 8.5], [0, -1]), 7.4],
  ];
  for (const [F, half] of walls)
    fbox(out, 'glass', F, -half, half, 4.2, 5.6, 0, 0.05, C.pane);
}

/** Two low gabled roofs over the reading rooms, plant rooms beside them, a pale walk on the front. */
function roof(out, level) {
  const y = Y.top - 0.68;
  abox(out, 'roof', [-L + 0.55, y - 0.3, -D + 0.55], [L - 0.55, y, D - 0.55], C.roof);
  for (const [a, b] of [
    [-31, -6],
    [8, 38],
  ]) {
    abox(out, 'bronze', [a + 0.3, y, -8], [b - 0.3, y + 0.8, 5.2], C.plant);
    gableRoof(out, 'roof', [a, -1.4], [b, -1.4], 13.4, y + 0.8, y + 2.9, C.tent, {
      overhang: 0.3,
      endSlot: 'glass',
      endColor: C.pane,
    });
  }
  if (level > 2) return;
  for (const [x, w, z, h] of [
    [-33, 9, -12.6, 2.2], [-19, 8, -12.6, 2.4], [-6, 7, -12.6, 2.2], [14, 12, -12.6, 2], [-42, 7, -1, 1.6],
  ])
    abox(out, 'stone', [x - w / 2, y, z - 2.6], [x + w / 2, y + h, z + 2.6], C.soffit);
  if (level > 1) return;
  for (const [x, z] of [[-39.5, 3], [-36.5, 4], [-41, 5.4], [2, -2], [4, 3.4]]) abox(out, 'bronze', [x - 1, y, z - 0.9], [x + 1, y + 1.5, z + 0.9], C.plant);
}

function library(out, level) {
  block(out, level);
  ground(out, level);
  approach(out, level);
  annex(out, level);
  roof(out, level);
}

const over = ['steps', 'stone', 'roof', 'trim', 'glass', 'bronze', 'green'];
const finish = (build) => layered(outward(build), { over, grade: 0 });
export const buildMaster = finish((out) => library(out, 0));
export const buildStreet = buildMaster;
export const buildDistrict = finish((out) => library(out, 2));
export const buildSkyline = finish((out) => library(out, 3));
