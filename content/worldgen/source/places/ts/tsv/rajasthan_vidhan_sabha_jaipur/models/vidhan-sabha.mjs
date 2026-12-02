import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.36 },
};
const stone = rgb('ba8c75'),
  pink = rgb('b7816f'),
  pale = rgb('d9b196');
const roof = rgb('b8957b'),
  plinth = rgb('a98979'),
  glass = rgb('494744');
const height = 44.196;
const domeRadius = 15.8496;
const wide = 77;
const main = { x: 29, z: 36, h: 25.1 };
const wing = { x: 25, z: 27, h: 18.9 };
const wingCenters = [-52, 52];

function dome(out, x, z, base, rise, r, steps) {
  profile(
    out,
    [
      [base, r * 1.02, r * 1.02],
      [base + rise * 0.1, r * 1.001, r * 1.001, 'trim', pale],
      [base + rise * 0.16, r * 0.881, r * 0.881, 'roof', roof],
      [base + rise * 0.33, r * 0.872, r * 0.872, 'roof', roof],
      [base + rise * 0.55, r * 0.715, r * 0.715, 'roof', roof],
      [base + rise * 0.74, r * 0.458, r * 0.458, 'roof', roof],
      [base + rise * 0.86, r * 0.25, r * 0.25, 'roof', roof],
      [base + rise * 0.9, r * 0.095, r * 0.095, 'trim', pale],
      [base + rise * 0.96, r * 0.085, r * 0.085, 'trim', pale],
      [base + rise, r * 0.025, r * 0.025, 'trim', pale],
    ],
    steps,
    [x, z],
  );
}

function group(out, x, z, h, steps, tier) {
  const r = 1.43;
  const y = h + 0.15;
  box(out, 'wall', [x - 1.98, h - 1, z - 1.98], [x + 1.98, y, z + 1.98], pink);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      box(
        out,
        'trim',
        [x + a * 1.35 - 0.13, y, z + b * 1.35 - 0.13],
        [x + a * 1.35 + 0.13, y + 2.65, z + b * 1.35 + 0.13],
        pale,
      );
    }
  box(out, 'trim', [x - 1.78, y + 2.61, z - 1.78], [x + 1.78, y + 2.87, z + 1.78], pale);
  dome(out, x, z, y + 2.87, tier === 2 ? 2.45 : 2.34, r, steps);
}

function mass(out) {
  box(out, 'base', [-wide - 1, 0, -37], [wide + 1, 1.18, 38], plinth);
  box(out, 'wall', [-main.x, 1.18, -main.z], [main.x, main.h, main.z], stone);
  box(
    out,
    'trim',
    [-main.x - 0.47, 24.15, -main.z - 0.47],
    [main.x + 0.47, 24.82, main.z + 0.47],
    pale,
  );
  for (const x of wingCenters) {
    box(out, 'wall', [x - wing.x, 1.18, -wing.z], [x + wing.x, wing.h, wing.z], pink);
    box(
      out,
      'trim',
      [x - wing.x - 0.42, 17.95, -wing.z - 0.42],
      [x + wing.x + 0.42, 18.45, wing.z + 0.42],
      pale,
    );
    box(
      out,
      'wall',
      [x - wing.x + 2.1, wing.h, -wing.z + 2],
      [x + wing.x - 2.1, 19.8, wing.z - 2],
      stone,
    );
  }
  box(out, 'wall', [-10.9, 1.18, 35.21], [10.9, 23.86, 42.2], pink);
  box(out, 'trim', [-11.43, 23.57, 35.11], [11.43, 24.43, 42.61], pale);
}

function bay(out, x, y, z, w, h, side, round, tier) {
  const s = 0.5 * w;
  const depth = 0.06;
  const face = (slot, a, b, c, d, color) =>
    quad4(out, slot, ...(side > 0 ? [a, b, c, d] : [d, c, b, a]), color);
  const f = [x - s, y, z],
    g = [x + s, y, z];
  const top = y + 0.7 * h;
  face('glass', f, g, [x + s, top, z], [x - s, top, z], glass);
  if (round) {
    const segments = tier === 2 ? 8 : 4;
    for (let i = 0; i < segments; i++) {
      const a = (Math.PI * i) / segments,
        b = (Math.PI * (i + 1)) / segments;
      const p = [x + s * Math.cos(a), top + h * 0.3 * Math.sin(a), z];
      const q = [x + s * Math.cos(b), top + h * 0.3 * Math.sin(b), z];
      const center = [x, top, z];
      tri(out, 'glass', ...(side > 0 ? [center, p, q] : [center, q, p]), glass);
    }
  } else
    face('glass', [x - s, top, z], [x + s, top, z], [x + s, y + h, z], [x - s, y + h, z], glass);
  if (tier === 2) {
    box(
      out,
      'trim',
      [x - s - 0.12, y - 0.21, z - depth],
      [x + s + 0.12, y - 0.035, z + depth],
      pale,
    );
    if (w > 2)
      box(out, 'trim', [x - 0.04, y, z - depth], [x + 0.04, y + 0.61 * h, z + depth], pale);
  }
}

function build(out, tier) {
  mass(out);
  const steps = tier === 2 ? 32 : tier === 1 ? 18 : 12;
  const r0 = domeRadius - 0.31;
  profile(
    out,
    [
      [25.1, r0, r0],
      [28.34, r0, r0, 'wall', stone],
      [29.11, domeRadius, domeRadius, 'trim', pale],
    ],
    steps,
    [0, 0],
  );
  dome(out, 0, 0, 29.11, height - 29.11, domeRadius - 0.31, steps);
  if (!tier) return;
  for (let step = 0; step < 7; step++) {
    const z = 43.2 + (7 - step) * 0.71;
    box(
      out,
      'base',
      [-12.8 - step * 0.18, 0, 41.8],
      [12.8 + step * 0.18, ((step + 1) * 1.46) / 7, z],
      plinth,
    );
  }
  for (const side of [-1, 1]) {
    for (const y of [5.5, 9.41, 13.37, 17.45]) {
      const z = side * (wing.z + 0.018);
      for (const x of wingCenters) {
        for (let j = 0; j < 7; j++)
          bay(out, x + (j - 3) * 6.05, y, z, 2.65, 2.45, side, y > 16, tier);
      }
    }
    const z = side * (main.z + 0.012);
    for (const y of [6.0, 10.2, 14.4, 18.65]) {
      for (const x of [-24.6, -19.4, -14.3, 14.3, 19.4, 24.6])
        bay(out, x, y, z, 2.65, 2.57, side, y > 17, tier);
    }
    for (const x of [-22.35, 22.35]) group(out, x, side * 30.0, 25.1, tier === 2 ? 12 : 8, tier);
  }
  for (const x of [-7.8, 0, 7.8]) {
    bay(out, x, 2.13, 42.22, x === 0 ? 5.77 : 3.58, 12.8, 1, true, tier);
    bay(out, x, 18.9, 42.22, 3.02, 3.13, 1, true, tier);
  }
  if (tier === 2) {
    for (const x of [-9.82, -4.04, 4.04, 9.82]) {
      box(out, 'trim', [x - 0.28, 1.43, 42.03], [x + 0.28, 16.8, 42.39], pale);
      box(out, 'trim', [x - 0.54, 16.79, 42.0], [x + 0.54, 17.22, 42.77], pale);
    }
    for (const x of [-77.015, 77.015]) {
      const side = Math.sign(x);
      for (const y of [5.5, 9.4, 13.35])
        for (const z of [-19, -12, -5, 2, 9, 16]) {
          const xx = x + 0.019 * side;
          const f = [xx, y, z - 1.12],
            q = [xx, y, z + 1.12],
            r = [xx, y + 2.39, z + 1.12],
            s = [xx, y + 2.39, z - 1.12];
          quad4(out, 'glass', ...(side > 0 ? [q, f, s, r] : [f, q, r, s]), glass);
        }
    }
  }
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
