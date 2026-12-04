/** Natural-stone museum with stepped glazed portals and the adjacent concourse bay. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.88, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.15 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.29,
    metallic: 0.13,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.61],
  },
  dark: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.43, metallic: 0.13 },
};

const tau = 2 * Math.PI;
const limestone = [0.782, 0.775, 0.718];
const pale = [0.806, 0.792, 0.734];
const base = [0.603, 0.618, 0.592];
const trim = [0.438, 0.503, 0.489];
const dark = [0.274, 0.361, 0.386];
const glass = [0.344, 0.478, 0.501];
const roof = [0.591, 0.617, 0.588];
const paving = [0.637, 0.643, 0.614];
const garden = [0.372, 0.46, 0.308];
const tint = (color, value) => color.map((v) => v * value);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

const levels = [0.44, 6.22, 12.5, 19.07, 25.42, 30.4];

function portals(out, tier, side) {
  const detail = tier !== 'skyline';
  const w = side > 0 ? 13.7 : 16.5;
  const window = tier === 'skyline' ? 'dark' : 'glass';
  for (let floor = 0; floor < levels.length - 1; floor++) {
    const lo = levels[floor];
    const hi = levels[floor + 1];
    const opening = w + 1.62 * floor;
    const recess = side * (29.2 - 2.32 * floor);
    const color = tint(limestone, 0.955 + (floor % 3) * 0.032);
    for (const x of [-1, 1]) {
      const a = Math.min(x * 37.8, x * opening);
      const b = Math.max(x * 37.8, x * opening);
      box(
        out,
        'stone',
        [a, lo, Math.min(side * 29.22, -0.2)],
        [b, hi, Math.max(side * 29.22, 0.2)],
        color,
      );
      if (!detail) continue;
      const slits = 3 + floor;
      const z = side * 29.26;
      for (let i = 0; i < slits; i++) {
        const m = (i + 0.51) / slits;
        const u = a + (b - a) * m;
        const half = 0.25 + ((i + floor) % 3) * 0.098;
        box(out, 'dark', [u - half, lo + 0.58, z - 0.065], [u + half, hi - 0.44, z + 0.065], dark);
      }
    }
    const plane = (slot, x0, x1, y0, y1, z, clr) => {
      const points = [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ];
      panel(out, slot, side === 1 ? points : points.reverse(), clr);
    };
    const lower = floor === 0 ? lo + 0.53 : lo + 0.27;
    const cluster = detail ? 8 : 3;
    for (let i = 0; i < cluster; i++) {
      const a = -opening + (2 * opening * i) / cluster;
      const b = -opening + (2 * opening * (i + 1)) / cluster;
      const door = floor === 0 && side > 0 && a < 0.1 && b > -0.1;
      const sill = door ? 3.92 : lower;
      plane(window, a, b, sill, hi - 0.31, recess, tint(glass, 0.91 + (i % 5) * 0.047));
      if (detail)
        plane(
          'frame',
          a - 0.045,
          a + 0.045,
          door && a > -0.1 ? sill : lower,
          hi - 0.29,
          recess + side * 0.027,
          trim,
        );
    }
    const setback = floor === 0 ? 29.38 : 31.68 - 2.32 * floor;
    box(
      out,
      'stone',
      [-opening - 0.015, hi - 0.41, Math.min(recess, side * setback)],
      [opening + 0.015, hi - 0.025, Math.max(recess, side * setback)],
      pale,
    );
    box(
      out,
      'foundation',
      [-opening, lo, Math.min(recess, 0)],
      [opening, lo + 0.19, Math.max(recess, 0)],
      paving,
    );
    if (detail)
      box(
        out,
        'frame',
        [-opening + 0.04, hi - 0.49, recess - 0.115],
        [opening - 0.04, hi - 0.38, recess + 0.115],
        trim,
      );
  }
}

function sideWalls(out, tier) {
  for (const side of [-1, 1]) {
    const x = side * 37.55;
    box(out, 'stone', [x - 0.26, 0.44, -29.2], [x + 0.26, 30.4, 29.2], limestone);
    if (tier === 'skyline') continue;
    for (let floor = 0; floor < levels.length - 1; floor++) {
      const slots = 5 + floor * 2;
      const shift = floor % 2 === 0 ? 0.12 : 0.06;
      for (let i = 0; i < slots; i++) {
        const z = -27.3 + (54.5 * (i + shift + 0.22)) / slots;
        const gap = 0.29 + (i % 3) * 0.04;
        const y = levels[floor] + 0.65;
        box(
          out,
          'dark',
          [side * 37.841 - 0.033, y, z - gap],
          [side * 37.841 + 0.033, levels[floor + 1] - 0.39, z + gap],
          dark,
        );
      }
    }
  }
}

function crown(out, tier) {
  box(out, 'roof', [-38.02, 30.38, -29.47], [38.02, 30.81, -13.5], roof);
  box(out, 'roof', [-38.02, 30.38, 13.5], [38.02, 30.81, 29.47], roof);
  for (const [a, b] of [
    [-38.02, -28],
    [-7.7, 7.7],
    [28, 38.02],
  ]) {
    box(out, 'roof', [a, 30.38, -13.55], [b, 30.81, 13.55], roof);
  }
  if (tier === 'skyline') return;
  for (const x of [-17.85, 17.85]) {
    box(out, 'foundation', [x - 10.31, 28.19, -13.58], [x + 10.31, 28.57, 13.58], paving);
    box(out, 'foundation', [x - 9.63, 28.53, -12.64], [x + 9.63, 28.79, 12.64], garden);
  }
}

function concourse(out, tier) {
  const sky = tier === 'skyline';
  const sides = tier === 'master' ? 12 : sky ? 6 : 8;
  box(out, 'foundation', [-24, 5.53, -48.8], [24, 6.23, -27.2], paving);
  for (const x of [-22, 22])
    box(out, 'stone', [x - 0.56, 0, -45.58], [x + 0.56, 5.57, -44.42], base);
  const center = [3.8, 0, -46.8];
  tube(out, 'frame', center, [center[0], 24.24, center[2]], 0.54, trim, sky ? 4 : 8);
  const step = -tau / sides;
  const point = (t, position) => [
    center[0] + (1.49 + 14.84 * position) * Math.cos(t),
    24.2 + 5.8 * position,
    center[2] + (1.49 + 14.84 * position) * Math.sin(t),
  ];
  for (let i = 0; i < sides; i++) {
    const a = i * step;
    const b = a + step;
    panel(out, sky ? 'dark' : 'glass', [point(a, 1), point(b, 1), point(b, 0), point(a, 0)], glass);
    if (!sky)
      tubePath(
        out,
        'frame',
        [[center[0], 23.82, center[2]], point(a, 0), point(a, 0.47), point(a, 1)],
        0.074,
        trim,
        4,
      );
  }
  if (!sky) {
    const rows = tier === 'master' ? 18 : 9;
    for (let i = 0; i < rows; i++) {
      const z = -28.9 - (i * 12.1) / rows;
      box(
        out,
        'foundation',
        [-8.08, 0, z - 10.42 / rows],
        [8.08, 5.51 * (1 - i / rows), z],
        paving,
      );
    }
  }
}

function museum(out, tier) {
  box(out, 'foundation', [-38.1, 0, -29.55], [38.1, 0.44, 29.55], base);
  portals(out, tier, 1);
  portals(out, tier, -1);
  sideWalls(out, tier);
  crown(out, tier);
  concourse(out, tier);
  const rows = tier === 'master' ? 19 : tier === 'district' ? 10 : 4;
  for (let i = 0; i < rows; i++) {
    const z = 32.8 - (i * 13.3) / rows;
    box(out, 'foundation', [-8.6, 0, z - 13.3 / rows], [8.6, (6.05 * (i + 1)) / rows, z], paving);
  }
}

export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
