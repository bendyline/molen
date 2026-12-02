import { readFileSync } from 'node:fs';
import {
  ShapeUtils,
  Vector2,
} from '../../../../../../../../packages/client/node_modules/three/build/three.module.js';
import {
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const terrain = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'));
export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.89 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  metal: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.79 },
  opening: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.73 },
  clock: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.77 },
};
const gold = rgb('c8b48e'),
  pale = rgb('d7c49d'),
  shadow = rgb('493e34');
const slate = rgb('565655'),
  zinc = rgb('6d716f'),
  dial = rgb('e7dcba');
const tau = 2 * Math.PI;

function shell(out, tier) {
  const ring = terrain.localOutline;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i];
    const [xx, zz] = ring[(i + 1) % ring.length];
    const len = Math.hypot(xx - x, zz - z);
    const point = (t, y, offset = 0) => [
      x + t * (xx - x) + ((zz - z) * offset) / len,
      y,
      z + t * (zz - z) - ((xx - x) * offset) / len,
    ];
    const strip = (slot, start, end, bottom, top, offset, color) =>
      quad4(
        out,
        slot,
        point(start, bottom, offset),
        point(start, top, offset),
        point(end, top, offset),
        point(end, bottom, offset),
        color,
      );
    strip('sandstone', 0, 1, terrain.foundationY ?? -5, 17.5, 0, gold);
    if (tier === 0) continue;
    strip('trim', 0, 1, 7.7, 8.05, 0.12, pale);
    strip('trim', 0, 1, 16.8, 17.65, 0.14, pale);
    if (len < 3.5) continue;
    const bays = Math.max(1, Math.round(len / 5.1));
    for (let n = 0; n < bays; n++) {
      const mid = (n + 0.5) / bays;
      const half = Math.min(1.0 / len, 0.31 / bays);
      for (const low of [2.5, 9.0]) {
        strip(
          'trim',
          mid - half - 0.05 / bays,
          mid + half + 0.05 / bays,
          low - 0.16,
          low + 5,
          0.16,
          pale,
        );
        strip('opening', mid - half, mid + half, low, low + 3.7, 0.18, shadow);
        if (tier < 2) continue;
        const top = low + 3.7;
        const arc = Array.from({ length: 9 }, (_, k) =>
          point(
            mid - half * Math.cos((Math.PI * k) / 8),
            top + half * len * Math.sin((Math.PI * k) / 8),
            0.19,
          ),
        );
        fan(out, 'opening', arc, shadow);
        strip('trim', mid - 0.075 / len, mid + 0.075 / len, low, top, 0.2, gold);
      }
    }
  }
  const triangles = ShapeUtils.triangulateShape(
    ring.map((p) => new Vector2(...p)),
    [],
  );
  for (const indexes of triangles) {
    let [a, b, c] = indexes.map((j) => [ring[j][0], 17.5, ring[j][1]]);
    if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b];
    tri(out, 'slate', a, b, c, slate);
  }
}

function mansard(out, x0, x1, z0, z1, base, breakY, top) {
  const centerX = (x0 + x1) / 2,
    centerZ = (z0 + z1) / 2;
  const parts = [
    [base, 1],
    [breakY, 0.7],
    [top, 0.41],
  ].map(([y, f]) =>
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ].map(([x, z]) => [centerX + (x - centerX) * f, y, centerZ + (z - centerZ) * f]),
  );
  for (let k = 1; k < parts.length; k++)
    for (let i = 0; i < 4; i++)
      quad4(
        out,
        'slate',
        parts[k - 1][i],
        parts[k][i],
        parts[k][(i + 1) % 4],
        parts[k - 1][(i + 1) % 4],
        slate,
      );
  quad4(out, 'slate', ...parts.at(-1).slice().reverse(), slate);
}

function clockTower(out, tier) {
  const cx = 23.0,
    cz = -3.0;
  const block = (slot, r, y0, y1, color) =>
    box(out, slot, [cx - r, y0, cz - r], [cx + r, y1, cz + r], color);
  block('sandstone', 5.9, 15.5, 32.5, gold);
  block('trim', 6.35, 31.5, 32.6, pale);
  block('sandstone', 4.65, 32.6, 40.5, gold);
  block('trim', 5.15, 39.4, 40.8, pale);
  block('sandstone', 3.85, 40.8, 46.3, gold);
  block('trim', 4.9, 45.7, 47.1, pale);
  const n = tier ? 24 : 8;
  const turret = (r, y) =>
    Array.from({ length: n }, (_, i) => [
      cx + r * Math.cos((tau * i) / n),
      y,
      cz + r * Math.sin((tau * i) / n),
    ]);
  const lower = turret(3.2, 47.2),
    upper = turret(3.0, 51.5),
    crown = turret(1.25, 53.5);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'opening', lower[i], upper[i], upper[j], lower[j], shadow);
    quad4(out, 'trim', upper[i], crown[i], crown[j], upper[j], pale);
  }
  fan(out, 'trim', crown.slice().reverse(), pale);
  block('trim', 0.42, 53.45, 55, pale);
  if (tier === 0) return;
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10,
      x = cx + 3.28 * Math.cos(a),
      z = cz + 3.28 * Math.sin(a);
    box(out, 'trim', [x - 0.28, 47.2, z - 0.28], [x + 0.28, 51.65, z + 0.28], pale);
  }
  for (const [nx, nz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const radial = (a, r, offset) => [
      cx + nx * offset + nz * Math.cos(a) * r,
      36.1 + Math.sin(a) * r,
      cz + nz * offset - nx * Math.cos(a) * r,
    ];
    fan(
      out,
      'clock',
      Array.from({ length: 24 }, (_, i) => radial((tau * i) / 24, 1.25, 4.72)),
      dial,
    );
    for (const a of [0.7, 2.5]) {
      quad4(
        out,
        'opening',
        radial(a - 0.04, 0.17, 4.75),
        radial(a - 0.1, 0.94, 4.75),
        radial(a + 0.1, 0.94, 4.75),
        radial(a + 0.04, 0.17, 4.75),
        shadow,
      );
    }
  }
}

function build(out, tier) {
  shell(out, tier);
  mansard(out, -59, -21, -22, 18, 17.5, 25.3, 30.0);
  mansard(out, -18, 20, -23, 18, 17.55, 23.6, 27.4);
  mansard(out, 12, 28, -24, -12, 17.6, 23.3, 25.0);
  mansard(out, 10, 27, 8, 20, 17.6, 23.3, 25.0);
  clockTower(out, tier);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
