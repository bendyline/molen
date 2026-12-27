/**
 * Cathedral Basilica of St. John the Baptist, Lafayette Square, Savannah, Georgia: the white French Gothic
 * church dedicated in 1876, with the two spires finished in 1896 and rebuilt after the fire of 1898: a rose
 * window between twin buttressed towers whose eight-sided belfries carry slate spires with copper ribs, a
 * steep slate roof over nave, transepts and choir, low aisles with pinnacled buttresses, and the rectory
 * behind the choir on East Harris Street.
 *
 * Frame (footprint.json): +Z looks to Abercorn Street and the square (west-north-west), +X to East Harris
 * Street (south-south-west). Y = 0 is the pavement; the church is drawn from its own platform, G metres
 * higher, so every height in it counts from the sills of the doors. The long axis is x = 0, the towers stand
 * at x -8.8 and 8.8, the crossing at z -9.55 and the rectory from z -35.5 to -51. Plan from the map and
 * public-domain aerial photographs; heights scaled from a straight view of the front and the published
 * 65 m to the crosses. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.93 },
  copper: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const WHITE = rgb('e8e5de'),
  SHADE = rgb('cbc7bf'),
  PALE = rgb('a78569'),
  TAN = PALE,
  FOIL = rgb('8a6549'),
  STEP = rgb('a3a09b'),
  BEIGE = rgb('b3a592'),
  BRICK = rgb('8d6356');
const SLATE = rgb('5b6068'),
  COPPER = rgb('7dac9d'),
  PATINA = rgb('4c6a62'),
  GOLD = rgb('c99a38');
const GLASS = rgb('4c5a62'),
  DOOR = rgb('682a27'),
  DARK = rgb('2b2d32');

// ------------------------------------------------------------------------------ helpers

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });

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

/** The reveal between two outlines of one opening: front at dA, back at dB; the sill closes it. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    if (Math.hypot(a[i][0] - a[j][0], a[i][1] - a[j][1]) < 1e-4) continue;
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[j], dB), F.P(...a[j], dA), color);
  }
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

/** Four walls, open above and below. */
function walls(out, slot, [x0, z0, x1, z1], y, Y, color) {
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]])
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
}
const deck = (out, slot, [x0, z0, x1, z1], y, color) =>
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

/** A roof over [x0, z0, x1, z1] running along `axis`; each end is a hip of that run, or a gable (0)
 * closed with `gable` [slot, color]. */
function roof(out, slot, [x0, z0, x1, z1], y, Y, axis, color, { hips = [null, null], over = 0.35, ridge, gable } = {}) {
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

/** A wall plane at x or z = `at` facing `dir`, between a and b on the other axis: the facade and its u span. */
function front(plane, at, dir, a, b) {
  const F = plane === 'x' ? facade([at, 0], [0, -dir]) : facade([0, at], [dir, 0]);
  const k = plane === 'x' ? -dir : dir;
  return { F, u0: Math.min(k * a, k * b), u1: Math.max(k * a, k * b), k };
}

/**
 * A wall u0..u1, y0..y1 at depth d with rectangular windows: `cols` are [middle, half width], `rows` are
 * [sill, head]. Nearby each window is a hole with reveals and glass set back; farther off the wall is
 * whole and the glass lies on it.
 */
function punched(out, slot, F, [u0, u1], [y0, y1], cols, rows, detail, color, { depth = 0.35, glass = GLASS, shade = SHADE, d = 0, bars = 1, cross = 1, proud = 0.1, frame = PALE, glassSlot = 'glass' } = {}) {
  if (detail < 3) {
    flat(out, slot, F, u0, u1, y0, y1, d, color);
    if (detail > 0) for (const [u, h] of cols) for (const [a, b] of rows) flat(out, glassSlot, F, u - h, u + h, a, b, d + proud, glass);
    return;
  }
  let at = u0;
  for (const [u, h] of cols) {
    if (u - h > at + 1e-3) flat(out, slot, F, at, u - h, y0, y1, d, color);
    at = u + h;
    let y = y0;
    for (const [a, b] of rows) {
      if (a > y + 1e-3) flat(out, slot, F, u - h, u + h, y, a, d, color);
      y = b;
      const o = [[u - h, a], [u - h, b], [u + h, b], [u + h, a]];
      reveal(out, slot, F, o, o, d, d - depth, shade);
      flat(out, glassSlot, F, u - h, u + h, a, b, d - depth, glass);
      for (let i = 1; i <= bars; i++) {
        const m = u - h + (2 * h * i) / (bars + 1);
        flat(out, 'trim', F, m - 0.05, m + 0.05, a, b, d - depth + 0.06, frame);
      }
      for (let i = 1; i <= cross; i++) {
        const m = a + ((b - a) * i) / (cross + 1);
        flat(out, 'trim', F, u - h, u + h, m - 0.05, m + 0.05, d - depth + 0.06, frame);
      }
    }
    if (y1 > y + 1e-3) flat(out, slot, F, u - h, u + h, y, y1, d, color);
  }
  if (u1 > at + 1e-3) flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A moulding along a wall: a box up close, a strip farther off. */
const course = (out, F, u0, u1, y, Y, d, detail, color = PALE, slot = 'trim') =>
  detail > 1
    ? fbox(out, slot, F, u0, u1, y, Y, -0.05, d, color, { bottom: true })
    : flat(out, slot, F, u0, u1, y, Y, Math.max(0.12, d * 0.6), color);

/** Steps running down along +d of a facade: from height y at d0 to `foot` at d1, u0..u1 wide. */
function stairs(out, slot, F, u0, u1, y, foot, d0, d1, count, color, base = -1) {
  const rise = (y - foot) / count,
    run = (d1 - d0) / count;
  for (let i = 0; i < count; i++) {
    const top = y - rise * i,
      a = d0 + run * i,
      b = a + run;
    quad4(out, slot, F.P(u0, top - rise, a), F.P(u1, top - rise, a), F.P(u1, top, a), F.P(u0, top, a), color);
    quad4(out, slot, F.P(u0, top - rise, b), F.P(u1, top - rise, b), F.P(u1, top - rise, a), F.P(u0, top - rise, a), color);
  }
  quad4(out, slot, F.P(u0, base, d1), F.P(u1, base, d1), F.P(u1, foot, d1), F.P(u0, foot, d1), color);
}

/** The same shapes, lifted: everything drawn into the result stands `dy` metres higher. */
function lifted(out, dy) {
  const up = (points) => points.map(([x, y, z]) => [x, y + dy, z]);
  return {
    addTriangle: (slot, ref, points, ...rest) => out.addTriangle(slot, ref, up(points), ...rest),
    addQuad: (slot, ref, points, ...rest) => out.addQuad(slot, ref, up(points), ...rest),
    addConvexPolygon: (slot, ref, points, ...rest) => out.addConvexPolygon(slot, ref, up(points), ...rest),
  };
}

/** The plane facing angle `a` (0 = +Z, a quarter turn = +X) seen from a point: u = 0 at the point, d counts from it. */
const facet = (x, z, a) => facade([x, z], [Math.cos(a), -Math.sin(a)]);
const shift = (F, d0, u0 = 0) => ({ P: (u, y, d = 0) => F.P(u + u0, y, d + d0) });
const toward = (F, u, y, d) => F.P(u, y, d).map((v, i) => v - F.P(0, 0, 0)[i]);

/** A pointed opening's outline from its left foot over the head to its right foot, as [u, y]. */
function lancet(u, half, low, spring, top, steps) {
  const h = top - spring,
    R = (half * half + h * h) / (2 * half),
    end = Math.asin(Math.min(1, h / R)),
    side = Array.from({ length: steps + 1 }, (_, i) => {
      const t = (end * i) / steps;
      return [half - R + R * Math.cos(t), spring + R * Math.sin(t)];
    });
  side[steps] = [0, top];
  return [[u - half, low], ...side.map(([a, y]) => [u - a, y]), ...side.slice(0, -1).reverse().map(([a, y]) => [u + a, y]), [u + half, low]];
}

/** A wall whose top runs along `top(u)`, with one pointed hole in it. */
function piercedTo(out, F, [u0, u1], y0, top, hole, color) {
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  const strip = (a, b) => quad4(out, 'wall', F.P(a, y0), F.P(b, y0), F.P(b, top(b)), F.P(a, top(a)), color);
  if (left > u0 + 0.01) strip(u0, left);
  if (u1 > right + 0.01) strip(right, u1);
  if (low > y0 + 0.01) flat(out, 'wall', F, left, right, y0, low, 0, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-3) quad4(out, 'wall', F.P(a, y), F.P(b, Y), F.P(b, top(b)), F.P(a, top(a)), color);
  }
}

/** A sloping bar over the line a-b on a facade, `t` thick upward, from depth d0 out to d1. */
function rake(out, slot, F, a, b, t, d0, d1, color, back = false, end = true) {
  const P = ([u, y], h, d) => F.P(u, y + h, d);
  const up = [toward(F, a[1] - b[1], 0, 0), [0, Math.abs(b[0] - a[0]), 0]].reduce((p, q) => p.map((v, i) => v + q[i] * (i === 1 ? 1 : Math.sign(b[0] - a[0]))));
  const out1 = toward(F, 0, 0, 1);
  facing(out, slot, [P(a, 0, d1), P(b, 0, d1), P(b, t, d1), P(a, t, d1)], out1, color);
  if (back) facing(out, slot, [P(a, 0, d0), P(b, 0, d0), P(b, t, d0), P(a, t, d0)], out1.map((v) => -v), color);
  facing(out, slot, [P(a, t, d0), P(b, t, d0), P(b, t, d1), P(a, t, d1)], up, color);
  if (d1 - d0 > 0.12) facing(out, slot, [P(a, 0, d0), P(b, 0, d0), P(b, 0, d1), P(a, 0, d1)], up.map((v) => -v), color);
  if (end) facing(out, slot, [P(a, 0, d0), P(a, t, d0), P(a, t, d1), P(a, 0, d1)], [0, -1, 0], color);
}

/** A round sunk ornament on a wall. */
function foil(out, detail, F, u, y, r) {
  if (detail < 2) return;
  const n = detail === 3 ? 10 : 6,
    circle = (k) => Array.from({ length: n }, (_, i) => [u - k * Math.cos((2 * Math.PI * i) / n), y + k * Math.sin((2 * Math.PI * i) / n)]);
  pane(out, 'trim', F, circle(r), 0.06, TAN);
  if (detail === 3) pane(out, 'trim', F, circle(r * 0.62), 0.11, FOIL);
}

/** A leafy knob on a point. */
function finial(out, detail, [x, y, z], s, color = TAN, slot = 'trim') {
  if (detail < 2) return;
  const r = (k) => [k * s, k * s];
  lathe(out, slot, [x, z], detail === 3 ? [[y - 0.3 * s, ...r(0.12)], [y + 0.2 * s, ...r(0.14)], [y + 0.45 * s, ...r(0.34)], [y + 0.7 * s, ...r(0.12)], [y + 1.1 * s, ...r(0.05)]] : [[y - 0.3 * s, ...r(0.14)], [y + 0.45 * s, ...r(0.3)], [y + 1.1 * s, ...r(0.05)]], 4, color);
}

/** A small gable on a wall: a white triangle under two tan copings, with its round ornament. */
function gablet(out, detail, F, u, half, foot, apex, { back = 0.3, t = 0.24, knob = 0.6, ring = 0, color = TAN } = {}) {
  facing(out, 'wall', [F.P(u - half, foot, 0), F.P(u + half, foot, 0), F.P(u, apex, 0)], toward(F, 0, 0, 1), WHITE);
  if (detail < 2) {
    for (const s of [-1, 1]) facing(out, 'trim', [F.P(u + s * half, foot, 0.12), F.P(u, apex, 0.12), F.P(u, apex + t * 2.2, 0.12), F.P(u + s * (half + t), foot, 0.12)], toward(F, 0, 0, 1), color);
    return;
  }
  for (const s of [-1, 1]) rake(out, 'trim', F, [u + s * (half + 0.06), foot - 0.06], [u, apex], t, -back, 0.14, color, false, detail === 3);
  if (ring) foil(out, detail, F, u, foot + (apex - foot) * 0.33, ring);
  if (knob && (detail === 3 || knob > 0.5)) finial(out, detail, F.P(u, apex + t, -back / 2 + 0.05), knob);
}

/** The tan tracery of a two-light window: a mullion, two pointed lights and a ring in the head. */
function tracery(out, F, u, half, low, spring, top, d) {
  const w = half / 2;
  flat(out, 'trim', F, u - 0.06, u + 0.06, low, spring, d, TAN);
  for (const s of [-1, 1]) band(out, 'trim', F, lancet(u + s * w, w - 0.08, spring - w, spring - w * 0.9, spring + w * 0.55, 3), lancet(u + s * w, w + 0.02, spring - w, spring - w * 0.9, spring + w * 0.85, 3), d, TAN);
  const c = spring + (top - spring) * 0.52,
    circle = (r) => Array.from({ length: 9 }, (_, i) => [u - r * Math.cos((Math.PI * i) / 4), c + r * Math.sin((Math.PI * i) / 4)]);
  band(out, 'trim', F, circle(half * 0.3), circle(half * 0.45), d, TAN);
}

/** A wall panel with a pointed window: cut through near by, a dark pane on the wall farther off. */
function lit(out, detail, F, [u0, u1], [y0, y1], [u, half, low, spring, top], { hood = 0.24, depth = 0.4, lights = 2, color = GLASS, sill = true } = {}) {
  if (detail < 2) {
    flat(out, 'wall', F, u0, u1, y0, y1, 0, WHITE);
    if (detail) pane(out, 'glass', F, lancet(u, half + 0.1, low, spring, top, 2), 0.13, color);
    return;
  }
  const n = detail === 3 ? 6 : 3,
    hole = lancet(u, half + 0.14, low, spring, top + 0.2, n),
    inner = lancet(u, half, low, spring, top, n);
  pierced(out, 'wall', F, [u0, u1], [y0, y1], hole, 0, WHITE);
  reveal(out, 'wall', F, hole, inner, 0, -depth, WHITE);
  pane(out, 'glass', F, inner, -depth, color);
  if (hood) band(out, 'trim', F, lancet(u, half + 0.24, spring - 0.4, spring, top + 0.32, n), lancet(u, half + 0.24 + hood, spring - 0.4, spring, top + 0.4 + hood, n), 0.14, TAN, detail === 3);
  if (sill) fbox(out, 'trim', F, u - half - 0.3, u + half + 0.3, low - 0.35, low, 0, 0.2, TAN, { bottom: true });
  if (detail < 3) return;
  if (lights === 2) tracery(out, F, u, half, low, spring, top, -depth + 0.08);
  else if (lights === 1) band(out, 'trim', F, lancet(u, half - 0.14, low, spring, top - 0.25, n), inner, -depth + 0.08, TAN);
  for (let y = low + 1.6; y < spring - 0.5; y += 1.6) flat(out, 'trim', F, u - half, u + half, y, y + 0.07, -depth + 0.06, FOIL);
}

/** A square shaft with a pyramid on it. */
function pinnacle(out, detail, [x, z], w, y0, y1, tip) {
  const h = w / 2;
  walls(out, 'wall', [x - h, z - h, x + h, z + h], y0, y1, WHITE);
  const e = h + (detail > 1 ? 0.1 : 0.04);
  if (detail === 3) { box(out, 'trim', [x - e, y1 - 0.12, z - e], [x + e, y1 + 0.1, z + e], TAN, true); }
  lathe(out, 'trim', [x, z], [[y1 + (detail === 3 ? 0.08 : 0), e * 1.41, e * 1.41], [tip, 0.05, 0.05]], 4, TAN, { rotation: Math.PI / 4, capTop: false });
  finial(out, detail, [x, tip, z], 0.6);
}

/** A stepped buttress on a wall, with its gable over the parapet and a pinnacle. */
function buttress(out, detail, F, u, { w = 1, out1 = 1.15, out2 = 0.75, mid = 5.4, top = 14, pin = [17.5, 20] } = {}) {
  if (detail === 0) return;
  fbox(out, 'wall', F, u - w / 2, u + w / 2, -2.6, mid, 0, out1, WHITE);
  fbox(out, 'wall', F, u - w / 2, u + w / 2, mid, top, 0, out2, WHITE);
  const n = toward(F, 0, 0, 1),
    e = detail > 1 ? 0.08 : 0;
  facing(out, 'trim', [F.P(u - w / 2 - e, mid - 0.25, out1 + e), F.P(u + w / 2 + e, mid - 0.25, out1 + e), F.P(u + w / 2 + e, mid + 0.95, out2 + e), F.P(u - w / 2 - e, mid + 0.95, out2 + e)], [n[0], 1, n[2]], TAN);
  if (detail > 1) for (const s of [-1, 1]) facing(out, 'trim', [F.P(u + s * (w / 2 + e), mid - 0.25, 0), F.P(u + s * (w / 2 + e), mid - 0.25, out1 + e), F.P(u + s * (w / 2 + e), mid + 0.95, out2 + e), F.P(u + s * (w / 2 + e), mid + 0.95, 0)], toward(F, s, 0, 0), TAN);
  gablet(out, detail, shift(F, out2), u, w / 2, top, top + 1.8, { back: 0.7, ring: 0.2, knob: 0 });
  const [x, , z] = F.P(u, 0, out2 - 0.1 - 0.43);
  pinnacle(out, detail, [x, z], 0.86, top - 0.5, ...pin);
}

// ------------------------------------------------------------------------------ the two towers
const [TX, TZ] = [8.8, 25.65];
/** Stages: from, to, the buttresses' and the wall's distance from the tower's middle. */
const STAGES = [[-2.6, 8.2, 4.45, 3.55], [8.2, 18.1, 4.28, 3.48], [18.1, 26.8, 4.12, 3.4]];
const [PIN, PEX, NOTCH] = [2.3, 3.75, 0.3]; // the buttress on each face lies between these, its corner set back

/** One corner of a tower's plan as a ring from wall to wall, for the quarter (sx, sz). */
const corner = (x, z, sx, sz, H, wall) =>
  [[PIN, wall], [PIN, H], [PEX, H], [PEX, H - NOTCH], [H - NOTCH, H - NOTCH], [H - NOTCH, PEX], [H, PEX], [H, PIN], [wall, PIN]].map(([a, b]) => [x + sx * a, z + sz * b]);

function tower(out, detail, side) {
  const x = TX * side,
    F = [0, 1, 2, 3].map((i) => facet(x, TZ, (i * Math.PI) / 2));
  const outer = side > 0 ? 1 : 3,
    inner = 4 - outer;
  STAGES.forEach(([y, Y, H, wall], k) => {
    if (detail === 0) { walls(out, 'wall', [x - H, TZ - H, x + H, TZ + H], y, Y, WHITE); return; }
    // The four corners: a pier with a buttress on each of its two faces.
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      const low = sz < 0 && sx !== side ? Math.max(y, 15) : y; // the inner back corner stands inside the church
      if (low >= Y) continue;
      const pts = corner(x, TZ, sx, sz, H, wall);
      const simple = detail === 1 ? [pts[0], pts[1], [x + sx * H, TZ + sz * H], pts[7], pts[8]] : pts;
      for (let i = 0; i + 1 < simple.length; i++) {
        const [a, b] = [simple[i], simple[i + 1]],
          n = [(b[1] - a[1]) * -sx * sz, 0, (b[0] - a[0]) * sx * sz];
        facing(out, 'wall', [[a[0], low, a[1]], [b[0], low, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]]], n, WHITE);
      }
      // String courses and the gables over each buttress.
      if (detail > 1 && (k < 2 ? low === y : true)) {
        const ring = simple.map(([a, b]) => [a, b]);
        for (let i = 0; i + 1 < ring.length; i++) {
          const n = [(ring[i + 1][1] - ring[i][1]) * -sx * sz, (ring[i + 1][0] - ring[i][0]) * sx * sz],
            l = Math.hypot(...n),
            [a, b] = n[0] * (ring[i + 1][1] - ring[i][1]) * -1 + n[1] * (ring[i + 1][0] - ring[i][0]) > 0 ? [ring[i], ring[i + 1]] : [ring[i + 1], ring[i]];
          if (l < 0.01) continue;
          const f = wallFace(a, b);
          if (detail === 3) {
            fbox(out, 'trim', f, -0.12, f.length + 0.12, Y - 0.42, Y + 0.08, -0.3, 0.13, TAN, { bottom: true });
            if (l > 0.35) flat(out, 'trim', f, 0, f.length, Y - 1.05, Y - 0.92, 0.05, FOIL);
          } else flat(out, 'trim', f, -0.05, f.length + 0.05, Y - 0.42, Y + 0.08, 0.13, TAN);
        }
        const next = STAGES[k + 1]?.[2] ?? 3.95;
        for (const [a, u] of [[sz > 0 ? 0 : 2, sx * sz], [sx > 0 ? 1 : 3, -sx * sz]]) {
          if (k < 2 && (a === inner || (a === 2 && sx !== side))) continue; // inside the church
          gablet(out, detail, shift(F[a], H + 0.02), (u * (PIN + PEX)) / 2, (PEX - PIN) / 2, Y, Y + (k === 2 ? 1.5 : 1.75), { back: H - next + 0.3, ring: 0.22, knob: 0.4, t: 0.22 });
        }
      }
      if (detail > 0) deck(out, 'trim', [Math.min(x + sx * wall * 0.6, x + sx * H), Math.min(TZ + sz * wall * 0.6, TZ + sz * H), Math.max(x + sx * wall * 0.6, x + sx * H), Math.max(TZ + sz * wall * 0.6, TZ + sz * H)], Y, TAN);
    }
  });
  if (detail === 0) for (const Y of [8.2, 18.1, 26.8]) deck(out, 'trim', [x - 4.45, TZ - 4.45, x + 4.45, TZ + 4.45], Y, TAN);
  if (detail > 0) deck(out, 'wall', [x - 3.6, TZ - 3.6, x + 3.6, TZ + 3.6], 26.8, SHADE);
  if (detail > 0) F.forEach((f, i) => stageWalls(out, detail, f, i, { outer, inner, side }));
  belfry(out, detail, x);
}

/** The walls between the buttresses of one face: portal or small window, tall lancet, and the pair. */
function stageWalls(out, detail, F, i, { outer, inner, side }) {
  const span = [-PIN, PIN];
  const [A, B, C] = STAGES.map(([, , , wall]) => shift(F, wall));
  if (i === 0) {
    portal(out, detail, F, 0, { half: 1.05, spring: 3, top: 4.65, orders: [1.85, 5.65], gable: [PIN, 3.6, 8.5], wall: STAGES[0][3], front: 4.12, back: 3.2 });
    flat(out, 'wall', A, ...span, 5, 8.2, 0, WHITE);
  } else if (i === outer) lit(out, detail, A, span, [-2.6, 8.2], [0, 0.42, 2.2, 4, 4.9], { lights: 1, hood: 0.16 });
  if (i === 0 || i === outer) {
    lit(out, detail, B, span, [8.2, 18.1], [0, 0.55, 9.4, 14, 15.9], { hood: 0, lights: detail === 3 ? 2 : 1, depth: 0.55 });
    if (detail > 1) {
      band(out, 'wall', B, lancet(0, 0.8, 9.05, 14, 16.25, 4), lancet(0, 1.05, 9.05, 14, 16.8, 4), 0.1, SHADE, true);
      for (const s of [-1, 1]) fbox(out, 'wall', B, s > 0 ? 1.72 : -PIN, s > 0 ? PIN : -1.72, 8.6, 17, 0, 0.2, WHITE);
      fbox(out, 'wall', B, ...span, 16.95, 18, 0, 0.2, WHITE, { bottom: true });
      if (detail === 3) fbox(out, 'trim', B, ...span, 8.2, 8.9, 0, 0.3, TAN);
    }
  } else flat(out, 'wall', B, ...span, 12, 18.1, 0, WHITE);
  // The pair of windows under the belfry, on a sloping sill.
  if (detail === 1) {
    flat(out, 'wall', C, ...span, 18.1, 26.8, 0, WHITE);
    for (const s of [-1, 1]) pane(out, 'glass', C, lancet(s * 0.98, 0.58, 19.3, 22.8, 24.4, 2), 0.13, GLASS);
    flat(out, 'trim', C, ...span, 18.1, 19.1, 0.12, TAN);
  } else {
    for (const s of [-1, 1]) lit(out, detail, C, s < 0 ? [-PIN, 0] : [0, PIN], [18.1, 26.8], [s * 0.98, 0.5, 19.3, 22.8, 24.4], { hood: 0, sill: false, depth: 0.5 });
    for (const s of [-1, 1]) band(out, 'wall', C, lancet(s * 0.98, 0.66, 19.3, 22.8, 24.65, 4), lancet(s * 0.98, 0.94, 19.3, 22.8, 25.35, 4), 0.14, SHADE, detail === 3);
    facing(out, 'trim', [C.P(-PIN, 18.15, 0.45), C.P(PIN, 18.15, 0.45), C.P(PIN, 19.3, 0), C.P(-PIN, 19.3, 0)], [toward(C, 0, 0, 1)[0], 1, toward(C, 0, 0, 1)[2]], TAN);
    fbox(out, 'trim', C, ...span, 26.35, 26.85, 0, 0.2, TAN, { bottom: true });
    if (detail === 3)
      for (const u of [-1.98, -1.7, -0.27, 0, 0.27, 1.7, 1.98]) lathe(out, 'trim', C.P(u, 0, 0.12).filter((_, k) => k !== 1), [[19, 0.1, 0.1], [22.9, 0.09, 0.09], [23.15, 0.17, 0.17]], 5, TAN);
  }
  if (i === 0 && side < 0) {
    const G = shift(C, 0.3);
    gablet(out, detail, G, 0, 2.15, 25.2, 29.3, { back: 0.5, ring: 0.42, knob: 0.9, t: 0.3 });
  }
}

/** The eight-sided belfry between four pinnacles, its ring of gables, and the slate spire. */
const HALF = 3.4; // the octagon, from its middle to a face
const SPIRE = (y) => 0.32 + ((59.5 - y) * (2.45 - 0.32)) / (59.5 - 38.9);
function belfry(out, detail, x) {
  const w = HALF * Math.tan(Math.PI / 8),
    n = detail === 3 ? 6 : detail === 2 ? 3 : 2;
  const ring = (half, y) => Array.from({ length: 8 }, (_, i) => { const a = (Math.PI * (2 * i + 1)) / 8, r = half / Math.cos(Math.PI / 8); return [x + r * Math.sin(a), y, TZ + r * Math.cos(a)]; });
  for (let i = 0; i < 8; i++) {
    const F = facet(x, TZ, (i * Math.PI) / 4),
      f = shift(F, HALF);
    if (detail < 2) {
      flat(out, 'wall', f, -w, w, 26.7, 36.2, 0, WHITE);
      if (detail || i % 2 === 0) pane(out, 'glass', f, lancet(0, 0.72, 30.5, 34.3, 36, 1), 0.13, DARK);
      if (detail) flat(out, 'trim', f, -w, w, 29.7, 30.15, 0.12, TAN);
    } else {
      flat(out, 'wall', f, -w, w, 26.7, 30, 0, WHITE);
      const hole = lancet(0, 0.7, 30.5, 34.2, 36, n),
        a = lancet(0, 0.58, 30.5, 34.2, 35.8, n);
      pierced(out, 'wall', f, [-w, w], [30, 36.2], hole, 0, WHITE);
      reveal(out, 'wall', f, hole, a, 0, -0.45, SHADE);
      pane(out, 'glass', f, a, -0.45, DARK);
      fbox(out, 'trim', f, -w - 0.08, w + 0.08, 29.62, 30, -0.05, 0.2, TAN, { bottom: true });
      fbox(out, 'trim', f, -0.75, 0.75, 30, 30.5, 0, 0.1, TAN);
      band(out, 'wall', f, lancet(0, 0.86, 30.6, 34.2, 36.1, n), lancet(0, 1.04, 30.6, 34.2, 36.5, n), 0.1, WHITE, detail === 3);
      if (detail === 3) {
        band(out, 'trim', f, lancet(0, 0.42, 34, 34.4, 35.1, 3), lancet(0, 0.58, 34, 34.2, 35.8, 3), -0.37, TAN);
        for (const s of [-1, 1]) lathe(out, 'trim', f.P(s * 0.78, 0, 0.05).filter((_, k) => k !== 1), [[30.5, 0.09, 0.09], [34.1, 0.08, 0.08], [34.35, 0.16, 0.16]], 5, TAN);
      }
      if (i % 2 === 0) {
        const c = detail === 3 ? 16 : 8,
          circle = (r) => Array.from({ length: c + 1 }, (_, j) => [-r * Math.cos((2 * Math.PI * j) / c), 28.3 + r * Math.sin((2 * Math.PI * j) / c)]);
        band(out, 'wall', f, circle(0.76), circle(0.98), 0.12, SHADE, detail === 3);
        if (detail === 3) for (const t of [0, 1, 2]) { const m = [0.3 * Math.sin((t * 2 * Math.PI) / 3), 0.3 * Math.cos((t * 2 * Math.PI) / 3)], q = (r) => Array.from({ length: 9 }, (_, j) => [m[0] - r * Math.cos((Math.PI * j) / 4), 28.3 + m[1] + r * Math.sin((Math.PI * j) / 4)]); band(out, 'wall', f, q(0.27), q(0.37), 0.08, SHADE); }
      }
    }
    // The gable over the opening, with its own little roof back to the spire.
    if (detail > 0 || i % 2 === 0) gablet(out, detail, f, 0, w, 36.2, 40.3, { back: 0.5, ring: 0.32, knob: 0.7, t: 0.32 });
    const K = F.P(0, 40.3, SPIRE(40.3) - 0.05);
    for (const s of [-1, 1]) facing(out, 'copper', [f.P(0, 40.35, 0), f.P(s * w, 36.2, 0), K], toward(F, s, 1, 0), detail > 1 ? COPPER : PATINA);
    if (detail === 3) { const [a, , c] = ring(HALF + 0.12, 0)[i]; lathe(out, 'trim', [a, c], [[35.7, 0.1, 0.1], [36.1, 0.26, 0.26], [36.5, 0.2, 0.2]], 4, FOIL, { capBottom: true }); }
  }
  fan(out, 'wall', ring(HALF, 36.15), SHADE);
  // The spire: slate faces, copper ribs and bands.
  const foot = ring(SPIRE(36.1), 36.1),
    tip = ring(SPIRE(59.5), 59.5);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8,
      F = facet(x, TZ, ((i + 1) * Math.PI) / 4);
    facing(out, 'roof', [foot[i], foot[j], tip[j], tip[i]], toward(F, 0, 0.1, 1), SLATE);
    if (detail === 0) continue;
    const t = Math.tan(Math.PI / 8);
    for (const s of [-1, 1]) {
      const at = (y, inset) => F.P(s * (SPIRE(y) * t - inset), y, SPIRE(y) + 0.06);
      const [p, q] = detail === 1 ? [0.2, 0.12] : [0.12, 0.09];
      facing(out, 'copper', [at(37, 0), at(59.5, 0), at(59.5, Math.min(q, 0.1)), at(37, p)], toward(F, 0, 0.1, 1), COPPER);
    }
    if (detail === 3)
      for (let y = 42.2; y < 58; y += 2.9) facing(out, 'copper', [[-1, y], [1, y], [1, y + 0.09], [-1, y + 0.09]].map(([s, h]) => F.P(s * SPIRE(h) * t, h, SPIRE(h) + 0.05)), toward(F, 0, 0.1, 1), COPPER);
  }
  // Four copper lucarnes on the cardinal faces.
  if (detail > 0)
    for (let i = 0; i < 4; i++) {
      const F = facet(x, TZ, (i * Math.PI) / 2),
        [a, b, c] = [40.6, 46.2, 49.8],
        d = 2.42;
      fbox(out, 'copper', F, -0.45, 0.45, a + 0.7, b, SPIRE(b) - 0.2, d, COPPER);
      facing(out, 'copper', [F.P(-0.45, a - 0.2, SPIRE(a) + 0.02), F.P(0.45, a - 0.2, SPIRE(a) + 0.02), F.P(0.45, a + 0.72, d), F.P(-0.45, a + 0.72, d)], toward(F, 0, -0.4, 1), COPPER);
      pane(out, 'glass', shift(F, d), lancet(0, 0.27, 42.2, 44.8, 45.6, detail === 3 ? 4 : 2), 0.07, DARK);
      if (detail === 3) {
        for (let y = 42.6; y < 44.9; y += 0.55) flat(out, 'copper', F, -0.27, 0.27, y, y + 0.16, d + 0.12, PATINA);
        for (const s of [-1, 1]) lathe(out, 'copper', F.P(s * 0.4, 0, d + 0.05).filter((_, k) => k !== 1), [[41.4, 0.1, 0.1], [44.9, 0.09, 0.09], [45.2, 0.17, 0.17]], 5, COPPER);
      }
      if (detail > 1) fbox(out, 'copper', F, -0.6, 0.6, b - 0.12, b + 0.18, SPIRE(b) - 0.3, d + 0.14, PATINA, { bottom: true });
      const base = [[-0.57, d + 0.1], [0.57, d + 0.1], [0.57, SPIRE(b) - 0.2], [-0.57, SPIRE(b) - 0.2]].map(([u, k]) => F.P(u, b + 0.15, k)),
        top = F.P(0, c, (d + SPIRE(b)) / 2 - 0.05);
      facing(out, 'copper', [base[0], base[1], top], toward(F, 0, 0.3, 1), COPPER);
      for (const [p, q, s] of [[1, 2, 1], [3, 0, -1]]) facing(out, 'copper', [base[p], base[q], top], toward(F, s, 0.3, 0), COPPER);
      if (detail === 3) finial(out, 2, [top[0], c, top[2]], 0.45, COPPER, 'copper');
    }
  // Finial and gilded cross.
  if (detail > 1) lathe(out, 'copper', [x, TZ], [[59.3, 0.34, 0.34], [60.2, 0.3, 0.3], [60.5, 0.62, 0.62], [61.2, 0.62, 0.62], [61.5, 0.3, 0.3], [62, 0.12, 0.12]], detail === 3 ? 10 : 5, PATINA);
  else lathe(out, 'copper', [x, TZ], [[59.4, 0.34, 0.34], [60.8, 0.6, 0.6], [62, 0.1, 0.1]], 4, PATINA);
  if (detail > 0) {
    const k = detail === 1 ? 0.16 : 0.1;
    box(out, 'copper', [x - k, 61.9, TZ - k], [x + k, 64, TZ + k], GOLD, true);
    box(out, 'copper', [x - 0.72, 63.05, TZ - k], [x + 0.72, 63.05 + 2 * k, TZ + k], GOLD, true);
    if (detail === 3) for (const [a, y] of [[-0.72, 63.15], [0.72, 63.15], [0, 64]]) box(out, 'copper', [x + a - 0.17, y - 0.17, TZ - 0.13], [x + a + 0.17, y + 0.17, TZ + 0.13], GOLD, true);
  }
  // The corner pinnacles: a square foot with four small gables, an eight-sided shaft and a tan spirelet.
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const [a, c] = [x + sx * 3.2, TZ + sz * 3.2],
      h = 0.92;
    walls(out, 'wall', [a - h, c - h, a + h, c + h], 26.7, 30.2, WHITE);
    deck(out, 'trim', [a - h, c - h, a + h, c + h], 30.2, TAN);
    if (detail === 0) { lathe(out, 'trim', [a, c], [[30.2, 0.9, 0.9], [34.3, 0.9, 0.9], [38.4, 0.05, 0.05]], 4, TAN, { rotation: Math.PI / 4, capTop: false }); continue; }
    const s8 = detail === 1 ? 4 : 8,
      r = detail === 1 ? 0.88 : 0.7;
    lathe(out, 'wall', [a, c], [[30.1, r, r], [34.3, r, r]], s8, WHITE, { capTop: false, rotation: Math.PI / s8 });
    lathe(out, 'trim', [a, c], [[34.25, r + 0.1, r + 0.1], [38.2, 0.06, 0.06]], s8, TAN, { capTop: false, rotation: Math.PI / s8 });
    if (detail === 3) lathe(out, 'trim', [a, c], [[34, r, r], [34.1, r + 0.12, r + 0.12], [34.35, r + 0.12, r + 0.12]], 8, TAN, { capTop: false, rotation: Math.PI / 8 });
    finial(out, detail, [a, 38.2, c], 0.7);
    if (detail > 1)
      for (let i = 0; i < 4; i++) {
        const f = shift(facet(a, c, (i * Math.PI) / 2), h);
        gablet(out, detail, f, 0, 0.5, 30.2, 31.3, { back: 0.35, knob: 0, t: 0.2 });
        flat(out, 'trim', f, -h, h, 30, 30.22, 0.07, TAN);
      }
  }
}

/** A pointed doorway in stepped orders under a steep gable: `front` and `wall` count from the facade's zero. */
function portal(out, detail, F0, u, { half, spring, top, orders, gable, wall, front: ahead, back }) {
  const F = shift(F0, ahead, u),
    [g, foot, apex] = gable,
    height = (v) => foot + (apex - foot) * (1 - Math.min(1, Math.abs(v) / g));
  const depth = ahead - back;
  if (detail === 1) {
    facing(out, 'wall', [[-g, -2.6], [g, -2.6], [g, foot], [0, apex], [-g, foot]].map(([a, y]) => F.P(a, y)), toward(F0, 0, 0, 1), WHITE);
    pane(out, 'glass', F, lancet(0, half + 0.35, 0, spring, top + 0.4, 2), 0.13, DOOR);
    for (const s of [-1, 1]) { facing(out, 'trim', [F.P(s * g, foot, 0.12), F.P(0, apex, 0.12), F.P(0, apex + 0.6, 0.12), F.P(s * (g + 0.15), foot, 0.12)], toward(F0, 0, 0, 1), TAN); facing(out, 'trim', [F.P(s * g, foot), F.P(0, apex), F.P(0, apex, wall - ahead), F.P(s * g, foot, wall - ahead)], toward(F0, s, 1, 0), TAN); }
    return;
  }
  const n = detail === 3 ? 7 : 3,
    steps = detail === 3 ? 4 : 1;
  const L = (k) => lancet(0, half + (orders[0] - half) * k, 0, spring, top + (orders[1] - top) * k, n);
  piercedTo(out, F, [-g, g], -2.6, height, L(1), WHITE);
  for (let i = 0; i < steps; i++) {
    const a = L(1 - i / steps),
      b = L(1 - (i + 1) / steps),
      [d0, d1] = [(-depth * i) / steps, (-depth * (i + 1)) / steps];
    if (steps === 1) reveal(out, 'wall', F, a, b, d0, d1, SHADE);
    else { reveal(out, 'wall', F, a, a, d0, d1, WHITE); band(out, 'wall', F, b, a, d1, i % 2 ? SHADE : WHITE); }
  }
  pane(out, 'glass', F, L(0), -depth, DOOR);
  band(out, 'trim', F, lancet(0, orders[0] + 0.06, spring - 0.5, spring, orders[1] + 0.06, n), lancet(0, orders[0] + 0.3, spring - 0.5, spring, orders[1] + 0.42, n), 0.14, TAN, detail === 3);
  for (const s of [-1, 1]) {
    rake(out, 'trim', F, [s * (g + 0.05), foot - 0.05], [0, apex], 0.42, wall - ahead - 0.1, 0.22, TAN);
    facing(out, 'wall', [F.P(s * g, -2.6), F.P(s * g, foot), F.P(s * g, foot, wall - ahead), F.P(s * g, -2.6, wall - ahead)], toward(F0, s, 0, 0), WHITE);
  }
  foil(out, detail, F, 0, foot + (apex - foot) * 0.66, 0.36);
  finial(out, detail, F.P(0, apex + 0.5, -0.1), 1.1);
  if (detail < 3) return;
  // The two leaves, their boards, and the tracery over them.
  const D = shift(F, -depth);
  flat(out, 'glass', D, -half, half, spring - 0.45, spring - 0.25, 0.1, rgb('4a1d1c'));
  for (const v of [-0.5, 0, 0.5]) flat(out, 'glass', D, v * half - 0.04, v * half + 0.04, 0.1, spring - 0.45, 0.07, rgb('4a1d1c'));
  for (const s of [-1, 1]) band(out, 'glass', D, lancet((s * half) / 2, half * 0.3, spring - 0.1, spring + 0.1, spring + 0.75, 3), lancet((s * half) / 2, half * 0.42, spring - 0.1, spring + 0.1, spring + 0.95, 3), 0.08, rgb('4a1d1c'));
  for (const s of [-1, 1]) for (const k of [0.25, 0.75]) lathe(out, 'trim', F.P(s * (half + (orders[0] - half) * k + 0.1), 0, -depth * (1 - k) + 0.08).filter((_, i) => i !== 1), [[0.2, 0.1, 0.1], [spring - 0.2, 0.08, 0.08], [spring, 0.16, 0.16]], 5, TAN);
}

// ------------------------------------------------------------------------------ the front between the towers
const [RIDGE, PITCH, NAVE, EAVE] = [28.6, 1.87, 6.25, 16.9];
const FRONT = 29;
function gableFront(out, detail) {
  const F = facet(0, 0, 0),
    W = shift(F, FRONT),
    e = 4.6;
  const top = (u) => RIDGE + 0.25 - Math.abs(u) * PITCH;
  fan(out, 'wall', [[-e, -2.6], [e, -2.6], [e, top(e)], [0, top(0)], [-e, top(e)]].map(([u, y]) => W.P(u, y)), WHITE);
  if (detail === 0) { pane(out, 'glass', W, Array.from({ length: 6 }, (_, i) => [-2.5 * Math.cos((Math.PI * i) / 3), 14.9 + 2.5 * Math.sin((Math.PI * i) / 3)]), 0.13, GLASS); return; }
  for (const s of [-1, 1]) rake(out, 'trim', W, [s * (e + 0.25), top(e + 0.25)], [0, top(0)], 0.5, -0.6, 0.25, TAN);
  portal(out, detail, F, 0, { half: 1.42, spring: 3.2, top: 5.35, orders: [2.3, 6.55], gable: [2.75, 4.5, 9.2], wall: FRONT, front: 30.35, back: 29.12 });
  // The buttresses beside the great door, with pinnacles.
  if (detail > 1)
    for (const s of [-1, 1]) {
      fbox(out, 'wall', F, s * 2.95 - 0.42, s * 2.95 + 0.42, -2.6, 3.6, FRONT, 30.75, WHITE);
      fbox(out, 'wall', F, s * 2.95 - 0.36, s * 2.95 + 0.36, 3.6, 6.4, FRONT, 30.45, WHITE);
      facing(out, 'trim', [F.P(s * 2.95 - 0.46, 3.4, 30.8), F.P(s * 2.95 + 0.46, 3.4, 30.8), F.P(s * 2.95 + 0.4, 4.4, 30.32), F.P(s * 2.95 - 0.4, 4.4, 30.32)], [0, 1, 1], TAN);
      gablet(out, detail, shift(F, 30.3), s * 2.95, 0.36, 5.6, 6.5, { back: 0.6, knob: 0, t: 0.2 });
      pinnacle(out, detail, [s * 2.95, 29.75], 0.6, 6, 7.7, 9.6);
      lit(out, detail, W, [s * 3.95 - 0.35, s * 3.95 + 0.35], [2, 7], [s * 3.95, 0.17, 2.8, 4.6, 5.2], { hood: 0.1, lights: 0, depth: 0.25, sill: false });
    }
  // A row of seven lancets under zigzag gables.
  const w = 8.3 / 7;
  if (detail === 1) {
    for (let i = -2; i <= 2; i++) pane(out, 'glass', W, lancet(i * w, 0.38, 8.8, 10.1, 10.8, 1), 0.13, GLASS);
    flat(out, 'trim', W, -4.15, 4.15, 7.9, 8.5, 0.12, TAN);
    flat(out, 'trim', W, -4.15, 4.15, 11.4, 11.8, 0.12, TAN);
  } else {
    fbox(out, 'trim', W, -4.35, 4.35, 7.8, 8.45, 0, 0.35, TAN, { bottom: true });
    const A = shift(W, 0.42);
    for (let i = -3; i <= 3; i++) {
      const u = i * w,
        hole = lancet(u, 0.36, 8.75, 10.1, 10.8, detail === 3 ? 5 : 2);
      piercedTo(out, A, [u - w / 2, u + w / 2], 8.4, (v) => 10.9 + 0.95 * (1 - Math.abs(v - u) / (w / 2)), hole, WHITE);
      reveal(out, 'wall', A, hole, hole, 0, -0.35, SHADE);
      pane(out, Math.abs(i) < 3 ? 'glass' : 'wall', A, hole, -0.35, Math.abs(i) < 3 ? GLASS : WHITE);
      for (const s of [-1, 1]) rake(out, 'trim', A, [u + (s * w) / 2, 10.9], [u, 11.8], 0.18, -0.4, 0.1, TAN);
      finial(out, detail, A.P(u, 11.95, -0.1), 0.45);
    }
    fbox(out, 'trim', W, -4.35, 4.35, 11.75, 12, 0, 0.15, TAN, { bottom: true });
  }
  rose(out, detail, W, 0, 14.95, 2.34);
  // The pointed hood over the rose, the small window in the gable and the cross on its point.
  const n = detail === 3 ? 10 : 4;
  if (detail > 1) {
    band(out, 'trim', W, lancet(0, 3.35, 15.2, 15.5, 20.05, n), lancet(0, 3.65, 15.2, 15.5, 20.45, n), 0.28, TAN, true);
    for (const s of [-1, 1]) fbox(out, 'trim', W, s * 3.5 - 0.2, s * 3.5 + 0.2, 14.6, 15.25, 0, 0.34, TAN, { bottom: true });
    band(out, 'trim', W, lancet(0, 0.62, 22.8, 23.4, 24.5, 4), lancet(0, 0.84, 22.8, 23.4, 24.85, 4), 0.14, TAN, true);
    fbox(out, 'trim', W, -0.95, 0.95, 22.5, 22.8, 0, 0.2, TAN, { bottom: true });
    cross(out, detail, [0, 29.2, FRONT - 0.15], 1);
  }
  pane(out, 'glass', W, lancet(0, 0.62, 22.8, 23.4, 24.5, 3), 0.07, DARK);
}

/** A stone cross with a ring, seen from the street in front of it. */
function cross(out, detail, [x, y, z], s, color = TAN) {
  const bar = (a, b, y0, y1, t = 0.12) => box(out, 'trim', [x + a * s, y + y0 * s, z - t], [x + b * s, y + y1 * s, z + t], color, true);
  bar(-0.35, 0.35, -0.5, 0.35, 0.25);
  bar(-0.13, 0.13, 0.3, 2.3);
  bar(-0.62, 0.62, 1.5, 1.74);
  if (detail < 3) return;
  const F = facet(x, z, 0),
    ring = (r) => Array.from({ length: 13 }, (_, i) => [-r * s * Math.cos((Math.PI * i) / 6), y + (1.62 + r * Math.sin((Math.PI * i) / 6)) * s]);
  band(out, 'trim', F, ring(0.34), ring(0.5), 0.1, color);
}

/** The rose: twelve petals round a small eye, circles at the rim, in a moulded ring. */
function rose(out, detail, F, u, y, r) {
  const n = detail === 3 ? 24 : 12,
    circle = (R, m = n, cu = u, cy = y) => Array.from({ length: m + 1 }, (_, i) => [cu - R * Math.cos((2 * Math.PI * i) / m), cy + R * Math.sin((2 * Math.PI * i) / m)]);
  pane(out, 'glass', F, circle(r).slice(0, -1), 0.12, GLASS);
  if (detail < 2) return;
  band(out, 'wall', F, circle(r), circle(r + 0.28), 0.22, SHADE, true);
  band(out, 'wall', F, circle(r + 0.28), circle(r + 0.62), 0.34, WHITE, true);
  if (detail === 3) for (let i = 0; i < n; i++) { const [a, b] = [circle(r)[i], circle(r)[i + 1]]; quad4(out, 'trim', F.P(...a, 0.22), F.P(...b, 0.22), F.P(...b, 0.12), F.P(...a, 0.12), TAN); }
  band(out, 'trim', F, circle(0.36, 8), circle(0.52, 8), 0.2, TAN);
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6,
      [c, s] = [Math.cos(t), Math.sin(t)],
      at = (k, q) => F.P(u + c * k - s * q, y + s * k + c * q, 0.2);
    facing(out, 'trim', [at(0.5, -0.07), at(detail === 3 ? 1.55 : r, -0.07), at(detail === 3 ? 1.55 : r, 0.07), at(0.5, 0.07)], toward(F, 0, 0, 1), TAN);
    if (detail < 3) continue;
    const m = t + Math.PI / 12,
      [a, b] = [Math.cos(m), Math.sin(m)];
    // A round head to each petal, and a small circle between two heads.
    const head = (R) => Array.from({ length: 5 }, (_, j) => { const q = m - Math.PI / 2 + (Math.PI * j) / 4; return [u + a * 1.5 + R * Math.cos(q), y + b * 1.5 + R * Math.sin(q)]; }).reverse();
    band(out, 'trim', F, head(0.3), head(0.42), 0.2, TAN);
    band(out, 'trim', F, circle(0.17, 6, u + c * 2.02, y + s * 2.02), circle(0.28, 6, u + c * 2.02, y + s * 2.02), 0.2, TAN);
  }
}

// ------------------------------------------------------------------------------ nave, aisles, transepts, choir
const [AISLE, CROSS, ARM, HALFT] = [11.3, -9.55, 15.45, 6.65];
const [HEAD, APSE] = [-23, -28.4]; // where the ridge ends over the choir, and the apse's back wall

/** An aisle's outer wall from z0 back to z1: tall windows between pinnacled buttresses under a parapet. */
function aisle(out, detail, side, z0, z1, bays, ends, strip = z1) {
  const F = shift(facet(0, 0, (side * Math.PI) / 2), AISLE),
    U = (z) => -side * z,
    w = (z0 - z1) / bays;
  for (let i = 0; i < bays; i++) {
    const c = U(z0 - w * (i + 0.5));
    lit(out, detail, F, [c - w / 2, c + w / 2], [-2.6, 13.9], [c, 0.95, 3.3, 8.5, 10.8]);
  }
  const [a, b] = [U(z0), U(z1)].sort((p, q) => p - q);
  flat(out, 'wall', F, a, b, 13.8, 15, 0, WHITE);
  facing(out, 'wall', [F.P(a, 14, -0.45), F.P(b, 14, -0.45), F.P(b, 15, -0.45), F.P(a, 15, -0.45)], toward(F, 0, 0, -1), WHITE);
  if (detail > 0) course(out, F, a, b, 13.75, 14.15, 0.28, detail, TAN);
  if (detail > 1) { fbox(out, 'trim', F, a, b, 14.95, 15.12, -0.55, 0.1, TAN, { bottom: true }); fbox(out, 'wall', F, a, b, 0.7, 1, 0, 0.12, WHITE); }
  else deck(out, 'trim', [Math.min(side * (AISLE - 0.45), side * AISLE), z1, Math.max(side * (AISLE - 0.45), side * AISLE), z0], 15, TAN);
  for (let i = ends[0] ? 0 : 1; i <= bays - (ends[1] ? 0 : 1); i++) buttress(out, detail, F, U(z0 - w * i));
  // The low roof behind the parapet, and the dark strip of copper under the great roof's eaves.
  facing(out, 'roof', [[side * NAVE, 15.9, z0], [side * NAVE, 15.9, strip], [side * (AISLE - 0.4), 14.5, strip], [side * (AISLE - 0.4), 14.5, z0]], [0, 1, 0], SLATE);
  facing(out, 'copper', [[side * (NAVE - 0.2), 14.6, z0], [side * (NAVE - 0.2), 14.6, strip], [side * (NAVE - 0.2), EAVE + 0.1, strip], [side * (NAVE - 0.2), EAVE + 0.1, z0]], [side, 0, 0], PATINA);
}

function body(out, detail) {
  const eave = RIDGE - PITCH * (NAVE + 0.15);
  // The great roof from the front gable to the choir, and across both transepts, whose slopes run on a little under it.
  for (const s of [-1, 1]) {
    facing(out, 'roof', [[0, RIDGE, FRONT - 0.3], [0, RIDGE, HEAD], [s * (NAVE + 0.15), eave, HEAD - 0.6], [s * (NAVE + 0.15), eave, FRONT - 0.3]], [s, 1, 0], SLATE);
    facing(out, 'roof', [[-s * 0.3, RIDGE, CROSS], [s * ARM, RIDGE, CROSS], [s * ARM, eave, CROSS + NAVE + 0.15], [s * (NAVE - 0.15), eave, CROSS + NAVE + 0.15]], [0, 1, 1], SLATE);
    facing(out, 'roof', [[-s * 0.3, RIDGE, CROSS], [s * ARM, RIDGE, CROSS], [s * ARM, eave, CROSS - NAVE - 0.15], [s * (NAVE - 0.15), eave, CROSS - NAVE - 0.15]], [0, 1, -1], SLATE);
    transept(out, detail, s);
    aisle(out, detail, s, 21.6, CROSS + HALFT, 4, [false, false]);
    aisle(out, detail, s, CROSS - HALFT, -28, 2, [false, true], HEAD - 0.6);
  }
  // The apse: five walls under a hipped end, standing over the low ring behind the altar.
  const plan = [[NAVE - 0.2, HEAD - 0.6], [2.7, APSE], [-2.7, APSE], [-NAVE + 0.2, HEAD - 0.6]],
    roofline = [[NAVE + 0.15, HEAD - 0.6], [2.8, APSE - 0.3], [-2.8, APSE - 0.3], [-NAVE - 0.15, HEAD - 0.6]];
  for (let i = 0; i < 3; i++) {
    const [p, q] = [plan[i], plan[i + 1]],
      n = [p[0] + q[0], 0, i === 1 ? -9 : -5];
    facing(out, 'wall', [[p[0], 13, p[1]], [q[0], 13, q[1]], [q[0], EAVE + 0.1, q[1]], [p[0], EAVE + 0.1, p[1]]], n, WHITE);
    facing(out, 'roof', [[roofline[i][0], eave, roofline[i][1]], [roofline[i + 1][0], eave, roofline[i + 1][1]], [0, RIDGE, HEAD]], [n[0], 5, n[2]], SLATE);
  }
  const low = [[AISLE, -28], [8.8, -30.2], [-8.8, -30.2], [-AISLE, -28]];
  for (let i = 0; i < 3; i++) {
    const f = wallFace(low[i + 1], low[i]).P(0, 0, 1)[2] < low[i + 1][1] ? wallFace(low[i + 1], low[i]) : wallFace(low[i], low[i + 1]);
    if (i === 1) for (const [a, b, c] of [[0, 7.1, 5.8], [7.1, 10.5, 8.8], [10.5, 17.6, 11.8]]) lit(out, detail, f, [a, b], [-2.6, 15], [c, 0.7, 8.8, 11.2, 12.9]);
    else lit(out, detail, f, [0, f.length], [-2.6, 15], [f.length / 2, 0.6, 4.2, 8.6, 10.2]);
    if (detail > 0) course(out, f, 0, f.length, 13.75, 14.15, 0.28, detail, TAN);
    if (detail > 1) fbox(out, 'trim', f, 0, f.length, 14.95, 15.12, -0.55, 0.1, TAN, { bottom: true });
  }
  facing(out, 'roof', [[-NAVE, 14.7, HEAD - 0.4], [NAVE, 14.7, HEAD - 0.4], [AISLE - 0.3, 14.7, -28], [8.7, 14.7, -30.1], [-8.7, 14.7, -30.1], [-AISLE + 0.3, 14.7, -28]], [0, 1, 0], SLATE);
  if (detail === 0) return;
  // Gutters, ridge crest and the small copper vents on the slopes.
  for (const s of [-1, 1]) {
    for (const [z0, z1] of [[21.6, CROSS + NAVE], [CROSS - NAVE, HEAD - 0.6]]) box(out, 'copper', [Math.min(s * (NAVE + 0.05), s * (NAVE + 0.35)), eave - 0.18, z1], [Math.max(s * (NAVE + 0.05), s * (NAVE + 0.35)), eave + 0.1, z0], PATINA, detail > 1);
    const vents = [[16, 1], [6.5, 1], [-2.6, 1], [-18.6, 1]];
    for (const [z] of vents) vent(out, detail, [s * 3.55, RIDGE - PITCH * 3.55, z], [s, 0]);
    for (const d of [-1, 1]) vent(out, detail, [s * 9.6, RIDGE - PITCH * 3.2, CROSS + d * 3.2], [0, d]);
  }
  const crest = (lo, hi, axis) => {
    const at = (a, b, y0, y1, t) => (axis === 'z' ? box(out, 'trim', [-t, y0, a], [t, y1, b], TAN) : box(out, 'trim', [a, y0, CROSS - t], [b, y1, CROSS + t], TAN));
    at(lo, hi, RIDGE - 0.25, RIDGE + 0.16, 0.16);
    if (detail === 3) { const n = Math.round((hi - lo) / 1.5); for (let i = 0; i < n; i++) { const c = lo + ((hi - lo) * (i + 0.5)) / n; at(c - 0.2, c + 0.2, RIDGE + 0.14, RIDGE + 0.46, 0.06); } }
  };
  crest(HEAD, FRONT - 0.6, 'z');
  crest(-ARM + 0.3, ARM - 0.3, 'x');
}

/** A small three-cornered copper vent on a roof slope that falls toward (dx, dz). */
function vent(out, detail, [x, y, z], [dx, dz]) {
  const F = facet(x, z, Math.atan2(dx, dz)),
    h = 1.35,
    d = 0.75;
  facing(out, 'copper', [F.P(-0.95, y - PITCH * 0.4, d), F.P(0.95, y - PITCH * 0.4, d), F.P(0, y + h - 0.5, d)], toward(F, 0, 0, 1), COPPER);
  for (const s of [-1, 1]) facing(out, 'copper', [F.P(s * 0.95, y - PITCH * 0.4, d), F.P(0, y + h - 0.5, d), F.P(0, y + h - 0.5, -0.5), F.P(s * 0.95, y - PITCH * 0.4, 0.15)], toward(F, s, 1, 0), COPPER);
  if (detail > 1) facing(out, 'glass', [F.P(-0.55, y - 0.55, d + 0.07), F.P(0.55, y - 0.55, d + 0.07), F.P(0, y + 0.45, d + 0.07)], toward(F, 0, 0, 1), DARK);
}

function transept(out, detail, side) {
  const E = shift(facet(0, CROSS, (side * Math.PI) / 2), ARM),
    top = (u) => RIDGE + 0.3 - Math.abs(u) * PITCH,
    H = HALFT,
    e = 6.45;
  // The gable end, with its great window.
  const win = [0, 2.35, 4.6, 11.4, 16.4],
    crown = top(e);
  if (detail < 2) {
    fan(out, 'wall', [[-H, -2.6], [H, -2.6], [H, crown], [0, top(0)], [-H, crown]].map(([u, y]) => E.P(u, y)), WHITE);
    pane(out, 'glass', E, lancet(...win.slice(0, 1), win[1], win[2], win[3], win[4], detail ? 3 : 1), 0.13, GLASS);
  } else {
    lit(out, detail, E, [-H, H], [-2.6, crown], [win[0], win[1], win[2], win[3], Math.min(win[4], crown - 0.6)], { lights: 0, hood: 0.32, depth: 0.6 });
    facing(out, 'wall', [E.P(-H, crown), E.P(H, crown), E.P(0, top(0))], toward(E, 0, 0, 1), WHITE);
    if (detail === 3) {
      const D = shift(E, -0.52);
      for (const u of [-1.18, 0, 1.18]) flat(out, 'trim', D, u - 0.07, u + 0.07, win[2], win[3], 0, TAN);
      for (const u of [-1.76, -0.59, 0.59, 1.76]) band(out, 'trim', D, lancet(u, 0.45, 10.4, 10.7, 11.5, 3), lancet(u, 0.59, 10.4, 10.7, 11.8, 3), 0, TAN);
      const ring = (u, y, r) => Array.from({ length: 13 }, (_, i) => [u - r * Math.cos((Math.PI * i) / 6), y + r * Math.sin((Math.PI * i) / 6)]);
      for (const [u, y, r] of [[-1.15, 12.7, 0.6], [1.15, 12.7, 0.6], [0, 14.3, 0.75]]) band(out, 'trim', D, ring(u, y, r - 0.15), ring(u, y, r), 0, TAN);
    }
    band(out, 'trim', E, lancet(0, 0.55, 20.4, 21.2, 22.3, 4), lancet(0, 0.78, 20.4, 21.2, 22.65, 4), 0.14, TAN, true);
    pane(out, 'glass', E, lancet(0, 0.55, 20.4, 21.2, 22.3, 3), 0.07, DARK);
    cross(out, 2, [side * (ARM - 0.15), 29, CROSS], 0.8);
    fbox(out, 'wall', E, -H, H, 0.7, 1, 0, 0.12, WHITE);
  }
  if (detail > 0) for (const s of [-1, 1]) rake(out, 'trim', E, [s * (H + 0.1), top(H + 0.1)], [0, top(0)], 0.5, -0.6, 0.22, TAN);
  // The side walls beyond the aisles, with one tall window each, and the corner buttresses.
  for (const d of [-1, 1]) {
    const f = shift(facet(0, CROSS, d > 0 ? 0 : Math.PI), H),
      k = d * side,
      span = [k * AISLE, k * ARM].sort((a, b) => a - b),
      c = (k * (AISLE + ARM - 0.3)) / 2;
    lit(out, detail, f, span, [-2.6, EAVE], [c, 0.72, 3.6, 9.6, 11.4]);
    const high = [k * NAVE, k * AISLE].sort((a, b) => a - b);
    flat(out, 'wall', f, ...high, 13.5, EAVE, 0, WHITE);
    if (detail > 0) course(out, f, Math.min(high[0], span[0]), Math.max(high[1], span[1]), EAVE - 0.6, EAVE - 0.1, 0.25, detail, TAN);
    if (detail > 0) box(out, 'wall', [Math.min(side * (ARM - 1.1), side * ARM), -2.6, CROSS + d * H - 0.45], [Math.max(side * (ARM - 1.1), side * ARM), 17, CROSS + d * H + 0.45], WHITE);
    buttress(out, detail, E, -side * d * (H - 0.45), { top: 16.6, pin: [19.8, 22.4], out1: 0.7, out2: 0.45 });
    if (detail > 1) buttress(out, detail, f, k * (ARM - 0.55), { top: 16.6, pin: [19.4, 19.5], out1: 0.8, out2: 0.5, w: 0.95 });
  }
}

// ------------------------------------------------------------------------------ platform and steps on Abercorn Street
function platform(out, detail, G) {
  const [w, z0] = [8.5, 32.3];
  box(out, 'trim', [-13.4, -1.3, 29], [13.4, G, z0], STEP);
  if (detail === 0) return;
  const F = facet(0, 0, 0),
    mid = G * 0.44;
  const flights = [[G, mid, z0, z0 + 1.6, 4], [mid, 0.04, 36.4, 38.2, 4]];
  for (const [y, Y, a, b, n] of flights) stairs(out, 'trim', F, -w, w, y, Y, a, b, detail === 3 ? n : detail === 2 ? 2 : 1, STEP);
  deck(out, 'trim', [-w, z0 + 1.6, w, 36.4], mid, BRICK);
  for (const s of [-1, 1]) {
    box(out, 'trim', [Math.min(s * w, s * (w + 0.5)), -1.3, z0], [Math.max(s * w, s * (w + 0.5)), mid + 0.35, 38.3], STEP);
    if (detail > 1) for (const [y, a, b] of [[G, z0 + 0.1, z0 + 1.6], [mid, 36.4, 38.2]]) for (const u of [0.35, 1]) { const v = s * w * u * 0.98; box(out, 'copper', [v - 0.05, y - 0.5, b - 0.1], [v + 0.05, y + 0.45, b], DARK); box(out, 'copper', [v - 0.05, y, a], [v + 0.05, y + 0.95, a + 0.1], DARK); facing(out, 'copper', [[v - 0.05, y + 0.95, a], [v + 0.05, y + 0.95, a], [v + 0.05, y + 0.45, b], [v - 0.05, y + 0.45, b]], [0, 1, 0], DARK); }
  }
}

// ------------------------------------------------------------------------------ the rectory and the link to it
function rectory(out, detail) {
  const [x0, x1, z0, z1, top] = [-4, 13.75, -51, -35.6, 13.1],
    mid = (z0 + z1) / 2;
  const E = shift(facet(0, mid, Math.PI / 2), x1), // the front, on East Harris Street
    half = (z1 - z0) / 2;
  const pale = { frame: rgb('8d8378'), glass: GLASS };
  const rows = [[1, 2.7], [4.2, 6.7], [8.4, 10.6], [11.5, 12.7]];
  if (detail === 0) walls(out, 'wall', [x0, z0, x1, z1], -1.3, top, WHITE);
  else {
    punched(out, 'wall', E, [-half, half], [-1.3, top], [], [], 1, WHITE);
    for (const [plane, at, dir, a, b] of [['z', z0, -1, x0, x1], ['z', z1, 1, x0, x1], ['x', x0, -1, z0, z1]]) {
      const f = front(plane, at, dir, a, b),
        n = plane === 'z' ? 5 : 4,
        w = (f.u1 - f.u0) / n;
      punched(out, 'wall', f.F, [f.u0, f.u1], [-1.3, top], Array.from({ length: n }, (_, i) => [f.u0 + w * (i + 0.5), 0.55]), rows, detail, WHITE, pale);
      for (const y of [3.3, 7.8, 12.9]) course(out, f.F, f.u0, f.u1, y, y + 0.25, 0.16, detail, y > 12 ? BEIGE : WHITE, y > 12 ? 'trim' : 'wall');
    }
    // Front: windows in three bays, and the doorway over its balcony.
    for (const s of [-1, 1]) {
      const u = s * 5.2;
      for (const v of [-0.85, 0.85]) flat(out, 'glass', E, u + v - 0.5, u + v + 0.5, 0.9, 2.7, 0.13, GLASS);
      flat(out, 'glass', E, u - 1.3, u + 1.3, 4.2, 6.8, 0.13, GLASS);
      pane(out, 'glass', E, lancet(u, 0.85, 8.4, 9.5, 10.7, detail > 1 ? 4 : 2), 0.13, GLASS);
      flat(out, 'glass', E, u - 0.62, u + 0.62, 11.5, 12.9, 0.13, GLASS);
      if (detail > 1) {
        fbox(out, 'trim', E, u - 1.6, u + 1.6, 6.9, 7.15, 0, 0.25, BEIGE, { bottom: true });
        fbox(out, 'wall', E, u - 1.5, u + 1.5, 3.95, 4.2, 0, 0.22, WHITE, { bottom: true });
        band(out, 'trim', E, lancet(u, 0.95, 9.2, 9.5, 10.85, 4), lancet(u, 1.18, 9.2, 9.5, 11.15, 4), 0.2, BEIGE, true);
        for (const v of [-0.44, 0.44]) flat(out, 'trim', E, u + v - 0.05, u + v + 0.05, 4.2, 6.8, 0.19, pale.frame);
        for (const [a, b] of [[8.4, 10.6], [11.5, 12.9]]) flat(out, 'trim', E, u - 0.05, u + 0.05, a, b, 0.19, pale.frame);
        // A small stepped gable over the top window.
        fbox(out, 'wall', E, u - 1.2, u + 1.2, top - 0.1, 13.9, -0.35, 0.2, WHITE, { bottom: true });
        gablet(out, detail, shift(E, 0.2), u, 0.85, 13.85, 14.7, { back: 0.5, knob: 0, t: 0.2, color: SHADE });
      }
      box(out, 'wall', [x1 - 0.7, top - 0.2, mid + s * (half - 0.45) - 0.45], [x1 + 0.2, 14.2, mid + s * (half - 0.45) + 0.45], WHITE);
      lathe(out, 'wall', [x1 - 0.25, mid + s * (half - 0.45)], [[14.2, 0.55, 0.55], [16.2, 0.05, 0.05]], 4, WHITE, { rotation: Math.PI / 4, capTop: false });
      if (detail > 1) fbox(out, 'wall', E, s * (half - 0.5) - 0.55, s * (half - 0.5) + 0.55, -1.3, 7.6, 0, 0.35, WHITE);
    }
    const c = 2.3;
    fbox(out, 'wall', E, -c, c, -1.3, 13.4, 0, 0.35, WHITE);
    facing(out, 'wall', [[-c, 13.4], [c, 13.4], [0, 16.5]].map(([u, y]) => E.P(u, y, 0.35)), [1, 0, 0], WHITE);
    for (const s of [-1, 1]) rake(out, detail > 1 ? 'trim' : 'wall', shift(E, 0.35), [s * (c + 0.1), 13.3], [0, 16.4], 0.3, -0.6, 0.15, SHADE, true);
    const M = shift(E, 0.35);
    pane(out, 'glass', M, lancet(0, 1.3, 3.7, 5.6, 7.3, detail > 1 ? 5 : 2), 0.08, DARK);
    pane(out, 'glass', M, lancet(0, 0.55, 8.4, 9.8, 10.6, 3), 0.13, rgb('b9b7ae'));
    flat(out, 'glass', M, -1.05, 1.05, 11.5, 13, 0.13, GLASS);
    if (detail > 1) {
      band(out, 'trim', M, lancet(0, 1.38, 5.2, 5.6, 7.4, 6), lancet(0, 1.66, 5.2, 5.6, 7.75, 6), 0.2, BEIGE, true);
      band(out, 'trim', M, lancet(0, 0.65, 9.5, 9.8, 10.7, 4), lancet(0, 0.86, 9.5, 9.8, 10.98, 4), 0.2, BEIGE, true);
      band(out, 'wall', M, lancet(0, 1.25, 13.1, 13.35, 15, 5), lancet(0, 1.5, 13.1, 13.35, 15.35, 5), 0.16, SHADE, true);
      flat(out, 'glass', M, -0.65, 0.65, 3.7, 5.9, 0.14, DOOR);
      foil(out, detail, M, 0, 14, 0.42);
      // The balcony over the lower door, and the stair beside it.
      fbox(out, 'wall', M, -2.6, 2.6, -1.3, 3.55, 0, 2.2, WHITE);
      fbox(out, 'trim', M, -2.75, 2.75, 3.5, 3.75, 0, 2.35, STEP, { bottom: true });
      for (const [a, b, d0, d1] of [[-2.7, 2.7, 2, 2.3], [-2.7, -2.4, 0, 2.3], [2.4, 2.7, 0, 2.3]]) fbox(out, 'trim', M, a, b, 3.7, 4.65, d0, d1, STEP);
      pane(out, 'glass', M, lancet(0, 1.05, 0.1, 1.45, 2.6, 4), 2.28, DARK);
      stairs(out, 'trim', shift(facet(x1 + 0.35 + 1.1, mid, 0), 2.6), -1, 1, 3.6, 0.05, 0, 3.4, detail === 3 ? 12 : 5, STEP);
    }
    for (const y of [3.3, 7.8, 11.1]) course(out, E, -half, half, y, y + 0.22, detail > 1 ? 0.2 : 0.12, detail, SHADE, 'wall');
    course(out, E, -half, half, 12.85, top + 0.05, 0.22, detail, BEIGE);
  }
  // The hipped roof with a flat top, and the rear wing.
  const eave = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
    deckAt = [[x0 + 4.6, z0 + 4.8], [x1 - 4.6, z0 + 4.8], [x1 - 4.6, z1 - 4.8], [x0 + 4.6, z1 - 4.8]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      m = [(eave[i][0] + eave[j][0]) / 2 - (x0 + x1) / 2, 6, (eave[i][1] + eave[j][1]) / 2 - mid];
    facing(out, 'roof', [[eave[i][0], top, eave[i][1]], [eave[j][0], top, eave[j][1]], [deckAt[j][0], 16.2, deckAt[j][1]], [deckAt[i][0], 16.2, deckAt[i][1]]], m, SLATE);
  }
  facing(out, 'copper', deckAt.map(([a, c]) => [a, 16.2, c]), [0, 1, 0], COPPER);
  box(out, 'wall', [-8.3, -1.3, -51], [x0, 9.6, -43], WHITE);
  if (detail > 0) { const f = front('x', -8.3, -1, -51, -43); for (const y of [1, 4.4, 7]) for (const u of [-2, 2]) flat(out, 'glass', f.F, (f.u0 + f.u1) / 2 + u - 0.5, (f.u0 + f.u1) / 2 + u + 0.5, y, y + 1.7, 0.13, GLASS); }
  // The low link between choir and rectory.
  box(out, 'wall', [-2, -1.3, z1 - 0.1], [10.5, 8.2, -30], WHITE);
  deck(out, 'copper', [-2.1, z1, 10.65, -30], 8.32, COPPER);
  if (detail > 0) {
    const f = front('x', 10.5, 1, z1, -30.2),
      m = (f.u0 + f.u1) / 2;
    for (const u of [-1.2, 1.2]) pane(out, 'glass', f.F, lancet(m + u, 0.75, 4.6, 6.2, 7.2, detail > 1 ? 4 : 2), 0.13, DARK);
    course(out, f.F, f.u0, f.u1, 7.9, 8.3, 0.2, detail, BEIGE);
    flat(out, 'glass', f.F, m - 0.6, m + 0.6, 0.1, 2.4, 0.13, DOOR);
  }
}

const G = 1.25; // the platform over the pavement
function build(out, detail) {
  const church = lifted(out, G);
  tower(church, detail, -1);
  tower(church, detail, 1);
  gableFront(church, detail);
  body(church, detail);
  platform(out, detail, G);
  rectory(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['trim', 'copper', 'glass', 'roof', 'wall'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
