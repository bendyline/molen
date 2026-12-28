/** Dark, stepped museum masses, glazed atrium and mirrored east entrance courts. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  paving: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.83 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.86 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.39, roughness: 0.59 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed museum glazing',
    slot: 'window',
    metallic: 0.34,
    roughness: 0.24,
  },
  pools: {
    localRef: 'palette:#ffffff',
    name: 'shallow still reflecting basins',
    slot: 'foundation',
    metallic: 0.14,
    roughness: 0.26,
  },
};
const dark = [0.178, 0.151, 0.132],
  silver = [0.218, 0.19, 0.158],
  crest = [0.232, 0.208, 0.181],
  bronze = [0.256, 0.231, 0.17];
const slate = [0.5, 0.53, 0.52],
  railing = [0.41, 0.44, 0.42],
  paving = [0.68, 0.67, 0.62];
const glass = [0.25, 0.39, 0.43],
  pool = [0.32, 0.43, 0.42];
const tint = (c, k) => c.map((v) => v * k);
const mix = (a, b, t) => a + (b - a) * t;
function patch(out, key, pts, d, color) {
  const n = normalFor(...pts.slice(0, 3));
  const corners = n.reduce((sum, v, i) => sum + v * d[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, key, corners, normalFor(...corners.slice(0, 3)), color);
}
function mass(out, block, index, tier) {
  const [x0, x1, z0, z1, height, kink, offsetX, offsetZ] = block;
  const plan = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  function corner(i, y) {
    const f = Math.max(0, (y - kink) / (height - kink));
    const [x, z] = plan[i];
    return [x + (i === 0 || i === 3 ? offsetX * f : 0), y, z + (i < 2 ? offsetZ * f : 0)];
  }
  const roofPlan = plan.map((_, i) => corner(i, height));
  patch(out, 'roof', roofPlan, [0, 1, 0], tint(crest, 0.95 + 0.021 * index));
  for (let i = 0; i < 4; i++) {
    const dir = [
      [0, 0, 1],
      [1, 0, 0],
      [0, 0, -1],
      [-1, 0, 0],
    ][i];
    const p = (f, y, depth = 0) => {
      const a = corner(i, y),
        b = corner((i + 1) % 4, y);
      return a.map((v, k) => mix(v, b[k], f) + depth * dir[k]);
    };
    const groups = [1, 4, 8][tier],
      rows = [1, 4, 8][tier];
    for (let j = 0; j < groups; j++) {
      const a = j / groups,
        b = (j + 1) / groups;
      for (let k = 0; k < rows; k++) {
        const y0 = mix(1.1, kink, k / rows),
          y1 = mix(1.1, kink, (k + 1) / rows);
        const shade = 0.9 + 0.024 * ((index * 9 + i * 5 + j * 3 + k * 11) % 9);
        patch(
          out,
          'stone',
          [p(a, y0), p(b, y0), p(b, y1), p(a, y1)],
          dir,
          tint(j % 3 === 0 ? silver : dark, shade),
        );
        if (tier === 2 && (j + k + index) % 3 === 0 && i !== 2) {
          const d = Math.min(0.033, 0.22 / groups),
            h = (y0 + y1) / 2;
          const r = (a + b) / 2;
          patch(
            out,
            'metal',
            [
              p(r - d, h - 0.14, 0.03),
              p(r + d, h - 0.14, 0.03),
              p(r + d, h + 0.12, 0.03),
              p(r - d, h + 0.12, 0.03),
            ],
            dir,
            tint(bronze, 0.78),
          );
        }
      }
    }
    patch(out, 'stone', [p(0, kink), p(1, kink), p(1, height), p(0, height)], dir, silver);
    if (tier > 0)
      for (let j = 1; j <= (tier === 2 ? 5 : 2); j++) {
        const y = mix(3.8, kink - 1.62, j / (tier === 2 ? 6 : 3));
        patch(
          out,
          'metal',
          [p(0, y, 0.027), p(1, y, 0.027), p(1, y + 0.09, 0.027), p(0, y + 0.09, 0.027)],
          dir,
          tint(railing, 0.86),
        );
      }
  }
}
function gallery(out, tier) {
  const blocks = [
    [-47, -16, -10, 34, 34.7, 25.1, 6.1, -5.8],
    [16, 47, -9, 34, 35.8, 23.6, 5.0, -7.8],
    [-45, -16, -46, -6, 26.9, 20.2, 2.8, 1.4],
    [16, 45, -47, -6, 27.8, 20.3, 3.5, 1.1],
    [-18, 18, -48, -15, 36.9, 29.4, 1.5, 0.8],
  ];
  box(out, 'paving', [-47.4, 0, -48.6], [47.4, 1.1, 36.1], paving);
  for (const [i, b] of blocks.entries()) mass(out, b, i, tier);
  box(out, 'roof', [-28.65, 24.0, -16.1], [27.8, 24.81, 27.2], slate);
  box(out, 'glass', [-17.0, 1.13, -15.85], [17.0, 24.1, 25.15], glass);
  box(out, 'metal', [-19.7, 23.77, 23.75], [19.85, 24.81, 28.2], bronze);

  // OSM way 318703618 sets the width of the main museum. The east view
  // shows continuous bronze courses framing a broad recessed glass opening.
  box(out, 'stone', [-46, 25.16, 23], [46, 35.82, 34.38], dark);
  box(out, 'glass', [-28, 1.11, 33.96], [25, 19.3, 34.48], glass);
  box(out, 'metal', [-14, 4.36, 34.48], [14, 4.82, 36.27], [0.46, 0.114, 0.072]);
  box(out, 'stone', [-16, 19.25, 25], [16, 25.2, 34.38], silver);
  if (tier !== 0) {
    for (let i = -27; i <= 24; i += tier === 2 ? 2 : 4)
      box(out, 'metal', [i, 1.12, 34.5], [i + 0.17, 19.31, 34.7], railing);
    for (let y = 6; y < 19; y += 4)
      box(out, 'metal', [-28, y, 34.52], [25, y + 0.12, 34.69], railing);
    for (let y = 20; y < 36; y += 5)
      box(out, 'metal', [-46.7, y, 34.14], [46.7, y + 0.49, 34.75], [0.091, 0.079, 0.069]);
  }
  const columns = [5, 11, 20][tier],
    rows = [3, 7, 12][tier],
    z = 25.21;
  for (let i = 0; i < columns; i++) {
    const a = mix(-16.9, 16.9, i / columns),
      b = mix(-16.9, 16.9, (i + 1) / columns);
    for (let j = 0; j < rows; j++) {
      const y0 = mix(1.41, 23.77, j / rows),
        y1 = mix(1.41, 23.77, (j + 1) / rows);
      quad(
        out,
        'glass',
        [
          [a, y0, z],
          [b, y0, z],
          [b, y1, z],
          [a, y1, z],
        ],
        [0, 0, 1],
        tint(glass, 0.88 + 0.035 * ((i * 7 + j * 3) % 8)),
      );
    }
    if (tier > 0 && i > 0)
      box(out, 'metal', [a - 0.062, 1.23, z + 0.036], [a + 0.062, 23.9, z + 0.15], railing);
  }
  if (tier > 0)
    for (const y of [5.8, 10.0, 14.0, 18.52, 22.4]) {
      box(out, 'metal', [-17.12, y, z + 0.026], [17.12, y + 0.065, z + 0.13], railing);
    }
}
function court(out, tier) {
  for (const side of [-1, 1]) {
    const [lo, hi] = side === -1 ? [-46, -7.2] : [7.2, 46];
    box(out, 'paving', [lo, 0, 36.1], [hi, 0.51, 54.0], silver);
    box(out, 'pools', [lo + 1.07, 0.5, 37.22], [hi - 1.13, 0.534, 52.9], pool);
    if (tier > 0)
      for (const x of [lo, hi - 0.51]) {
        box(out, 'paving', [x, 0.5, 36.03], [x + 0.51, 0.69, 54.04], paving);
      }
  }
  box(out, 'paving', [-6.42, 0, 36.1], [6.42, 1.12, 59.17], paving);
  if (tier > 0)
    for (const side of [-1, 1]) {
      const x = side * 6.21;
      box(out, 'metal', [x - 0.055, 1.89, 30.42], [x + 0.055, 1.98, 55.72], railing);
      for (let i = 0; i < (tier === 2 ? 12 : 6); i++) {
        const z = 31.4 + i * (tier === 2 ? 2.05 : 4.1);
        box(out, 'metal', [x - 0.037, 1.1, z - 0.032], [x + 0.037, 1.96, z + 0.032], railing);
      }
    }
}
function build(out, tier) {
  gallery(out, tier);
  court(out, tier);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildMaster = layered((out) => build(out, 2));
