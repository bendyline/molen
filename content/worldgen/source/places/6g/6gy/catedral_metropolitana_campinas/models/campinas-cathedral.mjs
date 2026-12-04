import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.79, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.87, metallic: 0 },
  step: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.08 },
  wood: { graph: 'wood_vertical', slot: 'door', roughness: 0.74, metallic: 0 },
  dark: {
    localRef: 'palette:#ffffff',
    name: 'clock and recess glazing',
    slot: 'window',
    roughness: 0.54,
    metallic: 0.05,
  },
};
const ochre = [0.82, 0.66, 0.4],
  gold = [0.87, 0.72, 0.46],
  cream = [0.89, 0.84, 0.72],
  pale = [0.83, 0.77, 0.64];
const grey = [0.58, 0.55, 0.46],
  tile = [0.44, 0.35, 0.29],
  glass = [0.25, 0.3, 0.29],
  door = [0.28, 0.24, 0.19];
function face(out, slot, p, c) {
  const n = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      c,
    );
  else quad(out, slot, p, n, c);
}
function ring(x, z, w, l, y) {
  return [
    [x - w / 2, y, z + l / 2],
    [x + w / 2, y, z + l / 2],
    [x + w / 2, y, z - l / 2],
    [x - w / 2, y, z - l / 2],
  ];
}
function dome(out, cx, cz, n, rows) {
  loft(
    out,
    'roof',
    rows.map(([y, r]) =>
      Array.from({ length: n }, (_, i) => {
        const a = (Math.PI * 2 * i) / n;
        return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
      }),
    ),
    tile,
  );
}
function arch(out, x, y, z, w, h, detail, entrance = false) {
  const r = w / 2,
    k = y + h - r;
  const slot = entrance ? 'wood' : 'dark',
    c = entrance ? door : glass;
  face(
    out,
    slot,
    [
      [x - r, y, z],
      [x + r, y, z],
      [x + r, k, z],
      [x - r, k, z],
    ],
    c,
  );
  const n = detail === 2 ? 9 : 4;
  const arc = (i, rad, d) => [
    x + Math.cos((i * Math.PI) / n) * rad,
    k + Math.sin((i * Math.PI) / n) * rad,
    z + d,
  ];
  for (let i = 0; i < n; i++) {
    face(out, slot, [[x, k, z], arc(i, r, 0), arc(i + 1, r, 0)], c);
    face(
      out,
      'trim',
      [
        arc(i, r, 0.031),
        arc(i, r + 0.27, 0.055),
        arc(i + 1, r + 0.27, 0.055),
        arc(i + 1, r, 0.031),
      ],
      cream,
    );
  }
  for (const x2 of [x - r - 0.13, x + r + 0.13])
    box(out, 'trim', [x2 - 0.115, y, z - 0.13], [x2 + 0.115, k, z + 0.073], cream);
}
function clock(out, y, z, detail) {
  const c = detail === 2 ? 22 : 11;
  const p = (theta, r, d) => [r * Math.cos(theta), y + r * Math.sin(theta), z + d];
  for (let i = 0; i < c; i++) {
    const a = (2 * Math.PI * i) / c,
      b = (2 * Math.PI * (i + 1)) / c;
    face(out, 'dark', [[0, y, z], p(a, 1.42, 0), p(b, 1.42, 0)], glass);
    face(out, 'trim', [[0, y, z + 0.04], p(a, 1.23, 0.04), p(b, 1.23, 0.04)], cream);
  }
  tube(out, 'metal', [0, y, z + 0.08], [-0.53, y + 0.4, z + 0.08], 0.053, glass, 6);
  tube(out, 'metal', [0, y, z + 0.08], [0.12, y + 0.72, z + 0.08], 0.048, glass, 6);
}
function cathedral(out, detail) {
  box(out, 'step', [-22.6, 0, -39.5], [22.6, 1.04, 26.6], grey);
  box(out, 'plaster', [-15.86, 1.02, -38.48], [15.86, 17.14, 20.2], pale);
  box(out, 'plaster', [-21.45, 1.02, -32.72], [-15.63, 12.45, 19.9], pale);
  box(out, 'plaster', [15.63, 1.02, -32.72], [21.45, 12.45, 19.9], pale);
  loft(out, 'roof', [ring(0, -8.7, 32.25, 60.1, 17.1), ring(0, -8.7, 1.1, 43.4, 23.84)], tile);
  for (const x of [-18.2, 18.2]) {
    loft(
      out,
      'roof',
      [ring(x, -7.35, 6.78, 55.18, 12.42), ring(x, -7.35, 0.83, 51.0, 15.87)],
      tile,
    );
  }
  box(out, 'plaster', [-20.4, 1.04, 17.9], [20.4, 14.85, 23.81], ochre);
  box(out, 'trim', [-20.84, 14.28, 17.7], [20.84, 15.04, 24.19], cream);
  box(out, 'plaster', [-10.72, 14.85, 17.95], [10.72, 22.18, 23.7], gold);
  box(out, 'trim', [-11.2, 21.67, 17.7], [11.2, 22.34, 24.0], cream);
  const n = [4, 7, 13][detail];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const pts = [
      [-12 + 24 * a, 22.27, 23.65],
      [-12 + 24 * b, 22.27, 23.65],
      [-12 + 24 * b, 22.27 + 3.73 * Math.sin(Math.PI * b), 23.65],
      [-12 + 24 * a, 22.27 + 3.73 * Math.sin(Math.PI * a), 23.65],
    ];
    if (i === 0) face(out, 'plaster', pts.slice(0, 3), gold);
    else if (i === n - 1) face(out, 'plaster', [pts[0], pts[1], pts[3]], gold);
    else face(out, 'plaster', pts, gold);
  }
  box(out, 'plaster', [-4.86, 22.2, 15.69], [4.86, 35.85, 23.42], ochre);
  box(out, 'trim', [-5.11, 26.9, 15.46], [5.11, 27.45, 23.67], cream);
  box(out, 'trim', [-5.26, 34.39, 15.39], [5.26, 35.14, 23.77], cream);
  box(out, 'plaster', [-3.71, 35.32, 16.35], [3.71, 40.89, 22.78], gold);
  box(out, 'trim', [-3.99, 40.46, 16.08], [3.99, 41.19, 23.02], cream);
  dome(out, 0, 19.55, detail === 2 ? 24 : 12, [
    [40.95, 3.67],
    [41.5, 3.46],
    [43.56, 2.42],
    [44.52, 0.57],
  ]);
  tube(out, 'metal', [0, 44.51, 19.55], [0, 46.66, 19.55], 0.08, glass, 6);
  if (detail) tube(out, 'metal', [-0.63, 46.08, 19.55], [0.63, 46.08, 19.55], 0.072, glass, 6);
  const t = detail === 2 ? 6 : 3;
  for (let i = 0; i < t; i++) {
    const z = 26.54 + (i * 4.83) / t;
    box(out, 'step', [-18.8, 0, z], [18.8, (1.04 * (t - i)) / t, z + 4.83 / t], grey);
  }
  if (!detail) return;
  for (const x of [-17.8, -8.3, 8.3, 17.8]) {
    box(out, 'trim', [x - 0.34, 1.02, 23.79], [x + 0.34, 14.23, 24.19], cream);
    box(out, 'trim', [x - 0.52, 13.57, 23.71], [x + 0.52, 14.26, 24.27], cream);
  }
  for (const x of [-12.77, 0, 12.77])
    arch(out, x, 1.04, 23.88, x === 0 ? 4.66 : 2.85, x === 0 ? 8.09 : 6.39, detail, true);
  for (const x of [-9, 0, 9]) arch(out, x, 15.67, 23.8, 1.75, 4.53, detail);
  arch(out, 0, 36.2, 22.84, 2.51, 3.74, detail);
  clock(out, 31.42, 23.486, detail);
  if (detail === 2) {
    for (const x of [-19.42, 19.42]) {
      box(out, 'trim', [x - 0.43, 15.01, 21.8], [x + 0.43, 16.4, 22.66], cream);
    }
  }
}
export function buildMaster(out) {
  cathedral(out, 2);
}
export function buildDistrict(out) {
  cathedral(out, 1);
}
export function buildSkyline(out) {
  cathedral(out, 0);
}
