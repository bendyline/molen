/**
 * Adwa Victory Memorial Museum, Addis Ababa. The plan is OpenStreetMap relation 20780702: the main
 * building, way 1049563476, and the north wing, way 1524748231. +Z is the mapped 76 m west wall,
 * bearing 296 degrees. y = 0 is the floor behind that wall. The walls are representative, because no
 * open photograph was found.
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  wall: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.87, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.15 },
};
const C = {
  wall: rgb('cdc3ae'),
  fin: rgb('dad2c0'),
  coping: rgb('d8d0bf'),
  base: rgb('97907f'),
  frame: rgb('8f7a62'),
  roof: rgb('a9a89e'),
  glass: rgb('475d66'),
  dark: rgb('2f3b40'),
  bar: rgb('b8b2a4'),
  step: rgb('b4ac9c'),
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

const FOOT = -10;
const LOW = -4.8;
const TOP = 18.6;
const MAIN = [[51.8, 57.9], [50.3, -16.9], [-8, -57.9], [-51.6, 1.3], [-30.8, 19.7], [-24.5, 32.9], [-24.1, 57.9]];
const WING = [[-32.8, 52.4], [-54, 52.4], [-54.4, 56.5], [-75.2, 56.3], [-82.3, 43.4], [-56.1, 7], [-41.3, 20.3], [-37.7, 26], [-34.2, 31.7], [-32.8, 44]];
/** Storeys as [sill, head]; the lowest one is only free where the hill falls away. */
const FLOORS = [[-3.9, -1.2], [1, 4.4], [6.2, 8.8], [10.7, 13.3], [15.2, 17.2]];
/** Gates by side: 0 south, 1 east, 2 north, 6 west; offset from the middle and floor height. */
const GATES = { 0: [2.6, LOW], 1: [0, LOW], 2: [0, -1.9], 6: [0, 0] };
function windows(out, p, floors, detail, from, to, skip, over = 99) {
  const bays = Math.max(1, Math.round((to - from) / 5.6));
  const w = (to - from) / bays;
  for (const [f, [y0, y1]] of floors.entries()) {
    if (detail < 1) {
      for (const [a0, a1] of skip && y0 < over ? [[from + 1, skip[0] - 0.6], [skip[1] + 0.6, to - 1]] : [[from + 1, to - 1]]) if (a1 - a0 > 2) rect(out, 'glass', p, a0, a1, y0, y1, 0.1, C.glass);
      continue;
    }
    for (let k = 0; k < bays; k++) {
      const [a, b] = [from + k * w + 0.55, from + (k + 1) * w - 0.55];
      if (skip && y0 < over && b > skip[0] - 0.4 && a < skip[1] + 0.4) continue;
      if (detail < 2) rect(out, 'glass', p, a, b, y0, y1, 0.06, C.glass);
      else pane(out, p, a, b, y0, y1, 3, f === 0 || y1 - y0 < 3 ? 1 : 2, 2, (k + f) % 4 ? C.glass : C.dark);
    }
  }
  if (detail < 2) return;
  for (let k = 0; k <= bays; k++) {
    const a = from + k * w;
    const cut = skip && a > skip[0] - 0.7 && a < skip[1] + 0.7;
    slab(out, 'wall', p, Math.max(0, a - 0.28), Math.min(p.length, a + 0.28), cut ? over + 0.02 : floors[0][0] - 0.7, floors.at(-1)[1] + 0.4, 0, 0.34, C.fin, 'b');
  }
}
/** Two storeys high glazed gate in a plain stone frame, with steps down to the street. */
function gate(out, p, mid, floor, detail) {
  const half = 6.4;
  const [a0, a1] = [mid - half, mid + half];
  const y1 = floor + 10.4;
  if (!detail) {
    rect(out, 'glass', p, a0 + 1.4, a1 - 1.4, floor, y1 - 1.5, 0.14, C.dark);
    return [a0, a1];
  }
  slab(out, 'wall', p, a0, a0 + 1.4, FOOT, y1, 0, 1.8, C.fin, 'b');
  slab(out, 'wall', p, a1 - 1.4, a1, FOOT, y1, 0, 1.8, C.fin, 'b');
  slab(out, 'wall', p, a0 + 1.4, a1 - 1.4, y1 - 1.5, y1, 0, 1.8, C.fin, 'lr');
  const [g0, g1] = [a0 + 1.4, a1 - 1.4];
  rect(out, 'glass', p, g0, g1, floor, y1 - 1.5, 0.1, C.glass);
  if (detail > 1) {
    for (let i = 0; i <= 6; i++) {
      const a = g0 + ((g1 - g0) * i) / 6;
      slab(out, 'trim', p, Math.max(g0, a - 0.07), Math.min(g1, a + 0.07), floor, y1 - 1.5, 0.1, 0.26, C.frame, 'tb');
    }
    for (const y of [floor + 2.7, floor + 5.7]) slab(out, 'trim', p, g0, g1, y, y + 0.16, 0.1, 0.22, C.frame, 'lr');
    rect(out, 'glass', p, mid - 1.6, mid + 1.6, floor + 0.05, floor + 2.6, 0.16, C.dark);
  }
  // Landing and steps.
  slab(out, 'base', p, g0, g1, FOOT, floor + 0.02, 0, 3, C.step, 'b');
  if (detail > 1) for (let i = 1; i <= 8; i++) slab(out, 'base', p, g0, g1, FOOT, floor - 0.16 * i, 3 + 0.34 * (i - 1), 3 + 0.34 * i, C.step, 'b');
  return [a0, a1];
}
function main(out, detail) {
  const all = edges(MAIN);
  for (const [i, p] of all.entries()) {
    const L = p.length;
    rect(out, 'base', p, 0, L, FOOT, LOW, 0, C.base);
    rect(out, 'wall', p, 0, L, LOW, TOP, 0, C.wall);
    const g = GATES[i];
    const mid = g && L / 2 + g[0];
    const skip = g && gate(out, p, mid, g[1], detail);
    if (detail) {
      slab(out, 'wall', p, 0, L, TOP - 1, TOP - 0.05, 0, 0.45, C.coping, 'tb');
      for (const y of [-0.6, 5, 9.5, 14])
        for (const [a0, a1] of skip && y < g[1] + 10.4 ? [[0, skip[0]], [skip[1], L]] : [[0, L]]) slab(out, 'wall', p, a0, a1, y, y + 0.4, 0, 0.2, C.fin, detail > 1 ? 'lr' : 'lrb');
    }
    if (L < 12) continue;
    windows(out, p, i > 1 ? FLOORS.slice(1) : FLOORS, detail, 3, L - 3, skip, g && g[1] + 10.4);
  }
  flatRoof(out, MAIN, TOP, 1.1, 0.5, C.roof, detail);
}
function wing(out, detail) {
  const top = 11.4;
  const step = 3;
  for (const p of edges(WING)) {
    const L = p.length;
    rect(out, 'base', p, 0, L, FOOT, step - 0.6, 0, C.base);
    rect(out, 'wall', p, 0, L, step - 0.6, top, 0, C.wall);
    if (detail) slab(out, 'wall', p, 0, L, top - 0.9, top - 0.05, 0, 0.35, C.coping, 'tb');
    if (L < 11) continue;
    windows(out, p, [[step + 0.4, step + 3], [step + 4.6, step + 7]], detail, 1.4, L - 1.4);
  }
  flatRoof(out, WING, top, 0.9, 0.45, C.roof, detail);
  // Low glazed passage across the gap between the wing and the main building.
  const link = [[-24.8, 40.5], [-33.2, 40.5], [-32.6, 48.4], [-24.8, 48.4]];
  for (const p of edges(link)) {
    if (Math.abs(p.n[1]) < 0.9) continue;
    rect(out, 'base', p, 0, p.length, FOOT, 0.3, 0, C.base);
    rect(out, 'wall', p, 0, p.length, 0.3, 7.4, 0, C.fin);
    pane(out, p, 0.6, p.length - 0.6, 0.6, 6.6, 3, 2, detail);
  }
  lid(out, 'roof', link, 7.4, C.roof);
}
function build(out, detail) {
  main(out, detail);
  wing(out, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
