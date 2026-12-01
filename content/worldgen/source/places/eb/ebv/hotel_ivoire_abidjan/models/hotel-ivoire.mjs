/** Hôtel Ivoire’s original broad hotel wing, 100 m tower and lagoon-side pavilions. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  white: { graph: 'concrete_plain', slot: 'wall', roughness: 0.76, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0.05 },
  windows: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.21, metallic: 0.18 },
  pool: { localRef: 'palette:#cffaff', slot: 'window', roughness: 0.31, metallic: 0.04 },
};
const white = [0.849, 0.836, 0.791],
  cream = [0.746, 0.727, 0.664],
  gray = [0.492, 0.513, 0.492],
  shade = [0.298, 0.356, 0.347];
const glass = [0.166, 0.302, 0.348],
  blue = [0.164, 0.456, 0.575],
  pale = [0.601, 0.586, 0.518],
  umb = [0.521, 0.468, 0.324];
const tint = (rgb, m) => rgb.map((x) => x * m);
const wall = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);

function wing(out, data, tier) {
  const { x, z, width, depth, low, high, story, tower } = data;
  const x0 = x - width / 2,
    x1 = x + width / 2,
    z0 = z - depth / 2,
    z1 = z + depth / 2;
  const points = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  box(
    out,
    'base',
    [x0 - 1.74, 0, z0 - 2.1],
    [x1 + 2.3, low - 0.83, z1 + 2.48],
    tint(pale, tower ? 0.94 : 1.03),
  );
  box(
    out,
    'windows',
    [x0 + 0.16, low - 0.83, z0 + 0.45],
    [x1 - 0.14, low, z1 - 0.56],
    tint(glass, 0.8),
  );
  box(out, 'white', [x0 - 0.56, high - 0.14, z0 - 0.48], [x1 + 0.56, high + 1.3, z1 + 0.48], white);
  const rows =
    tier === 'master' ? story : tier === 'district' ? Math.ceil(story / 2) : Math.ceil(story / 4);
  for (let side = 0; side < 4; side++) {
    const a = points[side],
      b = points[(side + 1) % 4];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const front = side % 2 === 0;
    const grid = tier === 'master' ? 2.89 : tier === 'district' ? 5.75 : 9.8;
    const bays = Math.max(2, Math.round(length / grid));
    const p = (t, y, shift = 0) => [
      a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * shift) / length,
      y,
      a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * shift) / length,
    ];
    const pane = (u, v, y0, y1, slot, c, off = 0) =>
      wall(out, slot, [p(u, y0, off), p(v, y0, off), p(v, y1, off), p(u, y1, off)], c);
    pane(0, 1, low, high, 'white', tint(white, front ? 1 : 0.94), -0.14);
    for (let i = 0; i < bays; i++) {
      const u = i / bays,
        v = (i + 1) / bays;
      const spine = front ? 0.22 / bays : 0.35 / bays;
      if (tower) {
        pane(u, u + spine, low, high, 'white', tint(white, 0.98 + (i % 3) * 0.018), 0.35);
        if (tier !== 'skyline') {
          const [g1, g2] = [p(u + spine, low, 0), p(u + spine, high, 0)];
          wall(out, 'white', [p(u + spine, low, 0.35), g1, g2, p(u + spine, high, 0.35)], cream);
        }
      }
      if (!front && (i === 0 || i === bays - 1)) continue;
      for (let row = 0; row < rows; row++) {
        const lo = low + ((high - low) * row) / rows,
          hi = low + ((high - low) * (row + 1)) / rows;
        const offset = i % 4 === 0 && tower ? 0.42 : 0.28;
        const lift = tower ? offset : 0.47;
        const nearTop = hi - (tower ? 0.54 : 0.83);
        const color = tint(glass, 0.79 + ((i * 3 + row * 11 + side) % 12) * 0.043);
        pane(u + spine, v - 0.12 / bays, lo + lift, nearTop, 'windows', color, 0.036);
        if (tier === 'skyline') continue;
        const loRail = lo + (tower ? 0.32 : 0.21);
        const pr = tower ? 0.2 : 0.32;
        pane(u + spine, v - 0.05 / bays, loRail, loRail + 0.12, 'trim', tint(gray, 0.8), pr);
        if (tier === 'master') {
          const mid = (u + v) * 0.5;
          pane(mid, mid + 0.015 / bays, lo + lift, nearTop, 'trim', tint(gray, 0.6), 0.045);
        }
      }
    }
    if (tier === 'skyline') continue;
    for (let r = 1; r < rows; r++) {
      const y = low + ((high - low) * r) / rows;
      pane(0, 1, y - 0.11, y + 0.12, 'white', tint(cream, 0.93), tower ? 0.25 : 0.39);
    }
  }
}

function towers(out, tier) {
  wing(
    out,
    { x: -56, z: 0, width: 31.8, depth: 19.9, low: 7.4, high: 95, story: 23, tower: true },
    tier,
  );
  box(out, 'roof', [-70.9, 96.18, -9.4], [-41.0, 97.4, 9.4], tint(gray, 0.83));
  box(out, 'white', [-65.7, 97.4, -6.2], [-46.1, 100, 6.2], cream);
  box(out, 'windows', [-70.63, 90.7, 10.14], [-41.43, 94.1, 10.24], tint(glass, 0.86));
  for (const x of [-69.8, -65.1, -60.4, -55.7, -51, -46.3, -41.65]) {
    box(out, 'white', [x - 0.22, 90.7, 10.19], [x + 0.22, 95.1, 10.35], white);
  }
  wing(
    out,
    { x: 56, z: 0, width: 64, depth: 20.8, low: 6.8, high: 54.8, story: 16, tower: false },
    tier,
  );
  box(out, 'roof', [25.5, 56.1, -8.65], [87, 56.27, 8.65], tint(gray, 1.08));
  box(out, 'white', [43.0, 56.21, -4.8], [77.2, 59.35, 5.08], tint(cream, 0.94));
}

function lobby(out, tier) {
  box(out, 'base', [-74.8, 0, -16.7], [91.9, 0.54, 18.9], pale);
  box(out, 'white', [-40.4, 0.54, -8.9], [25.9, 6.62, 14.6], tint(white, 0.93));
  box(out, 'roof', [-42.2, 6.32, -10.2], [26.7, 6.9, 15.1], cream);
  const n = tier === 'master' ? 19 : tier === 'district' ? 11 : 5;
  for (let i = 0; i < n; i++) {
    const x = -39.1 + (64 * i) / n,
      limit = x + 61.5 / n;
    wall(
      out,
      'windows',
      [
        [x, 1, 14.67],
        [limit, 1, 14.67],
        [limit, 5.53, 14.67],
        [x, 5.53, 14.67],
      ],
      tint(glass, 0.88 + (i % 6) * 0.061),
    );
  }
  box(out, 'white', [16.5, 3.91, 15.02], [29.51, 4.64, 30.9], white);
  box(out, 'white', [-32.0, 4.38, 13.55], [17.61, 4.98, 24.94], white);
  for (const x of [-31.2, -16.7, -4.7, 8.0, 16.6]) {
    box(out, 'base', [x - 0.38, 0.54, 23], [x + 0.38, 4.4, 23.75], tint(cream, 0.87));
  }
  for (const x of [18.2, 27.8]) {
    box(out, 'base', [x - 0.38, 0.4, 29], [x + 0.38, 3.91, 29.6], cream);
  }
}

function pavilion(out, x, z, r, tier) {
  const n = tier === 'master' ? 20 : tier === 'district' ? 12 : 8;
  const c = [x, z];
  loft(
    out,
    'base',
    [radialRing(0, r + 0.52, r + 0.52, n, c), radialRing(0.33, r + 0.52, r + 0.52, n, c)],
    pale,
  );
  loft(
    out,
    'windows',
    [radialRing(0.33, r * 0.81, r * 0.81, n, c), radialRing(4.42, r * 0.81, r * 0.81, n, c)],
    glass,
  );
  loft(
    out,
    'roof',
    [radialRing(4.32, r, r, n, c), radialRing(4.67, r, r, n, c), radialRing(7.7, 0.31, 0.31, n, c)],
    umb,
  );
  if (tier === 'skyline') return;
  const close = radialRing(0, r * 0.88, r * 0.88, n, c);
  for (let i = 0; i < n; i += 2) {
    const [x, , z] = close[i];
    box(
      out,
      'white',
      [x - 0.105, 0.32, z - 0.105],
      [x + 0.105, 4.35, z + 0.105],
      tint(cream, 0.93),
    );
  }
}

function pools(out, tier) {
  const n = tier === 'master' ? 34 : tier === 'district' ? 21 : 10;
  const shape = (y, offset) =>
    radialRing(y, 54 + offset, 22.6 + offset, n, [28, 52.5]).map(([x, y, z]) => [
      x,
      y,
      z + 7.3 * Math.sin((x - 28) * 0.079),
    ]);
  const inside = shape(0.13, 0),
    outer = shape(0.33, 2.25),
    bottom = shape(0, 1.9);
  loft(out, 'base', [bottom, outer], tint(pale, 1.07), { cap: false });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    wall(
      out,
      'base',
      [outer[i], outer[j], inside[j], inside[i]],
      tint(pale, 1.15 + (i % 3) * 0.027),
    );
  }
  const water = shape(0.13, -0.03);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    out.addTriangle(
      'pool',
      'palette:#ffffff',
      [water[i], water[j], [28, 0.13, 52.5]],
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint(blue, 0.97 + (i % 5) * 0.023),
    );
  }
  box(out, 'base', [-27.8, 0, 32.62], [-7.13, 0.33, 70.1], cream);
  box(out, 'pool', [-25.7, 0.328, 34.1], [-10.1, 0.352, 68.8], tint(blue, 1.01));
  pavilion(out, -37.6, 43.9, 9.5, tier);
  pavilion(out, 88.1, 44.2, 7.6, tier);
}
function ivoire(out, tier) {
  towers(out, tier);
  lobby(out, tier);
  pools(out, tier);
}
export const buildMaster = (out) => ivoire(out, 'master');
export const buildDistrict = (out) => ivoire(out, 'district');
export const buildSkyline = (out) => ivoire(out, 'skyline');
