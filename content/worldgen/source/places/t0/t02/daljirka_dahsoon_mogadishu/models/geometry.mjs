import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pylon: { graph: 'concrete_plain', slot: 'wall', roughness: 0.87, metallic: 0 },
  apron: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  plinth: { graph: 'stone_granite', slot: 'trim', roughness: 0.78, metallic: 0 },
  emblem: { graph: 'metal_painted', slot: 'trim', roughness: 0.73, metallic: 0.14 },
};
const ivory = [0.83, 0.81, 0.72],
  light = [0.79, 0.75, 0.67],
  earth = [0.53, 0.49, 0.39],
  dark = [0.27, 0.26, 0.22];
const blue = [0.145, 0.39, 0.59],
  white = [0.87, 0.86, 0.79],
  motif = [0.36, 0.37, 0.35];
const rows = [
  [3.45, 2.15, 1.9],
  [4.25, 1.69, 1.56],
  [9.6, 1.15, 1.12],
  [16.2, 0.72, 0.67],
  [16.6, 0.59, 0.55],
];

function face(out, slot, points, normal, color) {
  const n = normalFor(...points.slice(0, 3));
  const order = n.reduce((sum, v, i) => sum + v * normal[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}

function outline([y, x, z]) {
  return [
    [-x, y, z],
    [x, y, z],
    [x, y, -z],
    [-x, y, -z],
  ];
}

function star(out, x, y, z, r) {
  for (let i = 0; i < 10; i++) {
    const point = (step) => {
      const angle = Math.PI / 2 + (Math.PI * step) / 5;
      const radius = step % 2 ? r * 0.42 : r;
      return [x + radius * Math.cos(angle), y + radius * Math.sin(angle), z];
    };
    out.addTriangle(
      'emblem',
      'palette:#ffffff',
      [[x, y, z], point(i), point(i + 1)],
      [0, 0, 1],
      [
        [0.5, 0.5],
        [0, 1],
        [1, 1],
      ],
      white,
    );
  }
}

function memorial(out, detail) {
  box(out, 'apron', [-8.35, 0, -6.15], [8.35, 0.16, 10.2], earth);
  box(out, 'apron', [-7.68, 0.15, -5.15], [7.68, 0.52, 8.65], light);
  for (let step = 0; step < 7; step++) {
    const width = 7.4 - step * 0.13,
      z = 8.35 - step * 0.7,
      y = 0.52 + step * 0.218;
    box(out, 'apron', [-width, 0.5, -4.34], [width, y, z], step % 2 ? light : ivory);
    if (detail > 0)
      for (let i = -6; i <= 6; i++) {
        const x = i * 0.96,
          w = 0.33;
        const p = [
          [x - w, y - 0.194, z + 0.016],
          [x, y - 0.045, z + 0.016],
          [x + w, y - 0.194, z + 0.016],
        ];
        out.addTriangle(
          'plinth',
          'palette:#ffffff',
          [p[0], p[2], p[1]],
          [0, 0, 1],
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          motif,
        );
      }
  }
  box(out, 'plinth', [-5.01, 1.75, -3.7], [5.01, 3.28, 3.97], dark);
  box(out, 'pylon', [-4.59, 3.18, -3.6], [4.59, 3.58, 3.65], ivory);
  box(out, 'emblem', [-2.94, 2.0, 3.974], [2.94, 3.08, 4.075], blue);
  star(out, 0, 2.54, 4.091, 0.49);
  for (let i = 0; i + 1 < rows.length; i++) {
    const a = outline(rows[i]),
      b = outline(rows[i + 1]);
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      face(
        out,
        'pylon',
        [a[side], a[next], b[next], b[side]],
        [
          [0, 0, 1],
          [1, 0, 0],
          [0, 0, -1],
          [-1, 0, 0],
        ][side],
        side % 2 ? light : ivory,
      );
    }
  }
  const cap = outline(rows.at(-1));
  for (let i = 0; i < 4; i++) {
    const points = [cap[i], cap[(i + 1) % 4], [0, 17.55, 0]];
    out.addTriangle(
      'pylon',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      ivory,
    );
  }
  if (detail > 1)
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.78;
      box(out, 'plinth', [x - 0.19, 1.806, 4.13], [x + 0.19, 1.88, 4.57], motif);
    }
}

export const buildSkyline = (out) => memorial(out, 0);
export const buildDistrict = (out) => memorial(out, 1);
export const buildMaster = (out) => memorial(out, 2);
