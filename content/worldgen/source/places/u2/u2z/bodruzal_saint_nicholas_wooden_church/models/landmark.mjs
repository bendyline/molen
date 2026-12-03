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
const shingle = rgb('746e60'),
  timber = rgb('845537'),
  board = rgb('8e5c3f'),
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
  { bounds: [-6.9, -2.55, -3.44, 4.27], upper: [-5.99, -3, -1.57, 2.12], center: [-4.49, 0.275] },
  { bounds: [-3.29, 4.15, -4.76, 4.13], upper: [-2.27, 3.01, -3.53, 3.1], center: [0.36, -0.22] },
  { bounds: [3.33, 7.67, -2.61, 2.78], upper: [4.0, 7.0, -1.75, 1.76], center: [5.47, -0.02] },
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
function sideWalls(out, bounds, start, end, level, { vents = false, teeth = false } = {}) {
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
    if (level === 0 || !teeth) continue;
    const count = Math.round(F.length / 0.226);
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.54) * F.length) / count,
        w = 0.052 + (level > 1 ? 0.016 : 0);
      for (const y of level > 1 ? [start + 2.14, start + 2.49] : [start + 2.14]) {
        tri(
          out,
          'frame',
          F.P(u - w, y, 0.08),
          F.P(u, y - 0.135, 0.1),
          F.P(u + w, y, 0.08),
          tint(timber, 0.89 + 0.043 * (i % 4)),
        );
        if (level > 2)
          fbox(
            out,
            'wall',
            F,
            u - w,
            u + w,
            y,
            y + 0.258,
            0.023,
            0.083,
            tint(board, 1 + 0.054 * (i % 3)),
          );
      }
      if (level > 1 && i % 3 === 0)
        fbox(
          out,
          'wall',
          F,
          u - 0.045,
          u + 0.045,
          start + 0.052,
          end - 0.16,
          0.013,
          0.046,
          tint(board, 1.045),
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
    const west = a[0] < -2.8 && b[0] < -2.8,
      east = a[0] > 3.43 && b[0] > 3.43;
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
    if (a[0] < -6.41 && b[0] < -6.41) {
      const at = F.length * 0.49;
      const g = grade(...F.P(at, 0).filter((_, i) => i !== 1));
      opening(out, F, at, g + 0.145, 1.01, 1.89, level, true);
      if (level > 0)
        fbox(out, 'stone', F, at - 0.67, at + 0.67, g - 0.103, g + 0.125, 0.02, 0.36, stone);
    } else if (F.length > 2.7 && (!west || i % 2 === 0)) {
      const m = F.length * 0.51;
      opening(out, F, m, east ? 1.18 : 1.63, east ? 0.38 : 0.59, east ? 0.61 : 0.86, level);
    }
  }
}
function dome(out, center, y, r, h, level) {
  const profiles =
    level === 0
      ? [
          [0, 0.41],
          [0.28, 1],
          [0.56, 0.96],
          [0.84, 0.51],
          [1, 0.14],
        ]
      : [
          [0, 0.38],
          [0.11, 0.54],
          [0.24, 0.95],
          [0.43, 1],
          [0.61, 0.91],
          [0.75, 0.68],
          [0.9, 0.41],
          [1, 0.135],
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
  const w = segments[0],
    n = segments[1],
    e = segments[2];
  skirt(o, w.bounds, w.upper, 2.81, 4.11, level);
  sideWalls(o, w.upper, 4.06, 8.35, level, { vents: true, teeth: true });
  skirt(o, [-6.15, -2.82, -1.79, 2.31], shrink(w.upper, 0.34), 8.33, 9.69, level);
  dome(o, w.center, 9.65, 0.77, 1.39, level);
  skirt(o, n.bounds, n.upper, 3.12, 4.6, level);
  sideWalls(o, n.upper, 4.56, 5.88, level, { vents: true });
  const cler = [-1.37, 2.12, -2.38, 2.0];
  skirt(o, [-2.45, 3.18, -3.69, 3.31], cler, 5.84, 7.29, level);
  sideWalls(o, cler, 7.24, 7.66, level);
  skirt(o, [-1.48, 2.22, -2.52, 2.11], shrink(cler, 0.28), 7.64, 8.93, level);
  dome(o, n.center, 8.9, 0.66, 1.24, level);
  skirt(o, e.bounds, e.upper, 2.74, 3.93, level);
  sideWalls(o, e.upper, 3.89, 4.35, level);
  const low = [4.53, 6.53, -1.19, 1.17];
  skirt(o, [3.88, 7.15, -1.88, 1.93], low, 4.31, 5.42, level);
  sideWalls(o, low, 5.39, 5.63, level);
  skirt(o, [4.45, 6.61, -1.33, 1.29], shrink(low, 0.24), 5.62, 6.42, level);
  dome(o, e.center, 6.41, 0.5, 0.91, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
