/** Hồ Gươm Opera’s recessed glass lobby and stone colonnade under the arched roof. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.83, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'roof', roughness: 0.53, metallic: 0.24 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.43, metallic: 0.23 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.14 },
};
const stone = [0.807, 0.781, 0.713],
  top = [0.861, 0.834, 0.76],
  base = [0.618, 0.583, 0.51],
  rim = [0.557, 0.488, 0.357];
const copper = [0.54, 0.369, 0.252],
  glass = [0.144, 0.258, 0.303],
  bronze = [0.413, 0.324, 0.225];
const tint = (rgb, v) => rgb.map((x) => x * v);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);

function facade(out, coord, tier) {
  const [x0, z0, x1, z1] = coord;
  const plan = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  for (let side = 0; side < 4; side++) {
    const a = plan[side],
      b = plan[(side + 1) % 4];
    const distance = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const p = (t, y, off = 0) => [
      a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * off) / distance,
      y,
      a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * off) / distance,
    ];
    const panel = (u, v, lo, hi, slot, c, d = 0) =>
      face(out, slot, [p(u, lo, d), p(v, lo, d), p(v, hi, d), p(u, hi, d)], c);
    const rows = tier === 'master' ? 5 : tier === 'district' ? 4 : 2;
    const n = Math.round(distance / (tier === 'master' ? 2.57 : tier === 'district' ? 4.8 : 10.6));
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = (i + 1) / n;
      for (let j = 0; j < rows; j++) {
        const low = 0.8 + (17.56 * j) / rows,
          hi = 0.8 + (17.56 * (j + 1)) / rows;
        const brighten = 0.88 + ((i * 7 + j * 13 + side) % 11) * 0.023;
        panel(u, v, low, hi, 'glazing', tint(glass, brighten));
        if (tier === 'skyline') continue;
        panel(u, u + 0.12 / distance, low, hi, 'trim', tint(bronze, 0.89), 0.055);
      }
    }
    const count = tier === 'skyline' ? 2 : 5;
    for (let j = 1; j < count; j++) {
      const y = 0.8 + (17.56 * j) / count;
      panel(0, 1, y - 0.075, y + 0.075, 'trim', rim, 0.068);
    }
  }
}

function colonnade(out, tier) {
  const positions = [];
  for (let i = 0; i < 15; i++) positions.push([-29.1 + (58.2 * i) / 14, 33]);
  for (let i = 0; i < 11; i++) positions.push([-29.1 + (58.2 * i) / 10, -34]);
  for (let i = 1; i <= 13; i++) {
    const z = -34 + (67 * i) / 14;
    positions.push([-29.1, z], [29.1, z]);
  }
  const n = tier === 'master' ? 12 : tier === 'district' ? 7 : 5;
  for (const [i, [x, z]] of positions.entries()) {
    if ((tier === 'district' && i % 2 === 1) || (tier === 'skyline' && i % 3 !== 0)) continue;
    const c = [x, z];
    const shaft = [
      radialRing(0.78, 0.54, 0.54, n, c),
      radialRing(17.88, 0.46, 0.46, n, c),
      radialRing(18.78, 0.67, 0.67, n, c),
    ];
    loft(out, 'stone', shaft, tint(stone, 0.96 + (i % 5) * 0.015), { cap: false });
    if (tier === 'skyline') continue;
    loft(
      out,
      'stone',
      [radialRing(0.54, 0.72, 0.72, n, c), radialRing(1.02, 0.72, 0.72, n, c)],
      top,
    );
    loft(
      out,
      'stone',
      [radialRing(18.19, 0.72, 0.72, n, c), radialRing(18.81, 0.74, 0.74, n, c)],
      tint(top, 0.95),
    );
  }
  box(out, 'stone', [-32, 18.84, -36.6], [32, 20.37, 35.9], top);
  box(out, 'copper', [-32.64, 20.35, -37.1], [32.64, 20.88, 36.55], rim);
}

function roof(out, tier) {
  const n = tier === 'master' ? 24 : tier === 'district' ? 15 : 8;
  const profile = (x, z) =>
    19.95 +
    9.25 * Math.sqrt(Math.max(0, 1 - (x / 32.36) * (x / 32.36))) +
    1.78 * (1 - (z / 34.5) * (z / 34.5));
  for (let i = 0; i < n; i++) {
    const x = -32.36 + (64.72 * i) / n,
      b = -32.36 + (64.72 * (i + 1)) / n;
    for (const [z0, z1] of [
      [-34.5, -17.4],
      [-17.4, 0],
      [0, 17.4],
      [17.4, 34.5],
    ]) {
      const p = [x, profile(x, z1), z1],
        q = [b, profile(b, z1), z1],
        r = [b, profile(b, z0), z0],
        s = [x, profile(x, z0), z0];
      face(out, 'copper', [p, q, r, s], tint(copper, 0.83 + (i % 8) * 0.035));
    }
    const a = [x, 20.57, 34.48],
      c = [b, 20.57, 34.48];
    if (profile(x, 34.5) > 20.6 && profile(b, 34.5) > 20.6) {
      face(
        out,
        'stone',
        [a, c, [b, profile(b, 34.5), 34.5], [x, profile(x, 34.5), 34.5]],
        tint(top, 0.94),
      );
      face(
        out,
        'stone',
        [
          [b, 20.57, -34.49],
          [x, 20.57, -34.49],
          [x, profile(x, -34.5), -34.5],
          [b, profile(b, -34.5), -34.5],
        ],
        stone,
      );
    }
  }
  box(out, 'copper', [-15.2, 29.8, -22.4], [18.77, 32.56, -4.2], tint(copper, 0.86));
  box(out, 'trim', [-16, 31.9, -22.9], [19.42, 32.61, -3.4], rim);
}

function arrival(out, tier) {
  box(out, 'base', [-32.84, 0, -37.38], [32.84, 0.56, 36.61], base);
  box(out, 'stone', [-28.2, 0.56, -31.9], [28.2, 18.84, 19.15], tint(stone, 0.94));
  facade(out, [-26.2, 18.91, 26.2, 28.3], tier);
  const steps = tier === 'master' ? 9 : tier === 'district' ? 7 : 4;
  for (let i = 0; i < steps; i++) {
    const z = 32.36 + (7.55 * i) / steps;
    box(
      out,
      'base',
      [-26.58, 0, z],
      [26.58, 0.78 * (1 - i / steps), z + 7.66 / steps],
      tint(base, 0.92 + (i % 3) * 0.035),
    );
  }
  if (tier === 'skyline') return;
  for (const x of [-22.85, -16.32, -9.81, -3.23, 3.2, 9.74, 16.25, 22.77]) {
    box(out, 'trim', [x - 0.056, 0.58, 28.32], [x + 0.056, 5.5, 28.41], bronze);
  }
  box(out, 'trim', [-25.3, 3.41, 28.31], [25.3, 3.5, 28.42], rim);
}
function opera(out, tier) {
  arrival(out, tier);
  colonnade(out, tier);
  roof(out, tier);
}
export const buildMaster = (out) => opera(out, 'master');
export const buildDistrict = (out) => opera(out, 'district');
export const buildSkyline = (out) => opera(out, 'skyline');
