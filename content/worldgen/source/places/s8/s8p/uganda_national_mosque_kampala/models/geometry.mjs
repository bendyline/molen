/**
 * Uganda National Mosque, Old Kampala. Plan and heights come from one open aerial photograph whose
 * camera was solved against the OpenStreetMap outline 129123580 and the mapped minaret 395299635.
 * +Z is the ceremonial stair side, south-south-west. y = 0 is the forecourt at the foot of that stair.
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.88, metallic: 0 },
  dome: {
    localRef: 'palette:#ffffff',
    slot: 'roof',
    roughness: 0.55,
    metallic: 0.12,
    name: 'Copper-colored mosaic',
  },
  window: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.6,
    metallic: 0,
    name: 'Dark timber grilles',
  },
};
const C = {
  wall: rgb('dccaa0'),
  deep: rgb('cfbb90'),
  pale: rgb('e6dcc4'),
  cornice: rgb('e6d4b6'),
  parapet: rgb('ddd0ae'),
  tooth: rgb('c3ad84'),
  floor: rgb('d3a78e'),
  joint: rgb('a97f6b'),
  step: rgb('bf9480'),
  riser: rgb('84604f'),
  roof: rgb('54453d'),
  shade: rgb('8d7f66'),
  copper: rgb('a56d59'),
  copperDark: rgb('7e5042'),
  bevel: rgb('b39a76'),
  dark: rgb('38261f'),
  bar: rgb('7a5644'),
  green: rgb('59703a'),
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

const FOOT = -8;
const FLOOR = 5.28;
const TOP = 6.2;
/** Plane of the wall a-b that faces away from `from`. */
function facing(a, b, from) {
  const p = plane(a, b, 1);
  const out = p.n[0] * ((a[0] + b[0]) / 2 - from[0]) + p.n[1] * ((a[1] + b[1]) / 2 - from[1]);
  return out > 0 ? p : plane(a, b, -1);
}
/** Skin between two level rings of equal length. */
function skin(out, slot, r0, y0, r1, y1, color, open = false) {
  const n = r0.length;
  const mid = [0, 1].map((k) => (r0.reduce((s, p) => s + p[k], 0) + r1.reduce((s, p) => s + p[k], 0)) / (2 * n));
  for (let i = 0; i < n - (open ? 1 : 0); i++) {
    const j = (i + 1) % n;
    const p = facing(r0[i], r0[j], mid);
    const lean = (r0[i][0] - r1[i][0] + r0[j][0] - r1[j][0]) * p.n[0] + (r0[i][1] - r1[i][1] + r0[j][1] - r1[j][1]) * p.n[1];
    quad(out, slot, [up(r0[i], y0), up(r0[j], y0), up(r1[j], y1), up(r1[i], y1)], [p.n[0] * (y1 - y0), lean / 2, p.n[1] * (y1 - y0)], color);
  }
}
/** Level ring between an outer and an inner outline. */
function rim(out, slot, a, b, y, color, down = false) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad(out, slot, [up(a[i], y), up(a[j], y), up(b[j], y), up(b[i], y)], [0, down ? -1 : 1, 0], color);
  }
}
const octagon = (cx, cz, a) => chamfer(cx, cz, a, a * (2 - Math.SQRT2));
/** Square of half width `a` with corners cut back by `c`. */
const chamfer = (cx, cz, a, c) =>
  [[a, -a + c], [a, a - c], [a - c, a], [-a + c, a], [-a, a - c], [-a, -a + c], [-a + c, -a], [a - c, -a]].map(([x, z]) => [cx + x, cz + z]);
const circle = (cx, cz, r, n) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n) * 2 * Math.PI;
    return [cx + r * Math.cos(t), cz + r * Math.sin(t)];
  });
/** Turned solid from [y, radius] pairs. */
function turned(out, slot, cx, cz, layers, n, color) {
  for (let i = 0; i + 1 < layers.length; i++) {
    const [[y0, r0], [y1, r1]] = [layers[i], layers[i + 1]];
    skin(out, slot, circle(cx, cz, r0, n), y0, circle(cx, cz, r1, n), y1, color);
  }
  const [y, r] = layers.at(-1);
  lid(out, slot, circle(cx, cz, r, n), y, color);
}
/** Outline of an arched opening as [along, height] from the left springing to the right one. */
const bow = ({ c, w, spring, rise }, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n);
    return [c + (w / 2) * Math.cos(t), spring + rise * Math.sin(t)];
  });
/** Wall with one arched opening, and the reveal back to `back`. */
function archWall(out, slot, p, a0, a1, y0, y1, d, hole, color, back, n = 10) {
  const [l, r] = [hole.c - hole.w / 2, hole.c + hole.w / 2];
  rect(out, slot, p, a0, l, y0, y1, d, color);
  rect(out, slot, p, r, a1, y0, y1, d, color);
  if (hole.base > y0) rect(out, slot, p, l, r, y0, hole.base, d, color);
  const pts = bow(hole, n);
  const n3 = [p.n[0], 0, p.n[1]];
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    quad(out, slot, [p.at(a[0], a[1], d), p.at(b[0], b[1], d), p.at(b[0], y1, d), p.at(a[0], y1, d)], n3, color);
  }
  if (back === undefined) return;
  const path = [[l, hole.base], ...pts, [r, hole.base]];
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01) continue;
    const [u, v] = [b[1] - a[1], a[0] - b[0]];
    quad(out, slot, [p.at(a[0], a[1], d), p.at(b[0], b[1], d), p.at(b[0], b[1], back), p.at(a[0], a[1], back)], [p.u[0] * u, v, p.u[1] * u], color);
  }
  if (hole.base > y0) quad(out, slot, [p.at(l, hole.base, d), p.at(r, hole.base, d), p.at(r, hole.base, back), p.at(l, hole.base, back)], [0, 1, 0], color);
}
/** Arched panel; `fan` adds the radial bars of the timber grilles. */
function archPanel(out, p, hole, d, color, fan = false, n = 10) {
  const pts = bow(hole, n);
  const poly = pts.map(([a, y]) => p.at(a, y, d));
  if (hole.base < hole.spring - 0.01) poly.push(p.at(hole.c + hole.w / 2, hole.base, d), p.at(hole.c - hole.w / 2, hole.base, d));
  const n3 = [p.n[0], 0, p.n[1]];
  out.addConvexPolygon('window', REF, poly, n3, (q) => q, color);
  if (!fan) return;
  const at = (t, k) => [hole.c + (hole.w / 2) * k * Math.cos(t), hole.spring + hole.rise * k * Math.sin(t)];
  const e = d + 0.05;
  for (let i = 1; i < 8; i++) {
    const t = (Math.PI * i) / 8;
    const [a, b] = [at(t, 0.36), at(t, 0.97)];
    const [s, c] = [Math.sin(t) * 0.05, Math.cos(t) * 0.05];
    quad(out, 'window', [p.at(a[0] - s, a[1] + c, e), p.at(b[0] - s, b[1] + c, e), p.at(b[0] + s, b[1] - c, e), p.at(a[0] + s, a[1] - c, e)], n3, C.bar);
  }
  for (const k of [0.36, 0.68])
    for (let i = 0; i < 8; i++) {
      const [t0, t1] = [(Math.PI * i) / 8, (Math.PI * (i + 1)) / 8];
      const q = [at(t0, k), at(t1, k), at(t1, k + 0.06), at(t0, k + 0.06)].map((v) => p.at(v[0], v[1], e + 0.04));
      quad(out, 'window', q, n3, C.bar);
    }
  for (const y of [hole.base + 0.08, hole.spring])
    rect(out, 'window', p, hole.c - hole.w * 0.48, hole.c + hole.w * 0.48, y - 0.06, y + 0.06, e + 0.08, C.bar);
}
/** Row of small teeth below a cornice. */
function teeth(out, p, a0, a1, y0, y1, d) {
  const n = Math.max(1, Math.round((a1 - a0) / 0.95));
  for (let i = 0; i < n; i++) {
    const a = a0 + ((i + 0.5) * (a1 - a0)) / n;
    slab(out, 'wall', p, a - 0.22, a + 0.22, y0, y1, d, d + 0.3, C.tooth, 't');
  }
}
/** Parapet along an open path of outer and inner points. */
function parapet(out, outer, inner, y0, y1, yi, color) {
  const n = outer.length;
  for (let i = 0; i + 1 < n; i++) {
    const p = facing(outer[i], outer[i + 1], inner[i]);
    rect(out, 'trim', p, 0, p.length, y0, y1, 0, color);
    const q = facing(inner[i], inner[i + 1], outer[i]);
    rect(out, 'trim', q, 0, q.length, yi, y1, 0, color);
    quad(out, 'trim', [up(outer[i], y1), up(outer[i + 1], y1), up(inner[i + 1], y1), up(inner[i], y1)], [0, 1, 0], C.cornice);
  }
  for (const [e, f] of [[0, 1], [n - 1, n - 2]]) {
    const p = facing(outer[e], inner[e], outer[f]);
    rect(out, 'trim', p, 0, p.length, y0, y1, 0, color);
  }
}
/** Wall in the plane x = const between a height line and a foot line, both as [z, y]. */
function side(out, slot, x, facingX, top, foot, color) {
  for (let i = 0; i + 1 < top.length; i++) {
    const q = [[x, foot[i][1], foot[i][0]], [x, foot[i + 1][1], foot[i + 1][0]], [x, top[i + 1][1], top[i + 1][0]], [x, top[i][1], top[i][0]]];
    quad(out, slot, q, [facingX, 0, 0], color);
  }
}
/** Two flights with one landing between x0 and x1, running down towards +z. */
function flights(out, x0, x1, z, y, risers, detail) {
  for (const k of [0, 1]) {
    const [za, zb, ya, yb] = k ? [z[2], z[3], y[1], y[2]] : [z[0], z[1], y[0], y[1]];
    if (!detail) {
      quad(out, 'base', [[x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]], [0, zb - za, ya - yb], C.step);
      continue;
    }
    const n = detail > 1 ? risers[k] : 5;
    for (let i = 0; i < n; i++) {
      const zi = za + ((zb - za) * i) / n;
      const zj = za + ((zb - za) * (i + 1)) / n;
      const yi = ya - ((ya - yb) * i) / n;
      const yj = ya - ((ya - yb) * (i + 1)) / n;
      quad(out, 'base', [[x0, yi, zi], [x1, yi, zi], [x1, yj, zi], [x0, yj, zi]], [0, 0, 1], C.riser);
      quad(out, 'base', [[x0, yj, zi], [x1, yj, zi], [x1, yj, zj], [x0, yj, zj]], [0, 1, 0], C.step);
    }
  }
  quad(out, 'base', [[x0, y[1], z[1]], [x1, y[1], z[1]], [x1, y[1], z[2]], [x0, y[1], z[2]]], [0, 1, 0], C.floor);
}
/** Outline of the hall, and the same outline moved outward by `e`. */
const hall = (e) => {
  const right = [[26.6 + e, -51.2 - e], [26.6 + e, 1.9 + e], [22.1 + e, 1.9 + e], [22.1 + e, 8.2 + e], [13 - e, 8.2 + e], [13 - e, 7 + e]];
  return [...right, ...right.map(([x, z]) => [-x, z]).reverse()];
};
const [LEAF, CORNICE, CROWN, ROOF] = [8.2, 16.7, 18.1, 17.35];
function roofline(out, detail) {
  const [w, o, i] = [hall(0), hall(0.9), hall(0.4)];
  const at = (r, k) => r[(k + r.length) % r.length];
  for (let k = 0; k < o.length; k++) {
    // Work from the wall direction so that inward corners keep the right side.
    const [a, b] = [at(w, k), at(w, k + 1)];
    const [x0, z0, x1, z1] = [...at(o, k), ...at(o, k + 1)];
    const n = Math.sign((at(o, k)[0] - a[0]) * (b[1] - a[1]) - (at(o, k)[1] - a[1]) * (b[0] - a[0]));
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const v = [((b[1] - a[1]) / len) * n, 0, (-(b[0] - a[0]) / len) * n];
    quad(out, 'trim', [[x0, CORNICE, z0], [x1, CORNICE, z1], [x1, CROWN, z1], [x0, CROWN, z0]], v, C.cornice);
    const [p, q] = [at(i, k), at(i, k + 1)];
    if (detail) quad(out, 'trim', [up(p, ROOF), up(q, ROOF), up(q, CROWN), up(p, CROWN)], [-v[0], 0, -v[2]], C.deep);
  }
  rim(out, 'trim', o, w, CORNICE, C.deep, true);
  if (detail) rim(out, 'trim', o, i, CROWN, C.cornice);
  lid(out, 'base', detail ? i : o, detail ? ROOF : CROWN, C.roof);
}
/** Long side with six tall niches; the outer leaf stops above head height on slim piers. */
function flank(out, s, detail) {
  const x = 26.6 * s;
  const p = facing([x, -51.2], [x, -1.6], [0, -25]);
  if (!detail) {
    rect(out, 'wall', p, 0, p.length + 3.5, FLOOR, CORNICE, 0, C.wall);
    for (let i = 0; i < 6; i++) archPanel(out, p, { c: 3.6 + 8 * i, w: 5, base: 5.5, spring: 8.6, rise: 2.6 }, 0.06, C.deep, false, 3);
    return;
  }
  const n = detail > 1 ? 12 : 4;
  rect(out, 'wall', p, 0, p.length, FLOOR, 11.9, -0.8, C.pale);
  for (let i = 0; i < 6; i++) {
    const c = 3.6 + 8 * i;
    const [a0, a1] = [i ? c - 4 : 0, i < 5 ? c + 4 : p.length];
    const niche = { c, w: 5.6, base: LEAF, spring: 9, rise: 2.6 };
    archWall(out, 'wall', p, a0, a1, LEAF, CORNICE, 0, niche, C.wall, -0.8, n);
    for (const [u, v] of [[a0, c - 2.8], [c + 2.8, a1]])
      quad(out, 'wall', [p.at(u, LEAF, -0.8), p.at(v, LEAF, -0.8), p.at(v, LEAF, 0), p.at(u, LEAF, 0)], [0, -1, 0], C.deep);
    const door = i === 2 || i === 3;
    const w = door ? { c: c + 0.2, w: 2.7, base: FLOOR + 0.05, spring: 7.9, rise: 1.35 } : { c: c + 0.2, w: 3.4, base: 6.3, spring: 7.6, rise: 1.6 };
    archPanel(out, p, w, -0.74, C.dark, detail > 1 && !door, detail > 1 ? 10 : 4);
    if (detail > 1) {
      if (door) for (const a of [-0.02, 0.4]) rect(out, 'window', p, c + a - 0.05, c + a + 0.05, FLOOR + 0.1, 8.6, -0.7, C.bar);
      rect(out, 'wall', p, a1 - 0.07, a1 + 0.07 * (i < 5), 11.9, CORNICE, 0.05, C.deep);
    }
  }
  for (let i = 0; i <= 6; i++) {
    const a = i ? Math.min(8 * i - 0.4, p.length - 0.7) : 0.6;
    slab(out, 'wall', p, a - 0.6, a + 0.6, FLOOR, LEAF, -0.8, -0.2, C.pale, detail > 1 ? 'bt' : 'btlr');
  }
  // End faces of the leaf.
  for (const [a, d] of [[0, -1], [p.length, 1]]) {
    const q = [p.at(a, LEAF, 0), p.at(a, LEAF, -0.8), p.at(a, CORNICE, -0.8), p.at(a, CORNICE, 0)];
    quad(out, 'wall', q, [p.u[0] * d, 0, p.u[1] * d], C.wall);
    const f = [p.at(a, FLOOR, -0.8), p.at(a, FLOOR, -2), p.at(a, CORNICE, -2), p.at(a, CORNICE, -0.8)];
    if (d < 0) quad(out, 'wall', f, [p.u[0] * d, 0, p.u[1] * d], C.wall);
  }
  if (detail > 1) teeth(out, p, 0.2, p.length, 16.1, CORNICE, 0);
}
/** Corner between the long side and the front pavilion, with the small domed porch. */
function corner(out, s, detail) {
  const heart = [0, -10];
  const x = 26.2 * s;
  const west = facing([x, -1.6], [x, 1.9], heart);
  const front = facing([x, 1.9], [22.1 * s, 1.9], [24 * s, -10]);
  rect(out, 'wall', west, 0, west.length, FLOOR, CORNICE, 0, C.wall);
  rect(out, 'wall', front, 0, front.length, FLOOR, CORNICE, 0, C.wall);
  if (!detail) return;
  const [cx, cz] = [24.3 * s, 4.3];
  const [px, pz] = [26.35 * s, 6.1];
  // Porch: one free pier, a flat roof and two arches.
  const roof = [[26.9 * s, 1.9], [26.9 * s, 6.7], [22.1 * s, 6.7], [22.1 * s, 1.9]];
  lid(out, 'base', roof, 10.4, C.roof);
  lid(out, 'trim', roof, 9.7, C.deep, true);
  const [r1, r2] = [facing(roof[0], roof[1], [cx, cz]), facing(roof[1], roof[2], [cx, cz])];
  for (const r of [r1, r2]) rect(out, 'trim', r, 0, r.length, 9.7, 10.4, 0, C.cornice);
  skin(out, 'wall', chamfer(px, pz, 0.34, 0.1), FLOOR, chamfer(px, pz, 0.34, 0.1), 9.7, C.pale);
  if (detail) {
    const n = detail > 1 ? 10 : 3;
    const a = facing([26.55 * s, 1.9], [26.55 * s, 5.8], [cx, cz]);
    const b = facing([26 * s, 6.3], [22.1 * s, 6.3], [cx, cz]);
    for (const q of [a, b]) {
      const hole = { c: q.length / 2, w: q.length - 0.3, base: 7.6, spring: 7.6, rise: 1.75 };
      archWall(out, 'wall', q, 0, q.length, 7.6, 9.7, 0, hole, C.pale, -0.4, n);
      if (detail < 2) continue;
      const back = facing(q === a ? [26.15 * s, 1.9] : [26 * s, 5.9], q === a ? [26.15 * s, 5.8] : [22.1 * s, 5.9], q === a ? [40 * s, 4] : [cx, 20]);
      archWall(out, 'wall', back, 0, back.length, 7.6, 9.7, 0, hole, C.pale, undefined, n);
    }
    archPanel(out, front, { c: 2.1, w: 2, base: FLOOR + 0.05, spring: 7.6, rise: 1 }, 0.06, C.dark, false, n);
    archPanel(out, front, { c: 2.05, w: 2.9, base: 11.2, spring: 12.2, rise: 1.5 }, 0.06, C.dark, detail > 1, n);
    for (const y of [6.4, 11.5]) for (const c of [1.15, 2.35]) archPanel(out, west, { c, w: 0.85, base: y, spring: y + 1.5, rise: 0.5 }, 0.06, C.dark, false, 5);
  }
  turned(out, 'trim', cx, cz, [[10.4, 1.95], [10.85, 1.95]], detail > 1 ? 20 : 6, C.cornice);
  dome(out, cx, cz, 10.85, 1.72, 1.6, detail, 1.2);
  if (detail > 1) teeth(out, front, 0.2, front.length, 16.1, CORNICE, 0);
}
function dome(out, cx, cz, y, r, rise, detail, finial) {
  const big = r > 6;
  const [n, m] = [[big ? 10 : 6, big ? 3 : 2], [big ? 18 : r > 3 ? 14 : 8, big ? 5 : r > 3 ? 4 : 2], [big ? 40 : 28, big ? 12 : 8]][detail];
  const layers = Array.from({ length: m + 1 }, (_, i) => {
    const t = (Math.PI / 2) * (i / m) * 0.97;
    return [y + rise * Math.sin(t), r * Math.cos(t)];
  });
  turned(out, 'dome', cx, cz, layers, n, C.copper);
  if (!detail) return;
  // Mast with three balls below a crescent tip.
  const f = finial;
  const h = y + rise - 0.03;
  const mast = detail > 1 ? [[0, 0.06], [0.12, 0.05], [0.24, 0.13], [0.36, 0.05], [0.44, 0.11], [0.54, 0.04], [0.62, 0.08], [0.7, 0.03], [0.86, 0.07], [1, 0.015]] : [[0, 0.1], [1, 0.02]];
  turned(out, 'dome', cx, cz, mast.map(([a, b]) => [h + a * f, Math.max(0.03, b * f)]), 6, C.copperDark);
}
/** Eight-sided drum in three bands under a dome. */
function domed(out, cx, cz, big, detail) {
  const [a, y] = big ? [9.3, [17.3, 18.2, 20, 20.7]] : [4.6, [17.3, 18.25, 19.3, 19.65]];
  if (!detail) {
    skin(out, 'wall', octagon(cx, cz, a), y[0], octagon(cx, cz, a), y[3], C.wall);
    dome(out, cx, cz, y[3], a * 1.03, big ? 8.25 : 3.75, 0, 0);
    return;
  }
  const waist = detail > 1 ? a - 0.35 : a;
  skin(out, 'trim', octagon(cx, cz, a), y[0], octagon(cx, cz, a), y[1], C.cornice);
  if (detail > 1) rim(out, 'trim', octagon(cx, cz, a), octagon(cx, cz, waist), y[1], C.cornice);
  skin(out, 'wall', octagon(cx, cz, waist), y[1], octagon(cx, cz, waist), y[2], C.wall);
  if (detail > 1) rim(out, 'trim', octagon(cx, cz, a), octagon(cx, cz, waist), y[2], C.deep, true);
  skin(out, 'trim', octagon(cx, cz, a), y[2], octagon(cx, cz, a), y[3], C.cornice);
  lid(out, 'trim', octagon(cx, cz, a), y[3], C.cornice);
  if (detail > 1) {
    const ring = octagon(cx, cz, waist);
    for (let i = 0; i < 8; i++) {
      const p = facing(ring[i], ring[(i + 1) % 8], [cx, cz]);
      for (const e of big ? [-0.75, 0.75] : [0])
        archPanel(out, p, { c: p.length / 2 + e, w: big ? 0.9 : 0.75, base: y[1] + 0.15, spring: y[2] - (big ? 0.75 : 0.5), rise: big ? 0.45 : 0.35 }, 0.06, C.dark, false, 6);
    }
  }
  dome(out, cx, cz, y[3], big ? 9.15 : 4.45, big ? 8.25 : 3.75, detail, big ? 2.8 : 1.9);
}
/** Front pavilion: tall niche with a fan window over a low grille. */
function pavilion(out, s, detail) {
  const [x0, x1] = [22.1 * s, 13 * s];
  const heart = [17.5 * s, 0];
  const outer = facing([x0, 1.9], [x0, 8.2], heart);
  const inner = facing([x1, 1], [x1, 8.2], heart);
  rect(out, 'wall', outer, 0, outer.length, FLOOR, CORNICE, 0, C.wall);
  rect(out, 'wall', inner, 0, inner.length, FLOOR, CORNICE, 0, C.wall);
  const p = facing([x0, 8.2], [x1, 8.2], heart);
  const L = p.length;
  if (!detail) {
    rect(out, 'wall', p, 0, L, FLOOR, CORNICE, 0, C.wall);
    archPanel(out, p, { c: L / 2, w: 4.4, base: 8.4, spring: 9.4, rise: 2.2 }, 0.06, C.dark, false, 4);
    return;
  }
  const n = detail > 1 ? 14 : 6;
  const niche = { c: L / 2, w: 6, base: 7.7, spring: 9.3, rise: 3 };
  archWall(out, 'wall', p, 0, L, 7.7, CORNICE, 0, niche, C.wall, -0.8, n);
  rect(out, 'wall', p, 0, L, FLOOR, 12.5, -0.8, C.pale);
  for (const [a, b] of [[0, L / 2 - 3], [L / 2 + 3, L]]) {
    slab(out, 'wall', p, a ? a + 0.35 : a, a ? b : b - 0.35, FLOOR, 7.35, -0.8, -0.25, C.pale, 'bt');
    slab(out, 'wall', p, a, b, 7.35, 7.7, -0.8, 0, C.wall, 't');
  }
  archPanel(out, p, { c: L / 2, w: 4.2, base: 8.5, spring: 9.4, rise: 2.1 }, -0.74, C.dark, detail > 1, n);
  rect(out, 'window', p, L / 2 - 2, L / 2 + 2, 5.65, 7, -0.74, C.dark);
  if (detail < 2) return;
  for (let i = 0; i <= 8; i++) rect(out, 'window', p, L / 2 - 2 + i * 0.5 - 0.05, L / 2 - 2 + i * 0.5 + 0.05, 5.65, 7, -0.69, C.bar);
  for (const y of [5.65, 6.33, 7]) rect(out, 'window', p, L / 2 - 2.05, L / 2 + 2.05, y - 0.06, y + 0.06, -0.65, C.bar);
  rect(out, 'wall', p, L / 2 - 0.07, L / 2 + 0.07, 12.35, CORNICE, 0.05, C.deep);
  teeth(out, p, 0.1, L - 0.1, 16.1, CORNICE, 0);
  teeth(out, outer, 0.2, outer.length, 16.1, CORNICE, 0);
}
/** Entrance between the pavilions: open porch below, two fan windows and the inscription above. */
function entrance(out, detail) {
  const p = plane([-8.95, 7], [8.95, 7], -1);
  const L = p.length;
  const LOW = 9.7;
  rect(out, 'wall', p, 0, L, LOW, CORNICE, 0, C.wall);
  for (const s of [-1, 1]) {
    const flankWall = facing([8.95 * s, 2.6], [8.95 * s, 7], [0, 5]);
    rect(out, 'wall', flankWall, 0, flankWall.length, LOW, CORNICE, 0, C.deep);
    const back = plane([8.95 * s, 2.6], [13 * s, 2.6], -s);
    rect(out, 'wall', back, 0, back.length, LOW, CORNICE, 0, C.deep);
    if (!detail) continue;
    // Low wall that closes the side bay, and the outer pier.
    const low = plane([8.95 * s, 6.9], [13 * s, 6.9], -s);
    slab(out, 'wall', low, 0, low.length, FLOOR, 6.2, -0.4, 0, C.parapet, 'blr');
    const behind = plane([8.95 * s, 6.5], [13 * s, 6.5], s);
    rect(out, 'wall', behind, 0, behind.length, FLOOR, 6.2, 0, C.parapet);
    const pier = plane(s < 0 ? [-8.95, 7] : [8.05, 7], s < 0 ? [-8.05, 7] : [8.95, 7], -1);
    slab(out, 'wall', pier, 0, 0.9, FLOOR, LOW, -0.8, 0, C.pale, 'bt');
    const rear = plane(s < 0 ? [-8.95, 6.2] : [8.05, 6.2], s < 0 ? [-8.05, 6.2] : [8.95, 6.2], 1);
    rect(out, 'wall', rear, 0, 0.9, FLOOR, LOW, 0, C.pale);
    if (detail) slab(out, 'wall', pier, 0, 0.9, LOW, CORNICE, 0, 0.12, C.pale, 't');
  }
  // Porch room.
  const room = plane([-13, 1], [13, 1], -1);
  rect(out, 'wall', room, 0, 26, FLOOR, LOW, 0, C.shade);
  for (const [x0, x1, z0, z1] of [[-13, 13, 1, 2.6], [-8.95, 8.95, 2.6, 7]])
    quad(out, 'wall', [[x0, LOW, z0], [x1, LOW, z0], [x1, LOW, z1], [x0, LOW, z1]], [0, -1, 0], C.shade);
  if (detail) for (const c of [4.5, 13, 21.5]) archPanel(out, room, { c, w: 2.6, base: FLOOR + 0.05, spring: 7.8, rise: 1.2 }, 0.06, C.dark, false, 6);
  const mid = plane([-0.7, 7], [0.7, 7], -1);
  slab(out, 'wall', mid, 0, 1.4, FLOOR, LOW, -0.8, 0, C.pale, 'bt');
  rect(out, 'wall', plane([-0.7, 6.2], [0.7, 6.2], 1), 0, 1.4, FLOOR, LOW, 0, C.pale);
  const n = detail > 1 ? 12 : detail ? 6 : 4;
  for (const c of [L / 2 - 4.6, L / 2 + 4.6]) {
    const hole = { c, w: 4.2, base: 11.75, spring: 12.6, rise: 2.1 };
    if (detail > 1) archWall(out, 'trim', p, c - 2.4, c + 2.4, 11.6, 15.05, 0.1, { ...hole, w: 4.3, rise: 2.15 }, C.wall, 0.02, n);
    archPanel(out, p, hole, 0.05, C.dark, detail > 1, n);
  }
  if (!detail) return;
  slab(out, 'wall', mid, 0.25, 1.15, LOW, CORNICE, 0, 0.14, C.pale, 't');
  // Projecting inscription band.
  slab(out, 'trim', p, L / 2 - 6.9, L / 2 + 6.9, 10.15, 11.4, 0, 0.55, C.parapet);
  if (detail < 2) return;
  for (let i = 0; i < 26; i++) {
    const a = L / 2 - 6.4 + i * 0.5;
    const h = [0.5, 0.75, 0.4, 0.62][i % 4];
    rect(out, 'trim', p, a, a + 0.12, 10.5, 10.5 + h, 0.6, C.tooth);
    if (i % 3) rect(out, 'trim', p, a + 0.12, a + 0.42, 10.5 + (i % 4) * 0.12, 10.6 + (i % 4) * 0.12, 0.6, C.tooth);
  }
  teeth(out, p, 0.9, L / 2 - 0.5, 16.1, CORNICE, 0);
  teeth(out, p, L / 2 + 0.5, L - 0.9, 16.1, CORNICE, 0);
}
/** Back of the hall with the block that the map shows on the north side. */
function rear(out, detail) {
  const p = facing([-26.6, -51.2], [26.6, -51.2], [0, 0]);
  rect(out, 'wall', p, 0, p.length, FLOOR, CORNICE, 0, C.wall);
  const b = [[-9.2, -51.2], [-9.2, -59.5], [9.2, -59.5], [9.2, -51.2]];
  for (let i = 0; i < 3; i++) {
    const q = facing(b[i], b[i + 1], [0, -53]);
    rect(out, 'wall', q, 0, q.length, FOOT, 14, 0, C.wall);
    slab(out, 'trim', q, i === 1 ? -0.4 : 0, q.length + (i === 1 ? 0.4 : 0), 13.4, 14.4, 0, 0.4, C.cornice, detail ? '' : 'lrb');
  }
  lid(out, 'base', b, 14.4, C.roof);
  if (detail) for (const c of [6, 14, 39.2, 47.2]) archPanel(out, p, { c, w: 3.4, base: 6.3, spring: 8, rise: 1.7 }, 0.06, C.dark, detail > 1, detail > 1 ? 10 : 4);
}
const W = 21.9;
const Z = { walk: 15, front: 50.8, north: -52.9 };
function podium(out, detail) {
  lid(out, 'base', [[-28.6, -52.4], [28.6, -52.4], [28.6, Z.walk], [21.4, Z.walk], [21.4, 50.3], [-21.4, 50.3], [-21.4, Z.walk], [-28.6, Z.walk]], FLOOR, C.floor);
  for (const s of [-1, 1]) {
    const X = (x) => x * s;
    // Walkway round the hall on free columns.
    const o = [[X(9.2), Z.north], [X(29.1), Z.north], [X(29.1), Z.walk]];
    const i = [[X(9.2), -52.4], [X(28.6), -52.4], [X(28.6), Z.walk]];
    parapet(out, o, i, 4.7, TOP, FLOOR, C.parapet);
    quad(out, 'base', [[X(29.1), 4.7, Z.north], [X(25.6), 4.7, Z.north], [X(25.6), 4.7, Z.walk], [X(29.1), 4.7, Z.walk]], [0, -1, 0], C.shade);
    quad(out, 'base', [[X(25.6), 4.7, Z.north], [X(9.2), 4.7, Z.north], [X(9.2), 4.7, -51.2], [X(25.6), 4.7, -51.2]], [0, -1, 0], C.shade);
    const lower = facing([X(25.6), -51.2], [X(25.6), Z.walk], [0, 0]);
    rect(out, 'wall', lower, 0, lower.length, FOOT, 4.7, 0, C.deep);
    const north = facing([X(25.6), -51.2], [X(9.2), -51.2], [0, 0]);
    rect(out, 'wall', north, 0, north.length, FOOT, 4.7, 0, C.deep);
    const under = plane([X(25.6), Z.walk], [X(W), Z.walk], s);
    rect(out, 'wall', under, 0, under.length, FOOT, FLOOR, 0, C.deep);
    // Closes the stair body towards the open space under the walkway.
    const heel = facing([X(25.6), Z.walk], [X(28.5), Z.walk], [X(27), 20]);
    rect(out, 'wall', heel, 0, heel.length, FOOT, 4.7, 0, C.shade);
    const sill = plane([X(29.1), Z.walk], [X(25.6), Z.walk], s);
    rect(out, 'wall', sill, 0, sill.length, 4.7, FLOOR, 0, C.deep);
    if (detail)
      for (let k = 0; k < 9; k++) {
        const z = -51.6 + 8 * k;
        const c = (a) => (detail > 1 ? chamfer(X(28.2), z, a, a * 0.3) : chamfer(X(28.2), z, a, 0).filter((_, i) => i % 2));
        skin(out, 'wall', c(0.42), FOOT, c(0.42), detail > 1 ? 4 : 4.7, C.pale);
        if (detail > 1) skin(out, 'wall', c(0.42), 4, c(0.75), 4.7, C.pale);
        if (detail > 1 && k && k < 8) {
          const post = facing([X(29.1), z - 0.4], [X(29.1), z + 0.4], [0, 0]);
          slab(out, 'trim', post, 0, 0.8, 5.1, 6.32, -0.58, 0.08, C.cornice);
          if (k < 8) archPanel(out, lower, { c: 8 * k - 4, w: 2.6, base: 1, spring: 2.6, rise: 1.2 }, 0.06, C.dark, false, 6);
        }
      }
    // Terrace side.
    parapet(out, [[X(W), Z.walk], [X(W), Z.front], [X(7.4), Z.front]], [[X(21.4), Z.walk], [X(21.4), 50.3], [X(7.4), 50.3]], 5, TOP, FLOOR, C.parapet);
    terraceSide(out, s, detail);
    sideStair(out, s, detail);
  }
  if (detail > 1) {
    // Joints of the paved terrace.
    for (const x of [-12.6, -4.2, 4.2, 12.6]) quad(out, 'base', [[x - 0.09, 5.32, 9.3], [x + 0.09, 5.32, 9.3], [x + 0.09, 5.32, 50.2], [x - 0.09, 5.32, 50.2]], [0, 1, 0], C.joint);
    for (const z of [16.6, 25, 33.4, 41.8]) quad(out, 'base', [[-21.3, 5.36, z - 0.09], [21.3, 5.36, z - 0.09], [21.3, 5.36, z + 0.09], [-21.3, 5.36, z + 0.09]], [0, 1, 0], C.joint);
  }
}
/** Lower storey below the terrace: arched windows, a corner loggia and one framed door. */
function terraceSide(out, s, detail) {
  const heart = [0, 30];
  const x = W * s;
  const p = facing([x, Z.walk], [x, Z.front], heart);
  const f = facing([x, Z.front], [7.4 * s, Z.front], heart);
  const n = detail > 1 ? 12 : 4;
  const bays = [[9.3, 17.7], [17.7, 26.1]];
  const [l0, l1] = [26.4, 34.6];
  if (!detail) {
    rect(out, 'wall', p, 0, p.length, FOOT, 5, 0, C.pale);
    rect(out, 'wall', f, 0, f.length, FOOT, 5, 0, C.pale);
    for (const [a, b] of [...bays, [l0, l1]]) archPanel(out, p, { c: (a + b) / 2, w: 4, base: 1, spring: 2.3, rise: 2 }, 0.06, C.dark, false, 3);
    return;
  }
  rect(out, 'wall', p, 0, l0, FOOT, 5, 0, C.pale);
  rect(out, 'wall', p, l1, p.length, FOOT, 5, 0, C.pale);
  rect(out, 'wall', p, l0, l1, FOOT, 0.1, 0, C.pale);
  rect(out, 'wall', p, l0, l1, 4.55, 5, 0, C.pale);
  for (const [a, b] of bays) {
    const c = (a + b) / 2;
    const hole = { c, w: 4.1, base: 1.35, spring: 2.2, rise: 2 };
    archWall(out, 'wall', p, c - 2.9, c + 2.9, 0.6, 4.8, 0.16, { ...hole, w: 4.4, rise: 2.15 }, C.parapet, 0.02, n);
    archPanel(out, p, hole, 0.06, C.dark, detail > 1, n);
  }
  for (const a of [9.1, 17.7, 26.1]) slab(out, 'wall', p, a - 0.28, a + 0.28, FOOT, 5, 0, 0.25, C.wall, 'bt');
  // Loggia behind the corner.
  const D = 3.6;
  rect(out, 'wall', p, l0, l1, 0.1, 4.55, -D, C.pale);
  quad(out, 'base', [p.at(l0, 0.1, 0), p.at(l1, 0.1, 0), p.at(l1, 0.1, -D), p.at(l0, 0.1, -D)], [0, 1, 0], C.floor);
  quad(out, 'wall', [p.at(l0, 4.55, 0), p.at(l1, 4.55, 0), p.at(l1, 4.55, -D), p.at(l0, 4.55, -D)], [0, -1, 0], C.shade);
  for (const [a, d] of [[l0, 1], [l1, -1]]) quad(out, 'wall', [p.at(a, 0.1, 0), p.at(a, 0.1, -D), p.at(a, 4.55, -D), p.at(a, 4.55, 0)], [p.u[0] * d, 0, p.u[1] * d], C.pale);
  archPanel(out, p, { c: l0 + 2, w: 2.2, base: 0.15, spring: 2.6, rise: 1.2 }, -D + 0.06, C.dark, false, n);
  rect(out, 'window', p, l1 - 3.4, l1 - 0.6, 2.1, 3.6, -D + 0.06, C.dark);
  for (const [a, b] of [[l0 + 0.1, l0 + 4], [l0 + 4.4, l1 - 0.1]]) slab(out, 'wall', p, a, b, 0.05, 0.95, -0.6, -0.05, C.parapet, 'b');
  for (const [a, b] of [[l0 + 0.1, l0 + 4], [l0 + 4.4, l1 - 0.1]]) {
    const q = [p.at(a, 0.1, -0.6), p.at(b, 0.1, -0.6), p.at(b, 0.95, -0.6), p.at(a, 0.95, -0.6)];
    quad(out, 'wall', q, [-p.n[0], 0, -p.n[1]], C.parapet);
  }
  // Front wall with the framed door.
  rect(out, 'wall', f, 0, f.length, FOOT, 5, 0, C.pale);
  const door = { c: 8.4, w: 3.5, base: 0.05, spring: 2.2, rise: 1.75 };
  archWall(out, 'wall', f, 5.6, 11.2, 0.05, 4.75, 0.3, { ...door, w: 4, rise: 2 }, C.parapet, 0.02, n);
  for (const [a, d] of [[5.6, -1], [11.2, 1]]) quad(out, 'wall', [f.at(a, FOOT, 0), f.at(a, FOOT, 0.3), f.at(a, 4.75, 0.3), f.at(a, 4.75, 0)], [f.u[0] * d, 0, f.u[1] * d], C.parapet);
  quad(out, 'wall', [f.at(5.6, 4.75, 0), f.at(11.2, 4.75, 0), f.at(11.2, 4.75, 0.3), f.at(5.6, 4.75, 0.3)], [0, 1, 0], C.parapet);
  rect(out, 'wall', f, 5.6, 11.2, FOOT, 0.05, 0.3, C.parapet);
  archPanel(out, f, door, 0.08, C.dark, detail > 1, n);
  if (detail > 1) for (const e of [-1.2, -0.6, 0, 0.6, 1.2]) rect(out, 'window', f, 8.4 + e - 0.05, 8.4 + e + 0.05, 0.1, 2.2, 0.13, C.bar);
  slab(out, 'wall', f, 3.6, 4.2, FOOT, 5, 0, 0.3, C.wall, 'bt');
  // Corner column that opens into an eight-sided planter.
  const o = (a) => octagon(x, Z.front, a);
  skin(out, 'wall', o(0.75), FOOT, o(0.75), 3.9, C.pale);
  skin(out, 'trim', o(0.75), 3.9, o(1.35), 4.4, C.parapet);
  skin(out, 'trim', o(1.35), 4.4, o(1.45), 6.45, C.parapet);
  rim(out, 'trim', o(1.45), o(1.2), 6.45, C.cornice);
  lid(out, 'dome', o(1.2), 6.5, C.green);
}
/** Stair from the walkway down along the terrace. */
function sideStair(out, s, detail) {
  const z = [Z.walk, 21, 22.2, 27.1];
  const y = [FLOOR, 2.9, 0];
  const [a, b] = [22 * s, 28.6 * s];
  flights(out, Math.min(a, b), Math.max(a, b), z, y, [15, 17], detail);
  const top = [[z[0], TOP], [z[1], 3.85], [z[2], 3.85], [z[3], 0.95]];
  const low = [[z[0], 4.7], [z[1], 2.4], [z[2], 2.4], [z[3], -0.35]];
  const foot = top.map(([q]) => [q, FOOT]);
  const X = 29.1 * s;
  side(out, 'trim', X, s, top, low, C.parapet);
  side(out, 'trim', 28.6 * s, -s, top, [[z[0], FLOOR - 0.2], [z[1], 2.7], [z[2], 2.7], [z[3], -0.2]], C.parapet);
  for (let i = 0; i < 3; i++) {
    const [p, q] = [top[i], top[i + 1]];
    quad(out, 'trim', [[X, p[1], p[0]], [28.6 * s, p[1], p[0]], [28.6 * s, q[1], q[0]], [X, q[1], q[0]]], [0, q[0] - p[0], p[1] - q[1]], C.cornice);
    const [u, v] = [low[i], low[i + 1]];
    if (detail) quad(out, 'trim', [[X, u[1], u[0]], [28.5 * s, u[1], u[0]], [28.5 * s, v[1], v[0]], [X, v[1], v[0]]], [0, u[0] - v[0], v[1] - u[1]], C.shade);
  }
  side(out, 'base', 28.5 * s, s, low, foot, C.shade);
  const end = plane([X, z[3]], [28.6 * s, z[3]], s);
  rect(out, 'trim', end, 0, 0.5, -0.35, 0.95, 0, C.parapet);
  const toe = plane([28.6 * s, z[3]], [21.9 * s, z[3]], s);
  rect(out, 'base', toe, 0, toe.length, FOOT, 0, 0, C.shade);
  if (detail) rect(out, 'base', end, 0.5, 0.6, FOOT, -0.35, -0.02, C.shade);
}
/** Copper-colored arch over the ceremonial stair. */
function archway(out, detail) {
  const n = [7, 11, 32][detail];
  const spring = 6;
  const path = [[1, FOOT, 0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos((Math.PI * i) / n), spring, Math.sin((Math.PI * i) / n)]), [-1, FOOT, 0]];
  const full = [[8.35, 50.9], [8.7, 51.9], [8.85, 53.4], [8.7, 54.9], [8.35, 55.9], [7.85, 55.9], [7.45, 54.9], [7.45, 51.9], [7.85, 50.9]];
  const hue = [C.copper, C.copper, C.copper, C.copper, C.pale, C.bevel, C.pale, C.bevel, C.pale];
  const lean = [[8.6, 50.9], [8.6, 55.9], [7.45, 55.9], [7.45, 50.9]];
  const loop = detail ? full : lean;
  const tint = detail ? hue : [C.copper, C.pale, C.pale, C.pale];
  const at = ([c, y, e], [r, z]) => [r * c, y + r * e, z];
  for (let i = 0; i + 1 < path.length; i++)
    for (let k = 0; k < loop.length; k++) {
      const [a, b] = [loop[k], loop[(k + 1) % loop.length]];
      const [p, q] = [path[i], path[i + 1]];
      // Outward normal of the section edge, turned with the arch.
      const v = [b[1] - a[1], a[0] - b[0]];
      const m = normalize([p[0] + q[0], p[2] + q[2], 0]);
      const slot = tint[k] === C.copper ? 'dome' : 'trim';
      quad(out, slot, [at(p, a), at(q, a), at(q, b), at(p, b)], [v[0] * m[0], v[0] * m[1], v[1]], tint[k]);
    }
  if (detail > 1) {
    // Small service door in each leg.
    for (const s of [-1, 1]) {
      const p = facing([8.92 * s, 52.7], [8.92 * s, 54.1], [0, 53]);
      rect(out, 'trim', p, -0.15, 1.55, 0, 2.5, 0, C.pale);
      rect(out, 'window', p, 0, 1.4, 0.05, 2.3, 0.05, C.dark);
      for (const [a, b] of [[-0.15, 0], [1.55, 1.4]]) quad(out, 'trim', [p.at(a, 0, 0), p.at(a, 0, -0.35), p.at(a, 2.5, -0.35), p.at(a, 2.5, 0)], [p.u[0] * (a < b ? -1 : 1), 0, p.u[1] * (a < b ? -1 : 1)], C.pale);
      quad(out, 'trim', [p.at(-0.15, 2.5, 0), p.at(1.55, 2.5, 0), p.at(1.55, 2.5, -0.35), p.at(-0.15, 2.5, -0.35)], [0, 1, 0], C.pale);
    }
  }
}
function ceremonialStair(out, detail) {
  const z = [50.3, 56.1, 57.3, 62.2];
  const y = [FLOOR, 2.9, 0];
  flights(out, -6.9, 6.9, z, y, [14, 17], detail);
  const top = [[z[0], TOP], [z[1], 3.85], [z[2], 3.75], [z[3], 0.9]];
  const foot = top.map(([q]) => [q, FOOT]);
  for (const s of [-1, 1]) {
    side(out, 'wall', 7.4 * s, s, top, foot, C.pale);
    side(out, 'wall', 6.9 * s, -s, top, [[z[0], FLOOR - 0.2], [z[1], 2.7], [z[2], 2.7], [z[3], -0.2]], C.pale);
    for (let i = 0; i < 3; i++) {
      const [p, q] = [top[i], top[i + 1]];
      quad(out, 'trim', [[7.4 * s, p[1], p[0]], [6.9 * s, p[1], p[0]], [6.9 * s, q[1], q[0]], [7.4 * s, q[1], q[0]]], [0, q[0] - p[0], p[1] - q[1]], C.cornice);
    }
    const end = plane([7.4 * s, z[3]], [6.9 * s, z[3]], s);
    rect(out, 'wall', end, 0, 0.5, FOOT, 0.9, 0, C.pale);
    const head = plane([7.4 * s, z[0]], [6.9 * s, z[0]], -s);
    rect(out, 'wall', head, 0, 0.5, FLOOR, TOP, 0, C.pale);
  }
  const toe = plane([-6.9, z[3]], [6.9, z[3]], -1);
  rect(out, 'base', toe, 0, toe.length, FOOT, 0, 0, C.shade);
  if (!detail) return;
  // Sloping planter in three beds down the middle of the lower flight.
  const line = (q) => 3.45 - ((q - 57.3) / 5) * 2.85;
  const [q0, q1] = [57.3, 62.3];
  for (const s of [-1, 1]) {
    side(out, 'wall', 2.45 * s, s, [[q0, line(q0)], [q1, line(q1)]], [[q0, 2.8], [q1, -0.1]], C.parapet);
    quad(out, 'trim', [[2.45 * s, line(q0), q0], [2.2 * s, line(q0), q0], [2.2 * s, line(q1), q1], [2.45 * s, line(q1), q1]], [0, 5, 2.85], C.pale);
  }
  rect(out, 'wall', plane([-2.45, q0], [2.45, q0], 1), 0, 4.9, 2.85, line(q0), 0, C.parapet);
  rect(out, 'wall', plane([-2.2, q0 + 0.03], [2.2, q0 + 0.03], -1), 0, 4.4, 2.2, line(q0), 0, C.step);
  rect(out, 'wall', plane([-2.45, q1], [2.45, q1], -1), 0, 4.9, FOOT, line(q1), 0, C.parapet);
  // Three level beds, each behind its own riser.
  for (const [k, zb] of [57.3, 58.97, 60.64].entries()) {
    const zf = zb + 1.67;
    const h = line(zf) - 0.05;
    quad(out, 'dome', [[-2.2, h - 0.12, zb], [2.2, h - 0.12, zb], [2.2, h - 0.12, zf - 0.2], [-2.2, h - 0.12, zf - 0.2]], [0, 1, 0], C.green);
    const riser = plane([-2.2, zf - 0.02 * (k + 1)], [2.2, zf - 0.02 * (k + 1)], -1);
    rect(out, 'wall', riser, 0, 4.4, line(zf + 1.67 * (k < 2)) - 0.3, h, 0, C.step);
    quad(out, 'trim', [[-2.2, h, zf - 0.2], [2.2, h, zf - 0.2], [2.2, h, zf - 0.03], [-2.2, h, zf - 0.03]], [0, 1, 0], C.pale);
    if (detail > 1) for (const s of [-1, 1]) side(out, 'wall', 2.2 * s, -s, [[zb, line(zb)], [zf, line(zf)]], [[zb, h - 0.12], [zf, h - 0.12]], C.step);
  }
}
const M = [41, 15.1];
function minaret(out, detail) {
  const c = (a, e = a * 0.35) => chamfer(M[0], M[1], a, e);
  const shaft = c(3.1, 1.1);
  skin(out, 'wall', shaft, FOOT, shaft, 23.2, C.pale);
  skin(out, 'wall', shaft, detail ? 26.9 : 28, shaft, 45.25, C.pale);
  for (const [y, h] of [[23.2, 2.9], [45.25, 3.4]]) {
    const [y1, y2] = [y + 0.9, y + h];
    if (detail) {
      skin(out, 'wall', shaft, y, c(3.65), y1, C.wall);
      skin(out, 'wall', c(3.65), y1, c(3.7), y2, C.wall);
    } else skin(out, 'wall', shaft, y, c(4.45), y2, C.wall);
    const Y = y2 + 1.95;
    if (detail) rim(out, 'trim', c(4.45), c(3.7), y2, C.deep, true);
    skin(out, 'trim', c(4.45), y2, c(4.5), Y, C.cornice);
    if (detail) {
      rim(out, 'trim', c(4.5), c(4.15), Y, C.cornice);
      const w = c(4.15);
      for (let i = 0; i < 8; i++) {
        const p = facing(w[i], w[(i + 1) % 8], M);
        const q = [up(w[i], y2 + 0.8), up(w[(i + 1) % 8], y2 + 0.8), up(w[(i + 1) % 8], Y), up(w[i], Y)];
        quad(out, 'trim', q, [-p.n[0], 0, -p.n[1]], C.cornice);
      }
      lid(out, 'base', w, y2 + 0.8, C.floor);
    } else lid(out, 'trim', c(4.5), Y, C.cornice);
    if (detail > 1) {
      const r = c(3.68);
      for (let i = 0; i < 8; i++) {
        const p = facing(r[i], r[(i + 1) % 8], M);
        teeth(out, p, 0.1, p.length - 0.1, y2 - 0.45, y2, 0);
      }
    }
  }
  // Cap: windowed lantern, wide eave, copper roof and bulb.
  const cap = c(3);
  skin(out, 'wall', cap, detail ? 49.4 : 50.55, cap, 53.1, C.pale);
  rim(out, 'trim', c(4), cap, 53.1, C.deep, true);
  skin(out, 'trim', c(4), 53.1, c(4), 53.75, C.cornice);
  const n = [6, 8, 20][detail];
  skin(out, 'dome', c(4), 53.75, c(1.75, 0.95), 55.45, C.copper);
  lid(out, 'dome', c(1.75, 0.95), 55.45, C.copper);
  const bulb = detail ? [[55.4, 1.7], [56.2, 1.83], [57.4, 2], [58.3, 1.88], [59, 1.45], [59.5, 0.8], [59.75, 0.2]] : [[55.4, 1.7], [57.6, 2], [59.75, 0.2]];
  turned(out, 'dome', M[0], M[1], bulb, n, C.copper);
  const tip = detail > 1 ? [[59.7, 0.16], [60.1, 0.14], [60.35, 0.34], [60.65, 0.13], [60.85, 0.28], [61.1, 0.1], [61.35, 0.22], [61.6, 0.07], [62, 0.18], [62.4, 0.04]] : [[59.7, 0.2], [62.4, 0.05]];
  turned(out, 'dome', M[0], M[1], tip, detail > 1 ? 8 : 4, C.copperDark);
  if (detail)
    for (const [i, j] of [[0, 1], [2, 3], [4, 5], [6, 7]]) {
      const p = facing(shaft[i], shaft[j], M);
      const m = p.length / 2;
      for (const [y0, y1] of [[0, 23.2], [26.95, 45.25]]) rect(out, 'wall', p, m - 0.85, m + 0.85, y0, y1, 0.04, C.wall);
      if (detail < 2) continue;
      const west = i === 4;
      const rows = i % 4 ? [2.2, 7.8, 17, 27.6, 32.6, 38] : [west ? 11 : 5, 16, 20.5, 31, 36.2, 41.4];
      for (const y of rows) archPanel(out, p, { c: m, w: 0.8, base: y, spring: y + 1.05, rise: 0.4 }, 0.09, C.dark, false, 6);
      const l = facing(cap[i], cap[j], M);
      archPanel(out, l, { c: l.length / 2, w: 1, base: 50.9, spring: 51.9, rise: 0.5 }, 0.06, C.dark, false, 6);
    }
  if (!detail) return;
  // Bridge from the walkway to the minaret door, with a half-round hood.
  const [x0, x1, z0, z1] = [29.1, 37.9, 13.4, 16.6];
  quad(out, 'base', [[x0, FLOOR, z0], [x1, FLOOR, z0], [x1, FLOOR, z1], [x0, FLOOR, z1]], [0, 1, 0], C.floor);
  quad(out, 'base', [[x0, 4.7, z0], [x1, 4.7, z0], [x1, 4.7, z1], [x0, 4.7, z1]], [0, -1, 0], C.shade);
  for (const [z, d] of [[z0, -1], [z1, 1]]) {
    parapet(out, [[x0, z], [x1, z]], [[x0, z - 0.35 * d], [x1, z - 0.35 * d]], 4.7, TOP, FLOOR, C.parapet);
  }
  const p = facing([37.9, 13.2], [37.9, 17], M);
  archPanel(out, p, { c: 1.9, w: 1.5, base: FLOOR + 0.05, spring: 7.4, rise: 0.7 }, 0.09, C.dark, false, 8);
  const k = detail > 1 ? 10 : 4;
  const disc = Array.from({ length: k + 1 }, (_, i) => [37.9 - 1.35 * Math.sin((Math.PI * i) / k), 15.1 - 1.35 * Math.cos((Math.PI * i) / k)]);
  lid(out, 'trim', disc, 8.75, C.cornice);
  lid(out, 'trim', disc, 8.45, C.deep, true);
  for (let i = 0; i < k; i++) {
    const q = facing(disc[i], disc[i + 1], M);
    rect(out, 'trim', q, 0, q.length, 8.45, 8.75, 0, C.cornice);
  }
}
function build(out, detail) {
  podium(out, detail);
  rear(out, detail);
  for (const s of [-1, 1]) {
    flank(out, s, detail);
    corner(out, s, detail);
    pavilion(out, s, detail);
  }
  entrance(out, detail);
  roofline(out, detail);
  domed(out, 0, -26.4, true, detail);
  for (const s of [-1, 1]) for (const e of [-1, 1]) domed(out, 13.1 * s, -26.4 + 12.05 * e, false, detail);
  archway(out, detail);
  ceremonialStair(out, detail);
  minaret(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
