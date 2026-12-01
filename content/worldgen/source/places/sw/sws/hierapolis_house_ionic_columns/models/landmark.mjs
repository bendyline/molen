import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.97 },
  exposed: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  blocks: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  shelter: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.81, metallic: 0.23 },
  supports: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const paint = Object.fromEntries(
  Object.entries({ stone: 'afa48b', top: 'a9a595', shelter: 'b7b9b0', supports: '646963' }).map(
    ([k, v]) => [k, rgb(v)],
  ),
);
const [ne, nw, sw, se] = fit.outline;
const datum = fit.gradeControls.at(-1).elevation;
const mix = (a, b, t) => a + (b - a) * t;
const point = ([u, v]) => ne.map((x, i) => mix(mix(x, nw[i], u), mix(se[i], sw[i], u), v));
const { origin, step, columns, rows, values } = fit.grid;
const terrain = ([x, z]) => {
  const u = (x - origin[0]) / step,
    v = (z - origin[1]) / step;
  const j = Math.min(columns - 2, Math.max(0, Math.floor(u))),
    k = Math.min(rows - 2, Math.max(0, Math.floor(v)));
  const at = (j, k) => values[k * columns + j] - datum;
  return mix(mix(at(j, k), at(j + 1, k), u - j), mix(at(j, k + 1), at(j + 1, k + 1), u - j), v - k);
};
const atY = (p, y) => [p[0], y, p[1]];
const shade = (color, s) => color.map((v) => Math.min(1, v * s));
function quad(out, slot, a, b, c, d, color, n) {
  for (const points of [
    [a, b, c],
    [a, c, d],
  ]) {
    const normal = normalFor(...points);
    if (n && normal[1] < 0) points.reverse();
    out.addTriangle(slot, '', points, normalFor(...points), null, color);
  }
}
// Low wall traces in the registered aerial. Open wall ends and the eastern enclosure stay distinct.
const walls = [
  [[0.075, 0.87], [0.89, 0.89], 0.64, 0.88],
  [[0.062, 0.18], [0.08, 0.87], 0.59, 0.79],
  [[0.091, 0.061], [0.91, 0.075], 0.65, 0.7],
  [[0.92, 0.12], [0.92, 0.42], 0.54, 0.72],
  [[0.92, 0.52], [0.92, 0.83], 0.57, 0.68],
  [[0.25, 0.24], [0.26, 0.61], 0.46, 0.73],
  [[0.26, 0.69], [0.26, 0.87], 0.43, 0.6],
  [[0.445, 0.079], [0.45, 0.43], 0.52, 0.86],
  [[0.45, 0.51], [0.45, 0.86], 0.5, 0.63],
  [[0.605, 0.085], [0.6, 0.43], 0.59, 0.96],
  [[0.6, 0.53], [0.59, 0.89], 0.58, 0.86],
  [[0.775, 0.09], [0.77, 0.49], 0.5, 0.71],
  [[0.77, 0.61], [0.77, 0.89], 0.47, 0.68],
  [[0.095, 0.46], [0.35, 0.45], 0.48, 0.68],
  [[0.39, 0.46], [0.59, 0.46], 0.5, 0.73],
  [[0.61, 0.5], [0.76, 0.5], 0.46, 0.69],
  [[0.78, 0.53], [0.91, 0.53], 0.49, 0.73],
  [[0.49, 0.7], [0.59, 0.7], 0.44, 0.5],
  [[0.12, 0.71], [0.25, 0.71], 0.46, 0.56],
];
function wall(out, [a, b, width, height], tier, index) {
  const p = point(a),
    q = point(b),
    d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const steps = tier === 0 ? 1 : Math.ceil(d / [5.5, 3.4, 2.6][tier - 1]);
  const dx = (q[0] - p[0]) / d,
    dz = (q[1] - p[1]) / d;
  const build = (fraction, i) => {
    const x = mix(p[0], q[0], fraction),
      z = mix(p[1], q[1], fraction);
    const offset = width / 2 + (tier > 1 ? 0.045 * Math.sin(index * 6.6 + i * 1.79) : 0);
    const left = [x - dz * offset, z + dx * offset],
      right = [x + dz * offset, z - dx * offset];
    const peak =
      terrain([x, z]) + height * (0.94 + (tier > 1 ? 0.2 * Math.sin(i * 2.83 + index * 0.5) : 0));
    return [
      atY(left, terrain(left) - 0.26),
      atY(right, terrain(right) - 0.26),
      atY(left, peak),
      atY(right, peak),
    ];
  };
  let first = build(0, 0);
  quad(out, 'stone', first[1], first[0], first[2], first[3], paint.stone);
  for (let i = 1; i <= steps; i++) {
    const next = build(i / steps, i);
    const shift = tier > 1 ? 0.91 + 0.13 * Math.sin(index * 1.13 + i * 1.54) : 1;
    quad(out, 'stone', first[0], next[0], next[2], first[2], shade(paint.stone, shift));
    quad(out, 'stone', next[1], first[1], first[3], next[3], shade(paint.stone, shift));
    quad(out, 'exposed', first[2], next[2], next[3], first[3], shade(paint.top, shift), true);
    if (tier === 3) {
      const length = d / steps;
      const amount = Math.floor(length / 0.62);
      for (let k = 0; k < amount; k++) {
        const f = (k + 0.5) / amount;
        const side = 0.03 * Math.sin(k + 1.4 * i + index * 0.8);
        const z = mix(first[2][2], next[2][2], f) + side * dx;
        const x = mix(first[2][0], next[2][0], f) - side * dz;
        const cap = pointBetween([x, z], [x + dz * width, z - dx * width], 0.42);
        const y = mix(first[2][1], next[2][1], f) - 0.12;
        const rise = 0.11 + 0.12 * Math.max(0, Math.sin(k * 2.46 + i * 1.83 + index));
        const color = shade(paint.top, 0.86 + 0.28 * Math.sin(k * 1.73 + index + i));
        copingStone(
          out,
          cap,
          y,
          dx,
          dz,
          (length / amount) * 0.85,
          width * 0.88,
          rise,
          color,
          k + i + index,
        );
      }
    }
    first = next;
  }
  quad(out, 'stone', first[0], first[1], first[3], first[2], paint.stone);
}

const pointBetween = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
function copingStone(out, [x, z], y, dx, dz, length, width, rise, color, index) {
  const corners = [
    [-1, -0.63],
    [-0.62, -1],
    [0.76, -0.95],
    [1, -0.55],
    [0.9, 0.68],
    [0.57, 1],
    [-0.8, 0.86],
    [-1, 0.48],
  ];
  const ring = (h, scale) =>
    [...corners].reverse().map(([u, v], i) => {
      const s = u * length * 0.5 * scale,
        t = v * width * 0.5 * scale;
      const facet = scale < 1 ? 0.035 * Math.sin(i * 2.09 + index) : 0;
      return [x + dx * s - dz * t, y + h + facet, z + dz * s + dx * t];
    });
  loft(out, 'blocks', [ring(0, 1), ring(rise, 0.79)], color);
}

function cover(out, [u0, v0, u1, v1], tier) {
  const corners = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map(point);
  const high = Math.max(...corners.map(terrain)) + 1.96;
  const ridgeA = point([(u0 + u1) / 2, v0]),
    ridgeB = point([(u0 + u1) / 2, v1]);
  const roof = (i) => atY(corners[i], high);
  const a = atY(ridgeA, high + 0.24),
    b = atY(ridgeB, high + 0.24);
  quad(out, 'shelter', roof(0), a, b, roof(3), paint.shelter, true);
  quad(out, 'shelter', a, roof(1), roof(2), b, paint.shelter, true);
  if (tier > 0) {
    const below = ([x, y, z]) => [x, y - 0.044, z];
    const shadeRoof = shade(paint.shelter, 0.83);
    quad(out, 'shelter', below(roof(3)), below(b), below(a), below(roof(0)), shadeRoof);
    quad(out, 'shelter', below(b), below(roof(2)), below(roof(1)), below(a), shadeRoof);
    const edge = [roof(0), a, roof(1), roof(2), b, roof(3)];
    for (let i = 0; i < edge.length; i++) {
      const next = edge[(i + 1) % edge.length];
      quad(out, 'shelter', edge[i], below(edge[i]), below(next), next, shadeRoof);
    }
  }
  if (tier > 0) {
    for (const p of corners)
      beam(
        out,
        'supports',
        atY(p, terrain(p) - 0.07),
        atY(p, high - 0.017),
        0.085,
        0.085,
        paint.supports,
      );
  }
  if (tier > 1) {
    beam(out, 'supports', roof(0), roof(3), 0.085, 0.11, paint.supports);
    beam(out, 'supports', roof(1), roof(2), 0.085, 0.11, paint.supports);
    for (const [g, h, r] of [
      [0, 1, a],
      [3, 2, b],
    ]) {
      beam(out, 'supports', roof(g), r, 0.071, 0.085, paint.supports);
      beam(out, 'supports', r, roof(h), 0.071, 0.085, paint.supports);
      beam(out, 'supports', roof(g), roof(h), 0.071, 0.085, paint.supports);
    }
    beam(out, 'supports', a, b, 0.062, 0.077, paint.supports);
  }
}
function model(out, tier) {
  walls.forEach((w, i) => {
    if (tier > 0 || i < 9) wall(out, w, tier, i);
  });
  cover(out, [0.076, 0.072, 0.285, 0.24], tier);
  cover(out, [0.75, 0.42, 0.966, 0.49], tier);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
