/**
 * International Finance Centre (Cesar Pelli with Adamson, and Rocco Design; 1998-2005), Hong Kong: Two IFC, 412 m, a
 * square shaft with bowed bays and slotted corners that steps in toward a crown of curved white fins; One IFC, 210 m,
 * its smaller elder at the other end; the mall, two long halls joined by glass links across the road over Hong Kong
 * station, with a garden and three leaning glass pavilions on its roof; and the two curved slabs of the Four Seasons
 * on their oval base.
 *
 * Frame (footprint.json): origin in the middle of the mall, +X southeast along it, +Z southwest toward the city,
 * -Z toward the harbour, Y above the street. The towers are lists of tiers: each has bays `D` meters from the axis and
 * a corner drawn as a short run of plan points; `tiers()` turns them into rings and `skin()` lays floors on them.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.45, metallic: 0.2 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  green: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const GLASS = rgb('869cb0'),
  GLASS_ONE = rgb('86a3b4'),
  SLOT = rgb('566776'),
  SILVER = rgb('d3dade'),
  FIN = rgb('e6e9ea'),
  LOUVER = rgb('4d453e'),
  SOFT_LOUVER = rgb('8b8580'),
  PLANT = rgb('5a6066');
const PANEL = rgb('d0cec8'),
  PANEL_END = rgb('dbd9d3'),
  PANES = rgb('74838f'),
  VENTS = rgb('8b8276');
const GRANITE = rgb('9fa19f'),
  GRANITE_DARK = rgb('868887'),
  MALL_GLASS = rgb('7f9f9f'),
  FRAME = rgb('d9dcda'),
  RIBBED = rgb('7d8286'),
  RIB = rgb('979ca0'),
  PAVING = rgb('bab6ab'),
  GRAVEL = rgb('a5a39c'),
  LEAF = rgb('5c7346'),
  POOL = rgb('6fb3c4');

/** How far details stand off the wall: more on the far levels, where the depth buffer is coarse. */
const LIFT = [0.3, 0.3, 0.14, 0.07];
/** Two colours mixed, `t` of the second: what far levels show in place of lines too fine for them. */
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Where a tower stands: the plan point of its own (x, z). */
const TWO = { at: (x, z) => [96.1 + x, -65.6 + z], bay: 13.6, bow: 1.1, storey: 4.2, glass: GLASS, vent: SOFT_LOUVER, lobby: 25 };
const TILT = (20.43 * Math.PI) / 180;
const ONE = {
  at: (x, z) => [-96.04 + x * Math.cos(TILT) - z * Math.sin(TILT), 78.52 + x * Math.sin(TILT) + z * Math.cos(TILT)],
  bay: 12.95,
  bow: 0,
  storey: 4.1,
  glass: GLASS_ONE,
  vent: LOUVER,
  lobby: 0,
};

/** Corner of Two IFC from one bay to the next: a wing, a dark slot, a wing. `w` is half the shaft, `n` the slot. */
const winged = (w, n = 2.1) => [[13.6, w + 2.2], [w - n, w], [w - n, w - n], [w, w - n], [w + 2.2, 13.6]];
/** Corner of One IFC: steps down the diagonal. */
const stepped = (list) => [...list, ...list.map(([x, z]) => [z, x]).reverse()];

/** Tiers: [foot, head, bay at the foot, bay at the head, corner]. */
const D2 = [[0, 29.4], [237, 27.9], [296, 26.2], [340, 24.2], [372, 22.3], [386, 19.9]];
const W2 = [[0, 24.6], [228, 23.4], [287, 22], [330, 20.3], [363, 18.4], [381, 0]];
const last = (rows, y) => rows.findLast(([from]) => from <= y)[1];
const TOP2 = 395.5;
const twoTiers = (detail) => {
  if (detail < 2) return [[0, 237, 29.4, 24.6], [237, 330, 27, 22.6], [330, 381, 23.2, 19.4], [381, TOP2, 19.9, 0]].map(([a, b, d, w]) => [a, b, d, d, w ? (detail ? winged(w) : [[13.6, w + 2.2], [w, w], [w + 2.2, 13.6]]) : [[13.6, 13.6]]]);
  const cuts = [...new Set([...D2, ...W2].map(([y]) => y)), TOP2].sort((a, b) => a - b);
  return cuts.slice(1).map((y, i) => {
    const [d, w] = [last(D2, cuts[i]), last(W2, cuts[i])];
    return [cuts[i], y, d, d, w ? winged(w) : [[13.6, 13.6]]];
  });
};
const TOP1 = 202.5;
const oneTiers = (detail) => {
  const full = [[12.95, 22.9], [17.2, 22.9], [17.2, 20.1]],
    square = [[12.95, 22.9], [17.2, 22.9], [17.2, 17.2]],
    small = [[12.95, 20.1], [17.2, 20.1], [17.2, 17.2]];
  if (detail < 2) return [[0, 148.5, 25.3, 25.3, detail ? stepped([[12.95, 22.9], [17.2, 22.9]]) : stepped([[12.95, 22.9], [18.6, 21.5]])], [148.5, 184.5, 23, 21.5, [[12.95, 20.1], [18.6, 18.6], [20.1, 12.95]]], [184.5, TOP1, 20, 18.7, [[12.95, 16.5], [16.5, 16.5], [16.5, 12.95]]]];
  const inner = (list) => [...list, ...list.slice(0, -1).map(([x, z]) => [z, x]).reverse()];
  return [
    [0, 126, 25.3, 25.3, stepped(full)],
    [126, 148.5, 25.3, 25.3, inner(square)],
    [148.5, 162, 25.3, 25.3, inner(small)],
    [162, 175.5, 23, 22.1, inner(small)],
    [175.5, 184.5, 22.1, 21.5, [[12.95, 17.2], [17.2, 17.2], [17.2, 12.95]]],
    [184.5, 193.5, 19.9, 19.3, [[12.95, 17.2], [17.2, 17.2], [17.2, 12.95]]],
    [193.5, TOP1, 19.3, 18.7, [[12.95, 15.8], [15.8, 15.8], [15.8, 12.95]]],
  ];
};

/** The four sides of a tower: a point `u` along a side and `d` from the axis. */
const SIDE = [(u, d) => [u, d], (u, d) => [d, -u], (u, d) => [-u, -d], (u, d) => [-d, u]];
/** One storey-high ring of a tier with the kind of wall that follows each point. */
function plan(T, d, corner, detail) {
  const b = T.bay,
    bays = T.bow > 0 && detail > 1 ? [[-b, d - T.bow], [-b / 3, d], [b / 3, d], [b, d - T.bow]] : [[-b, d - T.bow / 2], [b, d - T.bow / 2]];
  return SIDE.flatMap((put, k) => [
    ...bays.map(([u, e], i) => ({ p: T.at(...put(u, e)), kind: i < bays.length - 1 ? 'bay' : 'edge' })),
    ...corner.map(([u, e], i) => ({ p: T.at(...put(u, e)), kind: i === corner.length - 1 ? 'edge' : T.bow > 0 && corner.length > 3 && i > 0 && i < corner.length - 2 ? 'slot' : 'wing' })),
  ]);
}

/** Glass, floor lines and mullions on the walls of one tier. */
function skin(out, T, [y, Y, d, D, corner], detail) {
  const low = plan(T, d, corner, detail),
    high = plan(T, D, corner, detail);
  const tint = detail === 0 ? mix(T.glass, SILVER, 0.42) : detail === 1 ? mix(T.glass, SILVER, 0.2) : T.glass;
  const every = [0, 6, 2, 1][detail],
    deep = [0, 6, 2.1, 1.15][detail];
  low.forEach(({ p, kind }, i) => {
    const j = (i + 1) % low.length,
      [a, b, c, e] = [p, low[j].p, high[j].p, high[i].p];
    // The returns of the bays are pale metal: they draw the bright lines that run up the corners.
    const pale = kind === 'edge' && detail > 0;
    quad4(out, pale ? 'metal' : 'glass', [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], pale ? SILVER : kind === 'slot' ? SLOT : tint);
    if (kind === 'edge' || kind === 'slot' || detail === 0) return;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    // A strip of the wall from `s` to `r` along it and from h to H, lifted off the glass by `lift`.
    const strip = (s, r, h, H, lift, color) => {
      const point = (t, v) => {
        const q = lerp2(lerp2(a, b, t), lerp2(e, c, t), (v - y) / (Y - y));
        return [q[0] + n[0] * lift, v, q[1] + n[1] * lift];
      };
      quad4(out, 'metal', point(s, h), point(r, h), point(r, H), point(s, H), color);
    };
    for (let f = Math.ceil(y / T.storey / every) * every; f * T.storey + deep / 2 < Y; f += every) {
      const h = Math.max(y, f * T.storey - deep / 2);
      // The lobby floors stand taller, two storeys between lines.
      const lobby = f * T.storey < T.lobby && f % 2 !== 0;
      if (f * T.storey > y - 0.01 && !lobby) strip(0, 1, h, f * T.storey + deep / 2, LIFT[detail], SILVER);
    }
    if (detail < 2 || kind !== 'bay' && L < 4) return;
    const m = Math.max(1, Math.round(L / (detail === 3 ? 3 : 4.5)));
    for (const s of range(m)) strip((s + 0.5) / m - 0.13 / L, (s + 0.5) / m + 0.13 / L, y, Y, LIFT[detail] * 2, SILVER);
  });
  cap(out, 'roof', high.map((q) => q.p), Y, detail === 0 ? mix(T.glass, SILVER, 0.5) : PLANT);
}

/** Dark rows of vents across the bays of the floors that hold the machines. */
function vents(out, T, rows, at, detail) {
  if (detail === 0 && T === ONE) return;
  for (const [y, Y] of rows)
    for (const put of SIDE) {
      const half = T.bay - 1.2,
        lift = LIFT[detail] * 2.4;
      const cuts = T.bow > 0 && detail > 1 ? [-half, -T.bay / 3, T.bay / 3, half] : [-half, half];
      const d = (u) => at(y) - (detail > 1 ? T.bow * Math.max(0, (Math.abs(u) - T.bay / 3) / ((T.bay * 2) / 3)) : T.bow / 2) + lift;
      for (let i = 1; i < cuts.length; i++) {
        const [p, q] = [T.at(...put(cuts[i - 1], d(cuts[i - 1]))), T.at(...put(cuts[i], d(cuts[i])))];
        for (const [h, H] of detail > 1 ? [[y, y + (Y - y) * 0.4], [y + (Y - y) * 0.6, Y]] : [[y, Y]]) quad4(out, 'metal', [p[0], h, p[1]], [q[0], h, q[1]], [q[0], H, q[1]], [p[0], H, p[1]], T.vent);
      }
    }
}

/** A row of curved fins along each side: `outer` and `inner` are runs of [distance from the axis, height]. */
function fins(out, T, outer, inner, places, half) {
  for (const put of SIDE)
    for (const u of places) {
      const P = (e, [d, y]) => {
        const [x, z] = T.at(...put(u + e * half, d));
        return [x, y, z];
      };
      const [sx, sz] = put(1, 0),
        [ox, oz] = put(0, 1),
        turn = (x, z) => {
          const [a, b] = [T.at(x, z), T.at(0, 0)];
          return [a[0] - b[0], 0, a[1] - b[1]];
        };
      for (let i = 1; i < outer.length; i++) {
        for (const e of [-1, 1]) face(out, 'metal', [P(e, inner[i - 1]), P(e, outer[i - 1]), P(e, outer[i]), P(e, inner[i])], turn(sx * e, sz * e), FIN);
        const away = turn(ox, oz);
        face(out, 'metal', [P(-1, outer[i - 1]), P(1, outer[i - 1]), P(1, outer[i]), P(-1, outer[i])], [away[0], 0.4, away[2]], FIN);
        face(out, 'metal', [P(-1, inner[i - 1]), P(1, inner[i - 1]), P(1, inner[i]), P(-1, inner[i])], [-away[0], -0.4, -away[2]], FIN);
      }
      face(out, 'metal', [P(-1, outer.at(-1)), P(1, outer.at(-1)), P(1, inner.at(-1)), P(-1, inner.at(-1))], UP, FIN);
    }
}
/** A square block on a tower's axis. */
function core(out, T, half, y, Y, slot, color) {
  const ring4 = [[-half, half], [half, half], [half, -half], [-half, -half]].map((p) => T.at(...p));
  ring4.forEach((a, i) => {
    const b = ring4[(i + 1) % 4];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  });
  cap(out, slot, ring4, Y, color);
}

function towers(out, detail) {
  for (const t of twoTiers(detail)) skin(out, TWO, t, detail);
  for (const t of oneTiers(detail)) skin(out, ONE, t, detail);
  vents(out, TWO, [[136.5, 145.5], [225.5, 234.5], [285.5, 294.5]], (y) => (detail < 2 ? (y > 237 ? 27 : 29.4) : last(D2, y)), detail);
  vents(out, ONE, [[101.5, 109.5], [188, 191.5]], (y) => (y > 184 ? (detail < 2 ? 19.75 : 19.7) : 25.3), detail);
  // The crown of Two IFC: nine fins a side that curve in over the machine rooms.
  const outer = [[20.3, 391], [20.2, 396], [19, 401.2], [16.6, 405.8], [13.4, 409.6], [10.1, 412]],
    inner = [[18.6, 391], [18.4, 396], [17.4, 400.4], [15.2, 404.4], [12.5, 407.8], [9.8, 410.5]];
  if (detail === 0) {
    const rings = [[19.6, 392], [17.6, 402.5], [11, 412]].map(([h, y]) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => TWO.at(a * Math.min(h, 13.6 + (h - 13.6) * 0.5), b * h)).map(([x, z]) => [x, y, z]));
    for (let k = 1; k < 3; k++) for (const i of range(4)) quad4(out, 'metal', rings[k - 1][i], rings[k - 1][(i + 1) % 4], rings[k][(i + 1) % 4], rings[k][i], mix(FIN, PLANT, 0.25));
    face(out, 'metal', rings[2], UP, PLANT);
    return;
  }
  const keep = detail === 1 ? [0, 2, 3, 5] : [0, 1, 2, 3, 4, 5];
  const places = detail === 1 ? [-11.6, -5.8, 0, 5.8, 11.6] : range(9).map((i) => (i - 4) * 2.9);
  fins(out, TWO, keep.map((i) => outer[i]), keep.map((i) => inner[i]), places, detail === 1 ? 0.55 : 0.3);
  core(out, TWO, 12.2, TOP2 - 0.1, 401.5, 'metal', PLANT);
  if (detail > 1) core(out, TWO, 7, 401.4, 405, 'metal', LOUVER);
  // One IFC ends in a comb of short upright fins.
  fins(out, ONE, [[19.6, 196], [19.2, 203], [17.9, 210]], [[18.3, 196], [17.9, 203], [17.5, 210]], detail === 1 ? [-11, -3.7, 3.7, 11] : range(9).map((i) => (i - 4) * 2.95), detail === 1 ? 0.5 : 0.26);
  core(out, ONE, 12.4, TOP1 - 0.1, 206, 'metal', PLANT);
  if (detail > 2) {
    const [x, z] = TWO.at(0, 0);
    block(out, 'metal', x - 0.2, z - 0.2, x + 0.2, z + 0.2, 404.9, 415.5, FIN);
  }
}

/** A tall slab on a mapped outline: panels, a row of panes on every floor, two darker bands of vents. */
function slab(out, detail, list, y, Y, { storey, blind = [], belts = [] }) {
  const path = outwardRing(list),
    n = path.length;
  const blindEdge = (a, b) => blind.some(([p, q]) => Math.hypot((a[0] + b[0]) / 2 - p, (a[1] + b[1]) / 2 - q) < 2.5);
  path.forEach((a, i) => {
    const b = path[(i + 1) % n],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) return;
    const F = facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]),
      solid = blindEdge(a, b),
      base = solid ? PANEL_END : PANEL;
    flat(out, 'stone', F, 0, L, y, Y, 0, detail === 0 && !solid ? mix(PANEL, PANES, 0.42) : base);
    if (detail === 0 || L < 2.6) return;
    const every = [0, 6, 2, 1][detail];
    const [s, r] = solid ? [L / 2 - 0.8, L / 2 + 0.8] : [0.45, L - 0.45];
    for (let f = 1; y + (f + every) * storey < Y - 1.4; f += every) {
      const h = y + f * storey;
      if (belts.some(([p, q]) => h + storey * every * 0.85 > p && h + storey * every * 0.15 < q)) continue;
      flat(out, 'glass', F, s, r, h + 0.2 * storey * (detail === 1 ? 3 : 1), h + storey * (every - 0.2 * (detail === 1 ? 5 : 1)), LIFT[detail], detail === 1 ? mix(PANES, GLASS, 0.5) : PANES);
    }
    if (solid) return;
    for (const [p, q] of belts) flat(out, 'metal', F, 0.2, L - 0.2, p, q, LIFT[detail] * 1.3, VENTS);
    if (detail < 3) return;
    const m = Math.round(L / 3.4);
    for (let k = 1; k < m; k++) flat(out, 'stone', F, (k * L) / m - 0.24, (k * L) / m + 0.24, y + storey, Y - 1.4, LIFT[detail] * 2, PANEL_END);
  });
  cap(out, 'roof', path, Y, GRAVEL);
}

const HOTEL = [[-191.6, -66.3], [-186.4, -49.9], [-190.5, -48.6], [-188.7, -42.8], [-199.1, -39.4], [-209.6, -36.4], [-220.2, -33.9], [-228.4, -33.9], [-236.8, -35.5], [-240.8, -36.2], [-242.8, -41.9], [-238.2, -45.8], [-233.9, -50.7], [-229, -53.7], [-223.3, -57.1], [-215.6, -60], [-207.7, -62.6], [-199.7, -64.7]];
const PLACE = [[-146.9, -14.5], [-146.5, -19.2], [-146.6, -23.8], [-147.3, -28.5], [-148.5, -33], [-150.3, -37.3], [-152.7, -41.3], [-154.5, -40], [-161.1, -35.1], [-163.3, -38.4], [-165.9, -41.3], [-168.9, -43.9], [-172.2, -46], [-175.8, -47.6], [-179.6, -48.6], [-183.6, -49.1], [-182.6, -57.3], [-183.8, -57.4], [-182.7, -66.8], [-178.5, -66.4], [-174.4, -65.6], [-170.4, -64.5], [-166.5, -62.9], [-162.7, -61.1], [-159.1, -58.9], [-155.8, -56.4], [-154.2, -58.4], [-158.3, -61.4], [-153.3, -67.6], [-149.1, -64.7], [-145.2, -61.4], [-141.7, -57.8], [-138.5, -53.8], [-134.6, -49.5], [-132, -44.4], [-134.2, -43.3], [-132.1, -38.2], [-130.6, -33], [-129.7, -27.5], [-129.3, -22.1], [-129.6, -16.6], [-135.4, -16.7], [-135.5, -14.2]];
/** Every second point of a curve where the far levels need no more. */
const HOTEL_FAR = [0, 3, 6, 9, 10, 13, 15].map((i) => HOTEL[i]);
const PLACE_FAR = [0, 3, 6, 8, 11, 15, 18, 22, 25, 28, 31, 34, 37, 40].map((i) => PLACE[i]);
const OVAL = [[-90.3, -18.7], [-101.1, -10.5], [-119, 1.4], [-135, 11.3], [-150.7, 19.8], [-163, 22.8], [-174.4, 24.2], [-195.5, 21.5], [-209.1, 14.8], [-222.5, 3], [-230.1, -5.8], [-240.3, -24.3], [-245, -38.3], [-243, -49.3], [-225.9, -60.2], [-208.2, -68.3], [-176.8, -76.8], [-128, -74.4], [-121.2, -18.8]];
const DECK = 21.5; // of the garden on the mall and the terrace of the hotel

function hotels(out, detail) {
  const far = detail < 2;
  slab(out, detail, far ? HOTEL_FAR : HOTEL, DECK, 165, { storey: 3.55, blind: [[-189, -58.1], [-241.8, -39]], belts: [[90, 97], [158.5, 162.5]] });
  slab(out, detail, far ? PLACE_FAR : PLACE, DECK, 205, { storey: 3.35, blind: [[-183.2, -62.1], [-138.3, -14.4], [-132.5, -16.6], [-141.2, -14.4]], belts: [[108, 115], [198, 202.5]] });
  slab(out, 0, [[-182.6, -57.3], [-183.6, -49.1], [-172.2, -46], [-161.1, -35.1], [-152.7, -41.3], [-145.9, -46.3], [-154.2, -58.4], [-168.3, -53.3]], 204.9, 213.5, { storey: 3.4 });
  // The oval base: bands of stone and glass, a terrace with pools and planting.
  const base = outwardRing(OVAL);
  wallRun(out, 'stone', [...base, base[0]], -1.2, DECK + 1, GRANITE);
  cap(out, 'roof', base, DECK, PAVING);
  if (detail === 0) return;
  base.forEach((a, i) => {
    const b = base[(i + 1) % base.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // The side against the mall stays plain.
    if ((a[0] > -130 && b[0] > -130 && a[1] < 0 && b[1] < 0) || L < 3) return;
    const F = facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]);
    for (const [h, H] of [[2, 7], [9.6, 13], [15.2, 18.6]]) flat(out, 'glass', F, 0.4, L - 0.4, h, H, LIFT[detail], MALL_GLASS);
    // The parapet's inner side.
    flat(out, 'stone', facade(b, [(a[0] - b[0]) / L, (a[1] - b[1]) / L]), 0, L, DECK, DECK + 1, 0, GRANITE);
  });
  for (const [x0, z0, x1, z1, slot, color] of [[-222, -20, -204, -11, 'glass', POOL], [-198, 2, -182, 9, 'glass', POOL], [-201, -24, -172, -18, 'green', LEAF], [-176, 8, -152, 13, 'green', LEAF], [-229, -30, -224, -14, 'green', LEAF], [-126, -66, -114, -30, 'green', LEAF]]) block(out, slot, x0, z0, x1, z1, DECK - 0.1, DECK + (slot === 'green' ? 1.3 : 0.25), color);
}

const NORTH = [[-128, -74.4], [-121.2, -18.8], [142.3, -18.4], [145.6, -18.4], [147.1, -44.2], [72.5, -44.3], [73.6, -86.7], [44.5, -87], [-7.7, -83.3], [-89.1, -77.6]];
/** Roof of the south hall across its width: [z, y]. */
const VAULT = [[36.9, 18.2], [41.5, 22.2], [48, 24.6], [57, 25.6], [68, 24.8], [79.2, 22]];

/** Panes between frames on a wall: `m` bays, lines at the heights of `rows`. */
function glazing(out, F, a, b, y, Y, m, rows, detail) {
  flat(out, 'glass', F, a, b, y, Y, LIFT[detail] + 0.03, detail === 0 ? mix(MALL_GLASS, FRAME, 0.2) : MALL_GLASS);
  if (detail < 2) return;
  for (const s of range(m + 1)) stud(out, 'metal', F, Math.max(a, a + ((b - a) * s) / m - 0.12), Math.min(b, a + ((b - a) * s) / m + 0.12), y, Y, 0.1, 0.3, FRAME, { top: false, ends: detail > 2 });
  for (const h of rows) flat(out, 'metal', F, a, b, h - 0.14, h + 0.14, 0.27, FRAME);
}

function mall(out, detail) {
  // The north hall under the garden.
  const north = outwardRing(NORTH);
  wallRun(out, 'stone', [...north, north[0]], -1.2, DECK + 1.1, GRANITE);
  cap(out, 'roof', north, DECK, PAVING);
  const wall = (from, to) => {
    const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return [facade(from, [(to[0] - from[0]) / L, (to[1] - from[1]) / L]), L];
  };
  const [h1, l1] = wall([44.5, -87], [-7.7, -83.3]),
    [h2, l2] = wall([-7.7, -83.3], [-89.1, -77.6]);
  glazing(out, h1, 4, l1 - 3, 8.6, 18.8, 9, [13.7], detail);
  glazing(out, h2, 5, l2 - 6, 8.6, 18.8, 14, [13.7], detail);
  // Over the road to the station: shops behind glass and a long glass canopy.
  const [h3, l3] = wall([-33, -18.5], [99, -18.4]);
  glazing(out, h3, 6, l3 - 6, 9, 18.4, 20, [13.7], detail);
  if (detail > 0) {
    for (const [F, L] of [[h1, l1], [h2, l2], [h3, l3]]) {
      // A canopy over the kerb and dark shop fronts under it.
      flat(out, 'glass', F, 2, L - 2, 0.4, 5.4, LIFT[detail], SLOT);
      stud(out, 'metal', F, 1, L - 1, 6, 6.6, 0, 4.2, FRAME, { bottom: true });
    }
    const inside = outwardRing(NORTH).reverse();
    for (let i = 0; i < inside.length; i++) {
      const [a, b] = [inside[i], inside[(i + 1) % inside.length]];
      const [F, L] = wall(a, b);
      flat(out, 'stone', F, 0, L, DECK, DECK + 1.1, 0, GRANITE);
    }
  }
  // The south hall under its curved ribbed roof.
  const [x0, x1] = [-81.6, 145.9];
  const ends = [[x0, 78.5], [x0, 38.9], [x1, 38.9], [x1, 68.1], [135.9, 78.5]];
  const south = outwardRing(ends);
  wallRun(out, 'stone', [...south, south[0]], -1.2, 21.4, GRANITE);
  const roofX = [x0 - 0.8, x1 + 0.6];
  for (let i = 1; i < VAULT.length; i++) {
    const [[z, y], [Z, Y]] = [VAULT[i - 1], VAULT[i]];
    face(out, 'metal', [[roofX[0], y, z], [roofX[1], y, z], [roofX[1], Y, Z], [roofX[0], Y, Z]], UP, RIBBED);
    if (detail > 1) for (let x = roofX[0] + 3; x < roofX[1]; x += detail === 3 ? 6 : 12) face(out, 'metal', [[x, y + 0.12, z], [x + 0.7, y + 0.12, z], [x + 0.7, Y + 0.12, Z], [x, Y + 0.12, Z]], UP, RIB);
  }
  for (const [x, dir] of [[roofX[0], -1], [roofX[1], 1]]) face(out, 'metal', [...VAULT.map(([z, y]) => [x, y, z]), [x, 20.6, 79.2], [x, 18.2, 79.2]].filter((p, i) => i < VAULT.length || i === VAULT.length + 1), [dir, 0, 0], RIBBED);
  face(out, 'metal', [[roofX[0], 18.2, 36.9], [roofX[1], 18.2, 36.9], [roofX[1], 18.2, 79.2], [roofX[0], 18.2, 79.2]], DOWN, RIBBED);
  face(out, 'metal', [[roofX[0], 18.2, 79.2], [roofX[1], 18.2, 79.2], [roofX[1], 22, 79.2], [roofX[0], 22, 79.2]], [0, 0, 1], RIB);
  // Its glass front on the road over the station.
  const court = facade([112, 38.9], [-1, 0]);
  glazing(out, court, 3, 156, 1, 17.6, 26, [5.6, 11.6], detail);
  // City side: granite with a few tall windows, an entrance of green glass and a glass bay that hangs over the street.
  const city = facade([x0, 78.5], [1, 0]);
  for (const [a, b] of [[14, 52], [62, 100], [132, 168]]) glazing(out, city, a, b, 7.4, 16.4, Math.round((b - a) / 4.5), [11.9], detail);
  if (detail > 0) {
    flat(out, 'glass', city, 6, 172, 0.5, 5, LIFT[detail], SLOT);
    stud(out, 'metal', city, 62, 100, 5.8, 6.4, 0, 3.4, FRAME, { bottom: true });
    stud(out, 'glass', city, 190, 199, 6, 17, 0, 3, MALL_GLASS, { bottom: true });
    if (detail > 1) for (const h of [6.2, 9.8, 13.4, 16.8]) stud(out, 'metal', city, 189.8, 199.2, h - 0.2, h + 0.2, 0, 3.15, FRAME, { bottom: true });
    for (const h of [12.4, 14.6, 16.8]) flat(out, 'metal', city, 176, 186, h, h + 1, LIFT[detail], LOUVER);
  }
  const [h4, l4] = wall([145.6, -18.4], [147.1, -44.2]),
    [h5, l5] = wall([x1, 68.1], [x1, 38.9]);
  glazing(out, h4, 3, l4 - 3, 8.6, 18.8, 5, [13.7], detail);
  glazing(out, h5, 4, 14, 6.4, 15.6, 3, [11], detail);
  if (detail > 0) for (const h of [12.4, 14.6, 16.8]) flat(out, 'metal', h5, 17, l5 - 3, h, h + 1, LIFT[detail], LOUVER);
  // Glass links across the road at both ends.
  for (const [a, A, b, B] of [[99.4, 142.3, 112.7, 142.7], [-80.6, -33.5, -81.4, -47.2]]) {
    const [y, Y] = [8, DECK];
    const link = [[a, -18.6], [b, 39], [B, 39], [A, -18.6]];
    face(out, 'metal', link.map(([x, z]) => [x, y, z]), DOWN, GRANITE_DARK);
    face(out, 'roof', link.map(([x, z]) => [x, Y, z]), UP, PAVING);
    for (const [p, q, sideway] of [[[A, -18.6], [B, 39], 1], [[a, -18.6], [b, 39], -1]]) {
      const [F, L] = sideway > 0 ? wall(q, p) : wall(p, q);
      flat(out, 'stone', F, 0, L, y, Y + 1.1, 0, GRANITE);
      if (detail > 0) flat(out, 'stone', sideway > 0 ? wall(p, q)[0] : wall(q, p)[0], 0, L, Y, Y + 1.1, 0, GRANITE);
      glazing(out, F, 2, L - 2, y + 1.4, Y - 1.6, 12, [14.6], detail);
    }
  }
}

/** The garden on the roof: planting, and three glass pavilions that lean toward the harbour. */
function garden(out, detail) {
  for (const [xa, xb, za, zb, back, front] of [[8, 42, -66, -40, 27.5, 34], [-26, -8, -66, -46, 26, 30.6], [-60, -44, -64, -48, 26, 30]]) {
    const lean = (front - DECK) * 0.16;
    const P = [[xa, DECK - 0.1, zb], [xb, DECK - 0.1, zb], [xb, DECK - 0.1, za], [xa, DECK - 0.1, za]],
      Q = [[xa, back, zb], [xb, back, zb], [xb, front, za - lean], [xa, front, za - lean]];
    for (const i of range(4)) {
      const j = (i + 1) % 4;
      quad4(out, 'glass', P[i], P[j], Q[j], Q[i], detail === 0 ? mix(MALL_GLASS, FRAME, 0.3) : MALL_GLASS);
    }
    const R = [[xa - 1, back - 0.2, zb + 1], [xb + 1, back - 0.2, zb + 1], [xb + 1, front + 0.4, za - lean - 3], [xa - 1, front + 0.4, za - lean - 3]];
    const top = R.map(([x, y, z]) => [x, y + 0.8, z]);
    face(out, 'metal', top, UP, FRAME);
    if (detail === 0) continue;
    face(out, 'metal', R, DOWN, FRAME);
    for (const i of range(4)) quad4(out, 'metal', R[i], R[(i + 1) % 4], top[(i + 1) % 4], top[i], FRAME);
    if (detail < 2) continue;
    const m = Math.round((xb - xa) / 3.2);
    for (const s of range(m + 1)) {
      const x = xa + ((xb - xa) * s) / m;
      face(out, 'metal', [[x - 0.13, DECK, za - 0.12], [x + 0.13, DECK, za - 0.12], [x + 0.13, front, za - lean - 0.12], [x - 0.13, front, za - lean - 0.12]], [0, 0, -1], FRAME);
    }
    for (const [x, dir] of [[xa, -1], [xb, 1]])
      for (const s of [0.2, 0.4, 0.6, 0.8]) {
        const [z, y] = [za + (zb - za) * s, front + (back - front) * s];
        face(out, 'metal', [[x + dir * 0.12, DECK, z - 0.13], [x + dir * 0.12, DECK, z + 0.13], [x + dir * 0.12, y, z - lean * (1 - s) + 0.13], [x + dir * 0.12, y, z - lean * (1 - s) - 0.13]], [dir, 0, 0], FRAME);
      }
  }
  if (detail === 0) return;
  for (const [x0, z0, x1, z1] of [[46, -80, 66, -72], [-4, -78, 40, -73], [-84, -73, -34, -69], [-40, -40, 4, -34], [-108, -44, -70, -36], [14, -32, 62, -25], [108, -34, 140, -24], [-104, -68, -90, -50]]) block(out, 'green', x0, z0, x1, z1, DECK - 0.1, DECK + 1.5, LEAF);
}

function build(out, detail) {
  towers(out, detail);
  hotels(out, detail);
  mall(out, detail);
  garden(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: Object.keys(surfaces) });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
