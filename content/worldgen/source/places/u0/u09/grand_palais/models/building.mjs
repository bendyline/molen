/**
 * Grand Palais, Paris: the stone exhibition palace of the 1900 fair by Deglane, Louvet and Thomas under
 * the largest glass roof in Europe. The nave runs north-south with a rounded hip at each end, a shorter
 * transept crosses it to the west, and a flattened glass dome with a lead lantern stands over the
 * crossing; the transept's east end is a great glazed arch under a green hood, behind the portico on
 * Avenue Winston-Churchill. Ionic colonnades fill both wings of that front, and Georges Récipon's
 * bronze quadrigas leap from its corners. A link range joins the nave to the Palais d'Antin (Palais de
 * la Découverte) on the west side, with its ringed dome, octagonal corner domes and triumphal porch.
 *
 * Frame (footprint.json): the dome's axis is the origin, +X runs to the Champs-Élysées end, +Z is the
 * front on Avenue Winston-Churchill. Y = 0 is that street. Plan and heights are read from IGN's LiDAR HD
 * surface model, the fronts from photographs. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.7 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36 },
};

const STONE = rgb('d9c9a8'),
  PALE = rgb('e4d8bd'),
  WARM = rgb('cdbb97'),
  SHADE = rgb('857b68'),
  MURAL = rgb('b39c7c'),
  MURAL_B = rgb('a3a48c'),
  ZINC = rgb('969da1'),
  LEAD = rgb('848b90'),
  DARK_LEAD = rgb('62686d'),
  HOOD = rgb('8fae8b'),
  HOOD_B = rgb('5f7a62'),
  VERDIGRIS = rgb('7db5a0'),
  BRONZE = rgb('3b3f3a'),
  IRON = rgb('6d777b'),
  SASH = rgb('aab4b6'),
  VAULT = rgb('8497a0'),
  VAULT_B = rgb('91a3aa'),
  GLASS = rgb('3b434a'),
  DARK = rgb('2b2825'),
  BLUE = rgb('26407f'),
  RED = rgb('b0282f'),
  WHITE = rgb('eceae4');

const FOOT = -2.5;
const EAVE = 17.7;
const TOP = 20.7;
const DECK = 24.7;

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

// ------------------------------------------------------------------------------ the stone body

/** Half of the palace's wall line, from the east wing round the north end to the link. */
function wallLine(detail) {
  const n = pick(detail, 3, 5, 15, 15),
    R = 80.5,
    a = Math.asin(30.4 / R);
  const end = Array.from({ length: n + 1 }, (_, i) => {
    const t = a - (2 * a * i) / n;
    return [118.3 - R + R * Math.cos(t), R * Math.sin(t)];
  });
  return detail > 0
    ? [[94.5, 48.7], [101.4, 48.7], [103.4, 47.2], [112.4, 38.4], [113.6, 36.6], [113.6, 30.4], ...end, [113.6, -30.4], [113.6, -38], [107.4, -42.7], [51.4, -42.7], [51.4, -101]]
    : [[94.5, 48.7], [103.4, 47.2], [112.6, 38.4], ...end, [112.6, -38], [107.4, -42.7], [51.4, -42.7], [51.4, -101]];
}
const mirrored = (path) => path.map(([x, z]) => [-x, z]).reverse();

function body(out, detail) {
  const north = wallLine(detail),
    south = mirrored(north);
  extrude(out, 'stone', [[-94.5, 44.6], [94.5, 44.6], ...north, ...south], FOOT, 19.3, STONE, { topSlot: 'lead', topColor: ZINC });
  for (const path of [north, south]) {
    if (detail > 1) run(out, 'trim', path, FOOT, 4.8, -0.2, 0.35, WARM);
    run(out, 'trim', path, detail > 1 ? 16.9 : 16.7, EAVE, -0.2, 0.95, PALE);
    if (detail > 2) run(out, 'trim', path, 14.5, 15, -0.2, 0.22, PALE);
    run(out, 'stone', path, EAVE, TOP, -0.65, 0.05, STONE, { behind: true });
    if (detail > 2) {
      run(out, 'trim', path, TOP - 0.3, TOP, -0.75, 0.2, PALE);
      run(out, 'trim', path, 5, 5.35, -0.2, 0.25, PALE);
    }
  }
  // Windows of the rounded ends and of the west side.
  for (const s of [-1, 1]) {
    const path = s > 0 ? north : south;
    for (let i = 0; i + 1 < path.length; i++) {
      const F = wallFace(path[i], path[i + 1]),
        mid = (path[i][0] + path[i + 1][0]) / 2;
      if (Math.abs(mid) > 112 && F.length < 5 && detail > 1 && Math.abs(path[i][1]) < 30.5 && Math.abs(path[i + 1][1]) < 30.5) {
        const m = F.length / 2;
        arched(out, detail, F, m, 5.6, 0.95, 8.7, { tint: PALE });
        square(out, detail, F, m, 0.7, 11.4, 13.5);
        square(out, detail, F.P ? shiftF(F, 0.35) : F, m, 0.6, 1.6, 3.2, DARK, 0.18);
        fbox(out, 'trim', F, -0.34, 0.34, 4.8, 16.9, 0, 0.42, PALE);
        if (detail > 2) fbox(out, 'trim', F, -0.48, 0.48, 15.6, 16.5, 0, 0.6, PALE, { bottom: true });
      } else if (detail === 1 && F.length > 10 && Math.abs(mid) > 112) {
        for (const t of [0.17, 0.5, 0.83]) flat(out, 'glass', F, F.length * t - 0.95, F.length * t + 0.95, 5.6, 13.4, 0.14, GLASS);
      } else if (detail > 0 && F.length > 40 && Math.abs(path[i][1] + 42.7) < 0.1) {
        const n = detail > 1 ? 12 : 6;
        for (let k = 0; k < n; k++) {
          const u = ((k + 0.5) / n) * F.length;
          arched(out, detail, F, u, 6, 1.1, 11.2);
          if (detail > 1) square(out, detail, shiftF(F, 0.35), u, 0.8, 1.4, 3.4, DARK, 0.18);
          if (detail > 1 && k) fbox(out, 'trim', F, (k / n) * F.length - 0.4, (k / n) * F.length + 0.4, 4.8, 16.9, 0, 0.3, PALE);
        }
      } else if (detail > 0 && F.length > 40) {
        const n = detail > 1 ? 9 : 5;
        for (let k = 0; k < n; k++) {
          const u = 3 + ((k + 0.5) / n) * 46;
          arched(out, detail, F, u, 6, 1.1, 11.2);
          if (detail > 1) square(out, detail, shiftF(F, 0.35), u, 0.8, 1.4, 3.4, DARK, 0.18);
        }
      }
    }
    // Two pairs of columns stand in the middle of the rounded end, with vases over them.
    for (const z of [-5.2, 5.2]) {
      const [a, b] = [s * 117.2, s * 120.5];
      box(out, 'trim', [Math.min(a, b), FOOT, z - 1.9], [Math.max(a, b), 4.8, z + 1.9], WARM);
      box(out, 'trim', [Math.min(a, b - s * 0.2), 14.5, z - 1.8], [Math.max(a, b - s * 0.2), TOP, z + 1.8], PALE, true);
      for (const w of [-1.05, 1.05]) {
        ionic(out, detail, s * 119.5, z + w, 4.8, 14.5, 0.62, [0, 1]);
        if (detail > 1) vase(out, detail, s * 119.6, TOP, z + w);
      }
    }
  }
}
/** The facade plane moved `d` outward. */
const shiftF = (F, d) => ({ ...F, P: (u, y, e) => F.P(u, y, e + d) });

/** The roof over the galleries: a skirt of glass and zinc rising from the parapet to the nave's foot. */
function galleries(out, detail) {
  const half = detail > 0
    ? [[[33, 42.2], [33, 31]], [[94, 42.2], [93, 31]], [[108.5, 30.5], [99, 24]], [[114.6, 14], [102.5, 11]], [[115.8, 0], [103.2, 0]], [[114.6, -14], [102.5, -11]], [[108.5, -30.5], [99, -24]], [[94, -40.6], [93, -31]], [[28, -40.6], [28, -31]]]
    : [[[33, 42.2], [33, 31]], [[94, 42.2], [93, 31]], [[112, 24], [101, 20]], [[112, -24], [101, -20]], [[94, -40.6], [93, -31]], [[28, -40.6], [28, -31]]];
  const all = [...half, ...half.map((p) => p.map(([x, z]) => [-x, z])).reverse()],
    n = all.length;
  for (let i = 0; i < n; i++) {
    const [a, c] = all[i],
      [b, d] = all[(i + 1) % n],
      mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      away = [mid[0] - (c[0] + d[0]) / 2, 0, mid[1] - (c[1] + d[1]) / 2],
      low = (p) => [p[0], TOP, p[1]],
      high = (p) => [p[0], DECK, p[1]];
    facing(out, 'lead', [[a[0], 19.2, a[1]], [b[0], 19.2, b[1]], low(b), low(a)], away, ZINC);
    facing(out, 'lead', [low(a), low(b), high(d), high(c)], [away[0], 6, away[2]], ZINC);
    // Glazing set in the slope, clear of its edges.
    const long = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (detail > 0 && Math.abs(mid[0]) > 33) {
      const P = (s, t) => mix(mix(low(a), low(b), s), mix(high(c), high(d), s), t),
        e = 2.4 / long,
        nrm = unit(cross(P(1, 0).map((v, k) => v - P(0, 0)[k]), P(0, 1).map((v, k) => v - P(0, 0)[k]))),
        up = nrm[1] < 0 ? nrm.map((v) => -v) : nrm,
        lift = (p) => p.map((v, k) => v + up[k] * 0.12);
      facing(out, 'glass', [lift(P(e, 0.14)), lift(P(1 - e, 0.14)), lift(P(1 - e, 0.86)), lift(P(e, 0.86))], up, VAULT_B);
      if (detail > 1) {
        const m = Math.max(2, Math.round(long / (detail > 2 ? 2.4 : 6)));
        for (let k = 1; k < m; k++) {
          const s = e + ((1 - 2 * e) * k) / m;
          strip(out, 'paint', P(s, 0.14), P(s, 0.86), up, detail > 2 ? 0.16 : 0.3, 0.19, SASH);
        }
      }
    }
  }
  const inner = all.map(([, p]) => p);
  extrude(out, 'lead', inner, DECK - 0.4, DECK, ZINC);
  // Corner lanterns: low hipped roofs beside the rounded ends.
  for (const x of [-1, 1])
    for (const [z0, z1] of [[29.5, 40], [-40, -30.5]]) {
      const [a, b] = x > 0 ? [96, 107] : [-107, -96];
      if (detail > 0) {
        box(out, 'lead', [a, 19.2, z0], [b, 22.6, z1], ZINC);
        roof(out, 'lead', [a, z0, b, z1], 22.6, 26, 'x', DARK_LEAD, { over: 0.15 });
      }
    }
}

/** The link range on the west side: two lean-to roofs and, between them, the salon with its hipped glass. */
function link(out, detail) {
  const [z0, z1] = [-100, -40.6];
  for (const [low, high] of [[-50.2, -30], [50, 31]]) {
    const s = Math.sign(low),
      a = Math.min(low, high),
      b = Math.max(low, high),
      P = (x, y, z) => [x, y, z];
    facing(out, 'lead', [P(low, 19.2, z0), P(low, 19.2, z1), P(low, 20.6, z1), P(low, 20.6, z0)], [s, 0, 0], ZINC);
    facing(out, 'lead', [P(low, 20.6, z0), P(low, 20.6, z1), P(high, 23.8, z1), P(high, 23.8, z0)], [s, 6, 0], ZINC);
    for (const [z, t] of [[z0, -1], [z1, 1]]) facing(out, 'lead', [P(low, 19.2, z), P(high, 19.2, z), P(high, 23.8, z), P(low, 20.6, z)], [0, 0, t], ZINC);
    if (detail > 0) {
      const Q = (x, z) => [x, 20.6 + ((x - low) / (high - low)) * 3.2 + 0.12, z],
        [u, v] = [a + 4, b - 3];
      const n = detail > 1 ? 6 : 1;
      for (let i = 0; i < n; i++) {
        const c = -96 + (i / n) * 50,
          d = c + 50 / n - (n > 1 ? 1.2 : 0);
        facing(out, 'glass', [Q(u, c), Q(v, c), Q(v, d), Q(u, d)], [0, 1, 0], VAULT_B);
      }
    }
  }
  box(out, 'lead', [-30, 19.2, -99], [31, DECK, -31], ZINC);
  box(out, 'stone', [-28, 19.2, -97], [30, 27.8, -75], STONE);
  if (detail > 1) box(out, 'trim', [-28.5, 27.2, -97.5], [30.5, 27.9, -74.5], PALE, true);
  roof(out, 'glass', [-27, -96, 29, -76], detail > 1 ? 27.9 : 27.8, 33, 'x', VAULT_B, { over: 0 });
  if (detail > 1) {
    const [x0, x1] = [-17, 19];
    for (const [z, s] of [[-96, -1], [-76, 1]])
      for (let i = 0; i <= (detail > 2 ? 14 : 6); i++) {
        const x = x0 + (i / (detail > 2 ? 14 : 6)) * (x1 - x0);
        strip(out, 'paint', [x, 27.95, z], [x, 33, -86], unit([0, 10, s * 5.1]), detail > 2 ? 0.2 : 0.3, 0.08, SASH);
      }
    beam(out, 'lead', [x0, 33.05, -86], [x1, 33.05, -86], 0.8, 0.35, LEAD);
  }
}

// ------------------------------------------------------------------------------ the glass

const APEX = 40.9;
/** Rows of the vault's section: distance from its axis and height. */
const ROWS = [
  [[22.5, 25.3], [16, 33.7], [8.5, 38.6], [0, APEX]],
  [[22.5, 25.3], [17.5, 32.2], [10.5, 37.4], [0, APEX]],
  [[22.5, 25.3], [20, 28.8], [17.5, 32.2], [15, 34.6], [12.5, 36.3], [10, 37.6], [6, 39.3], [6, 40.3], [0, APEX]],
  [[22.5, 25.3], [20, 28.8], [17.5, 32.2], [15, 34.6], [12.5, 36.3], [10, 37.6], [6, 39.3], [6, 40.3], [0, APEX]],
];
/** Where an arm of the nave meets the crossing, by distance from its axis. */
const CROSS = [[22.5, 28.7], [20, 26.1], [17.5, 23.9], [15, 22.9], [12.5, 23], [10, 23.6], [6, 16.6], [0, 17.4]];

function vaults(out, detail) {
  const rows = ROWS[detail];
  const arms = [
    { M: (a, y, d) => [a, y, d], ridge: 79, base: [[92, 22.5], [97, 12], [98.6, 0], [97, -12], [92, -22.5]], ribs: 7 },
    { M: (a, y, d) => [-a, y, d], ridge: 79, base: [[92, 22.5], [97, 12], [98.6, 0], [97, -12], [92, -22.5]], ribs: 7 },
    { M: (a, y, d) => [d, y, -a], ridge: 46, base: [[58, 22.5], [70, 12.4], [70, -12.4], [58, -22.5]], ribs: 3 },
    { M: (a, y, d) => [d, y, a], ridge: 41, base: null, ribs: 3 },
  ];
  for (const { M, ridge, base, ribs } of arms) {
    const from = (d) => lerp(CROSS, d),
      to = (d) => (base ? ridge + (d / 22.5) * (base[0][0] - ridge) : ridge);
    for (const s of [-1, 1]) {
      const P = (a, [d, y]) => M(a, y, s * d);
      // The curb the glass springs from.
      facing(out, 'lead', [M(from(22.5), DECK - 0.2, s * 22.5), M(to(22.5), DECK - 0.2, s * 22.5), P(to(22.5), rows[0]), P(from(22.5), rows[0])], M(0, 0, s), LEAD);
      for (let i = 0; i + 1 < rows.length; i++) {
        const [r, q] = [rows[i], rows[i + 1]],
          n = unit(M(0, r[0] - q[0], s * (q[1] - r[1])));
        const riser = r[0] === q[0];
        facing(out, riser ? 'lead' : 'glass', [P(from(r[0]), r), P(to(r[0]), r), P(to(q[0]), q), P(from(q[0]), q)], n, riser ? LEAD : q[0] === 0 && detail > 1 ? ZINC : i % 2 ? VAULT_B : VAULT);
        if (detail > 1 && !riser && i) strip(out, 'paint', P(from(r[0]), r), P(to(r[0]), r), n, detail > 2 ? 0.2 : 0.34, 0.09, SASH);
        if (detail < 2 || riser) continue;
        // Sash bars between the great ribs.
        if (detail > 2) {
          const a0 = Math.max(from(r[0]), from(q[0])) + 0.6,
            a1 = Math.min(to(r[0]), to(q[0])) - 0.3,
            m = Math.round((a1 - a0) / 1.6);
          if (q[0] > 0) for (let k = 1; k < m; k++) strip(out, 'paint', P(a0 + ((a1 - a0) * k) / m, r), P(a0 + ((a1 - a0) * k) / m, q), n, 0.13, 0.07, SASH);
        }
        for (let k = 0; k < ribs; k++) {
          const a = ridge - (k * (ridge - 30.5)) / (ribs - 1 || 1);
          if (k === 0 && !base) continue;
          if (a < Math.max(from(r[0]), from(q[0])) - 0.1) continue;
          const A = P(a, r),
            B = P(a, q);
          if (detail > 2) beam(out, 'paint', A.map((v, j) => v + n[j] * 0.12), B.map((v, j) => v + n[j] * 0.12), 0.42, 0.42, IRON);
          else strip(out, 'paint', A, B, n, 0.6, 0.16, IRON);
        }
      }
    }
    if (base) {
      const Q = (b, [d, y]) => M(ridge + (d / 22.5) * (b[0] - ridge), y, (d / 22.5) * b[1]);
      const ends = detail > 0 || base.length < 5 ? base : [base[0], [98, 8], [98, -8], base.at(-1)];
      for (let t = 0; t + 1 < ends.length; t++) {
        const [b, c] = [ends[t], ends[t + 1]];
        facing(out, 'lead', [M(b[0], DECK - 0.2, b[1]), M(c[0], DECK - 0.2, c[1]), Q(c, rows[0]), Q(b, rows[0])], M((b[0] + c[0]) / 2 - ridge, 0, (b[1] + c[1]) / 2), LEAD);
        for (let i = 0; i + 1 < rows.length; i++) {
          const [r, q] = [rows[i], rows[i + 1]];
          const dir = M(((b[0] + c[0]) / 2 - ridge) * (q[1] - r[1] + 1e-3), (r[0] - q[0]) * 14, ((b[1] + c[1]) / 2) * (q[1] - r[1] + 1e-3));
          const face = q[0] === 0 ? [Q(b, r), Q(c, r), Q(b, q)] : [Q(b, r), Q(c, r), Q(c, q), Q(b, q)];
          const riser = r[0] === q[0];
          facing(out, riser ? 'lead' : 'glass', face, dir, riser ? LEAD : q[0] === 0 && detail > 1 ? ZINC : i % 2 ? VAULT_B : VAULT);
          if (detail < 2 || riser) continue;
          const A = Q(b, r),
            B = Q(c, r),
            C = Q(b, q);
          let n = unit(cross(B.map((v, j) => v - A[j]), C.map((v, j) => v - A[j])));
          if (n[1] < 0) n = n.map((v) => -v);
          if (i) strip(out, 'paint', A, B, n, detail > 2 ? 0.2 : 0.34, 0.09, SASH);
          if (q[0] === 0) continue;
          strip(out, 'paint', A, C, n, detail > 2 ? 0.5 : 0.7, 0.16, IRON);
          if (detail > 2) {
            const wide = Math.hypot(...B.map((v, j) => v - A[j])),
              m = Math.max(1, Math.round(wide / 1.7));
            for (let k = 1; k < m; k++) strip(out, 'paint', mix(A, B, k / m), mix(C, Q(c, q), k / m), n, 0.13, 0.07, SASH);
          }
        }
      }
    }
  }
  crossing(out, detail, rows);
  hood(out, detail);
}

/** The four curved panels between the arms, and the dome they carry. */
function crossing(out, detail, rows) {
  const low = rows.filter(([d]) => d >= 8),
    next = rows[low.length][0],
    turn = Math.atan2(next, lerp(CROSS, next));
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const S = (a, y, d) => [sx * a, y, sz * d],
        away = [sx, 0.9, sz];
      const e = low.map(([d, y]) => [S(lerp(CROSS, d), y, d), S(d, y, lerp(CROSS, d))]);
      const [a0, b0] = e[0];
      facing(out, 'lead', [[a0[0], DECK - 0.2, a0[2]], [b0[0], DECK - 0.2, b0[2]], b0, a0], [sx, 0, sz], LEAD);
      for (let i = 0; i + 1 < e.length; i++) {
        facing(out, 'glass', [e[i][0], e[i][1], e[i + 1][1], e[i + 1][0]], away, i % 2 ? VAULT_B : VAULT);
        if (detail < 2) continue;
        const n = unit([sx * 0.7071 * (e[i + 1][0][1] - e[i][0][1]), 2.6, sz * 0.7071 * (e[i + 1][0][1] - e[i][0][1])]);
        if (i) strip(out, 'paint', e[i][0], e[i][1], n, detail > 2 ? 0.2 : 0.34, 0.1, SASH);
        for (const k of [0, 1]) strip(out, 'paint', e[i][k], e[i + 1][k], n, detail > 2 ? 0.5 : 0.7, 0.2, IRON);
        if (detail > 2) for (const t of [0.2, 0.4, 0.6, 0.8]) strip(out, 'paint', mix(...e[i], t), mix(...e[i + 1], t), n, 0.13, 0.07, SASH);
      }
      const m = pick(detail, 2, 3, 6, 8),
        [A, B] = e.at(-1);
      const arc = Array.from({ length: m + 1 }, (_, i) => {
        const t = turn + (i / m) * (Math.PI / 2 - 2 * turn);
        return S(17.3 * Math.cos(t), 40.8, 17.3 * Math.sin(t));
      });
      for (let i = 0; i < m; i++) facing(out, 'glass', [mix(A, B, i / m), mix(A, B, (i + 1) / m), arc[i + 1], arc[i]], away, VAULT_B);
    }
  dome(out, detail);
}

function dome(out, detail) {
  const n = pick(detail, 8, 16, 32, 40),
    turn = Math.PI / n;
  const lead = (layers, k = n, color = LEAD, cap = false) => lathe(out, 'lead', [0, 0], layers.map(([y, r]) => [y, r, r]), k, color, { rotation: Math.PI / k, capTop: cap });
  const glass = detail > 1 ? [[41.3, 17.4], [42.7, 16.5], [44, 15.3], [45, 13.6], [45.9, 11.6], [46.6, 9.6], [47.1, 7.7]] : [[41.3, 17.4], [44.3, 15], [47.1, 7.7]];
  lead([[37.6, 17.8], [41.3, 17.8], [41.3, 17.4]].slice(0, detail > 1 ? 3 : 2));
  lathe(out, 'glass', [0, 0], glass.map(([y, r]) => [y, r, r]), n, VAULT, { rotation: turn, capTop: false });
  const top = pick(detail, 6, 8, 12, 16);
  lead([[46.9, 7.9], [48, 7.9]], top, DARK_LEAD, true);
  lead(detail > 1 ? [[48, 6.4], [48.6, 5.6], [49.8, 4.7], [51.4, 3.5], [53, 2.7], [54.2, 2.4]] : [[48, 6.2], [50.4, 4], [54.2, 2.4]], top, LEAD, true);
  lead(detail > 1 ? [[54.2, 2.9], [54.6, 2.9], [54.6, 1.7], [57, 1.7], [57, 2.3], [57.5, 2.3], [58.3, 1.3], [59.2, 0]] : [[54, 2.1], [57.2, 2.1], [59.2, 0]], detail > 2 ? 12 : 6, DARK_LEAD);
  if (detail < 1) return;
  if (detail > 1) {
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * 2 * Math.PI,
        great = i % (n / 8) === 0;
      for (let k = 0; k + 1 < glass.length; k++) {
        const at = ([y, r]) => [r * Math.cos(a), y, r * Math.sin(a)],
          nr = unit([(glass[k + 1][0] - glass[k][0]) * Math.cos(a), glass[k][1] - glass[k + 1][1], (glass[k + 1][0] - glass[k][0]) * Math.sin(a)]);
        strip(out, 'paint', at(glass[k]), at(glass[k + 1]), nr, great ? 0.5 : 0.18, great ? 0.2 : 0.13, great ? IRON : SASH);
      }
    }
    if (detail > 2) {
      for (const [y, r] of glass.slice(1, -1)) lathe(out, 'paint', [0, 0], [[y - 0.16, r + 0.2, r + 0.2], [y + 0.12, r + 0.06, r + 0.06]], n, SASH, { rotation: turn, capTop: false });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 2 * Math.PI;
        beam(out, 'lead', [2.35 * Math.cos(a), 54.6, 2.35 * Math.sin(a)], [2.35 * Math.cos(a), 57.1, 2.35 * Math.sin(a)], 0.3, 0.3, LEAD);
      }
    }
  }
  const w = detail > 1 ? 0.24 : 0.45;
  beam(out, 'paint', [0, 58.6, 0], [0, 66.8, 0], w, w, IRON);
  for (const [i, color] of [BLUE, WHITE, RED].entries()) {
    const x = 0.1 + i * 1.25;
    box(out, 'paint', [x, 63.6, -0.06], [x + 1.25, 66.4, 0.06], color, true);
  }
}

/** The section of the arched east end, rounder at its top than the vault behind it. */
const ARCH = [
  [[22.5, 25.3], [14, 35.2], [0, 40.4]],
  [[22.5, 25.3], [17.5, 32.2], [10.5, 37.4], [0, 40.4]],
  [[22.5, 25.3], [20, 28.8], [17.5, 32.2], [15, 34.6], [12.5, 36.4], [10, 37.8], [6, 39.4], [2.4, 40.3], [0, 40.4]],
  [[22.5, 25.3], [20, 28.8], [17.5, 32.2], [15, 34.6], [12.5, 36.4], [10, 37.8], [6, 39.4], [2.4, 40.3], [0, 40.4]],
];
/** The arched east end of the transept: glass deep under a wide green hood. */
function hood(out, detail) {
  const z = 41,
    ring = (k, up) => {
      const right = ARCH[detail].map(([d, y]) => [d * k, DECK + (y - DECK) * up]);
      return [...right.slice(0, -1).map(([d, y]) => [-d, y]), ...right.slice().reverse()];
    };
  const glass = ring(0.9, 0.86),
    inner = ring(0.965, 0.94),
    outer = ring(1.09, 1.1),
    F = facade([0, z], [1, 0]);
  for (let i = 0; i + 1 < glass.length; i++) {
    const [a, b] = [glass[i], glass[i + 1]];
    facing(out, 'glass', [F.P(a[0], DECK - 0.4, 0), F.P(b[0], DECK - 0.4, 0), F.P(...b, 0), F.P(...a, 0)], [0, 0, 1], VAULT);
    const [c, d, e, f] = [inner[i], inner[i + 1], outer[i], outer[i + 1]],
      s = [(a[0] + b[0]) / 2, 0, 0];
    facing(out, 'copper', [F.P(...a, 0), F.P(...b, 0), F.P(...d, 2.2), F.P(...c, 2.2)], [-s[0], -12, 14], HOOD_B);
    facing(out, 'copper', [F.P(...c, 2.2), F.P(...d, 2.2), F.P(...f, 1.5), F.P(...e, 1.5)], [0, 0, 1], HOOD);
    facing(out, 'copper', [F.P(...e, 1.5), F.P(...f, 1.5), F.P(...f, -2), F.P(...e, -2)], [s[0], 14, 0], HOOD);
    if (detail > 1) facing(out, 'copper', [F.P(...e, -2), F.P(...f, -2), F.P(f[0] * 0.9, DECK + (f[1] - DECK) * 0.9, -2), F.P(e[0] * 0.9, DECK + (e[1] - DECK) * 0.9, -2)], [0, 0, -1], HOOD);
    if (detail > 2) {
      // Brackets under the hood and the bars of the great window.
      for (const t of [0.25, 0.75]) {
        const p = mix(a, b, t),
          q = mix(c, d, t);
        beam(out, 'copper', F.P(p[0], p[1] - 0.3, 0.1), F.P(q[0], q[1] - 0.25, 2), 0.3, 0.45, BRONZE);
      }
    }
  }
  if (detail > 1) {
    const height = (u) => lerp(glass.slice(glass.length / 2 | 0).map(([d, y]) => [d, y]).reverse().sort((p, q) => q[0] - p[0]), Math.abs(u)),
      n = detail > 2 ? 13 : 7;
    for (let i = 1; i < n; i++) {
      const u = -20 + (40 * i) / n;
      fbox(out, 'copper', F, u - 0.12, u + 0.12, DECK, height(u) - 0.1, 0, i % 3 ? 0.16 : 0.3, HOOD_B);
    }
    for (const y of [29, 33.2]) {
      const w = glass.reduce((m, p, i) => (i && glass[i - 1][1] <= y && p[1] > y ? glass[i - 1][0] + ((y - glass[i - 1][1]) / (p[1] - glass[i - 1][1])) * (p[0] - glass[i - 1][0]) : m), -18);
      fbox(out, 'copper', F, w, -w, y - 0.14, y + 0.14, 0, 0.18, HOOD_B, { bottom: true });
    }
  }
}

// ------------------------------------------------------------------------------ the east front

function eastFront(out, detail) {
  const F = facade([0, 44.6], [1, 0]);
  for (const s of [-1, 1]) {
    const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const [x0, x1] = X(32.4, 94.6);
    box(out, 'trim', [x0, FOOT, 44.4], [x1, 4.8, 49], WARM);
    box(out, 'stone', [x0, 14.5, 44.4], [x1, 19.3, 48.7], PALE, true);
    box(out, 'trim', [x0, 16.9, 48.6], [x1, EAVE, 49.7], PALE, true);
    box(out, 'stone', [x0, EAVE, 48.05], [x1, TOP, 48.75], STONE);
    if (detail > 2) {
      box(out, 'trim', [x0, TOP - 0.3, 47.95], [x1, TOP, 48.9], PALE, true);
      box(out, 'trim', [x0, 4.3, 48.9], [x1, 4.85, 49.2], PALE, true);
    }
    const pitch = 3.65;
    for (let i = 0; i < 16; i++) {
      const x = s * (36.4 + i * pitch);
      if (detail > 0) ionic(out, detail, x, 47.6, 4.8, 14.5, 0.76);
      if (detail > 1) {
        // Behind the columns: arched windows below, panels of mosaic and relief above.
        const u = s * (34.6 + i * pitch);
        if (i) {
          arched(out, detail, F, u, 5.4, 0.98, 8.6);
          flat(out, 'trim', F, u - 1.35, u + 1.35, 10.8, 13.7, detail > 2 ? 0.08 : 0.12, i % 3 === 0 ? MURAL_B : MURAL);
          if (detail > 2) {
            fbox(out, 'trim', F, u - 1.55, u + 1.55, 13.7, 14, 0, 0.22, PALE, { bottom: true });
            fbox(out, 'trim', F, u - 1.55, u + 1.55, 10.4, 10.8, 0, 0.3, PALE, { bottom: true });
            const B = facade([0, 48.75], [1, 0]);
            for (let k = 0; k < 5; k++) fbox(out, 'trim', B, u - 1.12 + k * 0.56 - 0.13, u - 1.12 + k * 0.56 + 0.13, 18.4, 20, 0, 0.12, PALE);
          }
        }
        if (i < 15) square(out, detail, facade([0, 49], [1, 0]), s * (38.2 + i * pitch), 0.62, 1.5, 3.1, DARK, 0.16);
        if (i % 4 === 1 || i % 4 === 2) vase(out, detail, x, TOP, 48.4);
      }
    }
    if (detail === 1) {
      const W = facade([0, 44.6], [1, 0]);
      flat(out, 'trim', W, x0 + 2, x1 - 2, 4.8, 14.5, 0.14, SHADE);
    }
  }
  portico(out, detail);
}

function portico(out, detail) {
  const F = facade([0, 44.6], [1, 0]);
  // Landing and steps.
  box(out, 'trim', [-16.6, FOOT, 44.4], [16.6, 1, 62], WARM);
  for (const [i, y] of (detail > 1 ? [0.8, 0.6, 0.4, 0.2] : [0.5]).entries()) box(out, 'trim', [-16.6 + i * 0.4, FOOT, 61.8], [16.6 - i * 0.4, y, 62 + (i + 1) * (detail > 1 ? 1.2 : 3)], WARM);
  // The middle: a deep porch behind paired columns.
  box(out, 'stone', [-18.2, 20, 36], [18.2, 24.9, 51.1], PALE, true);
  box(out, 'trim', [-18.4, 23.3, 51], [18.4, 24.3, 52.9], PALE, true);
  box(out, 'stone', [-18.2, 24.8, 49.9], [18.2, 26.4, 50.6], STONE);
  if (detail > 2) {
    const B = facade([0, 50.6], [1, 0]);
    box(out, 'trim', [-18.2, 26.1, 49.8], [18.2, 26.45, 50.8], PALE, true);
    for (let i = 0; i < 40; i++) fbox(out, 'trim', B, -17.3 + i * 0.88 - 0.14, -17.3 + i * 0.88 + 0.14, 24.95, 26.1, 0, 0.12, PALE);
    fbox(out, 'trim', facade([0, 51.1], [1, 0]), -18.2, 18.2, 21.2, 21.45, 0, 0.18, PALE, { bottom: true });
    for (let i = 0; i < 30; i++) fbox(out, 'trim', facade([0, 51.1], [1, 0]), -17.7 + i * 1.22 - 0.2, -17.7 + i * 1.22 + 0.2, 22.8, 23.3, 0, 0.9, PALE, { bottom: true });
  }
  for (const [a, b] of [[-15.7, -13.2], [-7.7, -2.85], [2.85, 7.7], [13.2, 15.7]]) box(out, 'trim', [a, 0.9, 48.8], [b, 4.8, 51.4], WARM);
  if (detail > 0) for (const x of [-14.45, -6.6, -3.95, 3.95, 6.6, 14.45]) ionic(out, detail, x, 50.1, 4.8, 20, 1);
  if (detail > 0) {
    if (detail === 1) flat(out, 'glass', F, -15.4, 15.4, 1, 20, 0.14, SHADE);
    else {
      flat(out, 'stone', F, -15.5, 15.5, 1, 20, 0.1, WARM);
      const G = shiftF(F, 0.1);
      for (const u of [-10.3, 0, 10.3]) {
        square(out, detail, G, u, 1.75, 1, 7.6, DARK, 0.5);
        flat(out, 'trim', G, u - 2.6, u + 2.6, 8.4, 10, detail > 2 ? 0.1 : 0.14, PALE);
        arched(out, detail, G, u, 11, 2.1, 15.4);
      }
    }
  }
  for (const s of [-1, 1]) {
    const X = (a, b, y, Y, z0, z1, slot, color, bottom = false) => box(out, slot, [s > 0 ? a : -b, y, z0], [s > 0 ? b : -a, Y, z1], color, bottom);
    X(15.5, 32.6, FOOT, 24.4, 36, 51, 'stone', STONE);
    X(17.9, 32.3, FOOT, 4.8, 50.8, 53.6, 'trim', WARM);
    X(20.6, 29.6, FOOT, 4.8, 53.4, 54.7, 'trim', WARM);
    X(21.1, 28.9, 4.8, 20.1, 50.8, 53.6, 'stone', STONE);
    X(17.9, 32.3, 20, 24.3, 50.8, 53.4, 'stone', PALE, true);
    X(20.6, 29.2, 20, 24.3, 53.2, 54.4, 'stone', PALE, true);
    X(16.9, 33.4, 23.3, 24.35, 50.6, 54.6, 'trim', PALE, true);
    X(19.6, 30.2, 23.3, 24.4, 54.4, 55.7, 'trim', PALE, true);
    if (detail > 0) for (const x of [19.5, 30.7]) ionic(out, detail, s * x, 52.3, 4.8, 20, 1.02);
    // Behind the attic a low roof falls towards the front.
    X(16.5, 32.4, 24.3, 26.3, 37, 50.6, 'stone', STONE);
    X(21.6, 32, 26.2, 28.5, 36.4, 44, 'lead', ZINC);
    // The pedestal of the crowning group, with its oval shield under a round pediment.
    X(20.2, 29, 24.3, 27.6, 44.8, 53.3, 'stone', PALE);
    X(21.3, 27.9, 27.5, 30.6, 45.6, 52.8, 'stone', PALE);
    allegory(out, detail, 'stone', s * 24.6, 30.5, 50.6, 8.3, 3, PALE);
    // The group that sits before the pier.
    X(22, 27.9, FOOT, 5.4, 54.5, 56.5, 'trim', PALE);
    const G = facade([s * 24.95, 53.6], [1, 0]);
    if (detail > 0) allegory(out, detail, 'stone', s * 24.95, 5.3, 55.2, 6.4, 2.3, PALE);
    flat(out, 'glass', G, -1.5, 1.5, 8.6, 17.4, detail > 1 ? 0.07 : 0.14, GLASS);
    if (detail < 2) continue;
    for (const u of [-1, 1]) figure(out, 'trim', s * (24.6 + u * 5.5), 26.6, 51.6, 3.4, PALE, { n: detail > 2 ? 8 : 6, arm: detail > 2 ? 1 : 0, turn: u > 0 ? 0.4 : 2.5, lift: -0.2 });
    for (const u of [-1, 1]) {
      const c = 24.6 + u * 5.5;
      X(c - 0.95, c + 0.95, 24.3, 26.7, 50.5, 52.7, 'stone', PALE);
    }
    square(out, detail, facade([s * 24.95, 56.5], [1, 0]), 0, 0.85, 0.3, 3.1, DARK, 0.18);
    const H = facade([s * 24.6, 53.3], [1, 0]);
    const oval = (rx, ry, d, m) => Array.from({ length: m }, (_, i) => H.P(rx * Math.cos((i / m) * 2 * Math.PI), 28.1 + ry * Math.sin((i / m) * 2 * Math.PI), d));
    const m = detail > 2 ? 20 : 10;
    X(22.3, 26.9, 27.5, 29.6, 52.6, 53.3, 'stone', PALE);
    fan(out, 'trim', oval(1.7, 2.2, 0.16, m), WARM);
    if (detail > 2) {
      const [a, b] = [oval(1.7, 2.2, 0.16, m), oval(1.25, 1.75, 0.34, m)];
      for (let i = 0; i < m; i++) quad4(out, 'trim', a[i], a[(i + 1) % m], b[(i + 1) % m], b[i], PALE);
      fan(out, 'trim', b, STONE);
      // The rounded pediment over it.
      const A = arch(0, 3.3, 29.6, 29.9, 10, 0.42),
        B = arch(0, 2.75, 29.6, 29.9, 10, 0.36);
      band(out, 'trim', H, B, A, 0.35, PALE, true);
      // Window dressing: jambs, lintel, shield, and the pilasters beside.
      fbox(out, 'trim', G, -2.2, -1.5, 8, 18, 0, 0.3, PALE);
      fbox(out, 'trim', G, 1.5, 2.2, 8, 18, 0, 0.3, PALE);
      fbox(out, 'trim', G, -2.5, 2.5, 17.4, 18.1, 0, 0.55, PALE, { bottom: true });
      fbox(out, 'trim', G, -1.1, 1.1, 18.1, 19.9, 0, 0.35, WARM);
      for (const u of [-3.3, 3.1]) {
        fbox(out, 'trim', G, u - 0.62, u + 0.62, 4.8, 20, 0, 0.24, PALE);
        fbox(out, 'trim', G, u - 0.85, u + 0.85, 18.9, 19.9, 0, 0.5, PALE, { bottom: true });
      }
      for (const y of [10.7, 12.8, 14.9]) fbox(out, 'paint', G, -1.5, 1.5, y - 0.08, y + 0.08, 0.05, 0.16, IRON, { bottom: true });
      fbox(out, 'paint', G, -0.08, 0.08, 8.6, 17.4, 0.05, 0.16, IRON);
      // Modillions under the cornice.
      for (let i = 0; i < 8; i++) {
        const u = -4.2 + i * 1.2;
        fbox(out, 'trim', facade([s * 24.9, 54.4], [1, 0]), u - 0.2, u + 0.2, 22.8, 23.3, 0, 0.9, PALE, { bottom: true });
      }
      // Four lamps on the terrace.
      for (const [x, z] of [[17.6, 60.5], [31.6, 58.5]]) {
        lathe(out, 'paint', [s * x, z], [[-0.5, 0.5, 0.5], [1.6, 0.42, 0.42], [1.8, 0.16, 0.16], [6, 0.12, 0.12]], 8, BRONZE);
        for (const [dx, dz] of [[0, 0], [0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75]]) {
          const y = dx || dz ? 6 : 6.9;
          lathe(out, 'paint', [s * x + dx, z + dz], [[y - 0.5, 0.06, 0.06], [y, 0.2, 0.2], [y + 0.7, 0.3, 0.3], [y + 1, 0, 0]], 6, dx || dz ? BRONZE : IRON, { capTop: false });
          if (dx || dz) beam(out, 'paint', [s * x, 5.4, z], [s * x + dx, 5.6, z + dz], 0.1, 0.1, BRONZE);
        }
      }
    }
  }
}

// ------------------------------------------------------------------------------ corners and quadrigas

function horse(out, detail, T, at, rear) {
  const P = (a, y, d) => T(at[0] + a, at[1] + y, at[2] + d);
  const n = detail > 2 ? 0.44 : 0.7;
  const body = [P(-1.25, 1.9, 0), P(0.1, 2.25 + rear * 0.25, 0), P(1.15, 2.75 + rear * 0.6, 0)];
  beam(out, 'copper', body[0], body[1], 0.95, 1.05, VERDIGRIS);
  beam(out, 'copper', body[1], body[2], 0.9, 1, VERDIGRIS);
  beam(out, 'copper', P(0.95, 2.8 + rear * 0.55, 0), P(1.75, 4.1 + rear * 0.6, 0), 0.5, 0.8, VERDIGRIS);
  beam(out, 'copper', P(1.6, 4.05 + rear * 0.6, 0), P(2.45, 3.6 + rear * 0.6, 0), 0.4, 0.5, VERDIGRIS);
  for (const s of [-1, 1]) {
    beam(out, 'copper', P(-1.1, 1.8, s * 0.3), P(-1.3 - s * 0.35, 0, s * 0.34), n * 0.8, n * 0.8, VERDIGRIS);
    beam(out, 'copper', P(1.05, 2.4 + rear * 0.5, s * 0.3), P(1.95 + s * 0.2, 1.75 + rear, s * 0.34), n * 0.7, n * 0.7, VERDIGRIS);
    if (detail > 2) beam(out, 'copper', P(1.95 + s * 0.2, 1.8 + rear, s * 0.34), P(1.75 + s * 0.3, 0.85 + rear, s * 0.34), 0.26, 0.26, VERDIGRIS);
  }
  if (detail > 2) beam(out, 'copper', P(-1.3, 2.2, 0), P(-2.1, 1.5, 0), 0.3, 0.3, VERDIGRIS);
}

/** Four horses leaping outward with a charioteer behind, on top of a corner. */
function quadriga(out, detail, x, y, z, dir) {
  const T = (a, h, d) => [x + dir[0] * a - dir[1] * d, h, z + dir[1] * a + dir[0] * d];
  if (detail < 2) {
    lathe(out, 'copper', [x, z], [[y, 3.4, 3.4], [y + 3.2, 2.8, 2.8], [y + 7, 0, 0]], detail ? 6 : 4, VERDIGRIS, { capTop: false });
    return;
  }
  for (const [i, d] of [-2.7, -0.95, 0.95, 2.7].entries()) horse(out, detail, T, [1.6 - Math.abs(d) * 0.35, y, d], i % 2 ? 0.75 : 0.35);
  const c = T(-1.7, 0, 0);
  lathe(out, 'copper', [c[0], c[2]], [[y, 1.2, 1.2], [y + 1, 1.5, 1.5], [y + 2.1, 1.3, 1.3]], detail > 2 ? 10 : 6, VERDIGRIS);
  figure(out, 'copper', c[0], y + 1.9, c[2], 4.9, VERDIGRIS, { n: detail > 2 ? 8 : 6, turn: Math.atan2(dir[1], dir[0]), lift: 0.16 });
  for (const s of [-1, 1]) {
    const w = T(-1.6, y + 0.9, s * 1.6),
      v = T(-1.6, y + 0.9, s * 1.9),
      m = detail > 2 ? 12 : 6;
    const disc = (o) => Array.from({ length: m }, (_, i) => [o[0] + dir[0] * 0.9 * Math.cos((i / m) * 2 * Math.PI), o[1] + 0.9 * Math.sin((i / m) * 2 * Math.PI), o[2] + dir[1] * 0.9 * Math.cos((i / m) * 2 * Math.PI)]);
    const out2 = [-dir[1] * s, 0, dir[0] * s];
    facing(out, 'copper', disc(v), out2, VERDIGRIS);
    facing(out, 'copper', disc(w), out2.map((q) => -q), VERDIGRIS);
    const [a, b] = [disc(w), disc(v)];
    for (let i = 0; i < m; i++) {
      const k = (i + 1) % m,
        q = ((i + 0.5) / m) * 2 * Math.PI;
      facing(out, 'copper', [a[i], a[k], b[k], b[i]], [dir[0] * Math.cos(q), Math.sin(q), dir[1] * Math.cos(q)], VERDIGRIS);
    }
  }
}

function corners(out, detail) {
  for (const s of [-1, 1]) {
    const flip = (list) => (s > 0 ? list : mirrored(list));
    const line = flip([[103.4, 47.2], [112.4, 38.4]]),
      F = wallFace(...line),
      m = F.length / 2;
    // Attic over the diagonal entrance and the plinth of the bronze.
    extrude(out, 'stone', [[97.5, 48.6], [101.4, 48.6], [103.3, 47.1], [112.3, 38.3], [113.4, 36.5], [113.4, 31.5], [106, 31.5], [97.5, 38]].map(([x, z]) => [s * x, z]), 19.2, detail > 0 ? 22.4 : 24.8, STONE);
    extrude(out, 'stone', [[100.2, 45], [103.2, 45.4], [110.6, 38.2], [110.2, 35.2], [103.5, 35.2]].map(([x, z]) => [s * x, z]), 22.2, 25, PALE);
    quadriga(out, detail, s * 105.6, 24.9, 40.2, [s * 0.7071, 0.7071]);
    if (detail < 1) continue;
    fbox(out, 'trim', F, 0.4, F.length - 0.4, FOOT, 4.8, 0, 2, WARM);
    fbox(out, 'trim', F, 0.4, F.length - 0.4, 14.5, EAVE, 0, 1.9, PALE, { bottom: true });
    for (const u of [-5.4, -3, 3, 5.4]) {
      const p = F.P(m + u, 0, 1.15);
      ionic(out, detail, p[0], p[2], 4.8, 14.5, 0.7, [F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0], F.P(1, 0, 0)[2] - F.P(0, 0, 0)[2]]);
      if (detail > 1) figure(out, 'trim', ...[F.P(m + u, 0, 1.1)].flatMap((q) => [q[0], EAVE, q[2]]), 2.9, PALE, { n: 6, arm: 0 });
    }
    arched(out, detail, F, m, 4.8, 1.7, 10.4, { rim: 0.5 });
    // Steps up to the door, cut into the podium's front.
    if (detail > 1) {
      square(out, detail, shiftF(F, 2), m, 1.5, 0.2, 4.2, DARK, 0.4);
      for (const [i, y] of [0.75, 0.5, 0.25].entries()) fbox(out, 'trim', F, m - 3, m + 3, FOOT, y, 1.9, 3 + i * 0.6, WARM);
    }
    // The plain flanks between the corner and the wings.
    const G = facade([s * 98, 48.7], [1, 0]);
    arched(out, detail, G, 0, 6, 1.15, 10.8);
  }
}

// ------------------------------------------------------------------------------ the Palais d'Antin

const TURN = (5.4 * Math.PI) / 180;
/** Its own frame: x along Avenue Franklin-D.-Roosevelt, -z to that avenue; the dome is its origin. */
const antinFrame = ([x, y, z]) => [-2.3 + x * Math.cos(TURN) + z * Math.sin(TURN), y, -122.8 - x * Math.sin(TURN) + z * Math.cos(TURN)];

function antin(ground, detail) {
  const out = moved(ground, antinFrame);
  const W = facade([0, -20.6], [-1, 0]);
  // Body, end pavilions and the podium of the west loggia.
  box(out, 'stone', [-57, FOOT, -20.6], [57, 19.3, 23], STONE);
  for (const s of [-1, 1]) {
    const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const [a, b] = X(55.5, 71);
    box(out, 'stone', [a, FOOT, -24], [b, TOP, 23.4], STONE);
    if (detail > 0) {
      const line = s > 0 ? [[71, 23.4], [71, -24], [55.5, -24]] : [[-55.5, -24], [-71, -24], [-71, 23.4]];
      if (detail > 1) run(out, 'trim', line, FOOT, 4.8, -0.2, 0.3, WARM);
      run(out, 'trim', line, 16.9, EAVE, -0.2, 0.9, PALE);
      if (detail > 2) run(out, 'trim', line, TOP - 0.3, TOP, -0.4, 0.2, PALE);
      const E = facade([s * 71, 0], [0, -s]);
      for (let i = 0; i < (detail > 1 ? 7 : 4); i++) {
        const u = (detail > 1 ? -18 + i * 6 : -15 + i * 10) + s * 0.3;
        arched(out, detail, E, u, 6, 1.25, 11.2);
        if (detail > 1) square(out, detail, shiftF(E, 0.3), u, 0.8, 1.4, 3.4, DARK, 0.18);
        if (detail > 1) fbox(out, 'trim', E, u + 2.6, u + 3.4, 4.8, 16.9, 0, 0.3, PALE);
      }
      const N = facade([s * 63.2, -24], [-1, 0]);
      arched(out, detail, N, 0, 6, 1.7, 11.4);
      for (const u of [-5.6, 5.6]) fbox(out, 'trim', N, u - 0.9, u + 0.9, 4.8, 16.9, 0, 0.35, PALE);
    }
    // Octagonal corner dome.
    const at = [s * 63, 0.5],
      g = Math.PI / 8;
    lathe(out, 'stone', at, [[TOP - 0.2, 9.6, 9.6], [22.4, 9.6, 9.6]], 8, PALE, { rotation: g });
    lathe(out, 'lead', at, (detail > 1 ? [[22.4, 9.2, 9.2], [25.2, 8.2, 8.2], [27.3, 6.2, 6.2], [28.6, 3.6, 3.6], [28.9, 2, 2]] : [[22.4, 9.2, 9.2], [26.6, 7, 7], [28.9, 2, 2]]), 8, LEAD, { rotation: g });
    lathe(out, 'lead', at, [[28.8, 1.7, 1.7], [30.2, 1.7, 1.7], [31.2, 0, 0]], detail > 1 ? 8 : 4, DARK_LEAD, { capTop: false });
    if (detail > 1)
      for (let i = 0; i < 8; i++) {
        const F = tangent(at, 9.2 * Math.cos(g), (i / 8) * 2 * Math.PI),
          Q = (u, y, t) => F.P(u, y, -t);
        // Glazed panels between the leaded ribs.
        facing(out, 'glass', [Q(-2.5, 22.8, 0.02), Q(2.5, 22.8, 0.02), Q(2.1, 25, 0.8), Q(-2.1, 25, 0.8)], [Math.cos((i / 8) * 2 * Math.PI), 0.4, Math.sin((i / 8) * 2 * Math.PI)], VAULT);
      }
    // The loggia between the end pavilion and the porch.
    const [c, d] = X(20, 55.6);
    box(out, 'trim', [c, FOOT, -24.2], [d, 4.8, -20.4], WARM);
    box(out, 'stone', [c, 14.5, -23.8], [d, 19.3, -20.4], PALE, true);
    box(out, 'trim', [c, 16.9, -24.8], [d, EAVE, -23.7], PALE, true);
    box(out, 'stone', [c, 19.1, -23.9], [d, 20.3, -23.1], STONE);
    if (detail > 0) {
      const bay = 5.75;
      for (let i = 0; i < 6; i++) {
        const u = -s * (24 + i * bay);
        for (const w of [-0.95, 0.95]) if (detail > 1 || w < 0) ionic(out, detail, s * (21.2 + i * bay) + (detail > 1 ? w : 0), -22.7, 4.8, 14.5, detail > 1 ? 0.68 : 0.9);
        if (detail > 1) {
          arched(out, detail, W, u, 5.6, 1.2, 9);
          flat(out, 'trim', W, u - 1.6, u + 1.6, 11.2, 13.9, detail > 2 ? 0.08 : 0.12, MURAL_B);
          square(out, detail, facade([0, -24.2], [-1, 0]), u, 0.7, 1.4, 3.2, DARK, 0.18);
        }
      }
      if (detail === 1) flat(out, 'trim', W, Math.min(-c, -d), Math.max(-c, -d), 4.8, 14.5, 0.14, SHADE);
      if (detail > 2) for (let i = 0; i < 5; i++) fbox(out, 'trim', facade([0, -23.8], [-1, 0]), -s * (27 + i * 6) - 1.8, -s * (27 + i * 6) + 1.8, 18.4, 19.7, 0, 0.12, WARM);
    }
    // Pitched roof with its three bands of glass.
    const [e, f] = X(20, 53.5);
    const R = [[-19.6, 19.3], [0, 26.8], [21.8, 19.3]];
    for (let i = 0; i < 2; i++) {
      const [p, q] = [R[i], R[i + 1]],
        n = unit([0, Math.abs(q[0] - p[0]), (i ? 1 : -1) * 7.5]);
      facing(out, 'lead', [[e, p[1], p[0]], [f, p[1], p[0]], [f, q[1], q[0]], [e, q[1], q[0]]], n, ZINC);
      if (detail > 0) {
        const at2 = (x, t) => [x, p[1] + (q[1] - p[1]) * t + 0.13, p[0] + (q[0] - p[0]) * t];
        for (const [t0, t1] of i ? [[0.06, 0.4], [0.55, 0.85]] : [[0.15, 0.45], [0.6, 0.94]]) facing(out, 'glass', [at2(e + 4, t0), at2(f - 2, t0), at2(f - 2, t1), at2(e + 4, t1)], n, VAULT_B);
      }
    }
    for (const x of [e, f]) facing(out, 'lead', [[x, 19.3, -19.6], [x, 26.8, 0], [x, 19.3, 21.8]], [x === f ? 1 : -1, 0, 0].map((v) => v * (e < f ? 1 : -1)), ZINC);
  }
  // The great ring roof and dome.
  const n = pick(detail, 8, 16, 24, 32),
    turn = Math.PI / n;
  const lathe2 = (slot, rows, color, cap = false) => lathe(out, slot, [0, 0], rows.map(([y, r]) => [y, r, r]), n, color, { rotation: turn, capTop: cap });
  lathe2('lead', [[19, 22.2], [24.8, 22.2], [25, 21.6]], LEAD);
  lathe2('glass', [[25, 21.6], [26.8, 14.2]], VAULT_B);
  lathe2('lead', [[26.8, 14.2], [31, 13.8], [31.3, 13.2]], LEAD);
  lathe2('lead', detail > 1 ? [[31.3, 13.2], [33.2, 11.4], [34.7, 8.8], [35.8, 5.6], [36.3, 2.6]] : [[31.3, 13.2], [34.7, 8.8], [36.3, 2.6]], ZINC, true);
  lathe(out, 'lead', [0, 0], [[36.1, 1.8, 1.8], [37.4, 1.8, 1.8], [38.4, 0, 0]], detail > 1 ? 8 : 4, DARK_LEAD, { capTop: false });
  if (detail > 1) {
    for (let i = 0; i < n; i++) {
      const F = tangent([0, 0], 14.05 * Math.cos(turn), (i / n) * 2 * Math.PI);
      flat(out, 'glass', F, -0.85, 0.85, 27.9, 30.5, 0.12, GLASS);
    }
    for (let i = 0; i < n / 2; i++) {
      const a = turn + (i / (n / 2)) * 2 * Math.PI,
        P = (r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
      const rows = [[31.3, 13.2], [33.2, 11.4], [34.7, 8.8], [35.8, 5.6]];
      for (let k = 0; k < 3; k++) strip(out, 'lead', P(rows[k][1], rows[k][0]), P(rows[k + 1][1], rows[k + 1][0]), unit([Math.cos(a) * 0.7, 1, Math.sin(a) * 0.7]), 0.4, 0.14, DARK_LEAD);
    }
  }
  porch(out, detail);
}

/** The triumphal porch on the avenue: four pairs of columns, a deep arch, an attic with its dedication. */
function porch(out, detail) {
  const F = facade([0, -26], [-1, 0]);
  box(out, 'stone', [-20.2, FOOT, -26], [20.2, 24.2, -18], STONE);
  box(out, 'trim', [-20.6, 23.2, -27], [20.6, 24.25, -17.6], PALE, true);
  box(out, 'stone', [-19.6, 24.1, -26], [19.6, 28.2, -20], STONE);
  if (detail > 0) box(out, 'trim', [-20, 27.5, -26.5], [20, 28.3, -19.6], PALE, true);
  box(out, 'stone', [-11, 28.2, -25.2], [11, 29.2, -20.6], PALE);
  box(out, 'stone', [-6.5, 29.1, -24.6], [6.5, 30.4, -21.2], PALE);
  for (const s of [-1, 1])
    for (const c of [8.2, 16.8]) {
      const u = s * c;
      fbox(out, 'trim', F, u - 2.5, u + 2.5, FOOT, 5.2, 0, 3.1, WARM);
      fbox(out, 'stone', F, u - 2.3, u + 2.3, 20, 24.2, 0, 2.7, PALE, { bottom: true });
      fbox(out, 'trim', F, u - 2.9, u + 2.9, 23.2, 24.3, 0, 3.5, PALE, { bottom: true });
      if (detail > 0) for (const w of [-1.08, 1.08]) ionic(out, detail, -(u + w), -27.7, 5.2, 20, 0.85);
      if (detail > 1) {
        // Seated pairs over each pair of columns.
        const p = F.P(u, 24.2, 1.3);
        for (const w of [-0.9, 0.9]) figure(out, 'stone', p[0] + w, 24.2, p[2], 3.6, PALE, { n: detail > 2 ? 8 : 5, arm: detail > 2 ? 1 : 0, turn: w > 0 ? 0.2 : 3, lift: 0.05 });
      }
    }
  if (detail === 1) flat(out, 'glass', F, -3.6, 3.6, 2, 17.5, 0.14, SHADE);
  if (detail > 1) {
    const steps = detail > 2 ? 12 : 6,
      outer = arch(0, 4.4, 1.6, 13, steps);
    pane(out, 'stone', F, outer, 0.1, WARM);
    band(out, 'trim', F, outer, arch(0, 5.2, 1.6, 13, steps), 0.3, PALE, true);
    reveal(out, 'trim', F, outer, outer, 0.3, 0.1, PALE);
    const G = shiftF(F, 0.1);
    pane(out, 'glass', G, arch(0, 2.1, 1.6, 8.6, steps), 0.1, DARK);
    if (detail > 2) band(out, 'trim', G, arch(0, 2.1, 1.6, 8.6, steps), arch(0, 2.7, 1.6, 8.6, steps), 0.24, PALE, true);
    fbox(out, 'trim', G, -4.1, 4.1, 11.6, 12.2, 0, 0.5, PALE, { bottom: true });
    // Reliefs between the pairs, the inscription above.
    for (const s of [-1, 1]) flat(out, 'trim', F, s * 12.5 - 1.5, s * 12.5 + 1.5, 7, 18.6, 0.14, WARM);
    flat(out, 'trim', F, -5.4, 5.4, 24.7, 27.2, 0.14, WHITE);
    if (detail > 2)
      for (const [y, w] of [[26.5, 4], [25.85, 3.4], [25.2, 4.4]])
        for (let i = 0; i < 16; i++) {
          const u = -w + (i / 15.5) * 2 * w;
          if (i % 5 !== 4) flat(out, 'paint', F, u, u + w / 11, y - 0.17, y + 0.17, 0.2, SHADE);
        }
    fbox(out, 'trim', F, -5.2, 5.2, FOOT, 1.6, 0, 1.4, WARM);
    for (const [i, y] of [1.2, 0.8, 0.4].entries()) fbox(out, 'trim', F, -5.4, 5.4, FOOT, y, 1.3, 2.6 + i * 1.1, WARM);
    // Bronze riders on pedestals before the porch.
    for (const s of [-1, 1]) {
      const u = s * 11.4,
        p = F.P(u, 0, 4.6);
      fbox(out, 'trim', F, u - 1.6, u + 1.6, FOOT, 4.4, 3, 6.4, PALE);
      const T = (a, y, d) => [p[0] - s * d, y, p[2] - a];
      rider(out, detail, T, 4.4);
    }
  }
}
function rider(out, detail, T, y) {
  const b = (p, q, w, d) => beam(out, 'paint', T(...p), T(...q), w, d, BRONZE);
  b([-1.3, y + 2, 0], [0, y + 2.3, 0], 0.95, 1.05);
  b([0, y + 2.3, 0], [0.9, y + 2.8, 0], 0.9, 1);
  b([0.7, y + 2.8, 0], [1.3, y + 4, 0], 0.5, 0.8);
  b([1.2, y + 3.95, 0], [1.9, y + 3.5, 0], 0.4, 0.5);
  for (const s of [-1, 1]) {
    b([-1.1, y + 1.8, s * 0.3], [-1.3 - s * 0.3, y, s * 0.36], 0.36, 0.36);
    b([0.85, y + 2.4, s * 0.3], [1.5 + s * 0.2, y + 1.6, s * 0.34], 0.3, 0.3);
  }
  const p = T(-0.3, 0, 0);
  figure(out, 'paint', p[0], y + 2.4, p[2], 3.2, BRONZE, { n: detail > 2 ? 8 : 5, lift: 0.14 });
  const q = T(-0.2, 0, 1.3);
  figure(out, 'paint', q[0], y, q[2], 3.4, BRONZE, { n: detail > 2 ? 8 : 5, lift: 0.1, turn: 1.4 });
}

// ------------------------------------------------------------------------------ levels

/** From far off: the walls, the roofs' edges, the glass arms, both domes and the hood. */
function skyline(out) {
  const north = wallLine(0),
    south = mirrored(north);
  extrude(out, 'stone', [[-94.5, 48.7], ...north, ...south.slice(0, -1)], FOOT, TOP, STONE, { topSlot: 'lead', topColor: ZINC });
  galleries(out, 0);
  link(out, 0);
  vaults(out, 0);
  for (const [a, b] of [[33, 94], [-94, -33]]) flat(out, 'trim', facade([0, 48.7], [1, 0]), a, b, 4.8, 14.5, 0.3, SHADE);
  box(out, 'stone', [-32.6, FOOT, 34], [32.6, 26, 52.5], PALE);
  flat(out, 'glass', facade([0, 52.5], [1, 0]), -15.5, 15.5, 1, 20, 0.3, SHADE);
  for (const s of [-1, 1]) {
    box(out, 'stone', [Math.min(s * 20.4, s * 29), 25.8, 45], [Math.max(s * 20.4, s * 29), 30.6, 53.4], PALE);
    allegory(out, 0, 'stone', s * 24.6, 30.4, 50, 8.3, 3, PALE);
    quadriga(out, 0, s * 105.6, TOP - 0.1, 40.2, [s, 1]);
  }
  const A = moved(out, antinFrame);
  box(A, 'stone', [-71, FOOT, -24], [71, 19.8, 23.4], STONE);
  box(A, 'stone', [-20.2, FOOT, -28.4], [20.2, 27.8, -18], PALE);
  for (const s of [-1, 1]) {
    box(A, 'lead', [Math.min(s * 20, s * 54), 19.7, -19.6], [Math.max(s * 20, s * 54), 23.4, 21.8], ZINC);
    lathe(A, 'lead', [s * 63, 0.5], [[19.7, 9.4, 9.4], [26.6, 7, 7], [30.4, 0, 0]], 6, LEAD, { capTop: false });
  }
  lathe(A, 'lead', [0, 0], [[19.7, 22, 22], [26.8, 14, 14], [31.2, 13.4, 13.4], [36.6, 3, 3]], 8, LEAD, { rotation: Math.PI / 8 });
}

function build(out, detail) {
  body(out, detail);
  galleries(out, detail);
  link(out, detail);
  vaults(out, detail);
  eastFront(out, detail);
  corners(out, detail);
  antin(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'lead', 'copper', 'trim', 'paint', 'glass'] });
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
