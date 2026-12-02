import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  plinth: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.86 },
  opening: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const sandstone = rgb('b37b61'),
  paving = rgb('c09a83'),
  dark = rgb('594039'),
  relief = rgb('cb9e85'),
  dome = rgb('a97561');

function modelPoint([x, y, z], side) {
  const cosine = [1, 0, -1, 0][side],
    sine = [0, 1, 0, -1][side];
  return [x * cosine + z * sine, y, z * cosine - x * sine];
}
function axialBox(out, side, slot, lo, hi, color) {
  const a = modelPoint(lo, side),
    b = modelPoint(hi, side);
  box(
    out,
    slot,
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    color,
  );
}

function portal(out, side, tier) {
  const wallZ = 27.3,
    height = 14.05,
    opening = 4.3,
    spring = 8.0,
    archTop = 12.15;
  const v = (x, y, z) => modelPoint([x, y, z], side);
  for (const sign of [-1, 1]) {
    axialBox(
      out,
      side,
      'sandstone',
      [Math.min(sign * opening, sign * 7.6), 1.4, 19.0],
      [Math.max(sign * opening, sign * 7.6), height, wallZ],
      sandstone,
    );
    axialBox(
      out,
      side,
      'trim',
      [Math.min(sign * opening, sign * (opening + 0.37)), 1.4, wallZ],
      [Math.max(sign * opening, sign * (opening + 0.37)), spring, wallZ + 0.37],
      relief,
    );
  }
  const steps = tier === 0 ? 6 : tier === 1 ? 10 : 20;
  const a = (m) => [opening * Math.cos(m), spring + (archTop - spring) * Math.sin(m)];
  for (let i = 0; i < steps; i++) {
    const ta = Math.PI * (1 - i / steps),
      tb = Math.PI * (1 - (i + 1) / steps);
    const [x, y] = a(ta),
      [xx, yy] = a(tb);
    quad4(
      out,
      'sandstone',
      v(x, y, wallZ),
      v(xx, yy, wallZ),
      v(xx, height, wallZ),
      v(x, height, wallZ),
      sandstone,
    );
    quad4(
      out,
      'sandstone',
      v(xx, yy, 19),
      v(x, y, 19),
      v(x, height, 19),
      v(xx, height, 19),
      sandstone,
    );
    quad4(out, 'plinth', v(x, y, 19), v(xx, yy, 19), v(xx, yy, wallZ), v(x, y, wallZ), paving);
    if (tier)
      quad4(
        out,
        'trim',
        v(x, y, wallZ + 0.045),
        v(xx, yy, wallZ + 0.045),
        v(xx * 1.1, yy + 0.53, wallZ + 0.045),
        v(x * 1.1, y + 0.53, wallZ + 0.045),
        relief,
      );
  }
  axialBox(
    out,
    side,
    'trim',
    [-8.0, height - 0.05, 18.95],
    [8.0, height + 0.55, wallZ + 0.25],
    relief,
  );
  axialBox(out, side, 'opening', [-3.03, 1.5, 18.6], [3.03, 10.8, 18.75], dark);
}

function build(out, tier) {
  box(out, 'plinth', [-42, 0, -42], [42, 0.39, 42], paving);
  box(out, 'plinth', [-36.35, 0.39, -36.35], [36.35, 1.4, 36.35], paving);
  for (const side of [0, 1, 2, 3]) {
    for (let i = 0; i < 5; i++)
      axialBox(
        out,
        side,
        'trim',
        [-10.4, i * 0.28, 36.05 - i * 0.15],
        [10.4, (i + 1) * 0.28, 39.78 - i * 0.69],
        relief,
      );
    portal(out, side, tier);
  }
  const count = tier === 0 ? 12 : tier === 1 ? 22 : 40;
  profile(
    out,
    [
      [1.4, 21.15, 21.15],
      [13.55, 21.15, 21.15, 'sandstone', sandstone],
      [14.24, 21.72, 21.72, 'trim', relief],
      [14.67, 21.0, 21.0, 'trim', relief],
      [15.24, 19.65, 19.65, 'sandstone', sandstone],
    ],
    count,
  );
  profile(
    out,
    [
      [15.24, 19.5, 19.5],
      [17.9, 19.35, 19.35, 'roof', dome],
      [21.4, 18.09, 18.09, 'roof', dome],
      [25.6, 15.42, 15.42, 'roof', dome],
      [29.25, 11.39, 11.39, 'roof', dome],
      [31.8, 6.14, 6.14, 'roof', dome],
      [32.63, 2.26, 2.26, 'roof', dome],
      [33.2, 1.64, 1.64, 'trim', relief],
      [34.138, 0.13, 0.13, 'roof', dome],
    ],
    count,
  );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const point = [sx * 18.0, sz * 18.0];
      const sides = tier === 0 ? 8 : tier === 1 ? 12 : 18;
      profile(
        out,
        [
          [1.4, 6.8, 6.8],
          [9.55, 6.65, 6.65, 'sandstone', sandstone],
          [10.05, 6.95, 6.95, 'trim', relief],
          [11.6, 6.3, 6.3, 'sandstone', sandstone],
          [13.5, 5.5, 5.5, 'roof', dome],
          [15.62, 4.19, 4.19, 'roof', dome],
          [17.22, 2.47, 2.47, 'roof', dome],
          [17.88, 0.41, 0.41, 'trim', relief],
        ],
        sides,
        point,
      );
    }
  if (tier === 0) return;
  const r = 21.15;
  for (let i = 0; i < 28; i++) {
    const angle = (i * 2 * Math.PI) / 28;
    const x = r * Math.cos(angle),
      z = r * Math.sin(angle);
    if (Math.min(Math.abs(x), Math.abs(z)) < 8) continue;
    const width = 0.27;
    box(out, 'trim', [x - width, 2, z - width], [x + width, 12.75, z + width], relief);
    if (tier === 2)
      box(out, 'trim', [x - 0.47, 11.84, z - 0.47], [x + 0.47, 12.07, z + 0.47], relief);
  }
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export function buildSkyline(out) {
  box(out, 'plinth', [-42, 0, -42], [42, 1.4, 42], paving);
  for (const side of [0, 1, 2, 3])
    axialBox(out, side, 'sandstone', [-7.6, 1.4, 13.0], [7.6, 14.05, 27.3], sandstone);
  profile(
    out,
    [
      [1.4, 21.15, 21.15],
      [14.4, 21.4, 21.4, 'sandstone', sandstone],
      [15.4, 19.5, 19.5, 'trim', relief],
      [21.4, 18.09, 18.09, 'roof', dome],
      [27, 14, 14, 'roof', dome],
      [32.63, 2.26, 2.26, 'roof', dome],
      [34.138, 0.13, 0.13, 'roof', dome],
    ],
    12,
  );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      profile(
        out,
        [
          [1.4, 6.8, 6.8],
          [10, 6.85, 6.85, 'sandstone', sandstone],
          [13.5, 5.5, 5.5, 'roof', dome],
          [17.88, 0.41, 0.41, 'trim', relief],
        ],
        8,
        [sx * 18, sz * 18],
      );
}
