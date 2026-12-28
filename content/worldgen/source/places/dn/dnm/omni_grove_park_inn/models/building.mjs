/**
 * The Omni Grove Park Inn, Asheville, North Carolina: the boulder-walled inn Edwin Wiley Grove and Fred Seely
 * opened in 1913 under its thick, rolled, orange-red tile roof with rows of eyebrow windows, and the two
 * large guest wings of the 1980s that step down the hill on either side of its garden: the Sammons Wing
 * (1984) to the south-east and the Vanderbilt Wing (1988) to the north-west.
 *
 * Frame (footprint.json): +X runs south-east along the old inn, -Z is the entrance side (north-east), +Z the
 * garden and the golf course below. Y = 0 is the entrance forecourt, 713 m; the ground falls 30 m to the
 * foot of the Vanderbilt Wing. The plan is read from the mapped outline and from public-domain aerial
 * photographs corrected for their lean; storeys come from photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  flat: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
};

const BOULDER = rgb('8d8272'),
  LINTEL = rgb('a69a86'),
  CREAM = rgb('d6cbb2'),
  PALE = rgb('5b4433'),
  SHADE = rgb('6b6254'),
  DUSK = rgb('3a332c');
const TILE = rgb('bd5a35'),
  MAROON = rgb('8a463a'),
  WHITE = rgb('cfcfca'),
  ASPHALT = rgb('565a60'),
  PAVING = rgb('a79b87');
const GLASS = rgb('343b42'),
  BLUR = rgb('6d675d');

// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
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

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, steps, rise = 1) {
  const head = roundArch(half, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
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

/** Edges of an outward ring as facades, with how far each end may run on: +1 at an outer corner, -1 at an inner one. */
function edges(ring) {
  const r = outwardRing(ring),
    n = r.length;
  const turn = (i) => {
    const a = r[(i + n - 1) % n],
      b = r[i],
      c = r[(i + 1) % n];
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < 0 ? 1 : -1;
  };
  return r.map((p, i) => ({ ...wallFace(p, r[(i + 1) % n]), a: turn(i), b: turn((i + 1) % n) }));
}

/** A moulding round a ring: boxes with closed corners up close, strips farther off. */
function ringCourse(out, ring, y, Y, d, detail, color = PALE, slot = 'trim', back = 0.05) {
  for (const e of edges(ring)) {
    const u0 = e.a > 0 ? -d : d,
      u1 = e.length + (e.b > 0 ? d : back);
    if (u1 - u0 < 0.05) continue;
    if (detail > 1) fbox(out, slot, e, u0, u1, y, Y, -back, d, color, { bottom: true });
    else {
      flat(out, slot, e, u0, u1, y, Y, d, color);
      quad4(out, slot, e.P(u0, Y, d), e.P(u1, Y, d), e.P(u1, Y, -back), e.P(u0, Y, -back), color);
    }
  }
}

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

const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A rectangle with rounded corners, `i` in from its edge; the corners sharpen as the ring shrinks. */
function rounded([x0, z0, x1, z1], i, r, n) {
  const q = Math.max(r - i, 0.02),
    pts = [];
  for (const [cx, cz, a] of [[x1 - i - q, z0 + i + q, -90], [x1 - i - q, z1 - i - q, 0], [x0 + i + q, z1 - i - q, 90], [x0 + i + q, z0 + i + q, 180]])
    for (let k = 0; k <= n; k++) {
      const t = ((a + (90 * k) / n) * Math.PI) / 180;
      pts.push([cx + q * Math.cos(t), cz + q * Math.sin(t)]);
    }
  return pts;
}

/** The inn's thatch-like tile roof: rolled eaves, a straight slope, a soft ridge or a flat top at `run`.
 * Returns the slope's inset at a height, for the eyebrow windows. */
function rolled(out, detail, box4, y, Y, { r = 2.6, run, color = TILE, over = 1 } = {}) {
  const half = Math.min(box4[2] - box4[0], box4[3] - box4[1]) / 2,
    R = run ?? half - 0.35,
    n = pick(detail, 1, 1, 3, 5);
  const low = [-0.2, y + 1.1],
    high = [R - 1.6, Y - 0.6];
  const profile = detail > 1 ? [[0.3 - over, y - 0.65], [-0.05 - over, y - 0.3], [0.05 - over, y + 0.25], low, high, [R, Y]] : [[-over, y - 0.5], low, [R, Y]];
  const rings = profile.map(([i, h]) => rounded(box4, i, r, n).map(([x, z]) => [x, h, z]));
  const c = [(box4[0] + box4[2]) / 2, 0, (box4[1] + box4[3]) / 2];
  for (let k = 0; k + 1 < rings.length; k++)
    for (let i = 0; i < rings[k].length; i++) {
      const j = (i + 1) % rings[k].length,
        [a, b, d, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      const m = [a[0] + b[0] - 2 * c[0], 6, a[2] + b[2] - 2 * c[2]];
      if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 1e-3) continue;
      if (Math.hypot(d[0] - e[0], d[2] - e[2]) < 0.05) facing(out, 'roof', [a, b, d], m, color);
      else facing(out, 'roof', [a, b, d, e], m, color);
    }
  facing(out, 'roof', rings.at(-1).filter((p, i, all) => Math.hypot(p[0] - all[(i + 1) % all.length][0], p[2] - all[(i + 1) % all.length][2]) > 0.05), [0, 1, 0], color);
  if (detail > 0) {
    // The underside of the eaves.
    const inner = rounded(box4, 0.12, r, n);
    rings[0].forEach((a, i) => {
      const j = (i + 1) % inner.length;
      facing(out, 'roof', [a, rings[0][j], [inner[j][0], a[1], inner[j][1]], [inner[i][0], a[1], inner[i][1]]], [0, -1, 0], SHADE);
    });
  }
  return { at: (h) => low[0] + ((h - low[1]) * (high[0] - low[0])) / (high[1] - low[1]), y: (i) => low[1] + ((i - low[0]) * (high[1] - low[1])) / (high[0] - low[0]) };
}

/** An eyebrow window: its curved lid runs back from the front, `i` in from the eaves, until the slope meets it. */
function eyebrow(out, detail, F, u, slope, i, half, tall, color = TILE) {
  const sill = slope.y(i),
    n = pick(detail, 2, 3, 6, 10);
  const curve = (h, t) => Array.from({ length: n + 1 }, (_, k) => {
    const a = -1 + (2 * k) / n;
    return [u + a * h, sill - 0.05 + t * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.6)), 0.62)];
  });
  const lid = curve(half, tall),
    lip = detail > 1 ? 0.4 : 0.05,
    N = F.P(0, 0, 1).map((v, k) => v - F.P(0, 0, 0)[k]);
  for (let k = 0; k < n; k++) {
    const [p, q] = [lid[k], lid[k + 1]],
      m = (p[0] + q[0]) / 2 - u,
      side = F.P(m, 0, 0).map((v, a) => v - F.P(0, 0, 0)[a]);
    facing(out, 'roof', [F.P(...p, -i + lip), F.P(...q, -i + lip), F.P(...q, -slope.at(q[1]) - 0.1), F.P(...p, -slope.at(p[1]) - 0.1)], [side[0], 2, side[2]], color);
  }
  if (detail < 2) {
    pane(out, 'glass', F, lid, -i + 0.06, GLASS);
    return;
  }
  const inner = curve(half * 0.82, tall * 0.84);
  for (let k = 0; k < n; k++) {
    facing(out, 'roof', [F.P(...lid[k], -i + lip), F.P(...lid[k + 1], -i + lip), F.P(...inner[k + 1], -i + lip), F.P(...inner[k], -i + lip)], N, color);
    const m = (inner[k][0] + inner[k + 1][0]) / 2 - u,
      side = F.P(-m, 0, 0).map((v, a) => v - F.P(0, 0, 0)[a]);
    facing(out, 'roof', [F.P(...inner[k], -i + lip), F.P(...inner[k + 1], -i + lip), F.P(...inner[k + 1], -i), F.P(...inner[k], -i)], [side[0], -1, side[2]], SHADE);
  }
  pane(out, 'glass', F, inner, -i, GLASS);
  if (detail === 3) for (const k of [-0.42, 0, 0.42]) flat(out, 'trim', F, u + k * half - 0.05, u + k * half + 0.05, sill, sill + tall * 0.8, -i + 0.08, PALE);
}

/** One block of the old inn: boulder walls with paired sash windows, under a rolled roof with eyebrows. */
function inn(out, detail, b, y, Y, { foot, rows, xs, pair = 1.25, half = 0.72, brows = [], ends = [], run, r }) {
  for (const [plane, at, dir, a, c] of [['z', b[1], -1, b[0], b[2]], ['z', b[3], 1, b[0], b[2]], ['x', b[0], -1, b[1], b[3]], ['x', b[2], 1, b[1], b[3]]]) {
    const f = front(plane, at, dir, a, c);
    const mids = plane === 'z' ? xs.map((x) => f.k * x) : ends.map((z) => f.k * z);
    const cols = detail === 1 ? mids.map((m) => [m, pair + half * 0.7]) : mids.flatMap((m) => [[m - pair, half], [m + pair, half]]);
    cols.sort((p, q) => p[0] - q[0]);
    punched(out, 'stone', f.F, [f.u0, f.u1], [foot, y + 0.1], cols, rows, detail, BOULDER, { bars: 1, cross: 1, depth: 0.32, glass: detail === 1 ? BLUR : GLASS });
    if (detail === 3) for (const [m, h] of cols) for (const [, head] of rows) if (head < y - 1.5) fbox(out, 'stone', f.F, m - h - 0.3, m + h + 0.3, head, head + 0.42, -0.05, 0.16, LINTEL, { bottom: true });
  }
  const slope = rolled(out, detail, b, y, Y, { run, r });
  if (detail > 0)
    for (const [i, h, t, list] of brows)
      for (const [at, dir] of [[b[1], -1], [b[3], 1]]) {
        const f = front('z', at, dir, b[0], b[2]);
        for (const x of list) eyebrow(out, detail, f.F, f.k * x, slope, i, h, t);
      }
  return slope;
}

/** A boulder chimney, wider at its foot. */
function chimney(out, detail, x, z, w, d, y, Y) {
  if (detail < 2) box(out, 'stone', [x - w * 0.9, y, z - d * 0.9], [x + w * 0.9, Y, z + d * 0.9], BOULDER);
  else lathe(out, 'stone', [x, z], [[y, w * 1.42, d * 1.42], [Y - 1.6, w * 1.28, d * 1.28], [Y - 0.4, w * 1.14, d * 1.14], [Y, w * 0.9, d * 0.9]], 8, BOULDER, { rotation: Math.PI / 8 });
}

// ------------------------------------------------------------------------------ the inn of 1913
const BAYS = [-32.5, -21.4, -10.4, 0.6];

function old(out, detail) {
  const main = [-37, -11.8, 5, 17];
  const top = inn(out, detail, main, 16.6, 25, { foot: -4, rows: [[1.2, 3.6], [7.4, 9.1], [10.9, 12.6], [14.3, 15.9]], xs: BAYS, ends: [2.6], brows: [[1.5, 2.6, 2.2, BAYS], ...(detail > 1 ? [[6.6, 1.9, 1.25, [-27, -16, -4.9]]] : [])], run: 10.6, r: 3.4 });
  if (detail > 1) for (const [at, dir] of [[-37, -1], [5, 1]]) { const f = front('x', at, dir, -11.8, 17); for (const z of [-5, 10]) eyebrow(out, detail, f.F, f.k * z, top, 1.5, 2, 1.7); }
  box(out, 'glass', [-27, 24.8, -1.2], [-6, 26, 6.4], rgb('3b4652'));
  inn(out, detail, [4.6, -10.6, 34, 11.4], 12.6, 18.4, { foot: -4, rows: [[1.6, 3.4], [6.2, 7.8], [9.6, 11.2]], xs: [9.6, 16.4, 23.2, 30], ends: [], brows: [[1.3, 2, 1.7, [9.8, 16.4, 23, 29.4]]] });
  inn(out, detail, [-61, -8, -36.6, 11.5], 12.2, 17.6, { foot: -6, rows: [[1.4, 3.2], [5.6, 7.2], [9, 10.6]], xs: [-56.6, -49, -41.4], ends: [], brows: [[1.3, 2, 1.7, [-55.6, -49, -42.4]]] });
  inn(out, detail, [-83.4, -7, -60.6, 10.6], 8.4, 13.6, { foot: -9, rows: [[-2, -0.4], [1.6, 3.2], [5.2, 6.8]], xs: [-79.4, -72, -64.6], ends: [], brows: [[1.3, 1.9, 1.6, [-78.6, -72, -65.4]]] });
  inn(out, detail, [-120, -10.6, -83, 6.2], 7.8, 12.8, { foot: -14, rows: [[-6, -4.4], [-2.6, -1], [1, 2.6], [4.6, 6.2]], xs: [-115.4, -107.6, -99.8, -92, -86.4], pair: 1.1, ends: [-2.2], brows: [[1.3, 1.9, 1.5, [-113, -104.4, -95.8, -88]]] });
  for (const [x, z, w, d, y, Y] of [[-38.4, 1.6, 1.9, 2.7, 10, 27.4], [6.2, 1.6, 1.9, 2.7, 10, 27.4], [33, 1.4, 1.3, 1.9, 12, 21], [-61.4, 1.4, 1.4, 2, 8, 20.6], [-83.6, 1.2, 1.2, 1.7, 6, 16.4]]) if (detail > 0 || Y > 20) chimney(out, detail, x, z, w, d, y, Y);

  // The covered drive before the entrance: a low rolled roof on boulder piers.
  rolled(out, detail, [-25, -20.4, -4, -5], 4.6, 9.4, { r: 3, run: 7 });
  for (const x of [-23.4, -17.6, -11.4, -5.6]) if (detail > 0) for (const z of detail > 1 ? [-19, -13.2] : [-19]) box(out, 'stone', [x - 0.8, -2, z - 0.8], [x + 0.8, 4.3, z + 0.8], BOULDER);
  if (detail > 0) rolled(out, detail, [-45, -12.4, -39.4, -6], 4.4, 6.6, { r: 1.5, run: 2.6 });
  if (detail > 1) for (const x of [-44.4, -40]) box(out, 'stone', [x - 0.35, -3, -12], [x + 0.35, 4, -11.3], BOULDER);

  // The low rooms on the entrance side of the south-east wing.
  const low = [[4.6, -18.4], [39.4, -18.4], [39.4, -3], [34, -3], [34, -10.6], [4.6, -10.6]];
  for (const e of edges(low)) {
    const [mx, , mz] = e.P(e.length / 2, 0, 0);
    if (Math.abs(mz + 10.6) < 0.1 || Math.abs(mx - 34) < 0.1) continue;
    const n = Math.max(1, Math.round(e.length / 4.4));
    punched(out, 'stone', e, [0, e.length], [-4, 5], Array.from({ length: n }, (_, i) => [(e.length * (i + 0.5)) / n, 0.95]), [[1.4, 3.6]], detail, BOULDER, { bars: 2, cross: 1, depth: 0.3 });
  }
  leanTo(out, detail, [4.2, -19.2, 40.2, -10.6], 5, 7.6, -1);
  leanTo(out, detail, [33.8, -10.7, 40.2, -2.8], 5, 5.9, -1);

  // The Sunset Terrace: the long porch on the garden side, its piers, and the rooms behind the lower porches.
  const F = front('z', 23.6, 1, -38.8, 10.2);
  punched(out, 'stone', F.F, [F.u0, F.u1], [-9, 1.05], detail > 1 ? BAYS.map((x) => [F.k * x, 1.2]) : [], [[-2.9, -0.9]], detail, BOULDER, { bars: 1, cross: 0, d: 0 });
  for (const [x, dir] of [[-38.8, -1], [10.2, 1]]) { const s = front('x', x, dir, 15, 23.6); flat(out, 'stone', s.F, s.u0, s.u1, -9, 1.05, 0, BOULDER); }
  if (detail > 0) deck(out, 'flat', [-38.8, 17, 10.2, 23.6], 0.25, PAVING);
  if (detail > 1) { const s = front('z', 23.15, -1, -38.8, 10.2); flat(out, 'stone', s.F, s.u0, s.u1, 0.25, 1.05, 0, BOULDER); deck(out, 'stone', [-38.8, 23.15, 10.2, 23.6], 1.05, LINTEL); }
  for (let i = 0; i <= 9; i++) if (detail > 0) { const x = -38 + (47.4 * i) / 9; box(out, 'stone', [x - 0.5, 1.05, 22.6], [x + 0.5, 4.1, 23.6], BOULDER); }
  if (detail > 0) { const g = front('z', 17, 1, -36, 4); for (let i = 0; i < 8; i++) flat(out, 'glass', g.F, g.u0 + 5 * i + 0.5, g.u0 + 5 * i + 4.5, 0.6, 3.7, 0.16, GLASS); }
  leanTo(out, detail, [-39.8, 16.8, 11.2, 24.6], 4.1, 6.6, 1, 6);
  const p = front('z', 24.6, 1, -39.8, 11.2);
  if (detail > 1) eyebrow(out, detail, p.F, p.k * -14.4, { y: (i) => 4.1 + i * 0.32, at: (h) => (h - 4.1) / 0.32 }, 1.4, 4.4, 1.3, MAROON);
  for (const [x0, x1] of [[-60.4, -38.8], [10.2, 39]]) {
    const f = front('z', 15.2, 1, x0, x1),
      n = Math.round((x1 - x0) / 4.6),
      w = (x1 - x0) / n;
    punched(out, 'stone', f.F, [f.u0, f.u1], [-9, 4], Array.from({ length: n }, (_, i) => [f.u0 + w * (i + 0.5), 1.75]), [[0.9, 3.3]], detail, BOULDER, { bars: 3, cross: 1, depth: 0.3 });
    leanTo(out, detail, [x0 - 0.4, 11, x1 + 0.4, 16], 4, 5.7, 1);
  }
  const w = front('x', -60.4, -1, 10.4, 15.2);
  flat(out, 'stone', w.F, w.u0, w.u1, -9, 4.4, 0, BOULDER);
}

/** A single slope of maroon tiles from its eave (on side `dir` of z) up to the wall, hipped `hip` at its ends. */
function leanTo(out, detail, [x0, z0, x1, z1], y, Y, dir, hip = 0) {
  const [e, w] = dir > 0 ? [z1, z0] : [z0, z1];
  facing(out, 'roof', [[x0, y, e], [x1, y, e], [x1 - hip, Y, w], [x0 + hip, Y, w]], [0, 1, 0], MAROON);
  for (const [x, s] of [[x0, 1], [x1, -1]]) facing(out, 'roof', [[x, y, e], [x, y, w], [x + s * hip, Y, w]], [-s, hip ? 1 : 0, 0], MAROON);
  if (detail > 0) box(out, 'trim', [x0, y - 0.4, z0 + (dir > 0 ? 0 : 0.02)], [x1, y + 0.001, z1 - (dir > 0 ? 0.02 : 0)], PALE, true);
}

/** The garden's upper terraces with their boulder walls, and the steps down from the porch. */
function terraces(out, detail) {
  for (const [x0, z0, x1, z1, y] of [[-60, 15.2, -39.6, 41, -1.7], [11, 15.2, 38.4, 44, -1.7], [-39.6, 23.6, 11, 36, -3.3]]) {
    walls(out, 'stone', [x0, z0, x1, z1], -12, y, BOULDER);
    deck(out, 'flat', [x0, z0, x1, z1], y, PAVING);
    if (detail > 1) {
      box(out, 'stone', [x0, y, z1 - 0.6], [x1, y + 0.8, z1], BOULDER);
      for (const x of [x0, x1 - 0.6]) if (y > -3) box(out, 'stone', [x, y, z1 - (z1 - z0) * (x === x0 ? 1 : 1) + 1], [x + 0.6, y + 0.8, z1 - 0.6], BOULDER);
    }
  }
  const F = front('z', 23.6, 1, -18.4, -10.4);
  if (detail > 1) stairs(out, 'stone', F.F, F.u0, F.u1, 1, -3.3, 0, 7, pick(detail, 4, 4, 7, 14), LINTEL, -3.4);
  if (detail > 1) for (const x of [-19.2, -10.4]) box(out, 'stone', [x, -3.3, 23.6], [x + 0.8, 0.4, 30.4], BOULDER);
}

// ------------------------------------------------------------------------------ the wings of the 1980s
const EAVE = 4.2;

/** A dark glazed bay with a round head that breaks through the eaves. */
function stack(out, detail, F, u, low, half = 1.2) {
  const top = EAVE + 1,
    d = 0.55,
    a = arch(u, half, low, top, pick(detail, 2, 4, 8, 12));
  if (detail < 1) { flat(out, 'glass', F, u - half, u + half, low, EAVE + 1.4, 0.35, GLASS); return; }
  for (let i = 0; i + 1 < a.length; i++) {
    const [p, q] = [a[i], a[i + 1]],
      m = (p[0] + q[0]) / 2 - u,
      side = F.P(m, 0, 0).map((v, k) => v - F.P(0, 0, 0)[k]);
    const back = Math.max(p[1], q[1]) > EAVE ? -6.4 : -0.05;
    facing(out, 'roof', [F.P(...p, d), F.P(...q, d), F.P(...q, back), F.P(...p, back)], [side[0], Math.abs(m) < half * 0.98 ? 2 : 0, side[2]], back < -1 ? MAROON : SHADE);
  }
  facing(out, 'trim', [F.P(u - half, low, -0.05), F.P(u + half, low, -0.05), F.P(u + half, low, d), F.P(u - half, low, d)], [0, -1, 0], SHADE);
  pane(out, 'glass', F, a, d, GLASS);
  if (detail === 3) for (let y = low + 1.5; y < top; y += 1.6) flat(out, 'trim', F, u - half, u + half, y - 0.05, y + 0.05, d + 0.06, SHADE);
}

/** One wall of a wing: guest floors with paired windows, the tall top floors standing a little proud with a
 * long band of glass, and the glazed bays between. */
function guest(out, detail, e, foot, { slot = 'wall', color = CREAM, bays = 10.8, low = -30, plain = false } = {}) {
  const L = e.length,
    n = plain ? 0 : Math.max(0, Math.round(L / bays)),
    w = L / Math.max(1, n);
  const step = -11.8;
  const mids = n ? Array.from({ length: n }, (_, i) => w * (i + 0.5)) : [];
  const m = Math.max(1, Math.round(L / 5.6)),
    q = L / m;
  const cols = Array.from({ length: m }, (_, i) => [q * (i + 0.5), 1.35]);
  const floors = [];
  for (let y = -14.2; y > Math.max(foot, low); y -= 3.05) floors.push([y, y + 1.5]);
  floors.reverse();
  if (detail === 1) {
    flat(out, slot, e, 0, L, foot, step, 0, color);
    for (const [a, b] of floors) for (const [u] of cols) flat(out, 'glass', e, u - 1.5, u + 1.5, a, b, 0.14, BLUR);
  } else punched(out, slot, e, [0, L], [foot, step], cols, floors, detail, color, { bars: 1, cross: 0, depth: 0.22 });
  const P = 0.35;
  fbox(out, slot, e, 0, L, step, EAVE, 0, P, color, { bottom: true });
  if (detail > 0) {
    // Between the bays: a band of glass, small slots and a floor of paired windows.
    const cuts = [0, ...mids, L];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const a = cuts[i] + (i ? 1.5 : 0.6),
        b = cuts[i + 1] - (i + 2 < cuts.length ? 1.5 : 0.6);
      if (b - a < 1.4) continue;
      flat(out, 'glass', e, a, b, -3.7, -0.6, P + 0.1, detail === 1 ? BLUR : GLASS);
      const c = (a + b) / 2,
        list = b - a > 7 ? [a + (b - a) * 0.25, a + (b - a) * 0.75] : [c];
      if (detail > 1) for (const u of list) for (const [y, Y, h] of [[1.2, 2.8, 1.35], [-7.2, -6.3, 1.35], [-11, -8.9, 1.35]]) flat(out, 'glass', e, u - h, u + h, y, Y, P + 0.08, GLASS);
      if (detail === 3) {
        for (let u = a + 1.4; u < b - 0.4; u += 1.4) flat(out, 'trim', e, u - 0.05, u + 0.05, -3.7, -0.6, P + 0.16, SHADE);
        for (const u of list) for (const [y, Y] of [[1.2, 2.8], [-11, -8.9]]) flat(out, 'trim', e, u - 0.05, u + 0.05, y, Y, P + 0.15, SHADE);
      }
    }
  }
  for (const u of mids) stack(out, detail, e, u, Math.max(step + 1.2, foot + 1), 1.25);
}

/** The sloping tiled skirt between the eaves and the flat roof inside it. */
function skirt(out, detail, outer, inner, faces, Y, low, color) {
  const level = detail > 0 ? low : Y;
  for (const f of faces) {
    const pts = f.map((i) => (i < outer.length ? [outer[i][0], EAVE + 0.05, outer[i][1]] : [inner[i - outer.length][0], Y, inner[i - outer.length][1]]));
    facing(out, 'roof', pts, [0, 1, 0], MAROON);
  }
  if (detail > 0) extrude(out, 'flat', inner, level - 0.1, level, color);
  else {
    const t = inner.length === 6 ? [[0, 1, 2, 3], [0, 3, 4, 5]] : [[0, 1, 8], [1, 2, 8], [2, 3, 4, 5], [2, 5, 8], [5, 6, 7], [5, 7, 8]];
    for (const f of t) facing(out, 'flat', f.map((i) => [inner[i][0], Y, inner[i][1]]), [0, 1, 0], color);
  }
  if (detail > 0) for (const e of edges(inner)) facing(out, 'flat', [e.P(0, level, 0), e.P(e.length, level, 0), e.P(e.length, Y, 0), e.P(0, Y, 0)], e.P(0, 0, -1).map((v, i) => v - e.P(0, 0, 0)[i]), WHITE);
}

const VAN = [[-59.4, 21.5], [-59.4, 109.5], [-126, 109.5], [-126, 72.7], [-130, 72.7], [-135.6, 21.5]];
const SAM = [[48.4, -0.5], [70.1, -0.5], [71, 19.5], [86.6, 34.6], [94.8, 34.6], [114.2, 53.6], [126.6, 53.6], [126.6, 79.3], [144.6, 79.3], [144.6, 109.5], [48.4, 109.5]];

function wings(out, detail) {
  for (const e of edges(VAN)) {
    const [x, , z] = e.P(e.length / 2, 0, 0);
    const garden = x > -60;
    if (z < 22 || (z > 72 && z < 73)) { flat(out, 'wall', e, 0, e.length, z < 22 ? -18 : -34, EAVE, 0, CREAM); continue; }
    guest(out, detail, e, garden ? -26 : -34, { slot: garden ? 'stone' : 'wall', color: garden ? BOULDER : CREAM, bays: x < -126 ? 60 : 10.9, low: garden ? -22 : -31, plain: x < -127 });
  }
  if (detail > 0) ringCourse(out, VAN, EAVE - 0.55, EAVE + 0.05, 0.8, detail, MAROON, 'roof');
  const inV = [[-69, 24], [-69, 100.5], [-117, 100.5], [-117, 70], [-128, 70], [-133, 24]];
  skirt(out, detail, VAN, inV, [[0, 1, 7, 6], [1, 2, 8, 7], [2, 3, 9, 8], [3, 4, 10, 9], [4, 5, 11, 10], [5, 0, 6, 11]], 7.6, 6.8, ASPHALT);
  box(out, 'flat', [-126, 6.8, 26], [-84, 8.2, 70], WHITE);
  if (detail > 1) for (const [x, z, a, b, h] of [[-100, 84, 9, 8, 1.2], [-104, 90, 2.4, 3.6, 2.8], [-90, 94, 2.2, 2, 2.4], [-104, 34, 5, 2, 9.4 - 6.8], [-92, 36, 3, 2, 2.6], [-92, 60, 2, 3, 2.4]]) box(out, 'flat', [x - a, 6.8, z - b], [x + a, 6.8 + h, z + b], WHITE);
  if (detail > 1) chimney(out, detail, -119, 96, 1, 1.4, 5, 10.4);

  for (const e of edges(SAM)) {
    const [x, , z] = e.P(e.length / 2, 0, 0);
    const garden = x < 49,
      hill = z < 60 || (x > 120 && z < 80);
    if (hill && !garden) {
      const n = Math.max(1, Math.round(e.length / 5.4));
      punched(out, 'wall', e, [0, e.length], [-14, EAVE], Array.from({ length: n }, (_, i) => [(e.length * (i + 0.5)) / n, 1.25]), [[-2.6, -1], [1.4, 3]], detail, CREAM, { bars: 1, cross: 0, depth: 0.2, glass: detail === 1 ? BLUR : GLASS });
      continue;
    }
    guest(out, detail, e, -26, { slot: garden ? 'stone' : 'wall', color: garden ? BOULDER : CREAM, low: -17.6 });
  }
  if (detail > 0) ringCourse(out, SAM, EAVE - 0.55, EAVE + 0.05, 0.8, detail, MAROON, 'roof');
  const inS = [[58.6, 20.5], [62.5, 20.5], [80.5, 43], [89.5, 43], [104, 58], [104, 88], [133, 88], [133, 101], [58.6, 101]];
  const k = SAM.length;
  skirt(out, detail, SAM, inS, [[0, 1, k + 1, k], [1, 2, k + 1], [2, 3, k + 2, k + 1], [3, 4, k + 3, k + 2], [4, 5, k + 4, k + 3], [5, 6, k + 4], [6, 7, k + 5, k + 4], [7, 8, k + 6, k + 5], [8, 9, k + 7, k + 6], [9, 10, k + 8, k + 7], [10, 0, k, k + 8]], 7.8, 7, WHITE);
  if (detail > 0) box(out, 'flat', [113, 4.6, 58], [123, 8, 80], WHITE);
  if (detail > 1) for (const [x, z, a, b, h] of [[67, 78, 2, 4, 1.8], [71, 92, 3, 2, 2], [90, 95, 3, 1.6, 2.2], [98, 95, 3, 1.8, 2.2], [70, 38, 1.6, 2, 1.6], [92, 64, 3, 1.4, 1.4], [127, 95, 2.4, 3, 2]]) box(out, 'flat', [x - a, 7, z - b], [x + a, 7 + h, z + b], WHITE);

  // The low roofs that join the old inn to each wing.
  const west = front('x', -114.5, -1, 5.6, 21.6);
  punched(out, 'wall', west.F, [west.u0, west.u1], [-18, 5], [[(west.u0 + west.u1) / 2 - 3.5, 1.2], [(west.u0 + west.u1) / 2 + 3.5, 1.2]], [[-8, -6], [-4, -2], [0.6, 2.6]], detail, CREAM, { bars: 1, cross: 0 });
  box(out, 'flat', [-114.5, 4.6, 5.6], [-59.6, 5.2, 21.6], WHITE);
  const linkFace = front('x', 38.8, -1, 14, 52);
  punched(out, 'stone', linkFace.F, [linkFace.u0, linkFace.u1], [-12, 3.2], Array.from({ length: 6 }, (_, i) => [linkFace.u0 + 6.33 * (i + 0.5), 2.5]), [[-5.6, -3.2], [-1.2, 1.6]], detail, BOULDER, { bars: 3, cross: 0, depth: 0.6 });
  const s = front('z', 52, 1, 38.8, 48.5);
  punched(out, 'stone', s.F, [s.u0, s.u1], [-12, 3.2], [[(s.u0 + s.u1) / 2, 3.4]], [[-5.6, -3.2], [-1.2, 1.6]], detail, BOULDER, { bars: 3, cross: 0, depth: 0.6 });
  box(out, 'flat', [38, 3.2, -2.6], [48.6, 3.9, 52.8], ASPHALT, true);
  if (detail > 0) {
    box(out, 'flat', [31.4, 1.5, 28], [38.8, 2, 45.6], ASPHALT, true);
    for (const z of [28.4, 34, 39.6, 45.2]) box(out, 'trim', [31.6, -1.8, z - 0.2], [32, 1.5, z + 0.2], PALE);
  }
}

function build(out, detail) {
  old(out, detail);
  if (detail > 0) terraces(out, detail);
  wings(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['trim', 'glass', 'flat', 'roof', 'wall', 'stone'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
