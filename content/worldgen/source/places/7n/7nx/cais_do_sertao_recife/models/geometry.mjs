import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ochre: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  screen: { graph: 'concrete_panel', slot: 'trim', roughness: 0.86, metallic: 0 },
  warehouse: { graph: 'tile_flat', slot: 'roof', roughness: 0.9, metallic: 0 },
  plinth: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'shadowed dockside glazing',
    slot: 'window',
    roughness: 0.4,
    metallic: 0.15,
  },
};
const ochre = [0.64, 0.5, 0.29],
  ochreLight = [0.71, 0.6, 0.42],
  white = [0.84, 0.81, 0.68],
  dark = [0.18, 0.24, 0.241];
const rust = [0.49, 0.34, 0.27],
  grade = [0.59, 0.55, 0.45],
  brick = [0.65, 0.57, 0.43];
const opening = [-18.4, 46.6];

function plate(out, slot, p, intent, color) {
  const n = normalFor(...p.slice(0, 3));
  const ordered = n.reduce((s, v, i) => s + v * intent[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}

function fret(out, a, b, z, w) {
  const d = [b[0] - a[0], b[1] - a[1]],
    mag = Math.hypot(...d);
  const u = [(-d[1] * w) / (2 * mag), (d[0] * w) / (2 * mag)];
  const p = (q, s) => [q[0] + s * u[0], q[1] + s * u[1], z];
  plate(out, 'screen', [p(a, -1), p(b, -1), p(b, 1), p(a, 1)], [0, 0, Math.sign(z)], white);
}

function lattice(out, detail) {
  const cols = detail > 1 ? 33 : detail ? 19 : 13,
    rows = detail ? 3 : 2;
  for (const side of [-1, 1]) {
    const z = side * 16.7;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = -30.22 + (i * 97.96) / cols,
          y = 8.63 + (j * 7.49) / rows;
        const dx = 97.96 / cols,
          dy = 7.49 / rows;
        const shift = ((i + 2 * j) % 3) - 1;
        const left = [x, y + dy * (0.39 + 0.05 * shift)],
          right = [x + dx, y + dy * (0.39 + 0.05 * (((i + 1 + 2 * j) % 3) - 1))];
        const high = [x + dx * 0.63, y + dy],
          low = [x + dx * 0.63, y];
        const a = [x + dx * (0.34 + 0.058 * shift), y + dy * 0.48],
          b = [x + dx * 0.72, y + dy * (0.52 - 0.07 * shift)];
        const w = detail > 1 ? 0.26 : detail ? 0.31 : 0.37;
        for (const [p, q] of [
          [left, a],
          [a, b],
          [b, right],
          [high, a],
          [b, low],
        ])
          fret(out, p, q, z, w);
        if (detail > 1) fret(out, [x + dx * 0.24, y], a, z, 0.18);
      }
    for (const y of [8.55, 16.12]) fret(out, [-30.2, y], [67.8, y], z, 0.32);
  }
}

function shed(out, detail) {
  const a = -84.75,
    b = -29.7,
    y = 9.08,
    h = 11.93;
  box(out, 'ochre', [a, 0.38, -14.72], [b, y, 14.71], brick);
  plate(
    out,
    'warehouse',
    [
      [a - 0.27, y, 15.2],
      [b + 0.24, y, 15.2],
      [b + 0.24, h, 0],
      [a - 0.27, h, 0],
    ],
    [0, 1, 0.25],
    rust,
  );
  plate(
    out,
    'warehouse',
    [
      [a - 0.27, h, 0],
      [b + 0.24, h, 0],
      [b + 0.24, y, -15.22],
      [a - 0.27, y, -15.22],
    ],
    [0, 1, -0.25],
    rust,
  );
  for (const x of [a, b]) {
    const n = [x === a ? -1 : 1, 0, 0],
      p = [
        [x, y, -14.72],
        [x, y, 14.71],
        [x, h, 0],
      ];
    const r = normalFor(...p)[0] * n[0] > 0 ? p : p.toReversed();
    out.addTriangle(
      'ochre',
      'palette:#ffffff',
      r,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      brick,
    );
  }
  for (const z of [-14.75, 14.75])
    for (let i = 0; i < (detail > 1 ? 12 : 8); i++) {
      const step = detail > 1 ? 4.26 : 6.1,
        x = a + 2.75 + i * step;
      plate(
        out,
        'glazing',
        [
          [x - 0.68, 2.22, z],
          [x + 0.68, 2.22, z],
          [x + 0.68, 6.84, z],
          [x - 0.68, 6.84, z],
        ],
        [0, 0, Math.sign(z)],
        dark,
      );
    }
}

function museum(out, detail) {
  box(out, 'plinth', [-85.2, 0, -17.2], [70.1, 0.41, 17.3], grade);
  shed(out, detail);
  box(out, 'ochre', [-31.5, 0.4, -15.93], [opening[0], 7.95, 15.95], ochre);
  box(out, 'ochre', [opening[1], 0.4, -15.95], [70.05, 7.94, 15.88], ochre);
  box(out, 'ochre', [-31.95, 7.53, -16.88], [70.03, 8.73, 16.81], ochreLight);
  box(out, 'glazing', [-29.95, 8.65, -15.93], [69.38, 16.18, 15.91], dark);
  box(out, 'ochre', [-32.05, 16.11, -16.92], [70.15, 17.02, 16.88], ochreLight);
  box(out, 'ochre', [-32.02, 8.71, -16.84], [-30.24, 16.11, 16.83], ochre);
  box(out, 'ochre', [67.82, 8.71, -16.84], [70.1, 16.12, 16.87], ochre);
  lattice(out, detail);
  if (detail)
    for (const x of [-27.6, -23.0, 49.15, 55.14, 61.1, 66.48]) {
      const z = 16;
      plate(
        out,
        'glazing',
        [
          [x - 0.76, 1.21, z],
          [x + 0.76, 1.21, z],
          [x + 0.76, 6.54, z],
          [x - 0.76, 6.54, z],
        ],
        [0, 0, 1],
        dark,
      );
    }
}

export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildMaster = (out) => museum(out, 2);
