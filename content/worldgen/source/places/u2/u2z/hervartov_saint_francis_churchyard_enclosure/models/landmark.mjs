import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import terrain from '../courtyard-triangulation.json' with { type: 'json' };
import place from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  cap: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  tread: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  wood: { slot: 'trim', graph: 'wood_vertical', roughness: 0.89 },
};

const wood = rgb('625043'),
  coping = rgb('62594d'),
  stone = rgb('beb196'),
  path = rgb('a09883');
const grass = rgb('858761');
const grayStone = rgb('aa9d85');
const fade = (col, a) => col.map((n) => n * a);
const vector = (a, b) => a.map((x, i) => x - b[i]);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const position = ([x, z], y) => [x, y, z];
const vectorLength = (v) => Math.hypot(...v);
const unit = (v) => v.map((x) => x / vectorLength(v));
const across = (a, b) => {
  const [x, z] = unit(vector(b, a));
  return [-z, x];
};
const near = (a, b) => Math.hypot(...vector(a, b)) < 0.00001;
const offset = (a, b, k) => a.map((v, i) => v + b[i] * k);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function woodSlope(out, a, b, c, d, color) {
  const n = unit(cross(vector(b, a), vector(c, a)));
  const l = vectorLength(vector(b, a)),
    s = vectorLength(vector(d, a)),
    t = vectorLength(vector(c, b));
  out.addQuad(
    'cap',
    'metric:uv',
    [a, b, c, d],
    n,
    [
      [0, 0],
      [l, 0],
      [l, t],
      [0, s],
    ],
    color,
  );
}

function wallSection(out, begin, end, previous, next, level, i) {
  const a = begin.from,
    b = end.to;
  const main = across(a, b);
  const back = previous && near(previous.to, a) ? across(previous.from, previous.to) : main;
  const ahead = next && near(next.from, b) ? across(next.from, next.to) : main;
  const corner = (p, q) =>
    p.map((v, j) => (v + q[j]) / Math.max(0.13, 1 + p[0] * q[0] + p[1] * q[1]));
  const normal0 = corner(main, back),
    normal1 = corner(main, ahead);
  const T0 = begin.top,
    T1 = end.top;
  const B0 = begin.low,
    B1 = end.lowNext;
  const sides = [-1, 1];
  const bodyL = sides.map((s) => offset(a, normal0, s * 0.267)),
    bodyR = sides.map((s) => offset(b, normal1, s * 0.267));
  const roofL = sides.map((s) => offset(a, normal0, s * 0.346)),
    roofR = sides.map((s) => offset(b, normal1, s * 0.346));
  const [aL, aR] = bodyL,
    [bL, bR] = bodyR;
  const [cL, cR] = roofL,
    [dL, dR] = roofR;
  const aRidge = position(a, T0 + 0.198),
    bRidge = position(b, T1 + 0.198);
  const tone = fade(stone, 0.95 + 0.039 * Math.sin(5.14 * i));

  quad4(out, 'wall', position(bL, B1), position(aL, B0), position(aL, T0), position(bL, T1), tone);
  quad4(
    out,
    'wall',
    position(aR, B0),
    position(bR, B1),
    position(bR, T1),
    position(aR, T0),
    fade(tone, 0.97),
  );
  const left0 = position(cL, T0 - 0.046),
    left1 = position(dL, T1 - 0.046),
    right0 = position(cR, T0 - 0.046),
    right1 = position(dR, T1 - 0.046);
  woodSlope(out, left1, left0, aRidge, bRidge, coping);
  woodSlope(out, right0, right1, bRidge, aRidge, fade(coping, 0.965));
  if (!previous || !near(previous.to, a)) {
    quad4(
      out,
      'wall',
      position(aR, B0),
      position(aL, B0),
      position(aL, T0),
      position(aR, T0),
      tone,
    );
    tri(out, 'wood', left0, right0, aRidge, wood);
  }
  if (!next || !near(next.from, b)) {
    quad4(
      out,
      'wall',
      position(bL, B1),
      position(bR, B1),
      position(bR, T1),
      position(bL, T1),
      tone,
    );
    tri(out, 'wood', right1, left1, bRidge, wood);
  }
  if (level === 0) return;
  beam(out, 'wood', aRidge, bRidge, 0.068, 0.081, wood);
  if (level < 2) return;
  const len = vectorLength(vector(b, a));
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const rows = level === 3 ? 5 : 2;
  for (let r = 0; r < rows; r++)
    for (let col = 0; col < Math.ceil(len / 1.02); col++) {
      const u = col * 1.02 + 0.083 + (0.5 + 0.5 * Math.sin((i + 1) * 7 + r * 2 + col * 8.5)) * 0.38;
      const v = Math.min(u + 0.24 + 0.2 * Math.sin(r + col * 2.7) ** 2, len - 0.04);
      if (v - u < 0.115) continue;
      const h = Math.min(T0, T1) - 0.26 - r * 0.278;
      if (h < Math.max(B0, B1) + 0.1) continue;
      fbox(
        out,
        'wall',
        F,
        u,
        v,
        h,
        h + 0.1 + 0.08 * (col % 3),
        -0.026,
        0.282 + (0.5 + 0.5 * Math.sin(col + r)) * 0.036,
        fade(tone, 0.92 + 0.12 * Math.sin(i + r + col * 0.175)),
      );
    }
}

function court(out, level) {
  const tier = level < 2 ? 'low' : level === 2 ? 'medium' : 'fine';
  const floor = terrain[tier];
  for (const [a, b, c] of floor) {
    const daylight =
      0.99 + 0.009 * Math.sin((a[0] + b[0] + c[0]) * 0.09 + (a[2] + b[2] + c[2]) * 0.07);
    tri(out, 'grass', a, b, c, fade(grass, daylight));
  }
  for (const [a, b, c] of terrain.originalPath[tier]) tri(out, 'tread', a, b, c, path);
}

function stairs(out, level) {
  const { upper, lower, lowerElevation, treadWidth } = place.east;
  const length = vectorLength(vector(lower, upper)),
    dx = vector(lower, upper).map((v) => v / length);
  const h = lowerElevation,
    run = length / 14;
  const origin = upper;
  const D = facade(origin, [-dx[1], dx[0]]);
  // Positive face depth is toward the yard, so the original path exits in negative depth.
  const half = treadWidth * 0.5;
  for (let i = 0; i < 14; i++) {
    const d0 = -Math.min(length, (i + 1) * run),
      d1 = -i * run;
    const top = (h * i) / 14 + 0.012,
      bottom = (h * (i + 1)) / 14 - 0.038;
    fbox(
      out,
      'tread',
      D,
      -half,
      half,
      bottom,
      top,
      d0,
      d1 + 0.002,
      fade(grayStone, 1 + 0.047 * Math.sin(i * 2.4)),
    );
    if (level === 0) continue;
    for (const [from, to] of [
      [-1.11, -half],
      [half, 1.11],
    ]) {
      fbox(out, 'wall', D, from, to, Math.min(bottom - 0.22, h - 0.16), top + 0.06, d0, d1, stone);
    }
  }
}

function northwestGate(out, level) {
  const { point: p, axis } = place.northEntry;
  const F = facade(p, [axis[1], -axis[0]]);
  const pnt = (x, y, z) => F.P(x, y + place.stockNorthEntryHeight, z);
  const distance = place.stockNorthEntryHeight;
  for (const x of [-0.84, 0.84]) {
    fbox(out, 'wall', F, x - 0.18, x + 0.18, distance - 0.15, distance + 0.51, -0.24, 0.24, stone);
    beam(out, 'wood', pnt(x, 0.17, 0), pnt(x, 2.32, 0), 0.138, 0.162, wood);
    if (level > 1) beam(out, 'wood', pnt(x, 1.76, 0), pnt(x * 0.59, 2.24, 0), 0.083, 0.105, wood);
  }
  beam(out, 'wood', pnt(-0.965, 2.313, 0), pnt(0.965, 2.313, 0), 0.16, 0.17, wood);
  const r = [
    pnt(-1.11, 2.35, -0.54),
    pnt(1.11, 2.35, -0.54),
    pnt(1.11, 2.35, 0.54),
    pnt(-1.11, 2.35, 0.54),
  ];
  const a = pnt(-1.11, 2.79, 0),
    b = pnt(1.11, 2.79, 0);
  woodSlope(out, r[1], r[0], a, b, coping);
  woodSlope(out, r[3], r[2], b, a, coping);
  tri(out, 'wood', r[0], r[3], a, wood);
  tri(out, 'wood', r[2], r[1], b, wood);
  beam(out, 'wood', a, b, 0.096, 0.095, wood);
}

export function build(out, level) {
  const { walls } = place;
  for (const [i, wall] of walls.entries())
    wallSection(
      out,
      wall,
      wall,
      walls[(i + walls.length - 1) % walls.length],
      walls[(i + 1) % walls.length],
      level,
      i,
    );
  court(out, level);
  stairs(out, level);
  northwestGate(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
