/**
 * New international terminal of Mallam Aminu Kano International Airport. The plan is OpenStreetMap
 * way 774550412 with the six mapped boarding bridges 1458564342 to 1458564347. +Z is the landside
 * front, south-south-east. The walls are representative, because no open photograph was found.
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.75, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Glazing', roughness: 0.3, metallic: 0.1 },
};
const C = {
  wall: rgb('d7d8d3'),
  band: rgb('b9bebd'),
  coping: rgb('c9ccc9'),
  base: rgb('a9a69d'),
  floor: rgb('bdb9af'),
  roof: rgb('b3b3ab'),
  glass: rgb('3f5f72'),
  dark: rgb('2c3a42'),
  bar: rgb('c4ccce'),
  bridge: rgb('d3d6d4'),
  steel: rgb('8b9294'),
  shade: rgb('7d8180'),
};
const REF = 'palette:#ffffff';
const quad = (out, slot, points, normal, color) =>
  unitQuad(out, slot, points, normalize(normal), color);
const up = ([x, z], y) => [x, y, z];

/** Horizontal lid on a plan outline, cut into triangles so that inward corners stay open. */
function lid(out, slot, ring, y, color, down = false) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = ring.reduce((s, p, i) => s + cross([0, 0], p, ring[(i + 1) % ring.length]), 0);
  const left = area > 0 ? [...ring] : [...ring].reverse();
  const n3 = [0, down ? -1 : 1, 0];
  while (left.length > 2) {
    const n = left.length;
    const ear = left.findIndex((b, i) => {
      const [a, c] = [left[(i + n - 1) % n], left[(i + 1) % n]];
      if (cross(a, b, c) <= 1e-9) return false;
      const inside = (p) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
      return !left.some((p) => p !== a && p !== b && p !== c && inside(p));
    });
    const i = Math.max(0, ear);
    const three = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
    if (ear >= 0)
      out.addConvexPolygon(
        slot,
        REF,
        three.map((p) => up(p, y)),
        n3,
        (p) => p,
        color,
      );
    left.splice(i, 1);
  }
}
/** A vertical working plane: `a` runs along it from `from` to `to`, `d` stands off it outward. */
function plane(from, to, side) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const u = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const n = [u[1] * side, -u[0] * side];
  const at = (a, y, d) => [from[0] + u[0] * a + n[0] * d, y, from[1] + u[1] * a + n[1] * d];
  return { length, u, n, at };
}
/** Flat panel on a plane. */
function rect(out, slot, p, a0, a1, y0, y1, d, color) {
  const q = [p.at(a0, y0, d), p.at(a1, y0, d), p.at(a1, y1, d), p.at(a0, y1, d)];
  quad(out, slot, q, [p.n[0], 0, p.n[1]], color);
}
/** Box standing out of a plane from `d0` to `d1`; `skip` names faces that nothing can see. */
function slab(out, slot, p, a0, a1, y0, y1, d0, d1, color, skip = '') {
  if (!skip.includes('f')) rect(out, slot, p, a0, a1, y0, y1, d1, color);
  for (const [key, a, s] of [
    ['l', a0, -1],
    ['r', a1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a, y0, d0), p.at(a, y0, d1), p.at(a, y1, d1), p.at(a, y1, d0)],
        [p.u[0] * s, 0, p.u[1] * s],
        color,
      );
  for (const [key, y, s] of [
    ['b', y0, -1],
    ['t', y1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a0, y, d0), p.at(a1, y, d0), p.at(a1, y, d1), p.at(a0, y, d1)],
        [0, s, 0],
        color,
      );
}
/** Plane of the edge a-b of a ring, facing out of it. */
function edges(ring) {
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  return ring.map((p, i) => plane(p, ring[(i + 1) % ring.length], area > 0 ? 1 : -1));
}
/** Roof with a low parapet: coping, inner faces and the sunken deck. */
function flatRoof(out, ring, y, drop, w, color, detail) {
  if (!detail) {
    lid(out, 'roof', ring, y, color);
    return;
  }
  const e = edges(ring);
  const n = ring.length;
  const inner = ring.map((p, i) => {
    const [a, b] = [e[(i + n - 1) % n].n, e[i].n];
    const k = 1 + a[0] * b[0] + a[1] * b[1];
    return [p[0] - ((a[0] + b[0]) / k) * w, p[1] - ((a[1] + b[1]) / k) * w];
  });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad(out, 'wall', [up(ring[i], y), up(ring[j], y), up(inner[j], y), up(inner[i], y)], [0, 1, 0], C.coping);
    quad(out, 'wall', [up(inner[i], y - drop), up(inner[j], y - drop), up(inner[j], y), up(inner[i], y)], [-e[i].n[0], 0, -e[i].n[1]], C.coping);
  }
  lid(out, 'roof', inner, y - drop, color);
}
/** Window with bars standing proud of the wall. */
function pane(out, p, a0, a1, y0, y1, cols, rows, detail, color = C.glass) {
  rect(out, 'glass', p, a0, a1, y0, y1, 0.05, color);
  if (detail < 2) return;
  for (let i = 0; i <= cols; i++) {
    const a = a0 + ((a1 - a0) * i) / cols;
    rect(out, 'trim', p, a - 0.05, a + 0.05, y0, y1, 0.1, C.bar);
  }
  for (let i = 0; i <= rows; i++) {
    const y = y0 + ((y1 - y0) * i) / rows;
    rect(out, 'trim', p, a0 - 0.05, a1 + 0.05, y - 0.05, y + 0.05, 0.14, C.bar);
  }
}
/** Closed box from four corners given in order. */
function block(out, slot, ring, y0, y1, color, faces = 'tb') {
  for (const p of edges(ring)) rect(out, slot, p, 0, p.length, y0, y1, 0, color);
  if (faces.includes('t')) lid(out, slot, ring, y1, color);
  if (faces.includes('b')) lid(out, slot, ring, y0, color, true);
}
const square = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];

const FOOT = -6;
const TOP = 15;
const RING = [
  [-76.7, -49.4], [71.4, -49.4], [71.4, -38.5], [79.1, -38.5], [79.1, -6.1], [89.9, -6.1], [89.9, 11], [79.1, 11],
  [79.1, 44.5], [73.6, 44.5], [73.6, 47], [-76.1, 47], [-76.1, 11.2], [-85.1, 11.2], [-85.1, -6.2], [-76.7, -6.2],
];
/** Fixed corridor and the two moving bridges of each stand pair. */
const BRIDGES = [
  { trunk: [[-76, -49.4], [-76, -67.2], [-76, -73.4]], cabs: [[[-76, -73.4], [-97.6, -81]], [[-76, -67.2], [-98.5, -71.2]]] },
  { trunk: [[-9.3, -49.4], [-7.8, -68], [-7.3, -73]], cabs: [[[-7.3, -73], [-28.6, -83.1]], [[-7.8, -68], [-28.6, -75.2]]] },
  { trunk: [[55.1, -49.4], [52.9, -68.7], [48.6, -73]], cabs: [[[48.6, -73], [31.9, -87.7]], [[52.9, -68.7], [32.1, -74.9]]] },
];
function walls(out, detail) {
  for (const [i, p] of edges(RING).entries()) {
    const L = p.length;
    rect(out, 'base', p, 0, L, FOOT, 0.3, 0, C.base);
    rect(out, 'wall', p, 0, L, 0.3, TOP, 0, C.wall);
    if (!detail) {
      if (L > 20) for (const [y0, y1] of [[1, 4.4], [6.2, 12]]) rect(out, 'glass', p, 2, L - 2, y0, y1, 0.08, C.glass);
      continue;
    }
    slab(out, 'trim', p, 0, L, TOP - 1.2, TOP - 0.05, 0, 0.18, C.band, 'tb');
    slab(out, 'trim', p, 0, L, 5, 5.6, 0, 0.18, C.band, detail > 1 ? '' : 'tb');
    if (L < 9) continue;
    const bays = Math.round(L / 8);
    const w = L / bays;
    for (let k = 0; k < bays; k++) {
      const [a, b] = [k * w + 0.5, (k + 1) * w - 0.5];
      const airside = i === 0;
      const front = i === 10;
      pane(out, p, a, b, 6.4, 12.4, 4, 3, detail);
      if (front) pane(out, p, a, b, 0.4, 4.6, 4, 2, detail, k % 3 === 1 ? C.dark : C.glass);
      else if (airside) rect(out, 'glass', p, a + 1, b - 1, 0.4, 4.2, 0.05, k % 2 ? C.dark : C.shade);
      else pane(out, p, a, b, 1.4, 4, 4, 1, detail);
      if (detail > 1) slab(out, 'trim', p, k * w - 0.18 * (k > 0), k * w + 0.18, 0.3, TOP - 1.2, 0, 0.3, C.band, 'tb');
    }
  }
}
/** Canopy over the landside road edge, in the strip that the map adds to the front. */
function canopy(out, detail) {
  const ring = [[-59.5, 47], [73.6, 47], [73.6, 52.2], [-59.5, 52.2]];
  const p = plane([-59.5, 52.2], [73.6, 52.2], -1);
  rect(out, 'trim', p, 0, p.length, 5.6, 6.3, 0, C.band);
  for (const [x, s] of [[-59.5, 1], [73.6, -1]]) rect(out, 'trim', plane([x, 47], [x, 52.2], s), 0, 5.2, 5.6, 6.3, 0, C.band);
  lid(out, 'trim', ring, 6.3, C.bridge);
  lid(out, 'trim', ring, 5.6, C.shade, true);
  const walk = [[-59.5, 47], [73.6, 47], [73.6, 51], [-59.5, 51]];
  lid(out, 'base', walk, 0.15, C.floor);
  for (const q of edges(walk).slice(1)) rect(out, 'base', q, 0, q.length, FOOT, 0.15, 0, C.base);
  if (!detail) return;
  for (let i = 0; i <= 16; i++) for (const q of edges(square(-58.9 + i * 8.24, 50.4, 0.25))) rect(out, 'trim', q, 0, q.length, 0.15, 5.6, 0, C.bridge);
}
function tube(out, a, b, r, y0, y1, detail, ends) {
  const p = plane(a, b, 1);
  const w = p.n;
  const ring = [[a[0] + w[0] * r, a[1] + w[1] * r], [b[0] + w[0] * r, b[1] + w[1] * r], [b[0] - w[0] * r, b[1] - w[1] * r], [a[0] - w[0] * r, a[1] - w[1] * r]];
  const e = edges(ring);
  for (const [k, q] of e.entries()) {
    if (k % 2 && !ends[k === 1 ? 1 : 0]) continue;
    rect(out, 'trim', q, 0, q.length, y0, y1, 0, C.bridge);
    if (k % 2 === 0 && detail) rect(out, 'glass', q, 0.4, q.length - 0.4, y0 + 1, y1 - 0.5, 0.05, C.glass);
  }
  lid(out, 'trim', ring, y1, C.bridge);
  lid(out, 'trim', ring, y0, C.shade, true);
}
function boarding(out, detail) {
  for (const { trunk, cabs } of BRIDGES) {
    for (let i = 0; i + 1 < trunk.length; i++) tube(out, trunk[i], trunk[i + 1], 1.7, 5, 8.2, detail, [0, 0]);
    for (const [a, b] of cabs) {
      tube(out, a, b, 1.45, 4.7, 7.6, detail, [1, 1]);
      if (!detail) continue;
      // Drive column near the cab.
      const t = 0.72;
      const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (const q of edges(square(m[0], m[1], 0.35))) rect(out, 'trim', q, 0, q.length, FOOT, 4.7, 0, C.steel);
    }
    const n = detail > 1 ? 12 : detail ? 8 : 5;
    for (const c of trunk.slice(1)) {
      const ring = (r) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((2 * Math.PI * i) / n), c[1] + r * Math.sin((2 * Math.PI * i) / n)]);
      block(out, 'trim', ring(2.35), 4.9, 8.5, C.bridge);
      block(out, 'trim', ring(0.55), FOOT, 4.9, C.steel, '');
    }
  }
}
function build(out, detail) {
  walls(out, detail);
  flatRoof(out, RING, TOP, 0.9, 0.45, C.roof, detail);
  canopy(out, detail);
  boarding(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
