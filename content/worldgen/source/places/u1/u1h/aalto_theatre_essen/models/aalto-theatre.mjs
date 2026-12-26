/** Aalto Theatre. Local +X west and +Z north, centred on OSM way 25716195.
 * See site-reference.json and reference-rights/sources.json for dimensions and estimates. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.81, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'roof', roughness: 0.69, metallic: 0.22 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.53, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.07 },
};
const granite = [0.73, 0.685, 0.598],
  glass = [0.063, 0.106, 0.135],
  trim = [0.11, 0.124, 0.119];
const copper = [0.18, 0.223, 0.204],
  concrete = [0.42, 0.393, 0.349];
const tint = (c, f) => c.map((x) => x * f);
const wall = (out, slot, p, color) => quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
const triangle = (out, points, color) =>
  out.addTriangle(
    'copper',
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color,
  );

// The stage is inside the rising roof. The lower office wings reach the park and street.
const wings = [
  [-42, 21],
  [-39, 44],
  [-10, 43],
  [1, 42],
  [4, 39],
  [21, 38],
  [33, 37],
  [36, 31],
  [39, 16],
  [41, 1],
  [40, -10],
  [43, -33],
  [30, -31],
  [17, -34],
  [10, -32],
  [3, -36],
  [-17, -44],
  [-19, -38],
  [-33, -41],
  [-38, -33],
  [-44, -5],
];
const hall = [
  [-13, 17],
  [-7, 29],
  [5, 33],
  [22, 37.5],
  [31, 38.5],
  [34, 38],
  [36, 36],
  [37, 32],
  [39, 22],
  [41, 12],
  [41.5, 5],
  [41.2, 0.7],
  [39, -4],
  [34, -12],
  [26, -20],
  [17, -24],
  [7, -25],
  [-3, -24],
  [-11, -15],
  [-14, -3],
];

function facade(out, plan, upper, tier) {
  const coarse = tier === 'skyline',
    fine = tier === 'master';
  const eave = (x, z) => (upper ? 25.6 + 0.078 * x - 0.151 * z : 17.8 - 0.065 * x - 0.023 * z);
  const apex = upper ? [11, 35, -10] : [-2, 21, -1];
  for (let i = 0; i < plan.length; i++) {
    const [x, z] = plan[i],
      [u, v] = plan[(i + 1) % plan.length],
      dx = u - x,
      dz = v - z;
    const length = Math.hypot(dx, dz),
      lo = eave(x, z),
      hi = eave(u, v);
    const point = (f, y, d = 0) => [
      x + dx * f - (d * dz) / length,
      y,
      z + dz * f + (d * dx) / length,
    ];
    const paint = (slot, c, a, b, y0, y1, d) =>
      wall(out, slot, [point(a, y0, d), point(b, y0, d), point(b, y1, d), point(a, y1, d)], c);
    const p = point(0, lo),
      q = point(1, hi);
    const corner = upper && i >= 3 && i <= 10;
    const skirt = upper ? 4.3 : 0.62;
    paint(upper ? 'glass' : 'base', upper ? glass : concrete, 0, 1, 0, skirt, 0);
    wall(
      out,
      'stone',
      [point(0, skirt), point(1, skirt), q, p],
      tint(granite, 0.945 + (i % 5) * 0.018),
    );
    triangle(out, [p, q, apex], tint(copper, 0.92 + (i % 3) * 0.029));
    if (coarse) continue;
    const limit = Math.min(lo, hi),
      m = Math.max(1, Math.round(length / (upper ? 2.3 : 3.15)));
    for (let col = 0; col < m; col++) {
      const center = (col + 0.5) / m,
        half = Math.min(0.29 / m, 0.74 / length);
      if (upper) {
        if (!corner && ((i + col) % 4 === 2 || i < 3)) continue;
        const y0 = corner ? 6.35 : 8.3;
        const y1 = limit - 1.8 - (col % 3) * 1.15;
        paint('glass', glass, center - half, center + half, y0, y1, 0.072);
        if (fine) {
          for (let y = y0 + 3.5; y < y1 - 0.13; y += 3.5)
            paint('trim', trim, center - half, center + half, y, y + 0.13, 0.095);
          paint('trim', trim, center - half, center - half + 0.09 / length, y0, y1, 0.095);
        }
      } else {
        if (i === 2 || i === 3 || i === 4 || i === 8) continue;
        const top = limit - 0.85;
        for (let row = 0; row < (fine ? 4 : 3); row++) {
          const y1 = top - 3.45 * row;
          if (y1 < 3.25) continue;
          paint('glass', glass, center - half, center + half, y1 - 1.75, y1, 0.075);
          if (fine) paint('trim', trim, center - half, center + half, y1 - 1.85, y1 - 1.75, 0.098);
        }
      }
    }
    if (fine) {
      const n = Math.floor(length / 1.45);
      for (let k = 1; k < n; k++) {
        const f = k / n;
        paint(
          'stone',
          tint(granite, 0.78),
          f - 0.013 / length,
          f + 0.013 / length,
          skirt + 0.03,
          lo + (hi - lo) * f - 0.08,
          0.025,
        );
      }
      if (upper && corner) {
        const count = Math.ceil(length / 2.9);
        for (let k = 0; k < count; k++) {
          const f = (k + 0.5) / count;
          paint('trim', trim, f - 0.062 / length, f + 0.062 / length, 0.01, 4.29, 0.08);
        }
      }
    }
  }
}

// The mapped entrance roof turns round the northwest corner. The raised centre marks the doors.
function canopy(out, tier) {
  const strips = [
    [-9, 45.4, -9, 42.6, 4.16],
    [18, 44, 18, 37.7, 4.16],
    [29, 43.4, 28, 37.3, 4.16],
    [34, 43.8, 32, 37.7, 4.55],
    [41.2, 46.3, 35.5, 37.2, 5.25],
    [45.3, 41.1, 36.4, 32, 5.25],
    [41.8, 34.3, 36.6, 29, 4.55],
    [40.85, 30.8, 37.2, 25, 4.16],
    [42, 14.1, 39, 14.5, 4.16],
  ];
  for (let i = 1; i < strips.length; i++) {
    const [x, z, u, v, y] = strips[i - 1],
      [a, b, c, d, h] = strips[i];
    const p = [x, y, z],
      q = [a, h, b],
      r = [c, h + 0.18, d],
      s = [u, y + 0.18, v];
    const under = ([x, y, z]) => [x, y - 0.49, z];
    wall(out, 'copper', [p, q, r, s], copper);
    wall(out, 'trim', [under(p), under(q), q, p], trim);
    wall(out, 'base', [under(s), under(r), under(q), under(p)], concrete);
    if (i === 1) wall(out, 'trim', [under(s), under(p), p, s], trim);
    if (i === strips.length - 1) wall(out, 'trim', [under(q), under(r), r, q], trim);
    const n = tier === 'master' ? Math.ceil(Math.hypot(a - x, b - z) / 4.9) : 1;
    for (let k = 0; k < n; k++) {
      const f = (k + 0.3) / n;
      const X = (x + (a - x) * f) * 0.91 + (u + (c - u) * f) * 0.09;
      const Z = (z + (b - z) * f) * 0.91 + (v + (d - v) * f) * 0.09;
      box(
        out,
        'trim',
        [X - 0.105, 0, Z - 0.105],
        [X + 0.105, y + (h - y) * f - 0.43, Z + 0.105],
        trim,
      );
    }
  }
}

function theatre(out, tier) {
  facade(out, wings, false, tier);
  facade(out, hall, true, tier);
  canopy(out, tier);
}
export const buildMaster = outward((out) => theatre(out, 'master'));
export const buildDistrict = outward((out) => theatre(out, 'district'));
export const buildSkyline = outward((out) => theatre(out, 'skyline'));
