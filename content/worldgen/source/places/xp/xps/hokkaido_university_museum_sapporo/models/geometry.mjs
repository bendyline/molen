import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { body, sill } from './plan.mjs';

export const surfaces = {
  tile: { graph: 'brick_longformat', slot: 'wall', roughness: 0.89, metallic: 0 },
  molding: { graph: 'tile_glazed', slot: 'trim', roughness: 0.78, metallic: 0.02 },
  stone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.83, metallic: 0.08 },
  sill: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  window: { graph: 'window_grid', slot: 'window', roughness: 0.42, metallic: 0.02 },
  doors: {
    localRef: 'palette:#ffffff',
    name: 'Recessed museum doors',
    slot: 'door',
    roughness: 0.46,
    metallic: 0.08,
  },
};
const wall = [0.31, 0.194, 0.119],
  darkBrick = [0.18, 0.107, 0.062],
  tan = [0.385, 0.262, 0.158];
const terra = [0.204, 0.109, 0.065],
  stone = [0.56, 0.495, 0.4],
  foundation = [0.54, 0.48, 0.426];
const glazing = [0.099, 0.139, 0.155],
  frames = [0.14, 0.12, 0.098],
  roof = [0.35, 0.4, 0.37];
const mainRoof = 11,
  front = 35.76,
  portalTip = 14.0;
const color = (c, f) => c.map((n) => n * f);
const up = [0, 1, 0],
  down = [0, -1, 0],
  east = [0, 0, 1];

function triangle(out, slot, points, n, c) {
  const actual = normalFor(...points);
  const ordered =
    actual.reduce((sum, x, i) => sum + x * n[i], 0) > 0 ? points : points.toReversed();
  out.addTriangle(
    slot,
    'palette:#ffffff',
    ordered,
    n,
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    c,
  );
}
function at(a, b, t, y, depth = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  return [a[0] + dx * t + (depth * dz) / length, y, a[1] + dz * t - (depth * dx) / length];
}
function face(out, slot, a, b, u, v, y0, y1, depth, c) {
  const n = [b[1] - a[1], 0, a[0] - b[0]];
  const unit = Math.hypot(n[0], n[2]);
  quad(
    out,
    slot,
    [
      at(a, b, u, y0, depth),
      at(a, b, v, y0, depth),
      at(a, b, v, y1, depth),
      at(a, b, u, y1, depth),
    ],
    [n[0] / unit, 0, n[2] / unit],
    c,
  );
}
function cap(out, slot, plan, y, n, c) {
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    triangle(
      out,
      slot,
      indices.slice(i, i + 3).map((j) => [plan[j][0], y, plan[j][1]]),
      n,
      c,
    );
  }
}
function wallRing(out, slot, plan, lo, hi, c) {
  for (const [i, a] of plan.entries()) {
    const b = plan[(i + 1) % plan.length];
    face(out, slot, a, b, 0, 1, lo, hi, 0, c);
  }
}
function archLight(out, a, b, t, panelWidth, y0, spring, rise, d, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const N = detail === 3 ? 10 : detail > 1 ? 8 : 4;
  const half = panelWidth / length / 2;
  face(out, 'window', a, b, t - half, t + half, y0, spring, d, glazing);
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    n = [dz / length, 0, -dx / length];
  const crown = at(a, b, t, spring, d);
  for (let j = 0; j < N; j++) {
    const ang0 = (Math.PI * j) / N,
      ang1 = (Math.PI * (j + 1)) / N;
    const r = (ang, w, h, depth) =>
      at(a, b, t + Math.cos(ang) * w, spring + Math.sin(ang) * h, depth);
    triangle(out, 'window', [crown, r(ang0, half, rise, d), r(ang1, half, rise, d)], n, glazing);
    if (detail > 0)
      quad(
        out,
        'molding',
        [
          r(ang0, half, rise, d + 0.017),
          r(ang1, half, rise, d + 0.017),
          r(ang1, half + 0.12 / length, rise + 0.13, d + 0.017),
          r(ang0, half + 0.12 / length, rise + 0.13, d + 0.017),
        ],
        n,
        terra,
      );
  }
  if (detail > 0) {
    face(
      out,
      'stone',
      a,
      b,
      t - half - 0.15 / length,
      t + half + 0.15 / length,
      y0 - 0.065,
      y0 + 0.055,
      d + 0.065,
      stone,
    );
    face(
      out,
      'molding',
      a,
      b,
      t - 0.045 / length,
      t + 0.045 / length,
      y0,
      spring + rise - 0.04,
      d + 0.022,
      frames,
    );
  }
}
function facade(out, detail) {
  wallRing(out, 'sill', body, -2.25, 0.69, foundation);
  cap(out, 'sill', body, -2.25, down, foundation);
  wallRing(out, 'tile', body, 0.69, 10.78, wall);
  wallRing(out, 'molding', body, 10.78, 11, terra);
  cap(out, 'roof', body, mainRoof, up, roof);
  for (const [i, a] of body.entries()) {
    const b = body[(i + 1) % body.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const entrance = Math.abs(a[0]) < 5 && Math.abs(b[0]) < 5 && a[1] > 35 && b[1] > 35;
    if (length < 2.35 || entrance) continue;
    const bays = Math.max(1, Math.round(length / (detail > 1 ? 4.25 : detail === 1 ? 5.6 : 10.4)));
    if (detail > 0)
      for (const [y0, y1] of [
        [0.8, 0.96],
        [3.74, 3.92],
        [7.0, 7.18],
        [10.44, 10.62],
      ])
        face(out, 'molding', a, b, 0, 1, y0, y1, 0.028, terra);
    for (let j = 0; j < bays; j++) {
      const t = (j + 0.5) / bays,
        w = Math.min(1.46, (length / bays) * 0.56);
      if (detail > 0 || j % 2 === 0)
        face(
          out,
          'window',
          a,
          b,
          t - w / length / 2,
          t + w / length / 2,
          1.46,
          3.2,
          0.027,
          glazing,
        );
      face(out, 'window', a, b, t - w / length / 2, t + w / length / 2, 4.48, 6.21, 0.027, glazing);
      if (detail > 0) archLight(out, a, b, t, w, 7.62, 9.13, 0.69, 0.027, detail);
      else
        face(
          out,
          'window',
          a,
          b,
          t - w / length / 2,
          t + w / length / 2,
          7.62,
          9.66,
          0.027,
          glazing,
        );
      if (detail >= 1) {
        const pier = (j + 0.04) / bays;
        face(
          out,
          'tile',
          a,
          b,
          pier,
          Math.min(1, pier + 0.31 / length),
          0.73,
          10.36,
          0.073,
          darkBrick,
        );
        face(
          out,
          'stone',
          a,
          b,
          t - (w + 0.2) / length / 2,
          t + (w + 0.2) / length / 2,
          3.11,
          3.23,
          0.062,
          tan,
        );
      }
      if (detail > 1 && length > 7) {
        for (const delta of [-0.23, 0, 0.23]) {
          const crown = t + delta / bays;
          archLight(out, a, b, crown, 0.43, 10.03, 10.21, 0.17, 0.029, 0);
        }
      }
    }
  }
}
function portalArch(out, z, detail) {
  const n = detail === 0 ? 10 : 18;
  const inside = 3.07,
    spring = 2.88,
    rise = 1.97;
  const height = (x) =>
    spring + rise * (1 - Math.abs(x / inside) * 0.44 - (0.56 * x * x) / (inside * inside));
  for (let i = 0; i < n; i++) {
    const x0 = -inside + (2 * inside * i) / n,
      x1 = -inside + (2 * inside * (i + 1)) / n;
    const a = height(x0),
      b = height(x1);
    quad(
      out,
      'molding',
      [
        [x0, a, z],
        [x1, b, z],
        [x1, b + 0.28, z],
        [x0, a + 0.28, z],
      ],
      east,
      terra,
    );
    quad(
      out,
      'tile',
      [
        [x0, a + 0.28, z],
        [x1, b + 0.28, z],
        [x1, 5.33, z],
        [x0, 5.33, z],
      ],
      east,
      wall,
    );
    if (detail > 0) {
      if (z > 39) {
        quad(out, 'tile', [[x0, a, z], [x1, b, z], [x1, b, z - 0.61], [x0, a, z - 0.61]],
          normalFor([x0, a, z], [x0, a, z - 0.61], [x1, b, z]), darkBrick);
      }
      quad(
        out,
        'stone',
        [
          [x0, a + 0.295, z + 0.036],
          [x1, b + 0.295, z + 0.036],
          [x1, b + 0.435, z + 0.036],
          [x0, a + 0.435, z + 0.036],
        ],
        east,
        tan,
      );
    }
  }
}
function entry(out, detail) {
  const capZ = 39.93;
  for (const x of [-3.68, 3.68]) {
    const segments = detail === 0 ? 6 : detail === 1 ? 9 : 13;
    loft(
      out,
      'tile',
      [
        radialRing(-0.98, 0.48, 0.48, segments, [x, 39.27]),
        radialRing(4.92, 0.38, 0.38, segments, [x, 39.27]),
      ],
      wall,
    );
    loft(
      out,
      'stone',
      [
        radialRing(0, 0.53, 0.53, segments, [x, 39.27]),
        radialRing(0.48, 0.49, 0.49, segments, [x, 39.27]),
      ],
      stone,
    );
    loft(
      out,
      'molding',
      [
        radialRing(4.49, 0.53, 0.53, segments, [x, 39.27]),
        radialRing(5.24, 0.51, 0.51, segments, [x, 39.27]),
      ],
      terra,
    );
  }
  portalArch(out, capZ, detail);
  // Deep masonry jambs return behind the projecting Gothic arch.
  for (const x of [-1, 1]) {
    const lo = x < 0 ? -4.21 : 3.05;
    box(out, 'tile', [lo, -1.9, 35.49], [lo + 1.16, 5.29, 39.76], wall);
    if (detail > 0) {
      const a = x * 4.02;
      box(out, 'molding', [a - 0.17, 0.55, 35.19], [a + 0.17, 13.86, 35.91], terra);
      box(out, 'stone', [a - 0.23, 13.68, 35.17], [a + 0.23, 13.99, 35.98], tan);
    }
  }
  if (detail > 0) {
    const a = [3.78, 35.68], b = [-3.76, 35.68];
    for (const t of [0.25, 0.5, 0.75])
      archLight(out, a, b, t, 1.13, 10.97, 12.73, 0.57, 0.052, detail);
    for (const x of [-2.93, -0.94, 0.94, 2.93])
      box(out, 'tile', [x - 0.19, 5.68, 35.46], [x + 0.19, 13.5, 35.94], tan);
  }
  // The projecting canopy covers the campus approach.
  box(out, 'tile', [-4.22, 4.95, 35.61], [4.22, 5.62, 39.98], wall);
  box(out, 'roof', [-4.31, 5.58, 35.59], [4.31, 5.78, 40.0], roof);
  box(out, 'molding', [-4.33, 5.39, 39.76], [4.33, 5.6, 39.98], terra);
  box(out, 'tile', [-3.76, 9.96, 31.4], [3.78, 13.8, 35.68], wall);
  box(out, 'roof', [-3.87, 13.76, 31.32], [3.91, portalTip, 35.79], roof);
  box(out, 'molding', [-3.81, 10.71, 35.52], [3.83, 10.88, 35.84], terra);
  const a = [4.09, front],
    b = [-4.09, front - 0.065];
  for (const p of [0.27, 0.5, 0.73]) archLight(out, a, b, p, 1.18, 6.25, 8.87, 0.77, 0.018, detail);
  portalArch(out, 35.78, detail);
  face(out, 'doors', a, b, 0.217, 0.783, 0.462, 2.94, 0.05, [0.18, 0.26, 0.235]);
  for (const t of [0.218, 0.403, 0.595, 0.783])
    face(out, 'stone', a, b, t - 0.009, t + 0.009, 0.462, 2.94, 0.076, frames);
  face(out, 'stone', a, b, 0.218, 0.782, 2.56, 2.63, 0.075, frames);
  // The museum sill is inside the open porch. Its outer edge follows the rendered approach.
  const { xs, ys, frontZ, sillZ, deck } = sill;
  for (let i = 1; i < xs.length; i++) {
    const x0 = xs[i - 1],
      x1 = xs[i],
      y0 = ys[i - 1],
      y1 = ys[i];
    const points = [
      [x0, deck, sillZ],
      [x0, y0, frontZ],
      [x1, y1, frontZ],
      [x1, deck, sillZ],
    ];
    for (const indices of [
      [0, 1, 2],
      [0, 2, 3],
    ]) {
      const tri = indices.map((j) => points[j]);
      const n = normalFor(...tri);
      triangle(out, 'sill', tri, n[1] > 0 ? n : n.map((x) => -x), foundation);
    }
    quad(
      out,
      'sill',
      [
        [x0, -0.86, frontZ],
        [x1, -0.86, frontZ],
        [x1, y1, frontZ],
        [x0, y0, frontZ],
      ],
      east,
      foundation,
    );
  }
}
function museum(out, detail) {
  facade(out, detail);
  entry(out, detail);
}
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup } = outwardLevels({
  buildSkyline: (out) => museum(out, 0),
  buildDistrict: (out) => museum(out, 1),
  buildStreet: (out) => museum(out, 2),
  buildCloseup: (out) => museum(out, 3),
});
