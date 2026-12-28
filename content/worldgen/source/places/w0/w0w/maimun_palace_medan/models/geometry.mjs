import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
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
const wall = [0.84, 0.56, 0.28],
  gold = [0.81, 0.55, 0.223],
  ivory = [0.88, 0.82, 0.67],
  base = [0.68, 0.58, 0.39];
const green = [0.18, 0.31, 0.218],
  dark = [0.044, 0.082, 0.063],
  tile = [0.29, 0.26, 0.21],
  roof = [0.086, 0.091, 0.106];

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
    a = [x0 + (x1 - x0) * 0.21, y + h, (z0 + z1) * 0.5],
    b = [x1 - (x1 - x0) * 0.21, y + h, (z0 + z1) * 0.5];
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

// The staggered ends follow way 289494045. Keep the recorded 75.5 m
// facade span, with the narrower carriage porch centered on the stairs.
function palace(out, detail) {
  const blocks = [
    [-37.75, -22, -17.65, 7.5, 4],
    [-22, -17.5, -13.25, 1.4, 1],
    [-17.5, -7.85, -13.25, 10, 3],
    [9, 16.65, -14.08, 11.46, 2],
    [16.65, 25.25, -14.08, 0.25, 2],
    [25.25, 37.75, -16, 6, 4],
  ];
  for (const [lo, hi, back, face, count] of blocks) {
    box(out, 'base', [lo, 0, back], [hi, 0.48, face], base);
    box(out, 'plaster', [lo, 0.48, back + 0.18], [hi, 3.8, face - 0.1], ivory);
    box(out, 'plaster', [lo, 4.18, back + 0.19], [hi, 7.83, face], wall);
    box(out, 'trim', [lo, 3.8, back + 0.13], [hi, 4.18, face + 0.22], green);
    box(out, 'plaster', [lo, 7.83, back - 0.12], [hi, 8.32, face + 0.39], ivory);
    hip(out, lo, hi, back - 0.16, face + 0.42, 8.29, 2.85);
    const step = (hi - lo) / count;
    for (let i = 0; i < count; i++) {
      const x = lo + (i + 0.5) * step,
        w = step * 0.345;
      for (const upper of [false, true]) {
        if (!detail && !upper) continue;
        arch(
          out,
          x,
          w,
          upper ? 4.36 : 0.63,
          upper ? 6.3 : 2.77,
          upper ? 1.12 : 0.69,
          face + (upper ? 0.035 : -0.069),
          detail,
        );
      }
      if (detail) {
        box(
          out,
          'plaster',
          [x - step * 0.48, 0.41, face - 0.31],
          [x - step * 0.39, 7.85, face + 0.24],
          ivory,
        );
        box(out, 'trim', [x - w, 5.19, face + 0.108], [x + w, 5.32, face + 0.28], green);
        if (detail > 1)
          for (let j = -4; j <= 4; j++)
            box(
              out,
              'plaster',
              [x + (j * w) / 4 - 0.039, 4.15, face + 0.121],
              [x + (j * w) / 4 + 0.039, 5.27, face + 0.225],
              ivory,
            );
      }
    }
  }
  box(out, 'plaster', [-9.64, 0, -23.61], [9.95, 10.65, 11.04], gold);
  hip(out, -9.88, 10.21, -23.77, 11.26, 10.6, 2.83);
  box(out, 'base', [-7.86, 0, 10.35], [9, 2.82, 20.75], base);
  box(out, 'plaster', [-7.85, 2.71, 10.24], [8.99, 9.53, 20.62], wall);
  box(out, 'trim', [-8.1, 9.36, 10.12], [9.23, 9.93, 20.94], ivory);
  for (const x of [-5.05, 0.53, 6.11]) {
    arch(out, x, 2.02, 2.69, 6.4, 1.98, 20.659, detail);
    const r = x === 0.53 ? 3.82 : 2.41,
      h = x === 0.53 ? 14.4 : 12.77;
    profile(
      out,
      [
        [9.89, r, r, 'trim', ivory],
        [10.43, r, r, 'roof', roof],
        [h - 0.84, 0.83 * r, 0.83 * r, 'roof', roof],
        [h - 0.58, 0.43 * r, 0.43 * r, 'roof', roof],
        [h - 0.32, 0.11, 0.11, 'roof', roof],
        [h, 0.065, 0.065, 'trim', gold],
      ],
      detail > 1 ? 24 : 8,
      [x, 15.76],
    );
  }
  for (let i = 0; i < 10; i++)
    box(out, 'base', [-2.51, 0, 20.31], [3.18, 0.285 * (i + 1), 25.51 - i * 0.509], base);
}
export const buildSkyline = outward((out) => palace(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => palace(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => palace(out, 2), { maxTriangles: 16000 });
