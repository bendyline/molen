/**
 * Jeddah Superdome: a shallow geodesic dome, 210 m across and 46 m high, on a low round wall, with
 * an entrance building on its west side.
 *
 * Plan: the mapped circle and the mapped entrance building. The rise of the cap follows from the
 * published figures: 34,636 square metres covered and 39,753 square metres of dome surface give a
 * spherical cap 40.4 m high, so the wall under it is 5.6 m high.
 * No openly licensed photograph was found: panels, colours, wall and entrance are estimates.
 *
 * -X is the entrance side (west), +Z looks south; y = 0 is the ground.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.8 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.04, roughness: 0.66 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.2, roughness: 0.58 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed dome entrance glazing',
    slot: 'window',
    metallic: 0.1,
    roughness: 0.34,
  },
};
const white = rgb('e3e2dc'),
  seam = rgb('b4b8b6'),
  pale = rgb('d3d1c8'),
  coping = rgb('c2c6c5'),
  plinth = rgb('a5a298'),
  paving = rgb('b7b1a4'),
  glass = rgb('51646d'),
  door = rgb('6c7478'),
  mullion = rgb('8d9594');

const TAU = Math.PI * 2;
const { cos, sin, sqrt, asin, PI } = Math;
const TOP = 46;
/** Radius of the mapped circle, radius and rise of the cap. */
const DRUM = 105.8;
const SPAN = 105.05;
const RISE = 40.4;
const SPRING = TOP - RISE;
const SPHERE = (SPAN * SPAN + RISE * RISE) / (2 * RISE);
const SWEEP = asin(SPAN / SPHERE);
const FOOT = -5;
/** Five sectors meet at the top, as in a dome cut from an icosahedron. */
const SECTORS = 5;
const RINGS = { master: 22, district: 16, skyline: 9 };

const at = (a, r, y) => [r * cos(a), y, r * sin(a)];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => v.map((n) => n / sqrt(dot(v, v)));
const shade = (c, f) => c.map((v) => v * f);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
function face(out, slot, a, b, c, d, hint, tint) {
  const n = cross(sub(c, a), sub(d, b));
  if (dot(n, hint) >= 0) quad4(out, slot, a, b, c, d, tint);
  else quad4(out, slot, d, c, b, a, tint);
}
function facet(out, slot, a, b, c, hint, tint) {
  if (dot(cross(sub(b, a), sub(c, a)), hint) >= 0) tri(out, slot, a, b, c, tint);
  else tri(out, slot, c, b, a, tint);
}
/** Wall or ledge between two circles over a range of directions. */
function ring(out, slot, n, [r0, y0], [r1, y1], hint, tint, from = 0, to = TAU) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n];
    const h = typeof hint === 'number' ? at((a + b) / 2, hint, 0) : hint;
    face(out, slot, at(a, r0, y0), at(a, r1, y1), at(b, r1, y1), at(b, r0, y0), h, tint);
  }
}

function cap(out, level) {
  const rings = RINGS[level];
  const seams = level === 'master';
  const centre = [0, TOP - SPHERE, 0];
  const node = (k, i) => {
    if (k === 0) return [0, TOP, 0];
    const t = (SWEEP * k) / rings;
    return at((TAU * i) / (SECTORS * k), SPHERE * sin(t), TOP - SPHERE * (1 - cos(t)));
  };
  /** Thin batten over an edge between two panels. */
  const batten = (a, b) => {
    const n = unit(sub(a.map((v, i) => (v + b[i]) / 2), centre));
    const side = unit(cross(sub(b, a), n)).map((v) => v * 0.09);
    const lift = (p, s) => p.map((v, i) => v + n[i] * 0.07 + side[i] * s);
    face(out, 'trim', lift(a, -1), lift(a, 1), lift(b, 1), lift(b, -1), n, seam);
  };
  for (let k = 1; k <= rings; k++)
    for (let s = 0; s < SECTORS; s++)
      for (let i = 0; i < k; i++) {
        const [p, q] = [node(k, s * k + i), node(k, s * k + i + 1)];
        const top = node(k - 1, s * (k - 1) + i);
        const pick = (k * 5 + i * 3 + s * 2) % 7;
        facet(out, 'roof', p, q, top, UP, shade(white, 0.955 + 0.007 * pick));
        if (i + 1 < k)
          facet(out, 'roof', top, node(k - 1, s * (k - 1) + i + 1), q, UP, shade(white, 0.965 + 0.006 * ((pick + 3) % 7)));
        if (!seams) continue;
        if (k < rings) batten(p, q);
        batten(top, p);
        if (i + 1 < k) batten(top, q);
      }
}

function drum(out, level) {
  const n = SECTORS * RINGS[level];
  if (level === 'skyline') {
    ring(out, 'wall', n, [DRUM, FOOT], [DRUM, SPRING], 1, pale);
    ring(out, 'trim', n, [SPAN - 0.3, SPRING], [DRUM, SPRING], UP, coping);
    return;
  }
  ring(out, 'base', n, [DRUM + 0.5, FOOT], [DRUM + 0.5, 0.5], 1, plinth);
  ring(out, 'base', n, [DRUM, 0.5], [DRUM + 0.5, 0.5], UP, plinth);
  ring(out, 'wall', n, [DRUM, 0.5], [DRUM, SPRING - 0.5], 1, pale);
  ring(out, 'trim', n, [DRUM, SPRING - 0.5], [DRUM + 0.25, SPRING - 0.5], DOWN, coping);
  ring(out, 'trim', n, [DRUM + 0.25, SPRING - 0.5], [DRUM + 0.25, SPRING + 0.1], 1, coping);
  ring(out, 'trim', n, [SPAN - 0.3, SPRING + 0.1], [DRUM + 0.25, SPRING + 0.1], UP, coping);
  // Two goods doors on the east side, opposite the entrance.
  for (const s of [-1, 1]) {
    const [a, b] = [s * 0.05 - 0.026, s * 0.05 + 0.026];
    ring(out, 'glass', 1, [DRUM + 0.12, 0.5], [DRUM + 0.12, 4.6], 1, door, a, b);
  }
}

/** Entrance building on the west side, a piece of a ring as mapped. */
function entrance(out, level) {
  const near = level === 'master';
  const half = 0.204;
  const [from, to] = [PI - half, PI + half];
  const n = near ? 14 : level === 'district' ? 7 : 4;
  const [inner, outer] = [DRUM - 0.4, 130.9];
  const [low, high] = [0.4, 6.4];
  const eave = near ? 0.9 : 0;
  ring(out, 'base', n, [outer + 1.6, FOOT], [outer + 1.6, low], 1, plinth, from, to);
  ring(out, 'base', n, [inner, low], [outer + 1.6, low], UP, paving, from, to);
  ring(out, 'wall', n, [outer, low], [outer, high], 1, pale, from, to);
  ring(out, 'roof', n, [inner, high + 0.5], [outer + eave, high + 0.5], UP, white, from, to);
  ring(out, 'trim', n, [outer + eave, high], [outer + eave, high + 0.5], 1, coping, from, to);
  if (eave) ring(out, 'trim', n, [outer, high], [outer + eave, high], DOWN, coping, from, to);
  for (const [a, s] of [
    [from, -1],
    [to, 1],
  ]) {
    const h = [-sin(a) * s, 0, cos(a) * s];
    face(out, 'wall', at(a, inner, FOOT), at(a, outer, FOOT), at(a, outer, high), at(a, inner, high), h, pale);
    face(out, 'trim', at(a, inner, high), at(a, outer + eave, high), at(a, outer + eave, high + 0.5), at(a, inner, high + 0.5), h, coping);
    face(out, 'base', at(a, outer, FOOT), at(a, outer + 1.6, FOOT), at(a, outer + 1.6, low), at(a, outer, low), h, plinth);
  }
  if (level === 'skyline') return;
  // Glass front between solid ends.
  const [g0, g1] = [PI - half * 0.72, PI + half * 0.72];
  const bays = near ? 10 : 5;
  ring(out, 'glass', bays, [outer + 0.1, low + 0.1], [outer + 0.1, 5.1], 1, glass, g0, g1);
  if (!near) return;
  for (let i = 0; i <= bays; i++) {
    const a = g0 + ((g1 - g0) * i) / bays;
    const w = 0.0012;
    ring(out, 'trim', 1, [outer + 0.22, low], [outer + 0.22, 5.2], 1, mullion, a - w, a + w);
  }
  ring(out, 'trim', bays, [outer + 0.2, 3.1], [outer + 0.2, 3.3], 1, mullion, g0, g1);
}

function build(out, level) {
  drum(out, level);
  cap(out, level);
  entrance(out, level);
}
export const buildMaster = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
