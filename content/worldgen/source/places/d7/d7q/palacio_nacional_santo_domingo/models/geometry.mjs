import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.86 },
  trim: { graph: 'stone_ashlar', slot: 'trim', metallic: 0, roughness: 0.82 },
  plinth: { graph: 'stone_granite', slot: 'foundation', metallic: 0, roughness: 0.92 },
  roof: { graph: 'tile_flat', slot: 'roof', metallic: 0, roughness: 0.89 },
  dome: { graph: 'plaster_lime', slot: 'roof', metallic: 0, roughness: 0.81 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed civic palace panes',
    slot: 'window',
    metallic: 0.15,
    roughness: 0.3,
  },
};
const ivory = [0.74, 0.67, 0.56],
  stone = [0.81, 0.76, 0.63],
  cool = [0.6, 0.58, 0.52],
  clay = [0.6, 0.29, 0.24];
const dome = [0.76, 0.71, 0.64],
  dark = [0.2, 0.27, 0.28],
  shade = [0.44, 0.42, 0.34];

function panel(out, slot, points, intent, color) {
  const normal = normalFor(...points.slice(0, 3));
  const ordered =
    normal.reduce((sum, v, i) => sum + v * intent[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}

function hipped(out, x0, x1, z0, z1, y, h) {
  const a = [x0, y, z1],
    b = [x1, y, z1],
    c = [x1, y, z0],
    d = [x0, y, z0],
    crest0 = [x0 + 5, y + h, (z0 + z1) * 0.5],
    crest1 = [x1 - 5, y + h, (z0 + z1) * 0.5];
  panel(out, 'roof', [a, b, crest1, crest0], [0, 1, 0.3], clay);
  panel(out, 'roof', [d, crest0, crest1, c], [0, 1, -0.3], clay);
  for (const p of [
    [a, crest0, d],
    [b, c, crest1],
  ]) {
    const n = normalFor(...p),
      vertices = n[1] > 0 ? p : p.toReversed();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      vertices,
      normalFor(...vertices),
      [
        [0, 0],
        [0.5, 1],
        [1, 0],
      ],
      clay,
    );
  }
}

function window(out, x, y, z, detail) {
  const front = Math.sign(z);
  const points = [
    [x - 0.8, y, z],
    [x + 0.8, y, z],
    [x + 0.8, y + 2.14, z],
    [x - 0.8, y + 2.14, z],
  ];
  panel(out, 'glass', points, [0, 0, front], dark);
  if (!detail) return;
  const cap = (i, n) => [
    x + 0.8 * Math.cos((Math.PI * i) / n),
    y + 2.13 + 0.65 * Math.sin((Math.PI * i) / n),
    z + 0.03 * front,
  ];
  const n = detail > 1 ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const p = [[x, y + 2.13, z + 0.03 * front], cap(i, n), cap(i + 1, n)];
    const orient = normalFor(...p)[2] * front > 0 ? p : p.toReversed();
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      orient,
      [0, 0, front],
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      dark,
    );
  }
  const f = (x0, x1, y0, y1) =>
    panel(
      out,
      'trim',
      [
        [x0, y0, z + 0.06 * front],
        [x1, y0, z + 0.06 * front],
        [x1, y1, z + 0.06 * front],
        [x0, y1, z + 0.06 * front],
      ],
      [0, 0, front],
      stone,
    );
  f(x - 0.048, x + 0.048, y, y + 2.15);
  f(x - 0.8, x + 0.8, y + 1.26, y + 1.32);
}

function portico(out, detail) {
  const back = 24.62,
    front = 34.58;
  box(out, 'plinth', [-17.6, 0, 24.8], [17.6, 2.45, 35.32], cool);
  box(out, 'trim', [-17.1, 15.78, back], [17.1, 17.75, 35.17], stone);
  const base = [-17.2, 17.7, 35.05],
    right = [17.2, 17.7, 35.05],
    peak = [0, 22.01, 35.05];
  out.addTriangle(
    'wall',
    'palette:#ffffff',
    [base, right, peak],
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    ivory,
  );
  panel(out, 'roof', [base, peak, [0, 22.01, back], [-17.2, 17.7, back]], [0, 1, 0], clay);
  panel(out, 'roof', [peak, right, [17.2, 17.7, back], [0, 22.01, back]], [0, 1, 0], clay);
  for (const x of [-14.44, -8.66, -2.88, 2.88, 8.66, 14.44]) {
    box(out, 'trim', [x - 0.77, 2.42, front - 1.48], [x + 0.77, 2.84, front - 0.11], stone);
    profile(
      out,
      [
        [2.8, 0.6, 0.6, 'trim', stone],
        [15.13, 0.49, 0.49, 'trim', stone],
        [15.61, 0.64, 0.64, 'trim', stone],
      ],
      detail > 1 ? 12 : 6,
      [x, front - 0.82],
    );
    box(out, 'trim', [x - 0.84, 15.43, front - 1.52], [x + 0.84, 15.79, front - 0.08], stone);
  }
  for (let step = 0; step < 7; step++) {
    const w = 16.94 - step * 0.1;
    box(out, 'plinth', [-w, 0, 34.1], [w, 0.29 + step * 0.32, 42.0 - step * 0.94], cool);
  }
  if (detail > 1)
    for (let i = -5; i <= 5; i++) {
      const x = i * 1.77,
        h = 20.3 - Math.abs(i) * 0.35;
      box(out, 'trim', [x - 0.24, 18.05, 35.045], [x + 0.24, h, 35.13], shade);
    }
}

function palace(out, detail) {
  box(out, 'plinth', [-54.8, 0, -28.5], [54.8, 0.68, 29.23], cool);
  box(out, 'wall', [-50.6, 0.68, -25.15], [50.6, 16.12, 25.14], ivory);
  box(out, 'trim', [-51.4, 15.91, -25.66], [51.4, 16.61, 25.66], stone);
  hipped(out, -51.5, -15.57, -25.8, 25.77, 16.43, 3.2);
  hipped(out, 15.57, 51.5, -25.8, 25.77, 16.43, 3.2);
  box(out, 'wall', [-17.78, 16.2, -17.6], [17.78, 20.11, 17.6], ivory);
  box(out, 'trim', [-15.17, 19.95, -14.92], [15.17, 21.08, 14.92], stone);
  box(out, 'wall', [-11.26, 20.7, -10.93], [11.26, 24.58, 10.93], ivory);
  box(out, 'trim', [-11.83, 24.37, -11.51], [11.83, 25.12, 11.51], stone);
  profile(
    out,
    [
      [25.0, 9, 9, 'dome', dome],
      [26.55, 8.83, 8.83, 'dome', dome],
      [28.75, 7.84, 7.84, 'dome', dome],
      [30.65, 6.15, 6.15, 'dome', dome],
      [32.23, 3.83, 3.83, 'dome', dome],
      [32.82, 1.58, 1.58, 'dome', dome],
      [33.21, 0.82, 0.82, 'trim', stone],
      [34, 0.35, 0.35, 'trim', stone],
    ],
    detail > 1 ? 36 : detail ? 22 : 12,
  );
  portico(out, detail);
  for (const z of [-25.17, 25.16])
    for (let i = 0; i < 24; i++) {
      const x = -48 + i * 4.17;
      if (z > 0 && Math.abs(x) < 18) continue;
      const floors = detail ? [3.66, 8.07, 12.09] : [7.73];
      for (const y of floors) window(out, x, y, z, detail);
    }
  if (detail)
    for (const z of [-10.99, 10.98])
      for (const x of [-7.1, -3.53, 0, 3.53, 7.06]) window(out, x, 21.11, z, detail);
}

export const buildSkyline = (out) => palace(out, 0);
export const buildDistrict = (out) => palace(out, 1);
export const buildMaster = (out) => palace(out, 2);
