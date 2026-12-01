import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  rough: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.92, metallic: 0.17 },
};
const {
  axis,
  front,
  shape: {
    frontDepth,
    rearDepth,
    leftWidth,
    rightWidth,
    wingLeft,
    wingRight,
    routeUV,
    archHalf,
    crest,
  },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (poly) => outwardRing(poly.map(xz));
const blend = (a, b, t) => a + (b - a) * t;
function line(rows, x) {
  const i = rows.findIndex((a) => a[0] >= x);
  if (i === 0) return rows[0][1];
  if (i === -1) return rows.at(-1)[1];
  const [u, y] = rows[i - 1],
    [v, h] = rows[i];
  return blend(y, h, (x - u) / (v - u));
}
const flood = -1.48,
  spring = 2.15,
  rise = 1.94;
const profileTop = [
  [-leftWidth, crest - 0.17],
  [-2.94, crest - 0.29],
  [-1.26, crest - 0.22],
  [0.09, crest - 0.127],
  [1.28, crest - 0.235],
  [2.93, crest - 0.03],
  [rightWidth, crest],
];
const top = (u, s) => line(profileTop, u) - (s < 0 ? 0.055 : 0);
const center = (v) =>
  line(
    routeUV.map(([u, v]) => [v, u]),
    v,
  );
const grade = (v) => -0.09 * v;
const halfAt = (v) => archHalf - (v > rearDepth + 0.3 && v < frontDepth - 0.3 ? 0.04 : 0);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const tone = (c, t) => c.map((x) => clamp(x + t, 0, 1));
const stone = rgb('a89e8b'),
  rough = rgb('8d826d'),
  trim = rgb('d3c5ad'),
  age = rgb('b3a486'),
  timber = rgb('6c5543'),
  iron = rgb('655d51'),
  rust = rgb('90664d');
function path(count, v, extra = 0) {
  const u = center(v),
    r = halfAt(v) + extra;
  return [
    [u - r, flood],
    ...Array.from({ length: count + 1 }, (_, i) => {
      const t = (Math.PI * i) / count;
      return [u - Math.cos(t) * r, grade(v) + spring + Math.sin(t) * (rise + extra)];
    }),
    [u + r, flood],
  ];
}
function oriented(out, slot, points, facing, c) {
  const ordered = facing > 0 ? points : points.toReversed();
  if (ordered.length === 3) tri(out, slot, ...ordered, c);
  else quad4(out, slot, ...ordered, c);
}

function mouth(out, level, v, sign) {
  const count = level > 1 ? 16 : level ? 10 : 6;
  const opening = path(count, v),
    c = center(v);
  for (let i = 0; i + 1 < opening.length; i++) {
    const [a, b] = opening[i],
      [x, y] = opening[i + 1];
    const edge = Math.max(a, x) < c + 0.00001 ? -leftWidth : rightWidth;
    if (a < c - 0.0001 && x > c + 0.0001) throw new Error('Odd vault segmentation');
    const L = [P(a, b, v), P(edge, b, v), P(edge, y, v), P(x, y, v)];
    oriented(out, 'stone', L, -sign, tone(stone, ((i % 4) - 1.5) * 0.009));
  }
  const u0 = c - halfAt(v),
    u1 = c + halfAt(v),
    apex = grade(v) + spring + rise;
  // Close the shoulder range above every curved panel to the irregular crest.
  const cuts = [
    ...new Set([...profileTop.map(([u]) => u), u0, u1, ...opening.slice(1, -1).map((p) => p[0])]),
  ].sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const u = cuts[i],
      w = cuts[i + 1],
      p = P(u, apex, v),
      q = P(w, apex, v);
    oriented(
      out,
      'stone',
      [p, q, P(w, top(w, sign), v), P(u, top(u, sign), v)],
      sign,
      tone(stone, (((i * 13) % 5) - 2) * 0.007),
    );
  }
  // A pale ring of individual radial voussoirs lies tightly against the masonry arch.
  const inner = path(count, v),
    outer = path(count, v, sign > 0 ? 0.345 : 0.285);
  for (let i = 1; i + 2 < inner.length; i++) {
    const J = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    const q = J.map(([u, y]) => P(u, y, v + sign * 0.036));
    oriented(out, 'trim', q, sign, tone(trim, (((i * 5) % 9) - 4) * 0.022));
  }
  if (level) {
    for (const factor of [-1, 1]) {
      const J = c + factor * halfAt(v),
        F = (u, y) => P(u, y, v + sign * 0.037);
      for (let i = 0; i < 5; i++) {
        const y = flood + 0.78 * (i + 1),
          width = 0.24 + ((i * 11) % 4) * 0.036;
        const a = Math.min(J, J + factor * width),
          b = Math.max(J, J + factor * width);
        oriented(
          out,
          'trim',
          [F(a, y), F(b, y), F(b, y + 0.69), F(a, y + 0.69)],
          sign,
          tone(age, (((i * 7) % 5) - 2) * 0.034),
        );
      }
    }
  }
}

function tunnel(out, level) {
  const count = level > 1 ? 16 : level ? 10 : 6,
    div = level > 1 ? 4 : 2;
  for (let j = 0; j < div; j++) {
    const a = blend(rearDepth, frontDepth, j / div),
      b = blend(rearDepth, frontDepth, (j + 1) / div);
    const from = path(count, a),
      to = path(count, b);
    for (let i = 0; i + 1 < from.length; i++) {
      const p = P(...from[i], a),
        q = P(...from[i + 1], a),
        r = P(...to[i + 1], b),
        s = P(...to[i], b);
      quad4(out, 'rough', p, q, r, s, tone(rough, (((i * 7 + j) % 8) - 3.5) * 0.019));
    }
  }
  for (const u of [-leftWidth, rightWidth]) {
    oriented(
      out,
      'stone',
      [
        P(u, flood, rearDepth),
        P(u, flood, frontDepth),
        P(u, top(u, 1), frontDepth),
        P(u, top(u, -1), rearDepth),
      ],
      u < 0 ? 1 : -1,
      stone,
    );
  }
  for (let i = 0; i + 1 < profileTop.length; i++) {
    const [u] = profileTop[i],
      [w] = profileTop[i + 1];
    quad4(
      out,
      'rough',
      P(u, top(u, 1), frontDepth),
      P(w, top(w, 1), frontDepth),
      P(w, top(w, -1), rearDepth),
      P(u, top(u, -1), rearDepth),
      rough,
    );
  }
}

function returns(out, level) {
  for (const [poly, low, wallTop] of [
    [wingLeft, 6.57, 6.98],
    [wingRight, 7.17, 8.03],
  ]) {
    extrude(out, 'stone', ring(poly), flood, low, stone, { bottom: true });
    const m = poly[0].map((_, i) => poly.reduce((s, p) => s + p[i], 0) / poly.length);
    const top = poly.map((p) => p.map((x, i) => blend(m[i], x, 0.95)));
    extrude(out, 'rough', ring(top), low, wallTop, tone(rough, 0.08), { bottom: true });
    if (level > 1) {
      const q = ring(poly);
      for (const [i, a] of q.entries()) {
        const f = wallFace(a, q[(i + 1) % q.length]);
        if (f.length < 2.2) continue;
        for (let j = 0; j < 8; j++) {
          const t = 0.56 + j * 0.71,
            u0 = 0.08 + ((j * 7) % 4) * 0.073,
            u1 = Math.min(f.length - 0.07, 0.72 + ((j * 17) % 6) * 0.079);
          fbox(
            out,
            'trim',
            f,
            u0,
            u1,
            t,
            t + 0.325,
            -0.012,
            0.021,
            tone(age, (((i + j * 3) % 7) - 3) * 0.019),
          );
        }
      }
    }
  }
}

function armoredDoor(out, level) {
  const A = xz([1.59, -1.02]),
    B = xz([1.65, -2.54]),
    f = wallFace(A, B);
  const width = f.length;
  fbox(out, 'oak', f, 0, width, -0.17, 3.1, -0.073, 0.035, timber, { bottom: true });
  if (!level) return;
  const columns = level > 1 ? 7 : 4,
    rows = level === 3 ? 17 : level === 2 ? 13 : 8;
  for (let i = 0; i < rows; i++) {
    const y = -0.1 + i * (3.14 / rows);
    for (let j = 0; j < columns; j++) {
      const u = ((j + 0.12 + (i % 2) * 0.17) * width) / columns,
        w = width / (columns * 2.19),
        h = 3.15 / rows;
      const t = tone((i + j) % 3 ? iron : rust, (((i * 11 + j * 7) % 10) - 4.5) * 0.016);
      const q = [
        [u - w, y + h],
        [u - w, y + 0.27 * h],
        [u, y],
        [Math.min(width, u + w), y + 0.27 * h],
        [Math.min(width, u + w), y + h],
      ];
      const pts = q.map(([x, z]) => f.P(Math.max(0.004, x), z, -0.082 - 0.004 * (i % 2)));
      tri(out, 'iron', pts[0], pts[2], pts[1], t);
      tri(out, 'iron', pts[0], pts[3], pts[2], t);
      tri(out, 'iron', pts[0], pts[4], pts[3], t);
    }
  }
  for (const y of [0.44, 1.45, 2.57]) {
    fbox(out, 'iron', f, -0.015, 0.29, y, y + 0.085, -0.106, -0.073, iron, { bottom: true });
  }
}

function masonryInclusions(out, level) {
  if (level < 2) return;
  for (const s of [-1, 1]) {
    const v = s > 0 ? frontDepth : rearDepth;
    for (const [u, y, w, h] of [
      [-3.49, 0.43, 0.72, 0.53],
      [-3.18, 1.51, 0.62, 0.42],
      [2.64, 0.29, 0.77, 0.44],
      [2.95, 1.14, 0.49, 0.58],
      [2.92, 2.17, 0.42, 0.47],
      [-2.93, 2.35, 0.56, 0.32],
      [-3.36, 3.42, 0.49, 0.28],
    ]) {
      const d = v + s * 0.025;
      oriented(
        out,
        'trim',
        [P(u - w / 2, y, d), P(u + w / 2, y, d), P(u + w / 2, y + h, d), P(u - w / 2, y + h, d)],
        s,
        tone(age, ((Math.round(y * 11) % 7) - 3) * 0.027),
      );
    }
  }
}

function build(target, level) {
  const out = withFootprintCaps(target);
  mouth(out, level, rearDepth, -1);
  mouth(out, level, frontDepth, 1);
  tunnel(out, level);
  returns(out, level);
  armoredDoor(out, level);
  masonryInclusions(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
