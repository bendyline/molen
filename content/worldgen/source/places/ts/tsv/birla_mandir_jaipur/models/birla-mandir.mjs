import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'plaster_lime', roughness: 0.77 },
  carving: { slot: 'trim', graph: 'plaster_lime', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.8 },
  stair: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.92 },
};
const white = rgb('edeadf'),
  light = rgb('f4f0e7'),
  off = rgb('d7d1c5');
const grey = rgb('b3aea5'),
  dark = rgb('625f59');
const base = 3.25;
const blocks = [
  { half: [7.5, 8], center: 13, top: 10.05 },
  { half: [10.5, 7.1], center: -0.1, top: 11.02 },
  { half: [8.22, 7.9], center: -12.9, top: 10.46 },
];

function step(out, minx, maxx, length, top, start, count) {
  for (let i = 0; i < count; i++) {
    const z = start + length * (1 - i / count);
    box(out, 'stair', [minx, 0, start - 0.1], [maxx, (top * (i + 1)) / count, z], grey);
  }
}

function shikhara(out, x, z, y, steps, tier) {
  const rows = [
    [y, 7.84, 6.25],
    [y + 0.38, 8.05, 6.42, 'carving', off],
    [y + 0.67, 7.78, 6.22, 'carving', light],
    [y + 3.64, 7.18, 5.83, 'roof', white],
    [y + 7.23, 6.2, 5.09, 'roof', white],
    [y + 10.6, 4.73, 3.95, 'roof', white],
    [y + 13.72, 3.28, 2.73, 'roof', white],
    [y + 15.37, 2.08, 1.85, 'roof', white],
    [y + 15.89, 2.58, 2.3, 'carving', light],
    [y + 16.4, 2.58, 2.3, 'carving', off],
    [y + 16.98, 1.36, 1.31, 'carving', light],
    [y + 17.89, 0.18, 0.18, 'carving', off],
  ];
  profile(out, tier ? rows : rows.filter((_, i) => [0, 2, 4, 6, 7, 9, 11].includes(i)), steps, [
    x,
    z,
  ]);
  if (tier === 2) {
    for (let i = 0; i < 4; i++) {
      const z0 = z + 1.28 * (i - 1.5);
      for (const side of [-1, 1]) {
        profile(
          out,
          [
            [y + 0.35, 1.04, 0.62],
            [y + 5.0, 0.86, 0.55, 'carving', off],
            [y + 7.47, 0.31, 0.31, 'carving', white],
            [y + 8.11, 0.08, 0.08, 'carving', light],
          ],
          8,
          [x + side * 6.87, z0],
        );
      }
    }
  }
}

function dome(out, x, z, y, steps) {
  profile(
    out,
    [
      [y, 6.15, 5.95],
      [y + 0.48, 6.47, 6.2, 'carving', off],
      [y + 0.77, 5.83, 5.82, 'carving', white],
      [y + 1.56, 5.7, 5.61, 'roof', white],
      [y + 3.36, 5.25, 5.2, 'roof', white],
      [y + 4.8, 4.25, 4.08, 'roof', white],
      [y + 6.02, 2.61, 2.48, 'roof', light],
      [y + 6.62, 1.08, 1.08, 'carving', off],
      [y + 7.51, 0.15, 0.15, 'carving', light],
    ],
    steps,
    [x, z],
  );
}

function tierRoof(out, x, z, y, tier) {
  const tiers = tier === 2 ? 8 : tier === 1 ? 6 : 3;
  for (let i = 0; i < tiers; i++) {
    const f = i / tiers;
    const y0 = y + i * (7.3 / tiers),
      y1 = y0 + 7.3 / tiers;
    const r = 7.12 - 5.33 * f,
      q = 5.67 - 4.29 * f;
    profile(
      out,
      [
        [y0, r, q],
        [y0 + 0.14, r + 0.08, q + 0.12, 'carving', light],
        [y1, r - 0.29, q - 0.28, 'roof', white],
      ],
      4,
      [x, z],
      Math.PI / 4,
    );
  }
  profile(
    out,
    [
      [y + 7.3, 1.61, 1.56],
      [y + 7.7, 1.64, 1.43, 'carving', off],
      [y + 9.25, 0.14, 0.14, 'carving', light],
    ],
    8,
    [x, z],
  );
}

function surfaceBays(out, b, tier) {
  const [x, z] = b.half;
  for (const s of [-1, 1]) {
    const side = s * (x + 0.021);
    const count = tier === 2 ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const mid = b.center - z + 2 + ((2 * z - 4) * (i + 0.5)) / count;
      const zz = mid - 0.48,
        z1 = mid + 0.48;
      const a = [side, base + 1.68, zz],
        d = [side, base + 1.68, z1];
      const c = [side, b.top - 1.22, z1],
        b0 = [side, b.top - 1.22, zz];
      quad4(out, 'shade', ...(s > 0 ? [d, a, b0, c] : [a, d, c, b0]), dark);
      if (tier === 2)
        for (const u of [-0.64, 0.64]) {
          box(
            out,
            'carving',
            [side - 0.13, base + 0.62, mid + u - 0.1],
            [side + 0.13, b.top - 0.64, mid + u + 0.1],
            light,
          );
        }
    }
  }
}

function build(out, tier) {
  box(out, 'stair', [-14.7, 0, -22.15], [14.7, 1.16, 23.36], grey);
  box(out, 'stair', [-14.04, 1.16, -21.45], [14.04, 2.2, 23.11], off);
  box(out, 'marble', [-13.45, 2.2, -21.15], [13.45, base, 22.63], white);
  step(out, -5.43, 5.43, 5.49, base, 22.01, tier === 2 ? 14 : tier === 1 ? 9 : 4);
  for (const b of blocks) {
    const [x, z] = b.half;
    box(out, 'marble', [-x, base, b.center - z], [x, b.top, b.center + z], white);
    box(
      out,
      'carving',
      [-x - 0.24, b.top - 0.13, b.center - z - 0.28],
      [x + 0.24, b.top + 0.28, b.center + z + 0.28],
      light,
    );
    if (tier) {
      box(
        out,
        'carving',
        [-x - 0.19, base + 0.4, b.center - z - 0.19],
        [x + 0.19, base + 0.67, b.center + z + 0.19],
        off,
      );
      surfaceBays(out, b, tier);
    }
  }
  const steps = tier === 2 ? 20 : tier === 1 ? 12 : 8;
  tierRoof(out, 0, 13, 10.33, tier);
  shikhara(out, 0, -0.1, 11.3, steps, tier);
  dome(out, 0, -12.9, 10.74, steps);
  if (tier) {
    box(out, 'shade', [-2.49, base + 0.22, 21.012], [2.49, 8.45, 21.04], dark);
    box(out, 'carving', [-4.44, 8.39, 21.0], [4.44, 8.69, 23.15], light);
    for (const x of [-3.57, -2.8, 2.8, 3.57]) {
      box(out, 'carving', [x - 0.2, base, 22.51], [x + 0.2, 8.68, 22.93], white);
    }
  }
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
