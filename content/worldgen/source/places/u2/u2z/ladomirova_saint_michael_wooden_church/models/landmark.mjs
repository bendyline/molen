import {
  beam,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  frame: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
};
const {
  frame: { east, south },
  footprintUV,
  gradeGrid,
} = site;

const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const at = ([u, v], y) => [u, y, v];
const subtract = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const tint = (c, f) => c.map((v) => v * f);
const shingle = rgb('696056'),
  timber = rgb('714c34'),
  board = rgb('785238'),
  shadow = rgb('342a22');
const stone = rgb('a9a18b'),
  iron = rgb('4d4d43'),
  dark = rgb('30281e');

function local(out) {
  return {
    addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(P), P(n), uv, c),
    addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(P), P(n), uv, c),
    addConvexPolygon: (slot, ref, p, n, uv, c) =>
      out.addConvexPolygon(slot, ref, p.map(P), P(n), uv, c),
  };
}
function grade(u, v) {
  const { center, values } = gradeGrid;
  const a = u + center,
    b = v + center,
    i = Math.floor(a),
    j = Math.floor(b),
    p = a - i,
    q = b - j;
  return (
    (values[j][i] * (1 - p) + values[j][i + 1] * p) * (1 - q) +
    (values[j + 1][i] * (1 - p) + values[j + 1][i + 1] * p) * q
  );
}
function pitch(out, points, color) {
  const [a, b, c] = points;
  const along = normalize(subtract(b, a));
  const n0 = normalize(cross(along, subtract(c, a)));
  const flip = n0[1] < 0,
    n = flip ? n0.map((x) => -x) : n0,
    p = flip ? [...points].reverse() : points;
  const side = cross(n, along);
  const uv = p.map((q) => [dot(subtract(q, a), along), Math.abs(dot(subtract(q, a), side))]);
  const order = p.length === 3 ? 'addTriangle' : 'addQuad';
  out[order]('roof', 'metric:uv', p, n, uv, color);
  const under = p.map(([u, y, v]) => [u, y - 0.093, v]).reverse();
  if (under.length === 4) quad4(out, 'frame', ...under, shadow);
  else tri(out, 'frame', ...under, shadow);
}
const rectangle = ([a, b, c, d]) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const segments = [
  {
    bounds: [-8.41, -2.89, -4.11, 4.35],
    upper: [-7.61, -3.21, -2.06, 2.19],
    center: [-5.41, 0.065],
  },
  { bounds: [-3.49, 5.54, -4.48, 4.38], upper: [-2.6, 4.6, -3.37, 3.29], center: [1.0, -0.04] },
  { bounds: [4.35, 9.74, -3.37, 2.4], upper: [5.25, 8.91, -2.41, 1.71], center: [7.08, -0.35] },
];
function shrink(bounds, target) {
  const [a, b, c, d] = bounds,
    u = (a + b) / 2,
    v = (c + d) / 2;
  return [u - target, u + target, v - target, v + target];
}
function skirt(out, lo, hi, y0, y1, level, tone = shingle) {
  const base = rectangle(lo),
    crown = rectangle(hi);
  for (const [i, a] of base.entries()) {
    const j = (i + 1) % 4;
    pitch(
      out,
      [at(a, y0), at(base[j], y0), at(crown[j], y1), at(crown[i], y1)],
      tint(tone, [0.97, 1.025, 0.94, 1][i]),
    );
    if (level > 0)
      beam(
        out,
        'frame',
        at(a, y0 - 0.035),
        at(base[j], y0 - 0.035),
        0.087,
        0.104,
        tint(timber, 0.79),
      );
    if (level > 1) beam(out, 'roof', at(a, y0), at(crown[i], y1), 0.065, 0.067, tint(tone, 0.88));
  }
}
function sideWalls(out, bounds, start, end, level, { vents = false } = {}) {
  const ring = outwardRing(rectangle(bounds));
  for (const [j, a] of ring.entries()) {
    const b = ring[(j + 1) % ring.length];
    const F = wallFace(a, b);
    quad4(
      out,
      'wall',
      at(a, start),
      at(b, start),
      at(b, end),
      at(a, end),
      tint(board, 0.95 + 0.035 * (j % 3)),
    );
    if (vents) opening(out, F, F.length * 0.53, end - 0.77, 0.26, 0.35, level);
    if (level < 2) continue;
    for (let i = 0; i < Math.floor(F.length / 0.245); i++) {
      const u = (i + 0.45) * 0.245;
      fbox(
        out,
        'wall',
        F,
        u - 0.029,
        u + 0.029,
        start + 0.03,
        start + 0.15,
        0.012,
        0.048,
        tint(board, 1.06),
      );
    }
  }
}
function opening(out, F, u, y, w, h, level, door = false) {
  fbox(out, 'frame', F, u - w / 2, u + w / 2, y, y + h, 0.012, 0.036, dark);
  if (level === 0) return;
  const o = door ? 0.065 : 0.052;
  for (const a of [u - w / 2 - o, u + w / 2])
    fbox(out, 'frame', F, a, a + o, y, y + h, 0.023, 0.112, tint(timber, 0.91));
  fbox(
    out,
    'frame',
    F,
    u - w / 2 - o,
    u + w / 2 + o,
    y + h,
    y + h + o,
    0.031,
    0.102,
    tint(timber, 1.01),
  );
  if (level > 1 && !door) {
    fbox(out, 'frame', F, u - 0.02, u + 0.02, y, y + h, 0.042, 0.074, timber);
    fbox(
      out,
      'frame',
      F,
      u - w / 2,
      u + w / 2,
      y + h * 0.54,
      y + h * 0.54 + 0.031,
      0.048,
      0.078,
      timber,
    );
  }
}
function churchWalls(out, level) {
  const ring = outwardRing(footprintUV);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    const y0 = grade(...a) + 0.13,
      y1 = grade(...b) + 0.13;
    const west = a[0] < -3.0 && b[0] < -3.0,
      east = a[0] > 5.3 && b[0] > 5.3;
    const top = west ? 2.87 : east ? 2.78 : 3.17;
    quad4(out, 'stone', at(a, y0 - 0.29), at(b, y1 - 0.29), at(b, y1), at(a, y0), stone);
    quad4(
      out,
      'wall',
      at(a, y0),
      at(b, y1),
      at(b, top),
      at(a, top),
      tint(board, 0.93 + 0.036 * (i % 3)),
    );
    if (a[0] < -7.8 && b[0] < -7.8 && Math.max(a[1], b[1]) > 0) {
      const u = (0.18 - F.origin[1]) / F.along[1];
      const g = grade(...F.P(u, 0).filter((_, i) => i !== 1));
      opening(out, F, u, g + 0.187, 1.06, 1.89, level, true);
      if (level > 0)
        fbox(out, 'stone', F, u - 0.69, u + 0.69, g - 0.05, g + 0.164, 0.021, 0.39, stone);
    } else if (F.length > 4.25) {
      for (const t of F.length > 8 ? [0.41, 0.6] : [0.54]) {
        opening(
          out,
          F,
          F.length * t,
          east ? 1.26 : 1.62,
          east ? 0.43 : 0.69,
          east ? 0.73 : 1.13,
          level,
        );
      }
    }
  }
}
function dome(out, center, y, r, h, level) {
  const profiles =
    level === 0
      ? [
          [0, 0.45],
          [0.19, 1.0],
          [0.36, 0.57],
          [0.55, 0.34],
          [0.7, 0.32],
          [0.79, 0.61],
          [0.9, 0.48],
          [1, 0.11],
        ]
      : [
          [0, 0.43],
          [0.08, 0.74],
          [0.16, 1],
          [0.25, 0.96],
          [0.34, 0.65],
          [0.43, 0.43],
          [0.53, 0.33],
          [0.66, 0.32],
          [0.72, 0.36],
          [0.77, 0.59],
          [0.84, 0.61],
          [0.9, 0.46],
          [0.94, 0.29],
          [1, 0.11],
        ];
  const n = level < 2 ? 8 : level === 2 ? 12 : 16;
  let v = 0;
  for (let j = 0; j + 1 < profiles.length; j++) {
    const [a, c] = profiles[j],
      [b, d] = profiles[j + 1];
    const y0 = y + a * h,
      y1 = y + b * h,
      r0 = c * r,
      r1 = d * r,
      dv = Math.hypot(y1 - y0, r1 - r0);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 8,
        b = ((i + 1) / n) * Math.PI * 2 + Math.PI / 8;
      const p = (r, h, t) => [center[0] + r * Math.cos(t), h, center[1] + r * Math.sin(t)];
      const A = p(r0, y0, a),
        B = p(r1, y1, a),
        C = p(r1, y1, b),
        D = p(r0, y0, b);
      const normal = normalize(cross(subtract(B, A), subtract(C, A)));
      const w = ((r0 + r1) * Math.PI) / n;
      out.addQuad(
        'roof',
        'metric:uv',
        [A, B, C, D],
        normal,
        [
          [i * w, v],
          [i * w, v + dv],
          [(i + 1) * w, v + dv],
          [(i + 1) * w, v],
        ],
        tint(shingle, 0.95 + 0.032 * (i % 3)),
      );
    }
    v += dv;
  }
  const top = y + h;
  const radius = profiles.at(-1)[1] * r;
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2 + Math.PI / 8;
    const next = ((i + 1) / n) * Math.PI * 2 + Math.PI / 8;
    const point = (t) => [center[0] + radius * Math.cos(t), top, center[1] + radius * Math.sin(t)];
    tri(out, 'roof', [center[0], top, center[1]], point(next), point(angle), shingle);
  }
  if (level === 0) return;
  const [u, z] = center;
  const cap = y + h;
  const size = 0.67 + r * 0.58;
  beam(out, 'metal', [u, cap - 0.025, z], [u, cap + size, z], 0.033, 0.034, iron);
  beam(
    out,
    'metal',
    [u - size * 0.28, cap + size * 0.72, z],
    [u + size * 0.28, cap + size * 0.72, z],
    0.03,
    0.031,
    iron,
  );
  if (level > 1) {
    beam(
      out,
      'metal',
      [u - size * 0.19, cap + size * 0.43, z],
      [u + size * 0.19, cap + size * 0.49, z],
      0.026,
      0.029,
      iron,
    );
    for (const side of [-1, 1])
      beam(
        out,
        'metal',
        [u, cap + size * 0.12, z],
        [u + side * size * 0.17, cap + size * 0.29, z],
        0.026,
        0.026,
        iron,
      );
  }
}
function build(out, level) {
  const o = local(out);
  churchWalls(o, level);
  const [w, n, e] = segments;
  skirt(o, w.bounds, w.upper, 2.82, 4.09, level);
  const westStage = [-6.88, -3.92, -1.45, 1.58];
  skirt(o, w.upper, westStage, 4.04, 7.55, level, tint(shingle, 0.86));
  sideWalls(o, westStage, 7.49, 9.26, level, { vents: true });
  skirt(o, [-7.05, -3.76, -1.66, 1.78], shrink(westStage, 0.37), 9.23, 10.4, level);
  dome(o, w.center, 10.38, 0.94, 3.14, level);
  skirt(o, n.bounds, n.upper, 3.12, 5.08, level);
  sideWalls(o, n.upper, 5.045, 5.56, level);
  const drum = [-1.44, 3.44, -2.3, 2.22];
  skirt(o, [-2.73, 4.75, -3.5, 3.43], drum, 5.54, 6.81, level);
  sideWalls(o, drum, 6.77, 7.19, level);
  skirt(o, [-1.6, 3.58, -2.43, 2.34], shrink(drum, 0.37), 7.17, 8.63, level);
  dome(o, n.center, 8.61, 0.86, 2.59, level);
  skirt(o, e.bounds, e.upper, 2.76, 4.03, level);
  sideWalls(o, e.upper, 3.99, 4.46, level);
  const chancel = [5.69, 8.5, -1.9, 1.2];
  skirt(o, [5.13, 9.04, -2.54, 1.84], chancel, 4.45, 5.53, level);
  sideWalls(o, chancel, 5.48, 5.74, level);
  skirt(o, [5.59, 8.62, -2.0, 1.31], shrink(chancel, 0.27), 5.72, 6.61, level);
  dome(o, e.center, 6.59, 0.53, 1.68, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
