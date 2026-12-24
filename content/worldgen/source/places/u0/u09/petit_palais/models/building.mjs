/**
 * Petit Palais, Paris: Charles Girault's museum of the 1900 fair, a trapezium of galleries round a
 * half-round garden court. On the front along Avenue Winston-Churchill two Ionic colonnades run between
 * a great arched porch under its own lead vault and two end pavilions with curved flanks and slate
 * roofs; a slate dome with lead ribs, round windows and a caryatid lantern stands behind the porch.
 * Round towers with small domes close the rear corners. Gilded gate, gilded figures over the garden.
 *
 * Frame (footprint.json): the dome's axis is the origin, +Z is the front on Avenue Winston-Churchill and
 * +X runs to the Seine. Y = 0 is that street; the garden lies 3.9 m above it. Plan and heights are read
 * from IGN's LiDAR HD surface model, the fronts from photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.76 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.38, metallic: 0.55 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('dccdad'),
  PALE = rgb('e6dac0'),
  WARM = rgb('d0c09e'),
  SHADE = rgb('8a806c'),
  SAND = rgb('cbb896'),
  GREEN = rgb('5f7345'),
  SLATE = rgb('59616a'),
  SLATE_B = rgb('6a727a'),
  LEAD = rgb('a3a9ac'),
  ZINC = rgb('90959a'),
  DARK_LEAD = rgb('6b7074'),
  GOLD = rgb('dcae42'),
  IRON = rgb('4d5356'),
  GLASS = rgb('3b434a'),
  SKYLIGHT = rgb('88a5a8'),
  STAINED = rgb('66727c'),
  DARK = rgb('2b2825');

const FOOT = -2.5;
const FLOOR = 4.7;
const COURT = 3.9;
const EAVE = 17.2;
const TOP = 18.9;

// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, steps, rise = 1) {
  const head = roundArch(half, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a < 1e-3) continue;
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one opening: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A band between two outlines, standing on a wall. */
function band(out, slot, F, a, b, d, color, edge = false) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (edge) quad4(out, slot, F.P(...b[i], 0), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], 0), color);
  }
}

/** A convex flat polygon turned to face `dir`. */
function facing(out, slot, points, dir, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}

const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
/** The tangent plane of a round wall at angle a; u = 0 is its middle. */
const tangent = ([x, z], r, a) =>
  facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
const ring = (cx, cz, rx, rz, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * 2 * Math.PI;
    return [cx + rx * Math.cos(a), cz + rz * Math.sin(a)];
  });
const circle = (F, u, y, r, d, n) =>
  Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d));
const column = (out, slot, x, z, y, Y, r, sides, color) =>
  lathe(out, slot, [x, z], sides > 5
    ? [[y, r * 1.35, r * 1.35], [y + r * 0.9, r * 1.35, r * 1.35], [y + r, r, r], [Y - r * 2, r * 0.87, r * 0.87], [Y - r * 0.4, r * 1.35, r * 1.35], [Y, r * 1.35, r * 1.35]]
    : [[y, r, r], [Y, r * 0.95, r * 0.95]], sides, color, { capTop: false });

/** Four walls, open above and below. */
function walls(out, slot, [x0, z0, x1, z1], y, Y, color) {
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]])
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
}

/** A ridge roof over [x0, z0, x1, z1] running along `axis`; each end is a hip of that run, or a gable (0)
 * closed with `end` stone. `ridge` moves the ridge off the middle. */
function roof(out, slot, [x0, z0, x1, z1], y, Y, axis, color, { hips = [null, null], over = 0.35, ridge, gable, eaves = true } = {}) {
  const P = (a, h, c) => (axis === 'x' ? [a, h, c] : [c, h, a]);
  const [A, B, C, D] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const m = ridge ?? (C + D) / 2,
    [ha, hb] = hips.map((v) => (v === null ? Math.min((D - C) / 2, (B - A) / 2 - 0.05) : v)),
    a0 = ha ? A - over : A,
    b0 = hb ? B + over : B,
    c = C - over,
    d = D + over,
    side = (s) => P(0, 0.7, s);
  const ra = P(A + ha, Y, m),
    rb = P(B - hb, Y, m);
  facing(out, slot, [P(a0, y, d), P(b0, y, d), rb, ra], side(1), color);
  facing(out, slot, [P(a0, y, c), P(b0, y, c), rb, ra], side(-1), color);
  if (ha) facing(out, slot, [P(a0, y, c), P(a0, y, d), ra], P(-1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(A, y, C), P(A, y, D), ra], P(-1, 0, 0), gable[1]);
  if (hb) facing(out, slot, [P(b0, y, c), P(b0, y, d), rb], P(1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(B, y, C), P(B, y, D), rb], P(1, 0, 0), gable[1]);
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lerp = (table, d) => {
  for (let i = 0; i + 1 < table.length; i++) {
    const [a, y] = table[i],
      [b, Y] = table[i + 1];
    if (d <= a + 1e-9 && d >= b - 1e-9) return a === b ? y : y + ((a - d) / (a - b)) * (Y - y);
  }
  return table.at(-1)[1];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
/** A flat bar lying `lift` over a surface with normal n, from p to q. */
function strip(out, slot, p, q, n, width, lift, color) {
  const side = unit(cross(n, q.map((v, i) => v - p[i]))).map((v) => (v * width) / 2),
    up = n.map((v) => v * lift);
  const at = (o, s) => o.map((v, i) => v + up[i] + s * side[i]);
  facing(out, slot, [at(p, -1), at(q, -1), at(q, 1), at(p, 1)], n, color);
}
/** The same drawing, set down by another frame. */
const moved = (out, to) => ({
  addTriangle: (slot, ref, points, ...more) => out.addTriangle(slot, ref, points.map(to), ...more),
  addQuad: (slot, ref, points, ...more) => out.addQuad(slot, ref, points.map(to), ...more),
  addConvexPolygon: (slot, ref, points, ...more) => out.addConvexPolygon(slot, ref, points.map(to), ...more),
});

/** A course along an open path of walls: face, top, underside and, for a parapet, its back. */
function run(out, slot, path, y, Y, back, front, color, { behind = false } = {}) {
  const n = path.slice(1).map((b, i) => {
    const a = path[i],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const shifted = (d) =>
    path.map((p, i) => {
      const a = n[Math.max(0, i - 1)],
        b = n[Math.min(n.length - 1, i)],
        k = 1 + a[0] * b[0] + a[1] * b[1],
        t = k < 0.3 ? 1 : 1 / k;
      return [p[0] + (a[0] + b[0]) * d * t, p[1] + (a[1] + b[1]) * d * t];
    });
  const A = shifted(back),
    B = shifted(front);
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b, c, d] = [A[i], A[i + 1], B[i], B[i + 1]];
    quad4(out, slot, [c[0], y, c[1]], [d[0], y, d[1]], [d[0], Y, d[1]], [c[0], Y, c[1]], color);
    quad4(out, slot, [c[0], Y, c[1]], [d[0], Y, d[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
    if (behind) quad4(out, slot, [b[0], y, b[1]], [a[0], y, a[1]], [a[0], Y, a[1]], [b[0], Y, b[1]], color);
    else quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [c[0], y, c[1]], color);
  }
  for (const [i, s] of [[0, -1], [path.length - 1, 1]]) {
    const m = n[Math.min(i, n.length - 1)];
    facing(out, slot, [[A[i][0], y, A[i][1]], [B[i][0], y, B[i][1]], [B[i][0], Y, B[i][1]], [A[i][0], Y, A[i][1]]], [s * m[1], 0, -s * m[0]], color);
  }
}

/** An arched window on a wall: a dark pane in a raised surround. */
function arched(out, detail, F, u, low, half, spring, { color = GLASS, rim = 0.34, slot = 'stone', tint = PALE } = {}) {
  const steps = pick(detail, 2, 3, 4, 6),
    hole = arch(u, half, low, spring, steps);
  if (detail === 1) {
    flat(out, 'glass', F, u - half, u + half, low, spring + half * 0.7, 0.14, color);
    return;
  }
  pane(out, 'glass', F, hole, detail > 2 ? 0.07 : 0.12, color);
  if (detail > 2) {
    band(out, slot, F, hole, arch(u, half + rim, low, spring, steps), 0.24, tint, true);
    reveal(out, slot, F, hole, hole, 0.24, 0.07, tint);
    fbox(out, 'paint', F, u - 0.06, u + 0.06, low, spring + half * 0.9, 0.06, 0.14, IRON);
    fbox(out, 'paint', F, u - half, u + half, spring - 0.06, spring + 0.06, 0.06, 0.14, IRON, { bottom: true });
  }
}
/** A square window or door. */
function square(out, detail, F, u, half, y, Y, color = GLASS, rim = 0.28) {
  flat(out, 'glass', F, u - half, u + half, y, Y, detail > 2 ? 0.07 : 0.12, color);
  if (detail < 3 || rim < 0.2) return;
  fbox(out, 'trim', F, u - half - rim, u - half, y, Y, 0, 0.24, PALE);
  fbox(out, 'trim', F, u + half, u + half + rim, y, Y, 0, 0.24, PALE);
  fbox(out, 'trim', F, u - half - rim, u + half + rim, Y, Y + rim, 0, 0.3, PALE, { bottom: true });
}

/** An Ionic column with its base and a scrolled capital. */
function ionic(out, detail, x, z, y, Y, r, along = [1, 0]) {
  const sides = pick(detail, 4, 4, 6, r > 0.9 ? 14 : 10);
  if (detail < 3) {
    lathe(out, 'trim', [x, z], [[y, r, r], [Y, r * 0.92, r * 0.92]], sides, PALE, { capTop: false, rotation: Math.PI / sides });
    if (detail === 2) box(out, 'trim', [x - r * 1.4, Y - r * 1.05, z - r * 1.4], [x + r * 1.4, Y, z + r * 1.4], PALE, true);
    return;
  }
  lathe(out, 'trim', [x, z], [[y, r * 1.36, r * 1.36], [y + r * 0.4, r * 1.32, r * 1.32], [y + r * 0.75, r * 1.02, r * 1.02], [Y - r * 1.2, r * 0.87, r * 0.87], [Y - r * 0.3, r * 1.05, r * 1.05]], sides, PALE, { capTop: false });
  box(out, 'trim', [x - r * 1.3, Y - r * 0.3, z - r * 1.3], [x + r * 1.3, Y, z + r * 1.3], PALE, true);
  // Volutes: a bolster on each side of the shaft.
  for (const s of [-1, 1]) {
    const c = [x + along[0] * s * r * 1.12, Y - r * 0.72, z + along[1] * s * r * 1.12],
      across = [-along[1], along[0]];
    beam(out, 'trim', [c[0] - across[0] * r * 1.18, c[1], c[2] - across[1] * r * 1.18], [c[0] + across[0] * r * 1.18, c[1], c[2] + across[1] * r * 1.18], r * 0.72, r * 0.72, PALE);
  }
}

/** A stone figure of height h: robe, shoulders, head and one raised arm. */
function figure(out, slot, x, y, z, h, color, { n = 8, arm = 1, turn = 0, lift = 0.35 } = {}) {
  const r = h * 0.15;
  if (n < 7) {
    lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.72, r, r * 0.8], [y + h * 0.86, r * 0.4, r * 0.4], [y + h, r * 0.3, r * 0.3]], 4, color, { rotation: turn });
    if (arm) beam(out, slot, [x, y + h * 0.7, z], [x + Math.cos(turn) * r * 2.2, y + h * (0.74 + lift), z + Math.sin(turn) * r * 2.2], r * 0.45, r * 0.45, color);
    return;
  }
  lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.3, r * 0.92, r * 0.92], [y + h * 0.52, r * 0.72, r * 0.72], [y + h * 0.7, r * 1.02, r * 0.86], [y + h * 0.82, r * 0.7, r * 0.55], [y + h * 0.86, r * 0.32, r * 0.32]], n, color, { rotation: turn });
  sphere(out, slot, [x, y + h * 0.925, z], [r * 0.46, h * 0.075, r * 0.46], color, n > 7 ? 7 : 4, n > 7 ? 4 : 3);
  if (!arm) return;
  const c = Math.cos(turn),
    s = Math.sin(turn);
  beam(out, slot, [x + c * r * 0.6, y + h * 0.74, z + s * r * 0.6], [x + c * r * 2.2, y + h * (0.74 + lift), z + s * r * 2.2], r * 0.42, r * 0.42, color);
  beam(out, slot, [x - c * r * 0.6, y + h * 0.75, z - s * r * 0.6], [x - c * r * 1.6, y + h * 0.5, z - s * r * 1.6], r * 0.42, r * 0.42, color);
}
/** An allegory: a tall figure on rocks with two seated ones. */
function allegory(out, detail, slot, x, y, z, h, wide, color) {
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, wide, wide * 0.7], [y + h * 0.45, wide * 0.66, wide * 0.5], [y + h, 0, 0]], detail ? 5 : 4, color, { capTop: false });
    return;
  }
  lathe(out, slot, [x, z], [[y, wide, wide * 0.72], [y + h * 0.16, wide * 0.86, wide * 0.62], [y + h * 0.34, wide * 0.4, wide * 0.36]], detail > 2 ? 9 : 6, color, { rotation: 0.3 });
  figure(out, slot, x, y + h * 0.26, z - wide * 0.08, h * 0.74, color, { n: detail > 2 ? 9 : 6, turn: 0.35, lift: 0.14 });
  for (const s of [-1, 1]) figure(out, slot, x + s * wide * 0.55, y + h * 0.1, z + wide * 0.22, h * 0.42, color, { n: detail > 2 ? 8 : 5, arm: detail > 2 ? 1 : 0, turn: s > 0 ? 0.5 : 2.6, lift: 0.12 });
}
function vase(out, detail, x, y, z) {
  const rows = detail > 2
    ? [[y, 0.42, 0.42], [y + 0.5, 0.42, 0.42], [y + 0.55, 0.24, 0.24], [y + 0.8, 0.28, 0.28], [y + 1.5, 0.66, 0.66], [y + 1.9, 0.6, 0.6], [y + 2.05, 0.3, 0.3], [y + 2.3, 0.42, 0.42], [y + 2.9, 0, 0]]
    : [[y, 0.4, 0.4], [y + 1.5, 0.66, 0.66], [y + 2.8, 0, 0]];
  lathe(out, 'trim', [x, z], rows, detail > 2 ? 7 : 4, WARM, { capTop: false });
}

/** The facade plane moved `d` outward. */
const shiftF = (F, d) => ({ ...F, P: (u, y, e) => F.P(u, y, e + d) });

/** A surface stretched between two lines of points. */
function sheet(out, slot, A, B, dir, color) {
  for (let i = 0; i + 1 < A.length; i++) facing(out, slot, [A[i], A[i + 1], B[i + 1], B[i]], dir(i), color);
}
const at = ([x, z], y) => [x, y, z];

// ------------------------------------------------------------------------------ the plan

const mirrored = (path) => path.map(([x, z]) => [-x, z]).reverse();
const TOWER = [34.2, -66];
/** The bowed flank of an end pavilion, front to back. */
function bow(detail) {
  const n = pick(detail, 2, 4, 9, 9),
    a = Math.asin(10.6 / 22.2);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = a - (2 * a * i) / n;
    return [44.5 + 22.2 * Math.cos(t), 22.2 * Math.sin(t)];
  });
}
/** The round corner tower's free wall, from the side range to the rear range. */
function drumWall(detail) {
  const n = pick(detail, 3, 5, 9, 12);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = ((27 - (162 * i) / n) * Math.PI) / 180;
    return [TOWER[0] + 8.2 * Math.cos(t), TOWER[1] + 8.2 * Math.sin(t)];
  });
}
/** The outer wall on the +X side, from the front of the end pavilion to the middle of the rear. */
const flank = (detail) => [[48.8, 12], [62.4, 12], [62.4, 11], ...bow(detail), [62.2, -11.3], ...drumWall(detail), [28.4, -71]];
/** The garden court: a half round on two short straight sides. */
function court(r, detail) {
  const n = pick(detail, 6, 8, 16, 20);
  return [[r, -10], ...Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((i / n) * Math.PI), -18 - r * Math.sin((i / n) * Math.PI)]), [-r, -10]];
}

function body(out, detail) {
  const right = flank(detail),
    left = mirrored(right);
  const podium = [[-48.8, 9.4], [48.8, 9.4], ...right, ...left];
  extrude(out, 'trim', podium, FOOT, COURT, WARM, { topColor: SAND });
  // Above the podium the front wings stand back behind their columns.
  extrude(out, 'stone', [[-48.8, 5.9], [48.8, 5.9], ...right, ...left], COURT - 0.1, EAVE - 0.12, STONE, { holes: [court(30.8, detail)], topSlot: 'lead', topColor: ZINC });
  for (const path of [right, left]) {
    run(out, 'trim', path, 4.1, FLOOR, -0.3, 0.3, PALE);
    if (detail > 1) run(out, 'trim', path, FOOT, 0.9, -0.3, 0.25, WARM);
    run(out, 'trim', path, detail > 1 ? 16.4 : 16, EAVE, -0.3, 1, PALE);
    if (detail > 2) run(out, 'trim', path, 13.9, 14.3, -0.3, 0.22, PALE);
    run(out, 'stone', path, EAVE - 0.05, TOP, -0.6, 0.05, STONE, { behind: true });
    if (detail > 2) {
      run(out, 'trim', path, TOP - 0.25, TOP, -0.7, 0.15, PALE);
      balusters(out, path);
    }
  }
  run(out, 'trim', [[28.4, -71], [-28.4, -71]], 4.1, FLOOR, -0.3, 0.3, PALE);
  run(out, 'trim', [[28.4, -71], [-28.4, -71]], detail > 1 ? 16.4 : 16, EAVE, -0.3, 1, PALE);
  run(out, 'stone', [[28.4, -71], [-28.4, -71]], EAVE - 0.05, TOP, -0.6, 0.05, STONE, { behind: true });
  if (detail > 2) balusters(out, [[28.4, -71], [-28.4, -71]]);
  if (detail < 1) return;
  for (const s of [-1, 1]) {
    const path = s > 0 ? right : left;
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]],
        F = wallFace(a, b),
        x = Math.abs(a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2;
      if (F.length > 40) {
        // Ten tall arched windows on the side, basement arches under them.
        const n = detail > 1 ? 10 : 8;
        for (let k = 0; k < n; k++) {
          const u = ((k + 0.5) / n) * F.length;
          arched(out, detail, F, u, 5.4, 1.35, 11.1);
          if (detail > 1) {
            fan(out, 'glass', arch(u, 1.2, 0.9, 2.3, detail > 2 ? 5 : 3, 0.6).reverse().map(([p, y]) => F.P(p, y, detail > 2 ? 0.07 : 0.12)), DARK);
            const v = (k / n) * F.length;
            if (k) fbox(out, 'trim', F, v - 0.5, v + 0.5, FLOOR, 16.4, 0, 0.32, PALE);
            if (k) urn(out, detail, ...pointOf(F, v), TOP);
          }
        }
      } else if (Math.abs(z) < 11 && x > 62 && detail > 1) {
        bowBay(out, detail, F, i - 3);
      } else if (detail === 1 && Math.abs(z) < 11 && x > 63) {
        arched(out, detail, F, F.length / 2, 5.4, 1.5, 11.3);
      } else if (z < -62 && F.length < 8 && detail > 1) {
        if ((i - 13) % 3 === 1 || detail === 2) arched(out, detail, F, F.length / 2, 5.4, Math.min(0.95, F.length * 0.36), 11.1);
        fbox(out, 'trim', F, -0.3, 0.3, FLOOR, 16.4, 0, 0.3, PALE);
      }
    }
  }
  rear(out, detail);
}
const pointOf = (F, u) => {
  const p = F.P(u, 0, -0.25);
  return [p[0], p[2]];
};
function balusters(out, path) {
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(path[i], path[i + 1]),
      n = Math.floor(F.length / 0.95);
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n) * F.length;
      fbox(out, 'trim', F, u - 0.2, u + 0.2, EAVE + 0.45, TOP - 0.25, 0, 0.14, PALE);
    }
  }
}
function urn(out, detail, x, z, y) {
  if (detail < 2) return;
  const k = 0.8,
    small = moved(out, ([a, b, c]) => [x + (a - x) * k, y + (b - y) * k, z + (c - z) * k]);
  vase(small, detail, x, y - 0.1, z);
}

/** The curved flank has three tall arches between four columns, over three basement arches. */
function bowBay(out, detail, F, k) {
  const m = F.length / 2;
  if (k % 3 === 1) {
    arched(out, detail, F, m, 5.2, 1.12, 11.4, { rim: 0.3 });
    fan(out, 'glass', arch(m, 1.05, 0.9, 2.4, detail > 2 ? 5 : 3, 0.5).reverse().map(([p, y]) => F.P(p, y, detail > 2 ? 0.07 : 0.12)), DARK);
  } else {
    const u = k % 3 === 0 ? F.length - 0.55 : 0.55,
      p = F.P(u, 0, 0.35);
    fbox(out, 'trim', F, u - 0.7, u + 0.7, FLOOR, 5.7, 0, 1, PALE);
    ionic(out, detail, p[0], p[2], 5.7, 13.9, 0.6, [F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0], F.P(1, 0, 0)[2] - F.P(0, 0, 0)[2]]);
  }
}

/** The rear front: arched windows on both sides of a pedimented middle with a clock. */
function rear(out, detail) {
  const F = facade([0, -71], [-1, 0]);
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const u = s * (10 + k * 5.15);
      arched(out, detail, F, u, 5.4, 1.35, 11.1);
      if (detail < 2) continue;
      fan(out, 'glass', arch(u, 1.2, 0.9, 2.3, detail > 2 ? 5 : 3, 0.6).reverse().map(([p, y]) => F.P(p, y, detail > 2 ? 0.07 : 0.12)), DARK);
      const v = u + s * 2.58;
      if (k < 3) fbox(out, 'trim', F, v - 0.5, v + 0.5, FLOOR, 16.4, 0, 0.32, PALE);
      urn(out, detail, ...pointOf(F, v), TOP);
    }
  fbox(out, 'stone', F, -6.4, 6.4, FOOT, EAVE, 0, 1.3, STONE);
  fbox(out, 'trim', F, -7.2, 7.2, 16.4, EAVE + 0.1, 0, 2.2, PALE, { bottom: true });
  pediment(out, detail, shiftF(F, 1.3), 0, 6.8, 3.4);
  const G = shiftF(F, 1.3);
  arched(out, detail, G, 0, 5.4, 1.9, 11.6, { rim: 0.45 });
  if (detail > 1) {
    for (const u of [-5.2, -3.6, 3.6, 5.2]) {
      const p = G.P(u, 0, 0.45);
      fbox(out, 'trim', G, u - 0.75, u + 0.75, FLOOR, 5.7, 0, 1.1, PALE);
      ionic(out, detail, p[0], p[2], 5.7, 13.9, 0.6);
    }
    fbox(out, 'stone', G, -6.4, -2.9, 13.9, 16.4, 0, 1, PALE, { bottom: true });
    fbox(out, 'stone', G, 2.9, 6.4, 13.9, 16.4, 0, 1, PALE, { bottom: true });
    fan(out, 'gold', circle(shiftF(G, 0.36), 0, 16.6, 1, 0, detail > 2 ? 16 : 8), GOLD);
    fan(out, 'paint', circle(shiftF(G, 0.42), 0, 16.6, 0.78, 0, detail > 2 ? 16 : 8), IRON);
  }
  // Chimneys, and the low roof behind the pediment.
  for (const x of [-27, -6.7, 6.7, 27]) {
    box(out, 'stone', [x - 0.95, 17, -68.2], [x + 0.95, 25.4, -65.2], STONE);
    if (detail > 1) box(out, 'trim', [x - 1.2, 24.5, -68.45], [x + 1.2, 25.1, -64.95], PALE, true);
  }
  box(out, 'slate', [-5.6, 17, -71.2], [5.6, 21.6, -62.6], SLATE);
  roof(out, 'lead', [-5.6, -71.2, 5.6, -62.6], 21.6, 23.9, 'x', LEAD, { over: 0.25 });
}
/** A pediment standing on the cornice, d outward from its wall. */
function pediment(out, detail, F, u, half, rise, y = EAVE, deep = 1) {
  const A = [u - half, y + 0.05],
    B = [u + half, y + 0.05],
    C = [u, y + rise];
  fan(out, 'stone', [F.P(...A, 0.3), F.P(...B, 0.3), F.P(...C, 0.3)], PALE);
  for (const [p, q] of [[A, C], [C, B]]) {
    const low = (r, d) => F.P(r[0], r[1], d),
      high = (r, d) => F.P(r[0], r[1] + 0.75, d);
    facing(out, 'trim', [low(p, deep), low(q, deep), high(q, deep), high(p, deep)], [F.P(0, 0, 1)[0] - F.P(0, 0, 0)[0], 0, F.P(0, 0, 1)[2] - F.P(0, 0, 0)[2]], PALE);
    facing(out, 'trim', [high(p, deep), high(q, deep), high(q, -1.2), high(p, -1.2)], [0, 1, 0], PALE);
    facing(out, 'trim', [low(p, deep), low(q, deep), low(q, 0), low(p, 0)], [0, -1, 0], PALE);
    facing(out, 'stone', [low(p, -1.2), low(q, -1.2), high(q, -1.2), high(p, -1.2)], [F.P(0, 0, 0)[0] - F.P(0, 0, 1)[0], 0, F.P(0, 0, 0)[2] - F.P(0, 0, 1)[2]], PALE);
  }
  for (const [p, s] of [[A, -1], [B, 1]]) {
    const o = F.P(0, 0, 0),
      e = F.P(s, 0, 0);
    facing(out, 'trim', [F.P(p[0], p[1], deep), F.P(p[0], p[1] + 0.75, deep), F.P(p[0], p[1] + 0.75, -1.2), F.P(p[0], p[1], -1.2)], [e[0] - o[0], 0, e[2] - o[2]], PALE);
  }
}

// ------------------------------------------------------------------------------ roofs

function roofs(out, detail) {
  // The front wings: steep slate at the foot, a flatter slope to a leaded ridge.
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [8, 50] : [-50, -8];
    const line = [[8.2, 17.1], [7.7, 18.2], [6.3, 20.3], [0, 22.7]];
    for (const t of [-1, 1])
      for (let i = 0; i + 1 < line.length; i++) {
        const [p, q] = [line[i], line[i + 1]];
        facing(out, i ? 'slate' : 'lead', [[a, p[1], t * p[0]], [b, p[1], t * p[0]], [b, q[1], t * q[0]], [a, q[1], t * q[0]]], [0, 0.6, t], i ? SLATE : LEAD);
      }
    for (const x of [a, b]) facing(out, 'slate', [...line.map(([z, y]) => [x, y, z]), ...line.slice(0, -1).reverse().map(([z, y]) => [x, y, -z])], [x === a ? -1 : 1, 0, 0], SLATE);
    if (detail > 1) {
      box(out, 'lead', [a, 22.55, -0.35], [b, 22.95, 0.35], LEAD);
      for (const t of [-1, 1]) beam(out, 'lead', [a, 20.3, t * 6.35], [b, 20.3, t * 6.35], 0.5, 0.35, LEAD);
      const n = detail > 2 ? 12 : 6;
      for (let i = 0; i < n; i++) {
        const x = s * (13 + ((i + 0.5) / n) * 34);
        for (const t of [-1, 1]) facing(out, 'glass', [[x - 0.6, 18.75, t * 7.42], [x + 0.6, 18.75, t * 7.42], [x + 0.6, 19.75, t * 6.75], [x - 0.6, 19.75, t * 6.75]], [0, 0.6, t], GLASS);
      }
    }
  }
  // The galleries round the court: slate foot, zinc back, a long glazed slope towards the garden.
  const eave = [[60.6, -10.6], [40.6, -59.5], [28.4, -69.8]],
    knee = [[58.4, -10.6], [38.8, -58], [28, -67.6]],
    ridge = [[49.4, -10.6], [31.9, -59.2], [26, -62]];
  for (const s of [-1, 1]) {
    const M = (list, y) => list.map(([x, z]) => [s * x, y, z]);
    const E0 = [...M(eave, 17.1), [0, 17.1, -69.8]],
      K = [...M(knee, 21.1), [0, 21.1, -67.6]],
      R = [...M(ridge, 22.8), [0, 22.8, -62]];
    const dirs = [[s, 0.6, -0.4], [s * 0.6, 0.6, -0.8], [0, 0.6, -1]];
    sheet(out, 'slate', E0, K, (i) => dirs[i], SLATE);
    sheet(out, 'lead', K, R, (i) => [dirs[i][0] * 0.1, 1, dirs[i][2] * 0.1], ZINC);
    // Inner slope: from the ridge down to the half-round wall of the court.
    const n = pick(detail, 3, 4, 8, 10),
      r = 30.9,
      line = [...ridge, [0, -62]];
    // Each ray from the court's middle meets the ridge once; the ridge's corners have rays of their own.
    const meet = (t) => {
      const [c, d] = [Math.cos(t), -Math.sin(t)];
      for (let i = 0; i + 1 < line.length; i++) {
        const [p, q] = [line[i], line[i + 1]],
          e = [q[0] - p[0], q[1] - p[1]],
          w = [p[0], p[1] + 18],
          k = c * e[1] - d * e[0];
        const u = (w[1] * c - w[0] * d) / -k,
          v = (w[0] * e[1] - w[1] * e[0]) / k;
        if (u > -1e-6 && u < 1 + 1e-6 && v > 0) return [v * c, -18 + v * d];
      }
      return line.at(-1);
    };
    const turns = [...Array.from({ length: n + 1 }, (_, i) => (i / n) * (Math.PI / 2)), ...ridge.slice(1).map(([x, z]) => Math.atan2(-18 - z, x))].sort((p, q) => p - q).filter((t, i, all) => !i || t - all[i - 1] > 0.02);
    const A = [[s * r, 17.5, -10.6], ...turns.map((t) => [s * r * Math.cos(t), 17.5, -18 - r * Math.sin(t)])],
      B = [[s * 49.4, 22.8, -10.6], ...turns.map((t) => {
        const [x, z] = meet(t);
        return [s * x, 22.8, z];
      })];
    sheet(out, 'lead', A, B, () => [0, 1, 0], ZINC);
    if (detail > 0)
      for (let i = 1; i + 1 < A.length; i++) {
        const P = (u, v) => mix(mix(A[i], A[i + 1], u), mix(B[i], B[i + 1], u), v).map((c, k) => (k === 1 ? c + 0.16 : c));
        facing(out, 'glass', [P(0.06, 0.24), P(0.94, 0.24), P(0.94, 0.78), P(0.06, 0.78)], [0, 1, 0], SKYLIGHT);
        if (detail > 1) for (const u of detail > 2 ? [0.25, 0.5, 0.75] : [0.5]) strip(out, 'paint', P(u, 0.24), P(u, 0.78), [0, 1, 0], detail > 2 ? 0.18 : 0.3, 0.08, LEAD);
      }
    // Gable against the front range.
    facing(out, 'lead', [[s * 60.6, 17.1, -10.6], [s * 58.4, 21.1, -10.6], [s * 49.4, 22.8, -10.6], [s * r, 17.5, -10.6], [s * r, 17.1, -10.6]], [0, 0, 1], ZINC);
    if (detail > 1) beamLine(out, R, 0.6, 0.3);
  }
}
const beamLine = (out, points, w, h) => {
  for (let i = 0; i + 1 < points.length; i++) beam(out, 'lead', points[i], points[i + 1], w, h, LEAD);
};

/** The slate roof of an end pavilion: four bulging faces up to a short leaded ridge. */
function pavilionRoof(out, detail, s) {
  const X = 55.1;
  const rows = detail > 1
    ? [[17.1, 6.9, 10], [19.4, 6.8, 9.9], [21.8, 6.2, 9.3], [23.9, 5, 8.3], [25.6, 3.4, 7.2], [26.7, 1.7, 6.3]]
    : detail
      ? [[17.1, 6.9, 10], [21.4, 6.4, 9.5], [24.8, 4.3, 7.8], [26.7, 1.7, 6.3]]
      : [[17.1, 6.9, 10], [22.4, 6, 9.1], [26.9, 1.4, 6.2]];
  const c = s * X,
    P = (r, i, j) => [c + i * r[1], r[0], j * r[2]];
  for (let k = 0; k + 1 < rows.length; k++) {
    const [r, q] = [rows[k], rows[k + 1]];
    for (const t of [-1, 1]) {
      facing(out, 'slate', [P(r, -1, t), P(r, 1, t), P(q, 1, t), P(q, -1, t)], [0, 0.6, t], SLATE);
      facing(out, 'slate', [P(r, t, -1), P(r, t, 1), P(q, t, 1), P(q, t, -1)], [t, 0.6, 0], SLATE);
    }
    if (detail > 1)
      for (const i of [-1, 1]) for (const j of [-1, 1]) beam(out, 'lead', P(r, i, j), P(q, i, j), 0.85, 0.55, LEAD);
  }
  const top = rows.at(-1);
  box(out, 'lead', [c - top[1] - 0.2, 26.6, -top[2] - 0.2], [c + top[1] + 0.2, 27.2, top[2] + 0.2], LEAD, true);
  if (detail < 1) return;
  for (const t of [-1, 1]) {
    lathe(out, 'lead', [c, t * 5], detail > 1 ? [[27.1, 0.8, 0.8], [27.7, 0.5, 0.5], [28.5, 0.22, 0.22], [29.2, 0.55, 0.55], [29.8, 0.2, 0.2], [32.4, 0, 0]] : [[27.1, 0.8, 0.8], [31, 0, 0]], detail > 2 ? 8 : 4, DARK_LEAD, { capTop: false });
    if (detail > 1) {
      // A round window in each long face.
      const F = facade([c + t * 5.75, 0], [0, -t]);
      ringWindow(out, detail, F, 0, 22.6, 0.75, 0.8);
    }
  }
}
/** A round window in a lead collar standing d out from a curved roof. */
function ringWindow(out, detail, F, u, y, r, d) {
  const n = detail > 2 ? 12 : 6,
    a = circle(F, u, y, r, d, n),
    b = circle(F, u, y, r * 1.45, d, n),
    c = circle(F, u, y, r * 1.45, -0.8, n);
  fan(out, 'glass', circle(F, u, y, r, d - 0.12, n), DARK);
  const e = circle(F, u, y, r, d - 0.12, n);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    quad4(out, 'lead', b[i], b[k], a[k], a[i], LEAD);
    quad4(out, 'lead', c[i], c[k], b[k], b[i], LEAD);
    quad4(out, 'lead', a[i], a[k], e[k], e[i], DARK_LEAD);
  }
}

function pavilions(out, detail) {
  for (const s of [-1, 1]) {
    pavilionRoof(out, detail, s);
    if (detail < 1) continue;
    const F = facade([s * 55.6, 12], [1, 0]);
    pediment(out, detail, F, 0, 5.4, 2.5);
    arched(out, detail, F, 0, 5.2, 1.95, 11.2, { rim: 0.45 });
    if (detail > 1) {
      for (const u of [-4.7, -3.2, 3.2, 4.7]) {
        fbox(out, 'trim', F, u - 0.72, u + 0.72, FLOOR, 5.7, 0, 1.1, PALE);
        const p = F.P(u, 0, 0.45);
        ionic(out, detail, p[0], p[2], 5.7, 13.9, 0.6);
      }
      for (const [a, b] of [[-5.5, -2.5], [2.5, 5.5]]) {
        fbox(out, 'stone', F, a, b, 13.9, EAVE - 0.1, 0, 1, PALE, { bottom: true });
        fbox(out, 'trim', F, a - 0.4, b + 0.4, 16.4, EAVE + 0.05, 0, 1.9, PALE, { bottom: true });
      }
      fbox(out, 'trim', F, -1.6, 1.6, 13.9, 16.7, 0, 0.45, WARM, { bottom: true });
      square(out, detail, F, 0, 1.1, 0.9, 3, DARK, 0.18);
      if (detail > 2) fbox(out, 'paint', F, -2.3, 2.3, 5, 6, 0.9, 1.1, IRON, { bottom: true });
    }
    // The reclining figure in its scrolled frame over the curved flank.
    const G = facade([s * 66.2, 0], [0, -s]);
    fbox(out, 'stone', G, -2.6, 2.6, EAVE, 20.4, -0.9, 0.3, PALE);
    if (detail > 1) {
      fan(out, 'stone', arch(0, 2.6, 20.3, 20.4, 6, 0.5).reverse().map(([u, y]) => G.P(u, y, 0.3)), PALE);
      fan(out, 'stone', arch(0, 2.6, 20.3, 20.4, 6, 0.5).map(([u, y]) => G.P(u, y, -0.9)), PALE);
      const A = arch(0, 2.6, 20.3, 20.4, 6, 0.5);
      for (let i = 1; i + 2 < A.length; i++) facing(out, 'trim', [G.P(...A[i], 0.6), G.P(...A[i + 1], 0.6), G.P(...A[i + 1], -0.9), G.P(...A[i], -0.9)], [(A[i][0] + A[i + 1][0]) * 0, 1, 0], PALE);
      const p = G.P(0, 0, 0.5);
      figure(out, 'stone', p[0], 17.4, p[2], 3, PALE, { n: detail > 2 ? 8 : 5, turn: 1.4, lift: 0.05 });
      for (const u of [-3.6, 3.6]) fbox(out, 'stone', G, u - 1, u + 1, EAVE, 19.2, -0.8, 0.2, PALE);
    }
    if (detail > 1) for (const [x, z] of [[62.1, 11.6], [49.4, 11.6], [64, 9.6], [65.4, 5.6], [64, -9.6], [65.4, -5.6]]) urn(out, detail, s * x, z, TOP);
  }
}

function towers(out, detail) {
  for (const s of [-1, 1]) {
    const c = [s * TOWER[0], TOWER[1]],
      n = pick(detail, 6, 8, 16, 24),
      turn = Math.PI / n;
    lathe(out, 'slate', c, pick(detail,
      [[17.1, 7, 7], [22.6, 5.8, 5.8], [27, 2.2, 2.2]],
      [[17.1, 7, 7], [21.4, 6.4, 6.4], [24.6, 4.6, 4.6], [26.8, 2, 2]],
      [[17.1, 7, 7], [19.6, 6.8, 6.8], [21.8, 6.1, 6.1], [23.8, 5, 5], [25.4, 3.6, 3.6], [26.5, 2.2, 2.2]],
      [[17.1, 7, 7], [19.6, 6.8, 6.8], [21.8, 6.1, 6.1], [23.8, 5, 5], [25.4, 3.6, 3.6], [26.5, 2.2, 2.2]]), n, SLATE, { rotation: turn });
    lathe(out, 'lead', c, detail > 1 ? [[26.3, 2.5, 2.5], [26.9, 2.5, 2.5], [27.3, 1.7, 1.7], [28.1, 1.3, 1.3], [28.7, 0.5, 0.5], [29.4, 0.7, 0.7], [29.9, 0.25, 0.25], [33, 0, 0]] : [[26.6, 2.3, 2.3], [28.6, 1, 1], [31.5, 0, 0]], detail > 2 ? 12 : detail > 1 ? 8 : 5, LEAD, { capTop: false });
    if (detail < 2) continue;
    const rows = [[17.1, 7], [19.6, 6.8], [21.8, 6.1], [23.8, 5], [25.4, 3.6], [26.5, 2.2]];
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * 2 * Math.PI,
        P = ([y, r]) => [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
      for (let k = 0; k + 1 < rows.length; k++) beam(out, 'lead', P(rows[k]), P(rows[k + 1]), 0.75 - k * 0.07, 0.4, LEAD);
      ringWindow(out, detail, tangent(c, 5.35, (i / 8) * 2 * Math.PI), 0, 24, 0.42, 0.25);
      const b = ((i + 0.5) / 8) * 2 * Math.PI,
        [vx, vz] = [c[0] + 7.9 * Math.cos(b), c[1] + 7.9 * Math.sin(b)];
      if (Math.cos(b) * s > -0.3 && Math.sin(b) < 0.5) urn(out, detail, vx, vz, TOP);
    }
  }
}

// ------------------------------------------------------------------------------ the front

function wings(out, detail) {
  const F = facade([0, 5.9], [1, 0]),
    P = facade([0, 9.4], [1, 0]);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [10.4, 49] : [-49, -10.4];
    box(out, 'trim', [a, COURT - 0.3, 5.6], [b, FLOOR, 9.7], PALE);
    box(out, 'stone', [a, 13.9, 5.6], [b, EAVE, 9.2], PALE, true);
    box(out, 'trim', [a, 16.4, 9.1], [b, EAVE + 0.05, 10.2], PALE, true);
    box(out, 'stone', [a, EAVE - 0.1, 8.7], [b, TOP, 9.3], STONE);
    if (detail > 2) {
      box(out, 'trim', [a, TOP - 0.25, 8.6], [b, TOP, 9.45], PALE, true);
      const n = 38;
      for (let k = 0; k < n; k++) {
        const u = a + ((k + 0.5) / n) * (b - a);
        fbox(out, 'trim', facade([0, 9.3], [1, 0]), u - 0.2, u + 0.2, EAVE + 0.45, TOP - 0.25, 0, 0.14, PALE);
      }
    }
    if (detail === 1) flat(out, 'stone', F, a, b, FLOOR, 13.9, 0.14, SHADE);
    for (let i = 0; i < 10; i++) {
      const x = s * (13.1 + i * 3.62);
      if (detail > 0) {
        box(out, 'trim', [x - 0.75, FLOOR - 0.1, 7.5], [x + 0.75, 5.7, 9.1], PALE);
        ionic(out, detail, x, 8.3, 5.7, 13.9, 0.62);
      }
      if (detail < 2) continue;
      urn(out, detail, x, 9, TOP);
      const u = s * (14.9 + i * 3.62);
      if (i < 9) {
        square(out, detail, F, u, 1.05, 5.2, 10.4, GLASS, 0.3);
        flat(out, 'trim', F, u - 1.2, u + 1.2, 11.2, 13.2, detail > 2 ? 0.08 : 0.12, WARM);
        if (detail > 2) fbox(out, 'paint', P, u - 1, u + 1, FLOOR + 0.05, 5.65, 0.05, 0.2, IRON, { bottom: true });
        square(out, detail, P, u, 0.7, 1.2, 3.2, DARK, 0.18);
      }
    }
    // Two plain bays between the colonnade and the porch.
    box(out, 'stone', [s > 0 ? 9.6 : -12.2, COURT - 0.2, 5.6], [s > 0 ? 12.2 : -9.6, EAVE, 9.3], STONE);
  }
}

const ARCH_Y = 17.2;
function porch(out, detail) {
  // Piers with paired columns, carrying groups; the arch springs from their cornice.
  for (const s of [-1, 1]) {
    const X = (a, b, y, Y, z0, z1, slot, color, bottom = false) => box(out, slot, [s > 0 ? a : -b, y, z0], [s > 0 ? b : -a, Y, z1], color, bottom);
    X(5.5, 11, FOOT, EAVE, 6, 13.6, 'stone', STONE);
    X(6.9, 11.1, FOOT, 5.7, 13.4, 15.5, 'trim', WARM);
    X(6.9, 11.1, 13.9, EAVE, 13.4, 15.2, 'stone', PALE, true);
    X(6.5, 11.9, 16.4, EAVE + 0.1, 5.8, 16, 'trim', PALE, true);
    if (detail > 0) for (const x of detail > 1 ? [8, 9.95] : [8.9]) ionic(out, detail, s * x, 14.4, 5.7, 13.9, detail > 1 ? 0.68 : 1);
    X(7.6, 10.9, EAVE, 18, 11.6, 15, 'stone', PALE);
    allegory(out, detail, 'stone', s * 9.3, 17.9, 13.4, 5, 1.6, PALE);
    if (detail > 1) allegory(out, detail, 'stone', s * 7.6, 1.2, 17.6, 3.4, 1.3, PALE);
    if (detail > 1) X(6.1, 9.1, FOOT, 1.3, 16.2, 19, 'trim', WARM);
  }
  arches(out, detail);
  gate(out, detail);
}

/** The arch's outer ring, stepped mouldings, and the lead vault running back to the dome. */
function arches(out, detail) {
  const steps = pick(detail, 4, 5, 9, 16),
    zf = 15;
  const curve = (r) => Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.PI - (i / steps) * Math.PI;
    return [r * Math.cos(t), ARCH_Y + r * Math.sin(t)];
  });
  const [o, m, n] = [curve(7.6), curve(6.5), curve(5.5)];
  const z1 = zf + 0.4,
    back = 11.2;
  for (let i = 0; i < steps; i++) {
    const t = Math.PI - ((i + 0.5) / steps) * Math.PI,
      up = [Math.cos(t), Math.sin(t), 0];
    const V = (p, z) => [p[0], p[1], z];
    facing(out, 'stone', [V(o[i], z1), V(o[i + 1], z1), V(m[i + 1], z1), V(m[i], z1)], [0, 0, 1], PALE);
    facing(out, 'trim', [V(m[i], z1), V(m[i + 1], z1), V(m[i + 1], zf - 0.6), V(m[i], zf - 0.6)], up.map((v) => -v), PALE);
    facing(out, 'stone', [V(m[i], zf - 0.6), V(m[i + 1], zf - 0.6), V(n[i + 1], zf - 0.6), V(n[i], zf - 0.6)], [0, 0, 1], PALE);
    facing(out, 'stone', [V(n[i], zf - 0.6), V(n[i + 1], zf - 0.6), V(n[i + 1], back), V(n[i], back)], up.map((v) => -v), WARM);
    facing(out, 'lead', [V(o[i], z1), V(o[i + 1], z1), V(o[i + 1], 4), V(o[i], 4)], up, LEAD);
    if (detail > 2 && i % 2 === 0) {
      const p = mix(V(o[i], 0), V(o[i + 1], 0), 0.5);
      strip(out, 'lead', [p[0], p[1], z1 - 0.1], [p[0], p[1], 7], up, 0.16, 0.1, DARK_LEAD);
    }
  }
  // The wall under the arch.
  const B = facade([0, back], [1, 0]);
  flat(out, 'stone', B, -5.6, 5.6, FLOOR - 0.6, ARCH_Y, 0, PALE);
  fan(out, 'stone', n.slice().reverse().map(([u, y]) => B.P(u, y, 0)), PALE);
}

/** The gilded gate, the group over it and the broad stair. */
function gate(out, detail) {
  const B = facade([0, 11.2], [1, 0]),
    back = 11.2;
  if (detail === 1) flat(out, 'gold', B, -2.6, 2.6, FLOOR, 13.2, 0.14, GOLD);
  if (detail > 1) {
    const k = detail > 2 ? 10 : 5,
      hole = arch(0, 2.9, FLOOR, 11.4, k);
    pane(out, 'glass', B, hole, 0.1, DARK);
    band(out, 'trim', B, hole, arch(0, 3.6, FLOOR, 11.4, k), 0.4, PALE, true);
    // Bars and scrolls of the gate.
    const N = detail > 2 ? 11 : 5;
    for (let i = 0; i <= N; i++) {
      const u = -2.75 + (5.5 * i) / N,
        h = 11.4 + Math.sqrt(Math.max(0, 2.75 ** 2 - u * u)) - 0.15;
      fbox(out, 'gold', B, u - (detail > 2 ? 0.09 : 0.2), u + (detail > 2 ? 0.09 : 0.2), FLOOR, Math.max(11.4, h), 0.1, 0.3, GOLD);
    }
    for (const y of detail > 2 ? [5, 7.6, 9.2, 11.3] : [7.6, 11.3]) fbox(out, 'gold', B, -2.85, 2.85, y, y + 0.3, 0.1, 0.36, GOLD, { bottom: true });
    if (detail > 2) {
      fan(out, 'gold', circle(shiftF(B, 0.4), 0, 12.7, 0.8, 0, 12), GOLD);
      for (const u of [-1.5, 1.5]) fan(out, 'gold', circle(shiftF(B, 0.4), u, 8.4, 0.62, 0, 10), GOLD);
    }
    // The group in the tympanum.
    fbox(out, 'trim', B, -5.4, 5.4, 15.1, 15.7, 0, 0.8, PALE, { bottom: true });
    for (const [u, h] of [[-2.8, 2.6], [0, 4], [2.8, 2.6]]) figure(out, 'stone', u, 15.7, back + 0.5, h, PALE, { n: detail > 2 ? 8 : 5, turn: u < 0 ? 2.7 : 0.4, lift: 0.1 });
  }
  // The broad stair.
  const count = pick(detail, 0, 3, 7, 14);
  box(out, 'trim', [-5.6, FOOT, 5], [5.6, FLOOR, 13.6], WARM);
  for (let i = 0; i < count; i++) {
    const y = FLOOR - ((i + 1) / (count + 1)) * FLOOR,
      z = 13.6 + (i / count) * 7.4,
      Z = 13.6 + ((i + 1) / count) * 7.4,
      w = i / count > 0.25 ? 6 : 5.6;
    box(out, 'trim', [-w, FOOT, z - 0.1], [w, y, Z], WARM);
  }
}

// ------------------------------------------------------------------------------ the dome

const DOME = [[17.1, 10.9], [20.4, 10.8], [22.6, 10.5], [24.8, 9.9], [26.9, 9], [28.7, 7.8], [30.3, 6.3], [31.5, 4.8], [32.3, 3.7]];
function dome(out, detail) {
  const n = pick(detail, 8, 16, 32, 48),
    turn = Math.PI / n;
  const rows = pick(detail, [DOME[0], DOME[3], DOME[6], DOME[8]], [DOME[0], DOME[2], DOME[4], DOME[6], DOME[8]], DOME, DOME);
  lathe(out, 'slate', [0, 0], rows.map(([y, r]) => [y, r, r]), n, SLATE, { rotation: turn });
  // The block it stands on, with the garden porch behind.
  extrude(out, 'stone', ring(0, 0, 11.6, 11.6, 8, Math.PI / 8), 13, EAVE + 1.2, PALE);
  box(out, 'stone', [-7, FOOT, -14.2], [7, EAVE, -8], STONE);
  box(out, 'trim', [-7.5, 16.4, -14.9], [7.5, EAVE + 0.1, -8], PALE, true);
  if (detail > 0) {
    box(out, 'stone', [-6.6, EAVE, -14], [6.6, 18.6, -13.2], STONE);
    const G = facade([0, -14.2], [-1, 0]);
    arched(out, detail, G, 0, COURT, 2.2, 9.6, { rim: 0.5 });
    for (const s of [-1, 1]) {
      arched(out, detail, G, s * 4.6, COURT, 1.05, 9.4);
      box(out, 'stone', [s * 5.6 - 0.9, EAVE, -14.6], [s * 5.6 + 0.9, 19.6, -12.8], PALE);
      if (detail > 1) figure(out, 'gold', s * 5.6, 19.5, -13.7, 3.6, GOLD, { n: detail > 2 ? 8 : 5, turn: s > 0 ? 0.3 : 2.8, lift: 0.22 });
    }
  }
  const lead = (list, sides, color, cap = false) => lathe(out, 'lead', [0, 0], list.map(([y, r]) => [y, r, r]), sides, color, { rotation: Math.PI / sides, capTop: cap });
  // Lead crown, open lantern, spire.
  const k = pick(detail, 6, 8, 16, 24);
  lead(detail > 1 ? [[31.4, 5.1], [32, 4.6], [32.4, 4.1], [33.3, 4], [33.5, 3.4]] : [[31.4, 5], [33.4, 3.6]], k, LEAD, true);
  if (detail > 1) {
    lead([[33.4, 1.5], [36.7, 1.5]], 8, DARK_LEAD);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * 2 * Math.PI,
        [x, z] = [2.65 * Math.cos(a), 2.65 * Math.sin(a)];
      lathe(out, 'lead', [x, z], detail > 2 ? [[33.4, 0.34, 0.34], [35, 0.24, 0.24], [35.9, 0.4, 0.4], [36.7, 0.34, 0.34]] : [[33.4, 0.32, 0.32], [36.7, 0.32, 0.32]], detail > 2 ? 6 : 4, LEAD, { capTop: false });
      if (detail > 2) lathe(out, 'lead', [x * 1.08, z * 1.08], [[37.1, 0.2, 0.2], [37.7, 0.3, 0.3], [38.6, 0, 0]], 5, LEAD, { capTop: false });
    }
    lathe(out, 'lead', [0, 0], [[36.6, 3.15, 3.15], [37.2, 3.25, 3.25], [37.3, 2.3, 2.3], [38.3, 1.3, 1.3], [39.7, 0.62, 0.62], [40.7, 0.85, 0.85], [41.1, 0.45, 0.45], [41.6, 0.7, 0.7], [42.2, 0.35, 0.35], [44, 0, 0]], detail > 2 ? 12 : 8, LEAD, { capTop: false, capBottom: true });
  } else lead([[33.3, 2.9], [37, 2.9], [38.2, 1.4], [41.6, 0.6], [43.6, 0]], detail ? 6 : 4, LEAD);
  if (detail < 1) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI,
      b = a + Math.PI / 8;
    // Paired ribs of lead between the slate panels.
    if (detail > 1) {
      for (const d of detail > 2 ? [-0.105, 0.105] : [0])
        for (let q = 0; q + 1 < DOME.length; q++) {
          const P = ([y, r]) => [r * Math.cos(b + d), y, r * Math.sin(b + d)];
          beam(out, 'lead', P(DOME[q]), P(DOME[q + 1]), detail > 2 ? 0.62 : 1.9 - q * 0.12, detail > 2 ? 0.5 : 0.36, LEAD);
        }
      if (detail > 2)
        for (let q = 1; q + 1 < DOME.length; q++) {
          const P = ([y, r], d) => [(r + 0.1) * Math.cos(b + d), y, (r + 0.1) * Math.sin(b + d)];
          facing(out, 'lead', [P(DOME[q], -0.1), P(DOME[q], 0.1), P(DOME[q + 1], 0.1), P(DOME[q + 1], -0.1)], [Math.cos(b), 0.5, Math.sin(b)], ZINC);
        }
      ringWindow(out, detail, tangent([0, 0], 7.9, a), 0, 29.3, 0.62, 0.5);
    }
    // Great arched lunettes on the diagonals.
    if (i % 2 === 1) lunette(out, detail, a);
  }
}
function lunette(out, detail, a) {
  const F = tangent([0, 0], 10.4, a),
    k = detail > 2 ? 10 : detail > 1 ? 6 : 3,
    y = 18.4;
  const inner = arch(0, 2.1, y - 0.6, y + 1.6, k),
    outer = arch(0, 3, y - 0.6, y + 1.6, k);
  pane(out, 'glass', F, inner, 0.75, STAINED);
  band(out, 'lead', F, inner, outer, 1, LEAD);
  reveal(out, 'lead', F, inner, inner, 1, 0.75, DARK_LEAD);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [p, q] = [outer[i], outer[i + 1]];
    quad4(out, 'lead', F.P(...p, -2.6), F.P(...p, 1), F.P(...q, 1), F.P(...q, -2.6), ZINC);
  }
}

// ------------------------------------------------------------------------------ the garden court

function garden(out, detail) {
  const r = 26,
    o = 30.9;
  // Roof terrace of the half-round colonnade.
  const a = court(r - 0.6, detail),
    b = court(o + 0.1, detail);
  const up = (p, y) => [p[0], y, p[1]];
  for (let i = 0; i + 1 < a.length; i++) {
    const [p, q, P, Q] = [a[i], a[i + 1], b[i], b[i + 1]],
      mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (i && i + 2 < a.length ? 18 : 0)],
      l = Math.hypot(...mid) || 1,
      inward = i && i + 2 < a.length ? [-mid[0] / l, 0, -mid[1] / l] : [-Math.sign(p[0]), 0, 0];
    facing(out, 'trim', [up(p, 11.4), up(q, 11.4), up(q, 13.3), up(p, 13.3)], inward, PALE);
    facing(out, 'lead', [up(p, 13.3), up(q, 13.3), up(Q, 13.3), up(P, 13.3)], [0, 1, 0], ZINC);
    facing(out, 'trim', [up(p, 11.4), up(q, 11.4), up(Q, 11.4), up(P, 11.4)], [0, -1, 0], WARM);
  }
  if (detail > 1) {
    const line = court(r - 0.4, detail).reverse().map(([x, z]) => [x, z]);
    run(out, 'trim', line, 13.2, 14.2, -0.4, 0, PALE, { behind: true });
  }
  if (detail > 0) {
    // Columns in pairs along the ring, and dark arches on the wall behind.
    const n = pick(detail, 0, 9, 15, 19);
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * Math.PI,
        c = [Math.cos(t), -Math.sin(t)];
      for (const d of detail > 2 ? [-0.028, 0.028] : [0]) {
        const [x, z] = [r * Math.cos(t + d), -18 - r * Math.sin(t + d)];
        lathe(out, 'trim', [x, z], [[COURT - 0.1, 0.42, 0.42], [11.5, 0.38, 0.38]], detail > 2 ? 8 : 4, WARM, { capTop: false });
      }
      if (detail < 2) continue;
      const F = facade([o * c[0], -18 + o * c[1]], [-c[1], c[0]]),
        half = 1.4;
      const G = { ...F, P: (u, y, d) => F.P(u, y, d + 0.5) };
      square(out, 2, G, 0, half, COURT + 0.4, 9.4, GLASS);
      if (detail > 2) {
        // Gilded garlands between the columns.
        const g = facade([(r - 0.7) * c[0], -18 + (r - 0.7) * c[1]], [-c[1], c[0]]);
        for (const [p, q] of [[[-1.5, 11.2], [-0.7, 10.6]], [[-0.7, 10.6], [0.7, 10.6]], [[0.7, 10.6], [1.5, 11.2]]]) beam(out, 'gold', g.P(...p, 0.1), g.P(...q, 0.1), 0.18, 0.18, GOLD);
      }
    }
    const R = facade([0, -10], [-1, 0]);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) arched(out, detail, R, s * (10 + i * 4), COURT + 0.4, 1.25, 10.4);
  }
  if (detail < 1) return;
  // Paths of sand between three beds.
  const beds = [[[-21, -17], [-8.5, -17], [-10, -24.5], [-17.5, -29.5]], [[21, -17], [17.5, -29.5], [10, -24.5], [8.5, -17]], [[-7.5, -27], [7.5, -27], [12.5, -35], [6, -38.6], [-6, -38.6], [-12.5, -35]]];
  for (const bed of beds) extrude(out, 'paint', bed, COURT - 0.2, COURT + 0.8, GREEN);
  if (detail > 1)
    for (const [x, z, h] of [[-16, -21, 4.4], [-12, -19, 3.6], [15, -22, 4.6], [12, -19.5, 3.4], [-6, -35, 3.2], [6.5, -34.5, 3.4]])
      lathe(out, 'paint', [x, z], [[COURT, 0.25, 0.25], [COURT + h * 0.35, h * 0.38, h * 0.38], [COURT + h * 0.75, h * 0.34, h * 0.34], [COURT + h, h * 0.1, h * 0.1]], detail > 2 ? 9 : 6, GREEN);
  if (detail > 1) lathe(out, 'trim', [0, -22], [[COURT - 0.1, 3.4, 2.6], [COURT + 0.5, 3.4, 2.6]], detail > 2 ? 16 : 8, PALE);
}

// ------------------------------------------------------------------------------ levels

/** From far off: the walls and roofs, the arch of the porch and the domes. */
function skyline(out) {
  const right = flank(0),
    ringed = [[-48.8, 9.4], [48.8, 9.4], ...right, ...mirrored(right)];
  extrude(out, 'stone', ringed, FOOT, EAVE + 1, STONE, { holes: [court(28, 0)], topSlot: 'lead', topColor: ZINC });
  extrude(out, 'trim', court(28.2, 0), COURT - 1, COURT, SAND);
  roofs(out, 0);
  for (const s of [-1, 1]) {
    pavilionRoof(out, 0, s);
    flat(out, 'glass', facade([0, 9.4], [1, 0]), s > 0 ? 12 : -48, s > 0 ? 48 : -12, FLOOR, 13.9, 0.3, SHADE);
    box(out, 'stone', [s > 0 ? 5.5 : -11, FOOT, 8], [s > 0 ? 11 : -5.5, EAVE + 1, 15.2], PALE);
    allegory(out, 0, 'stone', s * 9.3, 17.9, 13.4, 5, 1.6, PALE);
  }
  box(out, 'trim', [-5.6, FOOT, 8], [5.6, FLOOR, 16], WARM);
  arches(out, 0);
  flat(out, 'gold', facade([0, 11.2], [1, 0]), -2.6, 2.6, FLOOR, 13.2, 0.3, GOLD);
  towers(out, 0);
  dome(out, 0);
}

function build(out, detail) {
  body(out, detail);
  roofs(out, detail);
  pavilions(out, detail);
  towers(out, detail);
  wings(out, detail);
  porch(out, detail);
  dome(out, detail);
  garden(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'slate', 'lead', 'trim', 'paint', 'gold', 'glass'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
