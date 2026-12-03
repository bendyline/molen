import { createRequire } from 'node:module';
import {
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const worldgenRequire = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = worldgenRequire('earcut');
const { axis, front, shape } = site;
const { outlineUv, ground, foundation, portals, deck } = shape;
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const P = (u, y, v) => {
  const [x, z] = X([u, v]);
  return [x, y, z];
};

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  walk: { slot: 'roof', graph: 'stone_limestone_raw', roughness: 0.98 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const course = ['a4957b', 'a7987e', 'aa9a7e', 'a3967e', 'ac9c83', 'a9997d'].map(rgb);
const dressed = rgb('b3a48c');
const keystone = rgb('b7a88e');
const reveal = rgb('9b8b74');
const grime = rgb('8b7d65');
const paving = rgb('9e9077');
const hole = rgb('524332');

function normal(v) {
  return P(v[0], 0, v[1]);
}
function face(out, slot, ps, color, desired) {
  const [a, b, c] = ps;
  const n = [
    (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
    (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
  ];
  const yes = n.reduce((dot, dim, i) => dot + dim * desired[i], 0) > 0;
  if (ps.length === 3) tri(out, slot, a, ...(yes ? [b, c] : [c, b]), color);
  else quad4(out, slot, a, ...(yes ? [b, c, ps[3]] : [ps[3], c, b]), color);
}
function entryHeight(u) {
  if (u <= deck.minU - 0.29 || u >= deck.maxU + 0.34) return deck.low;
  if (u < deck.minU) return deck.low + (deck.high - deck.low) * ((u - deck.minU + 0.29) / 0.29);
  if (u > deck.maxU) return deck.low + (deck.high - deck.low) * ((deck.maxU + 0.34 - u) / 0.34);
  return deck.high;
}
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const cuts = [
  deck.minU - 0.29,
  deck.minU,
  deck.maxU,
  deck.maxU + 0.34,
  ...portals.flatMap(({ center, half }) => [center - half, center + half]),
];
function splitEdges() {
  const ring = outwardRing(outlineUv.map((p, i) => [...p, ground[i]]));
  const edges = [];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const division =
      b[1] > 4 || a[1] > 4
        ? cuts
            .map((x) => (x - a[0]) / (b[0] - a[0]))
            .filter((n) => n > 1e-8 && n < 1 - 1e-8)
            .sort((left, right) => left - right)
        : [];
    for (const [j, t] of [0, ...division].entries()) {
      const p = lerp(a, b, t),
        q = lerp(a, b, division[j] ?? 1);
      const mid = (p[0] + q[0]) * 0.5;
      const opening =
        p[1] > 4.1 && q[1] > 4.1 && portals.some((row) => Math.abs(row.center - mid) < row.half);
      edges.push({ p, q, opening });
    }
  }
  return edges;
}
const edges = splitEdges();
function surface(out, p, q, lo, hi, slot, c) {
  const F = wallFace(X(p), X(q));
  quad4(out, slot, F.P(0, lo[0]), F.P(F.length, lo[1]), F.P(F.length, hi[1]), F.P(0, hi[0]), c);
}
function heightAt(p) {
  return p[1] > 4.1 ? entryHeight(p[0]) : deck.low;
}
function clipU(ring, u, side) {
  const out = [];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const d = (a[0] - u) * side;
    const e = (b[0] - u) * side;
    if (d >= 0) out.push(a);
    if ((d < 0 && e > 0) || (d > 0 && e < 0)) out.push(lerp(a, b, d / (d - e)));
  }
  return out;
}
function flatCap(out) {
  const breaks = [-30, deck.minU - 0.29, deck.minU, deck.maxU, deck.maxU + 0.34, 30];
  for (const [i, to] of breaks.slice(1).entries()) {
    const floor = clipU(clipU(outlineUv, breaks[i], 1), to, -1);
    const indices = earcut(floor.flat());
    for (let j = 0; j < indices.length; j += 3) {
      const points = indices.slice(j, j + 3).map((k) => floor[k]);
      face(
        out,
        'walk',
        points.map((p) => P(p[0], heightAt(p), p[1])),
        paving,
        [0, 1, 0],
      );
    }
  }
}
function jambV(u, frontSide) {
  const measure = [];
  for (const [i, a] of outlineUv.entries()) {
    const b = outlineUv[(i + 1) % outlineUv.length];
    if (u < a[0] === u < b[0]) continue;
    const t = (u - a[0]) / (b[0] - a[0]);
    const y = a[1] + t * (b[1] - a[1]);
    if (y > 4.05) measure.push(y);
  }
  return frontSide ? Math.max(...measure) : Math.min(...measure);
}
function arch(out, portal, level, index) {
  const points = pointedArch(portal.half, portal.rise, level === 0 ? 4 : 10);
  const A = (x, y, side, offset = 0) =>
    P(
      portal.center + x,
      y + portal.spring,
      jambV(portal.center + x, side) + (side ? 1 : -1) * offset,
    );
  for (const [n, [x, y]] of points.slice(0, -1).entries()) {
    const [u, z] = points[n + 1];
    const inward = P(-(x + u) * 0.33, -1, 0);
    face(
      out,
      'stone',
      [A(x, y, false), A(u, z, false), A(u, z, true), A(x, y, true)],
      reveal,
      inward,
    );
    for (const side of [false, true]) {
      const facing = normal([0, side ? 1 : -1]);
      const top = (d) => entryHeight(portal.center + d) - portal.spring;
      face(
        out,
        'ashlar',
        [A(x, y, side), A(u, z, side), A(u, top(u), side), A(x, top(x), side)],
        dressed,
        facing,
      );
      if (level < 1) continue;
      const a = y + 0.278 - Math.abs(x) * 0.083,
        b = z + 0.278 - Math.abs(u) * 0.083;
      face(
        out,
        'ashlar',
        [A(x, y, side, 0.048), A(u, z, side, 0.048), A(u, b, side, 0.048), A(x, a, side, 0.048)],
        n % 4 === 0 ? keystone : dressed,
        facing,
      );
      face(
        out,
        'ashlar',
        [A(x, y, side), A(u, z, side), A(u, z, side, 0.048), A(x, y, side, 0.048)],
        reveal,
        inward,
      );
    }
  }
  for (const side of [-1, 1]) {
    const u = portal.center + side * portal.half;
    const v0 = jambV(u, false),
      v1 = jambV(u, true);
    face(
      out,
      'ashlar',
      [
        P(u, foundation, v0),
        P(u, foundation, v1),
        P(u, portal.spring, v1),
        P(u, portal.spring, v0),
      ],
      dressed,
      normal([-side, 0]),
    );
    if (level === 0 || index !== 0) continue;
    for (const outside of [false, true]) {
      const v = jambV(u, outside);
      const ext = outside ? 0.034 : -0.034;
      const l = u + side * 0.207;
      face(
        out,
        'ashlar',
        [
          P(u, 1.29, v + ext),
          P(l, 1.29, jambV(l, outside) + ext),
          P(l, portal.spring, jambV(l, outside) + ext),
          P(u, portal.spring, v + ext),
        ],
        dressed,
        normal([0, outside ? 1 : -1]),
      );
    }
  }
}
function parapet(out, F, a, b, heightA, heightB, color) {
  const inner = -0.538;
  const height = (x) => (x === a ? heightA : heightB);
  const bottom = (x, d) => F.P(x, height(x) - 0.071, d);
  const high = (x, d) => F.P(x, height(x) + 0.94, d);
  const A = bottom(a, 0),
    B = bottom(b, 0),
    C = high(b, 0),
    D = high(a, 0);
  const E = bottom(a, inner),
    G = bottom(b, inner),
    H = high(b, inner),
    I = high(a, inner);
  quad4(out, 'ashlar', A, B, C, D, color);
  quad4(out, 'ashlar', G, E, I, H, color);
  quad4(out, 'ashlar', E, A, D, I, color);
  quad4(out, 'ashlar', B, G, H, C, color);
  quad4(out, 'ashlar', D, C, H, I, dressed);
}
function walls(out, level) {
  for (const [i, { p, q, opening }] of edges.entries()) {
    const ya = heightAt(p),
      yb = heightAt(q);
    const stone = course[i % course.length];
    if (!opening) {
      const a = Math.min(ya - 0.5, p[2] + 0.167),
        b = Math.min(yb - 0.5, q[2] + 0.167);
      surface(out, p, q, [foundation, foundation], [a, b], 'base', grime);
      surface(out, p, q, [a, b], [ya - deck.cap, yb - deck.cap], 'stone', stone);
      surface(out, p, q, [ya - deck.cap, yb - deck.cap], [ya, yb], 'ashlar', dressed);
    }
  }
  const ring = outwardRing(outlineUv);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(X(a), X(b));
    if (F.length < 0.99 || (F.normal[0] * front[0] + F.normal[1] * front[1] < -0.87 && a[1] > 3.7))
      continue;
    const count = Math.max(1, Math.floor(F.length / 1.85));
    for (let n = 0; n < count; n++) {
      const width = F.length / count;
      const from = (n + 0.08) * width,
        to = (n + 0.717) * width;
      const y0 = heightAt(lerp(a, b, from / F.length)),
        y1 = heightAt(lerp(a, b, to / F.length));
      if (Math.abs(y0 - y1) > 0.11) continue;
      const y = heightAt(lerp(a, b, (n + 0.41) / count));
      parapet(out, F, from, to, y0, y1, course[(i + n) % course.length]);
      if (level > 1) {
        const x = (n + 0.41) * width;
        quad4(
          out,
          'dark',
          F.P(x - 0.074, y - 0.349, 0.013),
          F.P(x + 0.074, y - 0.349, 0.013),
          F.P(x + 0.074, y - 0.178, 0.013),
          F.P(x - 0.074, y - 0.178, 0.013),
          hole,
        );
      }
    }
  }
}
function build(out, level) {
  walls(out, level);
  flatCap(out);
  for (const [i, portal] of portals.entries()) arch(out, portal, level, i);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
