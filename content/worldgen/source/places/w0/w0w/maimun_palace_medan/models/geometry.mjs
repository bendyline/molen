import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.85, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'tile_flat', slot: 'roof', roughness: 0.91, metallic: 0 },
  trim: { graph: 'wood_plain', slot: 'trim', roughness: 0.8, metallic: 0 },
  windows: {
    localRef: 'palette:#ffffff',
    name: 'green shutters and arch recesses',
    slot: 'window',
    roughness: 0.61,
    metallic: 0,
  },
};
const wall = [0.83, 0.68, 0.34],
  gold = [0.82, 0.65, 0.25],
  ivory = [0.87, 0.79, 0.53],
  base = [0.68, 0.58, 0.39];
const green = [0.18, 0.31, 0.218],
  dark = [0.13, 0.22, 0.175],
  tile = [0.29, 0.26, 0.21],
  roof = [0.23, 0.25, 0.21];

function surface(out, slot, points, intent, color) {
  const n = normalFor(...points.slice(0, 3));
  const a = n.reduce((s, v, i) => s + v * intent[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, a, normalFor(...a.slice(0, 3)), color);
}

function hip(out, x0, x1, z0, z1, y, h) {
  const p = [x0, y, z1],
    q = [x1, y, z1],
    r = [x1, y, z0],
    s = [x0, y, z0],
    a = [x0 + 5, y + h, (z0 + z1) * 0.5],
    b = [x1 - 5, y + h, (z0 + z1) * 0.5];
  surface(out, 'roof', [p, q, b, a], [0, 1, 0.24], tile);
  surface(out, 'roof', [s, a, b, r], [0, 1, -0.24], roof);
  for (const tri of [
    [p, a, s],
    [q, r, b],
  ]) {
    const n = normalFor(...tri),
      t = n[1] > 0 ? tri : tri.toReversed();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      t,
      normalFor(...t),
      [
        [0, 0],
        [0.5, 1],
        [1, 0],
      ],
      tile,
    );
  }
}

function arch(out, cx, w, foot, spring, rise, z, detail) {
  surface(
    out,
    'windows',
    [
      [cx - w, foot, z],
      [cx + w, foot, z],
      [cx + w, spring, z],
      [cx - w, spring, z],
    ],
    [0, 0, 1],
    dark,
  );
  const n = detail > 1 ? 12 : 6,
    pos = (i, r) => {
      const a = (Math.PI * i) / n;
      return [cx + (w + r) * Math.cos(a), spring + (rise + r * 0.85) * Math.sin(a), z + r * 0.06];
    };
  for (let i = 0; i < n; i++) {
    const a = pos(i, 0),
      b = pos(i + 1, 0);
    const tri = [[cx, spring, z], a, b];
    out.addTriangle(
      'windows',
      'palette:#ffffff',
      tri,
      [0, 0, 1],
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      dark,
    );
    if (detail) surface(out, 'plaster', [a, pos(i, 0.18), pos(i + 1, 0.18), b], [0, 0, 1], ivory);
  }
  if (detail > 1) {
    surface(
      out,
      'trim',
      [
        [cx - 0.06, foot, z + 0.03],
        [cx + 0.06, foot, z + 0.03],
        [cx + 0.06, spring + rise * 0.72, z + 0.03],
        [cx - 0.06, spring + rise * 0.72, z + 0.03],
      ],
      [0, 0, 1],
      green,
    );
  }
}

function palace(out, detail) {
  box(out, 'base', [-37.75, 0, -16], [37.75, 0.55, 16], base);
  box(out, 'plaster', [-36.5, 0.55, -14.5], [36.5, 8.92, 13], wall);
  box(out, 'plaster', [-13.8, 0.55, -17.6], [13.8, 10.35, 15.43], gold);
  for (const side of [-1, 1]) {
    const lo = side < 0 ? -37.49 : 12.1,
      hi = side < 0 ? -12.1 : 37.49;
    box(out, 'plaster', [lo, 8.14, -15.1], [hi, 9.17, 14.14], ivory);
    hip(out, lo, hi, -15.22, 14.14, 9.14, 2.58);
    for (let i = 0; i < 7; i++) {
      const x = lo + 2 + ((hi - lo - 4) * i) / 6;
      arch(out, x, 0.94, 1.32, 3.08, 0.66, 13.025, detail);
      arch(out, x, 1.0, 4.28, 6.42, 0.85, 13.029, detail);
      box(out, 'plaster', [x - 1.53, 0.59, 13.02], [x - 1.34, 8.1, 13.38], ivory);
    }
  }
  hip(out, -14.1, 14.1, -17.71, 13.34, 10.31, 2.75);
  box(out, 'plaster', [-11.83, 2.05, 14.9], [11.83, 9.63, 20.31], gold);
  box(out, 'plaster', [-12.12, 9.39, 14.72], [12.12, 10.04, 20.86], ivory);
  for (const x of [-7.15, 0, 7.15]) {
    arch(out, x, 2.05, 3.08, 6.17, 1.99, 20.33, detail);
    box(out, 'plaster', [x - 2.71, 2.35, 20.29], [x - 2.35, 9.44, 20.53], ivory);
    const h = x === 0 ? 14.4 : 13.28,
      rad = x === 0 ? 2.77 : 2.1;
    profile(
      out,
      [
        [9.85, rad, rad, 'roof', roof],
        [10.54, rad, rad, 'roof', roof],
        [11.15, rad * 0.89, rad * 0.89, 'roof', roof],
        [h - 0.99, rad * 0.57, rad * 0.57, 'roof', roof],
        [h - 0.2, 0.39, 0.39, 'roof', roof],
        [h, 0.1, 0.1, 'trim', ivory],
      ],
      detail > 1 ? 24 : detail ? 16 : 8,
      [x, 18.15],
    );
  }
  for (let step = 0; step < 8; step += detail ? 1 : 2) {
    const w = 11.25 - step * 0.07;
    box(out, 'base', [-w, 0, 20.03], [w, 0.33 + step * 0.235, 26.56 - step * 0.77], base);
  }
}

export const buildSkyline = (out) => palace(out, 0);
export const buildDistrict = (out) => palace(out, 1);
export const buildMaster = (out) => palace(out, 2);
