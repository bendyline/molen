/** Arte Charpentier's angular theater and its broad cross-island gateway. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'metal_painted', metallic: 0.23, roughness: 0.68 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.9 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.39 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0.05, roughness: 0.82 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.63 },
};

const silver = ['bcbbb2', 'c9c6b9', 'c4c2b9', 'b8bab6', 'cdcbc3'].map(rgb);
const roof = ['999c96', 'a6a8a0', 'a7a59b', '919591'].map(rgb);
const base = rgb('a09b90');
const plinth = rgb('a9a399');
const glaze = ['546569', '58666b', '696f6b', '627477', '58666a'].map(rgb);
const red = rgb('975954');
const trim = rgb('666a64');

const north = [
  [-105, 10.9, -45, -39],
  [-84, 32.4, -47, -34],
  [-58, 54, -48, -15],
  [-35, 46.4, -41, 23],
  [-22, 34.8, -52, 51],
];
const south = [
  [22, 28.4, -47, 51],
  [46, 40.2, -45, 40],
  [70, 30.7, -43, 4],
  [94, 21.4, -40, -14],
  [105, 9.0, -43, -30],
];

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function panelWall(out, a, b, level, index) {
  const n = [1, 6, 15, 21][level];
  const zAt = (row) => row[3];
  const sample = (t, y) => [a[0] + (b[0] - a[0]) * t, y, zAt(a) + (zAt(b) - zAt(a)) * t];
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const g0 = a[1] + (b[1] - a[1]) * t0;
    const g1 = a[1] + (b[1] - a[1]) * t1;
    const exposedGlass = index >= 2 && Math.abs((a[0] + b[0]) / 2) < 75;
    const sill = exposedGlass ? 15.1 : 4.4;
    face(
      out,
      'shell',
      [sample(t0, sill), sample(t1, sill), sample(t1, g1), sample(t0, g0)],
      silver[(i + index) % silver.length],
    );
    face(
      out,
      exposedGlass ? 'glazing' : 'base',
      [sample(t0, 4.0), sample(t1, 4.0), sample(t1, sill), sample(t0, sill)],
      (exposedGlass ? glaze : silver)[(i + index) % silver.length],
    );
    if (!exposedGlass || level < 1) continue;
    const raised = (t, y) => {
      const p = sample(t, y);
      p[2] += 0.12;
      return p;
    };
    beam(out, 'trim', raised(t0, 4.0), raised(t0, sill), 0.092, 0.12, trim);
    if (level > 1)
      for (const y of [8.4, 12.0])
        beam(out, 'trim', raised(t0, y), raised(t1, y), 0.081, 0.12, trim);
  }
}

function wing(out, rows, level, side) {
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i],
      b = rows[i + 1];
    face(
      out,
      'roof',
      [
        [a[0], a[1], a[3]],
        [b[0], b[1], b[3]],
        [b[0], b[1], b[2]],
        [a[0], a[1], a[2]],
      ],
      roof[i],
    );
    face(
      out,
      'shell',
      [
        [b[0], 4.0, b[2]],
        [a[0], 4.0, a[2]],
        [a[0], a[1], a[2]],
        [b[0], b[1], b[2]],
      ],
      silver[(i + 2) % silver.length],
    );
    panelWall(out, a, b, level, side < 0 ? i : 3 - i);
  }
  for (const [edge, normal] of [
    [rows[0], -1],
    [rows.at(-1), 1],
  ]) {
    const [x, y, z0, z1] = edge;
    const n = [1, 11, 19, 31][level];
    const central = Math.abs(x) < 25;
    for (let i = 0; i < n; i++) {
      const a = z0 + ((z1 - z0) * i) / n;
      const b = z0 + ((z1 - z0) * (i + 1)) / n;
      const points = [
        [x, 4, b],
        [x, 4, a],
        [x, y, a],
        [x, y, b],
      ];
      if (normal < 0) points.reverse();
      face(
        out,
        central ? 'glazing' : 'shell',
        points,
        central ? glaze[i % glaze.length] : silver[i % silver.length],
      );
      if (!central || level === 0) continue;
      beam(out, 'trim', [x + normal * 0.12, 4, a], [x + normal * 0.12, y, a], 0.145, 0.19, trim);
    }
  }
}

function portal(out, level) {
  const z0 = -40,
    z1 = 54.0;
  const left = -23.69,
    right = 25.72;
  const a = [left, 37.4, z1],
    b = [right, 31.28, z1 - 3.8];
  const c = [right, 32.65, z0],
    d = [left, 39.63, z0 - 3];
  face(out, 'roof', [a, b, c, d], roof[0]);
  const low = [
    [left, 24.1, z1],
    [right, 21.75, z1 - 3.8],
    [right, 21.75, z0],
    [left, 24.1, z0 - 3],
  ];
  const high = [a, b, c, d];
  face(out, 'shell', [...low].reverse(), silver[0]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'shell', [low[i], low[j], high[j], high[i]], silver[(i + 2) % silver.length]);
  }
  box(out, 'shell', [-23.8, 4.0, -34.46], [-20.8, 24.1, 38.19], red);
  box(out, 'shell', [21.48, 4.0, -29.37], [24.18, 21.75, 44.88], silver[3]);
  if (level < 1) return;
  const count = [0, 6, 12, 19][level];
  for (let i = 0; i < count; i++) {
    const x = left + ((right - left) * i) / count;
    const z = z1 - (3.8 * i) / count;
    const y = 37.4 + ((31.28 - 37.4) * i) / count;
    beam(
      out,
      'trim',
      [x, 24.1 - (2.35 * i) / count, z + 0.05],
      [x, y, z + 0.05],
      0.103,
      0.09,
      silver[0],
    );
  }
}

function basePlatform(out, level) {
  box(out, 'base', [-105, 0, -54.1], [105, 4.0, 54.28], plinth);
  const count = [3, 6, 12, 16][level];
  for (let i = 0; i < count; i++) {
    const a = i / count;
    const b = (i + 1) / count;
    box(
      out,
      'base',
      [-48.4, a * 4.04, 53.72],
      [53.7, b * 4.04, 73.5 - 18.1 * a],
      i % 2 > 0 ? plinth : base,
    );
  }
  if (level < 2) return;
  for (const x of [-53.05, 58.13]) {
    box(out, 'base', [x - 2.2, 0.0, 53.0], [x + 2.2, 2.85, 69.2], plinth);
    beam(out, 'trim', [x, 1.1, 70.37], [x, 4.88, 54.91], 0.096, 0.12, trim);
  }
}

function build(out, level) {
  basePlatform(out, level);
  wing(out, north, level, -1);
  wing(out, south, level, 1);
  portal(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
