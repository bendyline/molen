/**
 * Ado Bayero Mall, Kano. The plan is the three buildings that OpenStreetMap maps side by side, ways
 * 844261944, 844261945 and 844261946, with the solar arrays 1561738182 and 1561738183 on the north
 * roof. +Z faces the parking side, east. The walls are representative, because no open photograph
 * was found.
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Glazing', roughness: 0.3, metallic: 0.1 },
};
const C = {
  wall: rgb('d5c7a8'),
  pier: rgb('c4b391'),
  band: rgb('b5a27f'),
  coping: rgb('d9d0bb'),
  pale: rgb('e4ddcc'),
  base: rgb('9f978a'),
  floor: rgb('bcb4a5'),
  roof: rgb('b8b6ad'),
  glass: rgb('40545e'),
  dark: rgb('30363a'),
  shutter: rgb('8f9291'),
  bar: rgb('d0d2cf'),
  panel: rgb('27364f'),
  frame: rgb('9aa0a2'),
  shade: rgb('86806f'),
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

const FOOT = -8;
const NORTH = {
  y: 10.4,
  ring: [[165, 46.3], [165, -61.9], [138.6, -61.9], [138.6, -29.8], [100.7, -29.8], [100.7, -34.8], [50.7, -34.8], [50.7, 21.4], [61, 21.4], [61, 52.7], [113.5, 52.7], [113.5, 46.3]],
};
const MIDDLE = {
  y: 11.2,
  upper: true,
  ring: [[50.7, 50.1], [50.7, -52.9], [-30.7, -52.9], [-30.7, 49.3], [-17.4, 49.3], [-17.4, 45.4], [-0.9, 52.7], [22.3, 52.4], [37.5, 47], [37.5, 50.1]],
};
const SOUTH = {
  y: 10.4,
  ring: [[-138.4, -5.5], [-127, -18.2], [-105, 3.3], [-117.9, 18.6], [-89.9, 48.4], [-38.3, 50.1], [-38, 12.2], [-30.7, 12], [-30.7, -26.6], [-49.1, -26], [-92.1, -67.8], [-118.3, -42.8], [-136.7, -61.3], [-165.9, -32.6]],
};
/** Edges that look at the parking side carry shop fronts; the others carry service doors. */
const shops = (p) => p.n[1] > 0.55 && p.length > 6;
function hall(out, { ring, y, upper }, detail, hidden) {
  for (const p of edges(ring)) {
    const L = p.length;
    const inner = hidden(p);
    rect(out, 'base', p, 0, L, FOOT, 0.4, 0, C.base);
    rect(out, 'wall', p, 0, L, 0.4, y, 0, C.wall);
    if (inner) continue;
    if (detail) {
      slab(out, 'wall', p, 0, L, y - 0.9, y - 0.05, 0, 0.22, C.pale, 'tb');
      if (detail > 1) slab(out, 'wall', p, 0, L, 5.1, 5.5, 0, 0.16, C.band, '');
    }
    const bays = Math.max(1, Math.round(L / 8.2));
    const w = L / bays;
    if (!detail) {
      if (shops(p)) rect(out, 'glass', p, 1, L - 1, 0.5, 3.8, 0.08, C.glass);
      continue;
    }
    for (let k = 0; k < bays; k++) {
      const [a, b] = [k * w + 0.7, (k + 1) * w - 0.7];
      if (b - a > 1.5) {
        if (shops(p)) {
          pane(out, p, a, b, 0.45, 3.7, 3, 1, detail);
          slab(out, 'trim', p, a - 0.3, b + 0.3, 3.95, 4.2, 0, 1.4, C.band, detail > 1 ? '' : 'lr');
          if (upper) pane(out, p, a + 1.2, b - 1.2, 6.4, 8.4, 3, 1, detail);
          else slab(out, 'wall', p, a + 0.5, b - 0.5, 6.1, y - 1.7, 0, 0.12, C.pale, detail > 1 ? '' : 'tblr');
        } else {
          if (k % 3 === 1) rect(out, 'trim', p, a + 1, b - 1, 0.4, 4, 0.05, C.shutter);
          if (upper) rect(out, 'glass', p, a + 1, b - 1, 7, 8.2, 0.05, C.dark);
        }
      }
      if (k) slab(out, 'wall', p, k * w - 0.35, k * w + 0.35, 0.4, y - 0.9, 0, 0.3, C.pier, 'tb');
    }
  }
  flatRoof(out, ring, y, 0.9, 0.4, C.roof, detail);
}
/** Tall glazed entrance on the bowed middle of the parking side. */
function entrance(out, detail) {
  const [a, b] = [[-0.9, 52.7], [22.3, 52.4]];
  const p = plane(a, b, -1);
  const L = p.length;
  const top = 13.2;
  slab(out, 'wall', p, 1.2, L - 1.2, FOOT, top, -2.5, 0.9, C.pale, 'b');
  const back = plane([p.at(L - 1.2, 0, -2.5)[0], p.at(L - 1.2, 0, -2.5)[2]], [p.at(1.2, 0, -2.5)[0], p.at(1.2, 0, -2.5)[2]], -1);
  rect(out, 'wall', back, 0, back.length, 9, top, 0, C.pale);
  const q = plane([p.at(1.2, 0, 0.9)[0], p.at(1.2, 0, 0.9)[2]], [p.at(L - 1.2, 0, 0.9)[0], p.at(L - 1.2, 0, 0.9)[2]], -1);
  pane(out, q, 2.6, q.length - 2.6, 0.3, 9.4, 8, 5, detail);
  if (!detail) return;
  for (const c of [0.37, 0.5, 0.63]) rect(out, 'glass', q, q.length * c - 1.1, q.length * c + 1.1, 0.3, 2.6, 0.2, C.dark);
  slab(out, 'trim', q, 1.6, q.length - 1.6, 3.4, 3.8, 0, 4.2, C.band);
  for (const s of [2.2, q.length - 2.2]) {
    const c = q.at(s, 0, 3.7);
    for (const e of edges(square(c[0], c[2], 0.22))) rect(out, 'trim', e, 0, e.length, FOOT, 3.4, 0, C.pale);
  }
}
/** Solar arrays, as rows that lean south, in the mapped outlines. */
const ARRAYS = [
  [103.5, 143, -28.5, 38], [143.6, 154.2, -58, 36], [155, 163.4, -58, -11],
  [57, 76.4, -35.6, 12.4], [77, 96.6, -35.6, -19.8], [77, 96.6, 1, 12.2],
];
function solar(out, detail) {
  for (const [x0, x1, z0, z1] of ARRAYS) {
    const y = NORTH.y - 0.55;
    if (!detail) {
      quad(out, 'glass', [[x0, y + 0.7, z0], [x1, y + 0.7, z0], [x1, y + 0.7, z1], [x0, y + 0.7, z1]], [0, 1, 0], C.panel);
      continue;
    }
    const pitch = detail > 1 ? 2.8 : 5.6;
    const n = Math.floor((x1 - x0) / pitch);
    for (let i = 0; i < n; i++) {
      const a = x0 + i * pitch;
      const b = a + pitch * 0.74;
      const lift = detail > 1 ? 0.42 : 0.6;
      const run = b - a;
      quad(out, 'glass', [[a, y, z0], [b, y + lift, z0], [b, y + lift, z1], [a, y, z1]], [-lift, run, 0], C.panel);
      quad(out, 'trim', [[b, y - 0.35, z0], [b, y - 0.35, z1], [b, y + lift, z1], [b, y + lift, z0]], [1, 0, 0], C.frame);
      for (const [z, s] of [[z0, -1], [z1, 1]]) quad(out, 'trim', [[a, y - 0.35, z], [b, y - 0.35, z], [b, y + lift, z], [a, y, z]], [0, 0, s], C.frame);
    }
  }
}
function build(out, detail) {
  const on = (x, z0, z1) => (p) => {
    const m = p.at(p.length / 2, 0, 0);
    return Math.abs(m[0] - x) < 0.2 && m[2] > z0 && m[2] < z1;
  };
  hall(out, NORTH, detail, on(50.7, -35, 22));
  // The entrance block stands in front of the straight middle piece of the parking side.
  hall(out, MIDDLE, detail, (p) => p.n[1] > 0.99 && Math.abs(p.at(p.length / 2, 0, 0)[0] - 10.7) < 1);
  hall(out, SOUTH, detail, on(-30.7, -27, 13));
  entrance(out, detail);
  solar(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
