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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.97 },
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
const shingle = rgb('585550'),
  timber = rgb('5c5144'),
  board = rgb('51463a'),
  shadow = rgb('342a22');
const stone = rgb('999481'),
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
const log = rgb('4a4036');
const porchPlane = -4.35;
const f = footprintUV;
function frameLight(out, F, u, y, w, h, level, door = false) {
  const a = u - w / 2,
    b = u + w / 2;
  fbox(out, 'frame', F, a, b, y, y + h, 0.012, 0.053, dark);
  if (level === 0) return;
  for (const p of [a - 0.057, b])
    fbox(out, 'frame', F, p, p + 0.057, y, y + h, 0.028, 0.119, tint(timber, 0.93));
  fbox(out, 'frame', F, a - 0.059, b + 0.059, y + h, y + h + 0.071, 0.032, 0.123, timber);
  if (!door) {
    fbox(out, 'frame', F, a - 0.071, b + 0.069, y - 0.048, y, 0.04, 0.127, timber);
    if (level > 1)
      fbox(out, 'frame', F, u - 0.022, u + 0.023, y, y + h, 0.057, 0.091, tint(timber, 0.88));
  } else if (level > 1) {
    for (const pos of [0.33, 0.68])
      fbox(
        out,
        'metal',
        F,
        a + 0.045,
        a + 0.25,
        y + h * pos,
        y + h * pos + 0.027,
        0.055,
        0.078,
        iron,
      );
    fbox(out, 'metal', F, b - 0.15, b - 0.1, y + h * 0.48, y + h * 0.55, 0.059, 0.088, iron);
  }
}

/** The log walls end under the roof, which comes down lower over the two corners of the chancel's end. */
const wallTop = ([u]) => (u > 7.2 ? 2.7 : u > 6.9 ? 2.97 : 3.06);
function churchWalls(out, level) {
  const walls = outwardRing([[porchPlane, f[0][1]], [porchPlane, f[1][1]], ...f.slice(2)]);
  for (const [i, a] of walls.entries()) {
    const b = walls[(i + 1) % walls.length],
      F = wallFace(a, b);
    const g0 = grade(...a),
      g1 = grade(...b);
    quad4(
      out,
      'stone',
      at(a, g0 - 0.12),
      at(b, g1 - 0.12),
      at(b, g1 + 0.19),
      at(a, g0 + 0.19),
      tint(stone, 1 - 0.035 * (i % 3)),
    );
    quad4(
      out,
      'log',
      at(a, g0 + 0.19),
      at(b, g1 + 0.19),
      at(b, wallTop(b)),
      at(a, wallTop(a)),
      tint(log, 1 - 0.044 * (i % 3)),
    );
    if (a[0] === porchPlane && b[0] === porchPlane) {
      const u = F.length * 0.54;
      const g = grade(...F.P(u, 0).filter((_, a) => a !== 1));
      frameLight(out, F, u, g + 0.21, 0.92, 1.76, level, true);
      if (level > 0)
        fbox(out, 'stone', F, u - 0.55, u + 0.55, g - 0.082, g + 0.143, 0.027, 0.39, stone);
    } else if (F.length > 2.45) {
      frameLight(out, F, F.length * 0.62, 1.54, F.length > 3.4 ? 0.69 : 0.43, 0.76, level);
    }
    if (level < 2) continue;
    const count = Math.ceil((2.82 - Math.min(g0, g1) - 0.19) / 0.196);
    for (let j = 0; j < count; j++) {
      const h = 2.77 - 0.196 * j;
      const start = h - 0.17;
      if (start < Math.max(g0, g1) + 0.18) break;
      fbox(
        out,
        'log',
        F,
        -0.023,
        F.length + 0.023,
        start,
        h,
        -0.018,
        0.031 + 0.01 * (j % 3),
        tint(log, 0.93 + 0.065 * (j % 3)),
      );
    }
  }
}
function porch(out, level) {
  const x = [
    [-6.1, -2.8],
    [-6.1, 2.89],
    [-5.03, -2.82],
    [-5.03, 2.9],
  ];
  for (const [i, p] of x.entries()) {
    const h = grade(...p);
    const a = at(p, h + 0.12),
      b = at(p, [3.119, 3.052, 3.113, 3.043][i]);
    beam(out, 'stone', at(p, h - 0.095), at(p, h + 0.139), 0.23, 0.23, stone);
    beam(out, 'frame', a, b, 0.147, 0.145, tint(timber, 0.88 + 0.04 * i));
    if (level > 1)
      beam(
        out,
        'frame',
        at(p, 2.5),
        [p[0] + (i < 2 ? 0.32 : 0.28), 2.81, p[1]],
        0.082,
        0.086,
        tint(timber, 0.9),
      );
  }
  if (level > 0) {
    beam(out, 'frame', [-6.2, 2.77, -2.82], [-4.35, 2.77, -2.82], 0.165, 0.188, shadow);
    beam(out, 'frame', [-6.2, 2.77, 2.9], [-4.35, 2.77, 2.9], 0.165, 0.188, shadow);
    beam(out, 'frame', [-6.13, 2.77, -2.93], [-6.13, 2.77, 2.99], 0.165, 0.184, shadow);
  }
}

const envelope = ([y, west, east, w, tip]) => ({
  westN: [west, y, -w],
  westS: [west, y, w],
  eastN: [east, y, -w],
  eastS: [east, y, w],
  end: [tip, y, 0],
});
function wideRoof(out, level) {
  const rows = [
    [2.74, -6.61, 5.83, 3.49, 7.97],
    [2.91, -6.32, 5.6, 3.14, 7.74],
    [3.3, -6.06, 5.47, 2.69, 7.35],
    [4.1, -5.88, 5.29, 2.0, 6.82],
    [5.13, -5.72, 5.12, 1.18, 5.99],
    [6.09, -5.6, 4.92, 0.027, 4.957],
  ].map(envelope);
  for (const [i, b] of rows.slice(0, -1).entries()) {
    const c = rows[i + 1];
    pitch(out, [b.westN, b.eastN, c.eastN, c.westN], tint(shingle, 0.96 + 0.014 * (i % 3)));
    pitch(out, [b.eastS, b.westS, c.westS, c.eastS], tint(shingle, 1.025 - 0.012 * (i % 3)));
    pitch(out, [b.eastN, b.end, c.end, c.eastN], tint(shingle, 0.99 + 0.014 * (i % 3)));
    pitch(out, [b.end, b.eastS, c.eastS, c.end], tint(shingle, 0.95 + 0.013 * (i % 3)));
    pitch(out, [b.westS, b.westN, c.westN, c.westS], tint(shingle, 0.97));
  }
  const bottom = rows[0],
    top = rows.at(-1);
  quad4(out, 'roof', top.westS, top.eastS, top.eastN, top.westN, shingle);
  tri(out, 'roof', top.eastS, top.end, top.eastN, shingle);
  if (level > 0) {
    for (const [a, b] of [
      [bottom.westN, bottom.eastN],
      [bottom.eastN, bottom.end],
      [bottom.end, bottom.eastS],
      [bottom.eastS, bottom.westS],
      [bottom.westS, bottom.westN],
    ])
      beam(out, 'frame', a, b, 0.107, 0.117, shadow);
    beam(out, 'roof', top.westN, top.eastN, 0.106, 0.095, tint(shingle, 0.9));
  }
}

const rect = ([a, b, c, d]) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function wallBox(out, extent, y0, y1, level, vent) {
  const ring = outwardRing(rect(extent));
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      F = wallFace(p, q);
    quad4(
      out,
      'wall',
      at(p, y0),
      at(q, y0),
      at(q, y1),
      at(p, y1),
      tint(board, 0.92 + 0.055 * (i % 3)),
    );
    if (vent) frameLight(out, F, F.length * 0.52, y1 - 0.83, 0.224, 0.41, level);
    if (level > 1)
      fbox(out, 'frame', F, 0, F.length, y1 - 0.109, y1 - 0.022, 0.012, 0.079, tint(timber, 0.88));
  }
}
function square(u, z, r) {
  return [u - r, u + r, z - r, z + r];
}
function cap(out, lower, upper, y0, y1, level, color = shingle) {
  const a = rect(lower),
    b = rect(upper);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    pitch(
      out,
      [at(a[i], y0), at(a[j], y0), at(b[j], y1), at(b[i], y1)],
      tint(color, 0.95 + 0.032 * (i % 3)),
    );
    if (level > 0) beam(out, 'frame', at(a[i], y0), at(a[j], y0), 0.072, 0.076, shadow);
  }
}
function crown(out, u, z, profile, level) {
  const n = level < 2 ? 8 : level === 2 ? 12 : 16;
  const point = (y, r, i) => [
    u + r * Math.cos((i * 2 * Math.PI) / n + Math.PI / 8),
    y,
    z + r * Math.sin((i * 2 * Math.PI) / n + Math.PI / 8),
  ];
  let v = 0;
  for (let j = 0; j < profile.length - 1; j++) {
    const [a, r] = profile[j],
      [b, s] = profile[j + 1],
      w = ((r + s) * Math.PI) / n,
      h = Math.hypot(b - a, s - r);
    for (let i = 0; i < n; i++) {
      const [A, B, C, D] = [point(a, r, i), point(b, s, i), point(b, s, i + 1), point(a, r, i + 1)];
      const norm = normalize(cross(subtract(B, A), subtract(C, A)));
      out.addQuad(
        'roof',
        'metric:uv',
        [A, B, C, D],
        norm,
        [
          [i * w, v],
          [i * w, v + h],
          [(i + 1) * w, v + h],
          [(i + 1) * w, v],
        ],
        tint(shingle, 0.95 + 0.029 * (i % 3)),
      );
    }
    v += h;
  }
  const [top, r] = profile.at(-1);
  for (let i = 0; i < n; i++)
    tri(out, 'roof', [u, top, z], point(top, r, i + 1), point(top, r, i), shingle);
  if (level === 0) return;
  beam(out, 'metal', [u, top - 0.011, z], [u, top + 0.66, z], 0.032, 0.032, iron);
  beam(out, 'metal', [u - 0.205, top + 0.453, z], [u + 0.205, top + 0.453, z], 0.03, 0.03, iron);
  if (level > 1)
    beam(out, 'metal', [u - 0.15, top + 0.25, z], [u + 0.15, top + 0.29, z], 0.023, 0.024, iron);
}
function towers(out, level) {
  const w = -4.12,
    e = 4.84;
  wallBox(out, square(w, 0.047, 1.41), 4.79, 7.11, level, true);
  cap(out, square(w, 0.047, 1.57), square(w, 0.047, 0.76), 7.09, 8.19, level);
  cap(out, square(w, 0.047, 0.81), square(w, 0.047, 0.745), 8.17, 8.39, level);
  crown(
    out,
    w,
    0.047,
    [
      [8.38, 0.74],
      [8.59, 0.89],
      [8.84, 0.79],
      [9.11, 0.53],
      [9.3, 0.48],
      [9.41, 0.68],
      [9.69, 0.66],
      [10.08, 0.39],
      [10.37, 0.085],
    ],
    level,
  );
  wallBox(out, square(e, -0.021, 0.49), 5.3, 6.47, level);
  cap(out, square(e, -0.021, 0.564), square(e, -0.021, 0.25), 6.43, 7.07, level);
  crown(
    out,
    e,
    -0.021,
    [
      [7.05, 0.24],
      [7.21, 0.37],
      [7.39, 0.36],
      [7.59, 0.19],
      [7.68, 0.065],
    ],
    level,
  );
}
function build(out, level) {
  const o = local(out);
  churchWalls(o, level);
  porch(o, level);
  wideRoof(o, level);
  towers(o, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
