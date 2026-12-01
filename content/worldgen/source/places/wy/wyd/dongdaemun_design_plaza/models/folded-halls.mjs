/** The linked metal shells and covered passage form one asymmetric exterior composition. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  aluminum: { graph: 'metal_painted', slot: 'wall', metallic: 0.38, roughness: 0.55 },
  paving: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  soffit: { graph: 'metal_painted', slot: 'trim', metallic: 0.18, roughness: 0.67 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed glass',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.21,
  },
  park: {
    localRef: 'palette:#ffffff',
    name: 'rising grass terrace',
    slot: 'roof',
    metallic: 0,
    roughness: 0.97,
  },
};
const finish = [0.62, 0.65, 0.67];
const trim = [0.29, 0.32, 0.34];
const glazing = [0.17, 0.24, 0.27];
const concrete = [0.46, 0.47, 0.44];
const grass = [0.26, 0.43, 0.23];
const blend = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const vary = (a, f) => a.map((x) => x * f);
const moveY = ([x, , z], y) => [x, y, z];
// Each station records x, ridge z, rear/west widths, highest roof, and passage clearance.
const sections = [
  [-137, 19, 3.8, 4.4, 3.4, 0.3],
  [-129, 17, 24, 22, 9, 0.3],
  [-111, 12, 53, 36, 17, 0.3],
  [-85, 4, 65, 57, 25, 0.3],
  [-58, -4, 67, 76, 29, 0.3],
  [-39, 3, 66, 70, 28, 0.3],
  [-24, 14, 64, 60, 25, 2.0],
  [-13, 18, 57, 50, 23, 8.8],
  [4, 14, 49, 40, 19, 10],
  [19, 8, 48, 38, 18, 9.1],
  [34, -1, 52, 44, 21, 5.4],
  [45, -12, 53, 58, 23, 0.3],
  [64, -14, 52, 72, 27, 0.3],
  [89, -15, 40, 76, 25, 0.3],
  [112, -20, 30, 62, 20, 0.3],
  [129, -26, 23, 34, 12, 0.3],
  [139, -27, 4.5, 7, 2.1, 0.3],
];
const rear = [
  [-96, -64, 3, 3, 1, 0.22],
  [-84, -72, 11, 9, 5.8, 0.22],
  [-55, -80, 15, 15, 9.7, 0.22],
  [-11, -86, 14, 13, 9, 0.22],
  [28, -82, 10, 10, 4.6, 0.22],
  [60, -66, 3, 5, 1.2, 0.22],
];
const outline = [
  [-0.82, 0.05],
  [-0.99, 0.22],
  [-1.0, 0.43],
  [-0.9, 0.65],
  [-0.65, 0.85],
  [-0.31, 0.97],
  [0, 1],
  [0.36, 0.97],
  [0.7, 0.88],
  [0.94, 0.71],
  [1.0, 0.5],
  [0.98, 0.3],
  [0.85, 0.14],
  [0.63, 0.05],
];
function ring([x, z, back, front, height, base]) {
  return outline.map(([s, unitHeight]) => [
    x,
    base + (height - base) * unitHeight,
    z + (s < 0 ? back : front) * s,
  ]);
}
function face(out, key, points, tint) {
  quad(out, key, points, normalFor(points[0], points[1], points[2]), tint);
}
function loft(out, controls, intervals, isPark = false) {
  const rows = controls
    .slice(0, -1)
    .flatMap((row, i) =>
      Array.from({ length: intervals }, (_, t) => ring(blend(row, controls[i + 1], t / intervals))),
    );
  rows.push(ring(controls.at(-1)));
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b] = [rows[i], rows[i + 1]];
    for (let j = 0; j + 1 < a.length; j++) {
      const isWindow =
        !isPark && a[j][1] < 5 && b[j][1] < 6 && j >= 11 && i > 2 * intervals && i < 13 * intervals;
      const planted = isPark && i > intervals && [4, 5, 6, 7].includes(j);
      const surface = planted ? 'park' : isWindow ? 'glass' : 'aluminum';
      const palette = planted ? grass : isWindow ? glazing : finish;
      const variation = (i * 7 + j * 11 + ((i + j) % 7) * 3) % 15;
      face(out, surface, [a[j], a[j + 1], b[j + 1], b[j]], vary(palette, 0.93 + variation * 0.009));
    }
    const clearance = Math.min(a[0][1], b[0][1]);
    face(out, 'soffit', [a.at(-1), a[0], b[0], b.at(-1)], clearance > 6 ? trim : vary(trim, 1.2));
    if (clearance < 4) {
      face(out, 'paving', [a[0], moveY(a[0], 0), moveY(b[0], 0), b[0]], concrete);
      face(out, 'paving', [b.at(-1), moveY(b.at(-1), 0), moveY(a.at(-1), 0), a.at(-1)], concrete);
    }
  }
  for (const [row, sign] of [
    [rows[0], -1],
    [rows.at(-1), 1],
  ]) {
    const bottom = blend(row[0], row.at(-1), 0.5);
    const center = moveY(bottom, (bottom[1] + row[6][1]) / 2);
    for (let j = 0; j < row.length; j++) {
      const a = row[j],
        b = row[(j + 1) % row.length];
      const points = sign > 0 ? [center, a, b] : [center, b, a];
      out.addTriangle(
        'aluminum',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        finish,
      );
    }
  }
}

function build(out, intervals) {
  loft(out, sections, intervals);
  loft(out, rear, Math.max(1, Math.floor(intervals / 2)), true);
  quad(
    out,
    'paving',
    [
      [-28, 0, -44],
      [-25, 0, 73],
      [37, 0, 67],
      [43, 0, -48],
    ],
    [0, 1, 0],
    concrete,
  );
}
export const buildSkyline = (out) => build(out, 1);
export const buildDistrict = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 5);
