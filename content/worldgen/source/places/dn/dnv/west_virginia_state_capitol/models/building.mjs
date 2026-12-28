/**
 * West Virginia State Capitol, Charleston (Cass Gilbert, 1924-1932): the limestone main unit with its
 * two long wings and end pavilions, an eight-column portico and grand stair on the river side and on the
 * north, the square centre block, the drum with its ring of twenty-eight columns, the attic, and the
 * lead-blue dome with gilded ribs and trophies under the lantern, spire and eagle, 89 m (292 ft) high.
 *
 * Frame (footprint.json): the dome's axis is the origin, +Z runs to the river front, +X along the wings to
 * the east. The plan follows the mapped outline (drawn at the eaves; walls stand about 0.9 m inside it).
 * Storeys and the dome's levels are read from photographs scaled to the published height. The building is
 * alike to front and back and to left and right, so both halves share their code. One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.36, metallic: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
};

const STONE = rgb('d3cdc0'),
  PALE = rgb('dfd9cc'),
  WARM = rgb('c5beaf'),
  SHADE = rgb('8f897c'),
  STEP = rgb('b9b3a5');
const LEAD = rgb('5e6f7f'),
  ROOF = rgb('4b5057'),
  TIN = rgb('9aa3a8'),
  GOLD = rgb('eec14e'),
  GOLD_B = rgb('d3a53c'),
  TILE = rgb('e2b956');
const GLASS = rgb('333c44'),
  BRONZE = rgb('7a5a34'),
  DARK = rgb('4a453d'),
  BLUR = rgb('85847f');

const FOOT = -1.6,
  FLOOR = 6.6,
  WALL = 19.4,
  EAVE = 20.3,
  RAIL = 22;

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

/** The tangent plane of a round wall at angle a; u = 0 is its middle. */
const tangent = ([x, z], r, a) =>
  facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** A classical column: base, shaft with entasis and a flaring capital; a plain shaft at low detail. */
const column = (out, slot, x, z, y, Y, r, sides, color) =>
  lathe(out, slot, [x, z], sides > 7
    ? [[y, r * 1.38, r * 1.38], [y + r * 0.5, r * 1.38, r * 1.38], [y + r * 0.75, r, r], [Y - r * 2.4, r * 0.86, r * 0.86], [Y - r * 2.3, r * 0.98, r * 0.98], [Y - r * 1.2, r * 1.02, r * 1.02], [Y - r * 0.3, r * 1.42, r * 1.42], [Y, r * 1.42, r * 1.42]]
    : sides > 4
      ? [[y, r * 1.25, r * 1.25], [y + r * 0.6, r, r], [Y - r * 1.8, r * 0.88, r * 0.88], [Y, r * 1.3, r * 1.3]]
      : [[y, r, r], [Y, r, r]], sides, color, { capTop: false, rotation: Math.PI / sides });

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

/** A balustrade standing on a ring: piers, rails and balusters up close, a panelled wall farther off. */
function balustrade(out, ring, y, Y, detail, { bay = 3.8, back = 0.45, set = 0, dark = SHADE, color = PALE } = {}) {
  for (const e of edges(ring)) {
    const u0 = e.a > 0 ? set : -set - back,
      u1 = e.length - (e.b > 0 ? set : -set - back);
    if (u1 - u0 < 0.3) continue;
    if (detail < 3) {
      fbox(out, 'trim', e, u0, u1, y, Y, -set - back, -set, color);
      if (detail === 2 && u1 - u0 > 3) {
        const n = Math.max(1, Math.round((u1 - u0) / bay)), w = (u1 - u0) / n;
        for (let i = 0; i < n; i++) flat(out, 'trim', e, u0 + w * i + 0.6, u0 + w * (i + 1) - 0.6, y + 0.4, Y - 0.35, -set + 0.07, dark);
      }
      continue;
    }
    const n = u1 - u0 > 3 ? Math.max(1, Math.round((u1 - u0) / bay)) : 0;
    if (!n) {
      fbox(out, 'trim', e, u0, u1, y, Y, -set - back, -set, color);
      continue;
    }
    const w = (u1 - u0) / n;
    fbox(out, 'trim', e, u0, u1, y, y + 0.35, -set - back, -set, color);
    fbox(out, 'trim', e, u0, u1, Y - 0.25, Y, -set - back, -set, color, { bottom: true });
    for (let i = 0; i <= n; i++) {
      const a = Math.max(u0, u0 + w * i - 0.55),
        b = Math.min(u1, u0 + w * i + 0.55);
      fbox(out, 'trim', e, a, b, y + 0.35, Y - 0.25, -set - back + 0.04, -set - 0.04, color);
    }
    for (let i = 0; i < n; i++) {
      const a = u0 + w * i + 0.55,
        k = Math.max(1, Math.round((w - 1.1) / 0.58));
      for (let j = 0; j < k; j++) {
        const m = a + ((w - 1.1) * (j + 0.5)) / k;
        flat(out, 'trim', e, m - 0.13, m + 0.13, y + 0.35, Y - 0.25, -set - back / 2, color);
      }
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

/** The band of a round body between two heights, one quad per `sides`. */
const drum = (out, slot, c, r, y, Y, sides, color, R = r, rotation = 0) =>
  lathe(out, slot, c, [[y, r, r], [Y, R, R]], sides, color, { capTop: false, rotation });

// ------------------------------------------------------------------------------ the wings

const WING = [[17.8, 16.6], [52.6, 16.6], [52.6, 17.7], [55.2, 17.7], [55.2, 18.8], [76.7, 18.8], [76.7, 17.7], [79.4, 17.7], [79.4, 10.2], [84.5, 10.2]];
const wingRing = (s) => {
  const half = [...WING, ...WING.slice().reverse().map(([x, z]) => [x, -z])];
  return half.map(([x, z]) => [s * x, z]);
};
const ROWS = [[8.15, 11.8], [14.2, 16.6]];
const LOW_ROWS = [[2.1, 4.6]];

/** One storey-high order of flat pilasters standing on the floor band. */
function pilaster(out, F, u, half, detail, proud = 0.32) {
  if (detail === 1) return flat(out, 'trim', F, u - half, u + half, 7.2, 17.9, 0.14, PALE);
  fbox(out, 'trim', F, u - half, u + half, 7.2, 17.9, -0.02, proud, PALE);
  if (detail < 3) return;
  fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, 7.2, 7.75, 0, proud + 0.12, PALE);
  fbox(out, 'trim', F, u - half - 0.1, u + half + 0.1, 17.05, 17.95, 0, proud + 0.12, PALE, { bottom: true });
}

/** The carved panel between two storeys: a frame with a wreath in it. */
function relief(out, F, u, half, y, Y, detail) {
  if (detail < 3) return;
  flat(out, 'trim', F, u - half, u + half, y, Y, 0.07, WARM);
  const n = 8,
    m = (y + Y) / 2,
    r = (Y - y) * 0.36;
  const at = (i, k) => F.P(u + r * k * Math.cos((i / n) * 2 * Math.PI), m + r * k * Math.sin((i / n) * 2 * Math.PI), 0.14);
  for (let i = 0; i < n; i++) quad4(out, 'trim', at(i, 0.55), at(i, 1), at(i + 1, 1), at(i + 1, 0.55), PALE);
}

/** A long stretch of wall: windows between pilasters over a plain ground floor. */
function range(out, { F, u0, u1, k }, xs, halfPilaster, detail) {
  const cols = xs.map((x) => [k * x, 0.83]).sort((a, b) => a[0] - b[0]);
  punched(out, 'stone', F, [u0, u1], [FLOOR, WALL], cols, ROWS, detail, STONE);
  punched(out, 'stone', F, [u0, u1], [FOOT, FLOOR], cols, LOW_ROWS, detail, WARM, { cross: 1, bars: 1 });
  const pitch = cols[1][0] - cols[0][0];
  for (let i = 0; i <= cols.length; i++) {
    const u = i < cols.length ? cols[i][0] - pitch / 2 : cols.at(-1)[0] + pitch / 2;
    pilaster(out, F, u, halfPilaster, detail);
  }
  for (const [u, h] of cols) relief(out, F, u, h, 12.25, 13.75, detail);
}

/** A pavilion's front: a loggia of two columns between piers, a window at either side. */
function loggia(out, { F, u0, u1 }, detail) {
  const m = (u0 + u1) / 2,
    inner = [-3.7, 0, 3.7].map((u) => [m + u, 0.83]),
    outer = [-7.7, 7.7].map((u) => [m + u, 0.83]),
    all = [outer[0], ...inner, outer[1]],
    back = 1.5;
  punched(out, 'stone', F, [u0, u1], [FOOT, FLOOR], all, LOW_ROWS, detail, WARM);
  if (detail < 2) {
    punched(out, 'stone', F, [u0, u1], [FLOOR, WALL], all, ROWS, detail, STONE);
    for (const u of [-1.85, 1.85]) pilaster(out, F, m + u, 0.7, detail);
    return;
  }
  for (const [a, b, c] of [[u0, m - 5, outer[0]], [m + 5, u1, outer[1]]]) {
    punched(out, 'stone', F, [a, b], [FLOOR, WALL], [c], ROWS, detail, STONE);
    relief(out, F, c[0], 0.83, 12.25, 13.75, detail);
  }
  flat(out, 'stone', F, m - 5, m + 5, 17.95, WALL, 0, STONE);
  punched(out, 'stone', F, [m - 5, m + 5], [7.2, 17.95], inner, ROWS, detail, STONE, { d: -back });
  if (detail === 3) for (const [u] of inner) relief(out, { ...F, P: (a, y, d) => F.P(a, y, d - back) }, u, 0.83, 12.25, 13.75, detail);
  quad4(out, 'trim', F.P(m - 5, 7.2, 0), F.P(m + 5, 7.2, 0), F.P(m + 5, 7.2, -back), F.P(m - 5, 7.2, -back), STEP);
  quad4(out, 'trim', F.P(m - 5, 17.95, -back), F.P(m + 5, 17.95, -back), F.P(m + 5, 17.95, 0), F.P(m - 5, 17.95, 0), SHADE);
  for (const s of [-1, 1]) {
    facing(out, 'stone', [F.P(m + s * 5, 7.2, 0), F.P(m + s * 5, 7.2, -back), F.P(m + s * 5, 17.95, -back), F.P(m + s * 5, 17.95, 0)], F.P(-s, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]), WARM);
    pilaster(out, F, m + s * 5.6, 0.6, detail);
    if (u1 - m > 9.5) pilaster(out, F, m + s * 9.7, 0.6, detail);
    const [x, , z] = F.P(m + s * 1.85, 0, -0.5);
    column(out, 'trim', x, z, 7.2, 17.95, 0.62, detail === 3 ? 12 : 6, PALE);
  }
}

function wing(out, s, detail) {
  const ring = wingRing(s);
  const X = (x) => s * x;
  for (const dir of [1, -1]) {
    range(out, front('z', dir * 16.6, dir, X(17.8), X(52.6)), Array.from({ length: 8 }, (_, i) => X(21.35 + 3.8 * i)), 0.78, detail);
    for (const [z, a, b] of [[17.7, 52.6, 55.2], [17.7, 76.7, 79.4]]) {
      const w = front('z', dir * z, dir, X(a), X(b));
      flat(out, 'stone', w.F, w.u0, w.u1, FOOT, WALL, 0, STONE);
    }
    for (const [x, d, a, b] of [[52.6, -1, 16.6, 17.7], [55.2, -1, 17.7, 18.8], [76.7, 1, 17.7, 18.8]]) {
      const w = front('x', X(x), s * d, dir * a, dir * b);
      flat(out, 'stone', w.F, w.u0, w.u1, FOOT, WALL, 0, STONE);
    }
    loggia(out, front('z', dir * 18.8, dir, X(55.2), X(76.7)), detail);
    const r = front('x', X(79.4), s, dir * 10.2, dir * 17.7);
    const c = [[r.k * dir * 13.6, 0.83]];
    punched(out, 'stone', r.F, [r.u0, r.u1], [FLOOR, WALL], c, ROWS, detail, STONE);
    punched(out, 'stone', r.F, [r.u0, r.u1], [FOOT, FLOOR], c, LOW_ROWS, detail, WARM);
    relief(out, r.F, c[0][0], 0.83, 12.25, 13.75, detail);
    const q = front('z', dir * 10.2, dir, X(79.4), X(84.5));
    flat(out, 'stone', q.F, q.u0, q.u1, FOOT, WALL, 0, STONE);
  }
  loggia(out, front('x', X(84.5), s, -10.2, 10.2), detail);
  if (detail > 1) ringCourse(out, ring, 6.1, 7.2, 0.22, detail);
  if (detail > 1) ringCourse(out, ring, FOOT, 1.35, 0.25, detail, WARM);
  if (detail > 2) ringCourse(out, ring, 17.95, 18.35, 0.38, detail);
  ringCourse(out, ring, WALL, EAVE, 0.9, detail);
  if (detail > 2) ringCourse(out, ring, WALL - 0.35, WALL, 0.45, detail, WARM);
  balustrade(out, ring, EAVE, RAIL, detail);
  extrude(out, 'roof', ring, EAVE - 0.3, EAVE + 0.05, ROOF);
  // The plain attic over each chamber, its skylight and flagstaff.
  const at = (x0, x1) => (s > 0 ? [x0, x1] : [-x1, -x0]);
  const [a, b] = at(55.6, 76.4);
  walls(out, 'stone', [a, -7, b, 12], EAVE, 23.1, WARM);
  if (detail > 1) {
    box(out, 'trim', [a - 0.15, 23.1, -7.15], [b + 0.15, 23.4, 12.15], PALE, true);
  } else deck(out, 'roof', [a, -7, b, 12], 23.1, ROOF);
  const [c, d] = at(59, 72.8);
  roof(out, 'roof', [c, -4.6, d, 9.8], 23.35, 25.2, 'z', TIN, { hips: [6.9, 6.9], over: 0 });
  if (detail > 1) {
    const [e, f] = at(62, 69.8);
    walls(out, 'roof', [e, -1.5, f, 6.7], 24, 24.9, TIN);
    roof(out, 'roof', [e, -1.5, f, 6.7], 24.9, 27, 'x', ROOF, { hips: [3.2, 3.2], over: 0.2 });
    lathe(out, 'trim', [(e + f) / 2, 2.6], [[26.8, 0.14, 0.14], [36, 0.09, 0.09]], 5, PALE);
  }
}

// ------------------------------------------------------------------------------ the centre block and its porticoes

const BLOCK = 17.9;
function portico(out, dir, detail) {
  const f = front('z', dir * 29.1, dir, -13.4, 13.4),
    { F } = f,
    top = 19.5;
  const xs = Array.from({ length: 8 }, (_, i) => -12.32 + 3.52 * i);
  const back = BLOCK - 29.1;
  // Podium, wall behind, door and windows.
  fbox(out, 'stone', F, -13.6, 13.6, FOOT, FLOOR, back - 0.2, 0.2, STONE);
  const wall = { ...F, P: (u, y, d = 0) => F.P(u, y, back + d) };
  if (detail > 1) {
    fbox(out, 'trim', wall, -2.9, 2.9, FLOOR, 14.6, 0, 0.35, PALE);
    fbox(out, 'trim', wall, -3.3, 3.3, 14.6, 15.3, 0, 0.7, PALE, { bottom: true });
    flat(out, 'glass', wall, -1.7, 1.7, FLOOR + 0.05, 12.2, 0.45, BRONZE);
    if (detail > 2) for (const u of [-0.06, 0.06]) flat(out, 'gold', wall, u * 14 - 0.7, u * 14 + 0.7, FLOOR + 0.3, 9.6, 0.52, GOLD_B);
    for (const u of [-8.8, 8.8]) flat(out, 'glass', wall, u - 0.8, u + 0.8, 14, 16.4, 0.12, GLASS);
    for (const u of [-12.32, -5.28, 5.28, 12.32]) fbox(out, 'trim', wall, u - 0.7, u + 0.7, FLOOR, top, 0, 0.3, PALE);
  } else flat(out, 'glass', wall, -1.9, 1.9, FLOOR, 13, 0.2, BRONZE);
  const col = (u, d) => {
    const [x, , z] = F.P(u, 0, d);
    column(out, 'trim', x, z, FLOOR, top, 0.72, pick(detail, 4, 4, 8, 14), PALE);
  };
  for (const u of xs) col(u, -0.75);
  if (detail > 0) for (const u of [-12.32, 12.32]) col(u, -4.6);
  if (detail > 1) for (const u of [-5.28, 5.28]) col(u, -4.6);
  if (detail > 1) for (const u of xs) fbox(out, 'trim', F, u - 1.02, u + 1.02, FLOOR, FLOOR + 0.35, -1.77, 0.27, PALE);
  // Entablature, ceiling, pediment and gilded roof.
  const eave = 22.1,
    apex = 27.5,
    w = 13.95;
  fbox(out, 'stone', F, -13.2, 13.2, top, eave - 0.9, back, 0.1, STONE, { bottom: true });
  fbox(out, 'trim', F, -w, w, eave - 0.9, eave, back - 0.05, 0.85, PALE, { bottom: true });
  if (detail > 2)
    for (let i = 0; i < 36; i++) {
      const u = -13.3 + (26.6 * (i + 0.5)) / 36;
      fbox(out, 'trim', F, u - 0.17, u + 0.17, eave - 1.3, eave - 0.9, 0.1, 0.62, PALE, { bottom: true });
    }
  tri(out, 'stone', F.P(-13.2, eave, 0), F.P(13.2, eave, 0), F.P(0, apex - 0.75, 0), STONE);
  const n = F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]);
  for (const s of [-1, 1]) {
    const o = (u, y, d) => F.P(s * u, y, d);
    facing(out, 'trim', [o(w, eave, 0.85), o(0, apex, 0.85), o(0, apex - 0.85, 0.85), o(w - 2.1, eave, 0.85)], n, PALE);
    facing(out, 'trim', [o(0, apex - 0.85, 0.85), o(w - 2.1, eave, 0.85), o(w - 2.1, eave, 0), o(0, apex - 0.85, 0)], [0, -1, 0], SHADE);
    const up = [n[2] * s * 0.36, 1, n[0] * s * 0.36];
    facing(out, 'trim', [o(w, eave, 0.85), o(0, apex, 0.85), o(0, apex, 0.2), o(w, eave, 0.2)], up, PALE);
    facing(out, 'gold', [o(w, eave, 0.2), o(0, apex, 0.2), o(0, apex, back), o(w, eave, back)], up, TILE);
    if (detail > 2)
      for (let i = 0; i < 10; i++) {
        const t = (i + 0.5) / 10,
          u = w * (1 - t),
          y = eave + (apex - eave) * t;
        facing(out, 'trim', [o(u - 0.35, y + 0.05, 0.6), o(u + 0.35, y - 0.1, 0.6), o(u + 0.25, y + 0.55, 0.6), o(u - 0.15, y + 0.75, 0.6)], n, PALE);
      }
  }
  if (detail > 1) {
    fan(out, 'trim', [[-0.6, apex], [0.6, apex], [0.75, apex + 0.7], [0, apex + 1.35], [-0.75, apex + 0.7]].map(([u, y]) => F.P(u, y, 0.6)), PALE);
    fan(out, 'trim', [[0.6, apex], [-0.6, apex], [-0.75, apex + 0.7], [0, apex + 1.35], [0.75, apex + 0.7]].map(([u, y]) => F.P(u, y, 0.45)), PALE);
  }
  // The grand stair between its cheek walls.
  const steps = pick(detail, 1, 1, 12, 20);
  if (detail < 2) {
    quad4(out, 'trim', F.P(-10.6, 0.9, 15), F.P(10.6, 0.9, 15), F.P(10.6, FLOOR, 1.8), F.P(-10.6, FLOOR, 1.8), STEP);
    quad4(out, 'trim', F.P(-10.6, FLOOR, 1.8), F.P(10.6, FLOOR, 1.8), F.P(10.6, FLOOR, 0.2), F.P(-10.6, FLOOR, 0.2), STEP);
  } else {
    fbox(out, 'trim', F, -10.7, 10.7, FOOT, FLOOR, 0.1, 1.8, STEP);
    stairs(out, 'trim', F, -10.6, 10.6, FLOOR, 1.2, 1.8, 15, steps, STEP, 0.9);
  }
  if (detail > 1) for (let i = 0; i < 4; i++) fbox(out, 'trim', F, -13.4 - 0.35 * i, 13.4 + 0.35 * i, FOOT, 1.2 - 0.3 * i, 8, 15.35 + 0.35 * i, STEP);
  else fbox(out, 'trim', F, -13.4, 13.4, FOOT, 0.9, 8, 15.7, STEP);
  for (const s of [-1, 1]) {
    const a = s > 0 ? 10.6 : -13.3,
      b = s > 0 ? 13.3 : -10.6;
    fbox(out, 'stone', F, a, b, FOOT, FLOOR + 0.75, 0.2, 4.2, STONE);
    for (const u of [a, b]) {
      const out1 = u === b ? 1 : -1;
      facing(out, 'stone', [F.P(u, FOOT, 4.2), F.P(u, FOOT, 14), F.P(u, 2.9, 14), F.P(u, FLOOR, 4.2)], F.P(out1, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]), STONE);
    }
    quad4(out, 'trim', F.P(a, 2.9, 14), F.P(b, 2.9, 14), F.P(b, FLOOR, 4.2), F.P(a, FLOOR, 4.2), PALE);
    fbox(out, 'stone', F, a - 0.2, b + 0.2, FOOT, 3.6, 12.6, 16.2, STONE);
    if (detail > 1) {
      fbox(out, 'trim', F, a - 0.35, b + 0.35, 3.3, 3.7, 12.45, 16.35, PALE, { bottom: true });
      fbox(out, 'trim', F, a - 0.15, b + 0.15, FLOOR + 0.45, FLOOR + 0.85, 0.15, 4.35, PALE, { bottom: true });
    }
  }
}

function block(out, detail) {
  const B = BLOCK,
    ring = [[-B, B], [B, B], [B, -B], [-B, -B]];
  walls(out, 'stone', [-B, -B, B, B], FOOT, 23.2, STONE);
  walls(out, 'stone', [-B, -B, B, B], 23.2, 29.2, WARM);
  ringCourse(out, ring, 22.3, 23.6, 0.95, detail);
  if (detail > 1) {
    ringCourse(out, ring, 19.3, 19.7, 0.3, detail);
    ringCourse(out, ring, 6.1, 7.2, 0.24, detail);
    ringCourse(out, ring, FOOT, 1.35, 0.27, detail, WARM);
    ringCourse(out, ring, 27.4, 27.8, 0.35, detail);
  }
  if (detail > 2) {
    ringCourse(out, ring, 21.9, 22.3, 0.5, detail, WARM);
    // Palmettes along the cornice where no portico meets it.
    for (const e of edges(ring))
      for (let i = 0; i < 24; i++) {
        const u = (e.length * (i + 0.5)) / 24;
        if (Math.abs(e.normal[1]) > 0.5 && Math.abs(u - e.length / 2) < 14.2) continue;
        for (const s of [1, -1]) {
          const p = [[-0.3, 23.6], [0.3, 23.6], [0.38, 24], [0, 24.4], [-0.38, 24]].map(([a, y]) => e.P(u + a, y, 0.75 + s * 0.04));
          fan(out, 'trim', s > 0 ? p : p.reverse(), PALE);
        }
      }
  }
  deck(out, 'roof', [-B + 0.6, -B + 0.6, B - 0.6, B - 0.6], 28.2, ROOF);
  // The parapet has thickness; its corners carry urns.
  for (const e of edges(ring)) {
    fbox(out, 'trim', e, 0, e.length, 27.8, 29.2, -0.7, 0.1, PALE);
    if (detail < 2) continue;
    const [x, , z] = e.P(1.35, 0, -1.35);
    box(out, 'trim', [x - 1, 28.1, z - 1], [x + 1, 30, z + 1], PALE);
    lathe(out, 'trim', [x, z], [[30, 0.45, 0.45], [30.3, 0.6, 0.6], [31, 0.95, 0.95], [31.5, 0.75, 0.75], [31.6, 1.05, 1.05], [31.9, 1, 1]], detail === 3 ? 12 : 6, WARM);
  }
  // Octagonal base of the drum, in two steps.
  const oct = (r, half) => [[-half, r], [half, r], [r, half], [r, -half], [half, -r], [-half, -r], [-r, -half], [-r, half]];
  const o = oct(15.9, 7.8);
  extrude(out, 'stone', o, 28, 31.6, STONE, { topSlot: 'trim', topColor: WARM });
  if (detail > 1) ringCourse(out, o, 30.6, 31.3, 0.35, detail);
  if (detail > 0) extrude(out, 'stone', oct(15.35, 7.2), 31.5, 32.5, PALE, { topSlot: 'trim', topColor: WARM });
}

// ------------------------------------------------------------------------------ drum, dome and lantern

const O = [0, 0];
const FRONT = Math.PI / 2;
/** The dome's outline, [height, radius]. */
const DOME = [[57.3, 11.35], [58.6, 11.25], [60, 11], [61.6, 10.5], [63.2, 9.8], [64.8, 8.85], [66.4, 7.65], [67.9, 6.25], [69.2, 4.75], [70.2, 3.4]];

function rotunda(out, detail) {
  const n = pick(detail, 12, 14, 28, 56),
    turn = FRONT + Math.PI / n;
  const L = (slot, layers, color, sides = n) => lathe(out, slot, O, layers, sides, color, { capTop: false, rotation: turn });
  // Base of the drum with its garland band.
  L('stone', [[32.3, 14.95, 14.95], [33, 14.75, 14.75], [33.1, 14.5, 14.5], [36.2, 14.4, 14.4]], STONE);
  L('trim', [[36.2, 14.4, 14.4], [36.25, 14.6, 14.6], [38, 14.6, 14.6], [38.05, 14.95, 14.95], [38.6, 14.95, 14.95], [38.6, 11, 11]], PALE);
  if (detail > 2)
    for (let i = 0; i < 42; i++) {
      const F = tangent(O, 14.6, (i / 42) * 2 * Math.PI + FRONT);
      for (let j = 0; j < 4; j++) {
        const a = -0.95 + 0.475 * j,
          b = a + 0.475,
          y = (u) => 36.75 + 0.75 * u * u;
        quad4(out, 'trim', F.P(a, y(a), 0.1), F.P(b, y(b), 0.1), F.P(b, y(b) + 0.34, 0.1), F.P(a, y(a) + 0.34, 0.1), WARM);
      }
    }
  // The wall behind the columns, a bronze window in every other bay.
  L('stone', [[38.6, 11.55, 11.55], [46.9, 11.55, 11.55]], STONE);
  for (let i = 0; i < 14; i++) {
    const F = tangent(O, 11.55 * Math.cos(Math.PI / n), FRONT + (i / 14) * 2 * Math.PI);
    if (detail > 1) {
      flat(out, 'glass', F, -0.85, 0.85, 38.7, 43.6, 0.12, BRONZE);
      if (detail > 2) {
        flat(out, 'trim', F, -0.95, 0.95, 44.4, 45.5, 0.12, PALE);
        for (const u of [-0.95, 0.95]) fbox(out, 'trim', F, u - 0.13, u + 0.13, 38.6, 43.85, 0.02, 0.24, PALE);
      }
    } else flat(out, 'glass', F, -0.95, 0.95, 38.7, 43.8, 0.15, BRONZE);
  }
  for (let i = 0; i < (detail ? 28 : 0); i++) {
    const a = FRONT + ((i + 0.5) / 28) * 2 * Math.PI;
    if (detail === 1 && i % 1) continue;
    column(out, 'trim', 13.6 * Math.cos(a), 13.6 * Math.sin(a), 38.6, 46.9, 0.56, pick(detail, 4, 3, 6, 10), PALE);
  }
  if (detail === 0) L('trim', [[38.6, 13.2, 13.2], [46.9, 13.2, 13.2]], WARM);
  // Entablature and balustrade.
  L('trim', [[46.9, 11.5, 11.5], [46.9, 14.15, 14.15], [48.3, 14.15, 14.15], [48.4, 14.5, 14.5], [48.9, 14.95, 14.95], [49.5, 14.95, 14.95], [49.5, 12, 12]], PALE);
  if (detail < 3) L('trim', [[49.5, 14.35, 14.35], [51.2, 14.35, 14.35], [51.2, 13.95, 13.95], [49.5, 13.95, 13.95]], PALE);
  else {
    L('trim', [[49.5, 14.4, 14.4], [49.85, 14.4, 14.4], [49.85, 13.95, 13.95], [49.5, 13.95, 13.95]], PALE);
    L('trim', [[50.9, 13.95, 13.95], [50.9, 14.4, 14.4], [51.2, 14.4, 14.4], [51.2, 13.95, 13.95], [50.9, 13.95, 13.95]], PALE);
    for (let i = 0; i < 28; i++) {
      const F = tangent(O, 14.18, FRONT + ((i + 0.5) / 28) * 2 * Math.PI);
      fbox(out, 'trim', F, -0.38, 0.38, 49.8, 50.95, -0.2, 0.2, PALE);
      for (let j = 1; j < 6; j++) {
        const G = tangent(O, 14.16, FRONT + ((i + 0.5 + j / 6) / 28) * 2 * Math.PI);
        flat(out, 'trim', G, -0.13, 0.13, 49.8, 50.95, 0, PALE);
      }
    }
    for (let i = 0; i < 112; i++) {
      const F = tangent(O, 14.2, FRONT + ((i + 0.5) / 112) * 2 * Math.PI);
      fbox(out, 'trim', F, -0.17, 0.17, 47.95, 48.3, -0.05, 0.4, PALE, { bottom: true });
    }
  }
  // The attic: niches between panels.
  L('stone', [[49.4, 12.2, 12.2], [55.4, 12.1, 12.1]], STONE);
  L('trim', [[55.4, 12.1, 12.1], [55.5, 12.4, 12.4], [56.2, 12.45, 12.45], [56.3, 12.75, 12.75], [56.8, 12.75, 12.75], [57.3, 11.6, 11.6], [57.3, 11.2, 11.2]], PALE);
  if (detail > 0)
    for (let i = 0; i < 14; i++) {
      const F = tangent(O, 12.2 * Math.cos(Math.PI / n), FRONT + (i / 14) * 2 * Math.PI);
      if (detail === 1) {
        flat(out, 'trim', F, -0.75, 0.75, 51.6, 54.6, 0.14, SHADE);
        continue;
      }
      const s = arch(0, 0.72, 51.5, 53.95, detail === 3 ? 6 : 4);
      pane(out, 'trim', F, s, 0.1, SHADE);
      if (detail < 3) continue;
      band(out, 'trim', F, s.slice(1, -1), arch(0, 0.98, 51.5, 53.95, 6).slice(1, -1), 0.17, PALE);
      const G = tangent(O, 12.15 * Math.cos(Math.PI / n), FRONT + ((i + 0.5) / 14) * 2 * Math.PI);
      flat(out, 'trim', G, -0.95, 0.95, 51.6, 54.9, 0.12, PALE);
      flat(out, 'trim', G, -0.75, 0.75, 51.8, 54.7, 0.17, WARM);
      fan(out, 'trim', Array.from({ length: 10 }, (_, j) => G.P(0.55 * Math.cos((j / 10) * 2 * Math.PI), 53.7 + 0.55 * Math.sin((j / 10) * 2 * Math.PI), 0.23)), PALE);
    }
  dome(out, detail);
  lantern(out, detail);
}

function dome(out, detail) {
  const profile = detail === 3 ? DOME : detail === 2 ? DOME.filter((_, i) => i % 2 === 0 || i === 9) : [DOME[0], DOME[3], DOME[6], DOME[9]];
  if (detail === 0) {
    lathe(out, 'gold', O, [DOME[0], DOME[4], DOME[7], DOME[9]].map(([y, r]) => [y, r, r]), 14, GOLD, { capTop: false, rotation: FRONT + Math.PI / 14 });
    return;
  }
  const at = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
  const strip = (slot, a0, a1, lift, color, list = profile, sides = false) => {
    for (let i = 0; i + 1 < list.length; i++) {
      const [y, r] = list[i],
        [Y, R] = list[i + 1];
      quad4(out, slot, at(a1, r + lift, y), at(a0, r + lift, y), at(a0, R + lift, Y), at(a1, R + lift, Y), color);
      if (!sides) continue;
      quad4(out, slot, at(a0, r + lift, y), at(a0, r - 0.1, y), at(a0, R - 0.1, Y), at(a0, R + lift, Y), color);
      quad4(out, slot, at(a1, r - 0.1, y), at(a1, r + lift, y), at(a1, R + lift, Y), at(a1, R - 0.1, Y), color);
    }
  };
  const step = (2 * Math.PI) / 14,
    k = 0.285;
  for (let i = 0; i < 14; i++) {
    const a = FRONT + step * i;
    // Lead panel, then the gilded pair of ribs with the husk chain between them.
    strip('roof', a - k * step, a, 0, LEAD);
    strip('roof', a, a + k * step, 0, LEAD);
    const b = a + step / 2,
      w = (0.5 - k) * step;
    if (detail === 1) {
      strip('gold', b - w, b + w, 0, GOLD);
    } else {
      strip('gold', b - w, b - w * 0.28, 0.16, GOLD, profile, detail === 3);
      strip('gold', b + w * 0.28, b + w, 0.16, GOLD, profile, detail === 3);
      strip('roof', b - w * 0.28, b + w * 0.28, 0, DARK);
      if (detail === 3)
        for (let j = 0; j < 9; j++) {
          const [y, r] = DOME[j],
            [Y, R] = DOME[j + 1];
          for (let m = 0; m < 2; m++) {
            const s = (m + 0.15) / 2,
              t = (m + 0.85) / 2;
            quad4(out, 'gold', at(b + w * 0.2, r + (R - r) * s + 0.14, y + (Y - y) * s), at(b - w * 0.2, r + (R - r) * s + 0.14, y + (Y - y) * s), at(b - w * 0.2, r + (R - r) * t + 0.14, y + (Y - y) * t), at(b + w * 0.2, r + (R - r) * t + 0.14, y + (Y - y) * t), GOLD);
          }
        }
    }
    // Trophies on the panels: a shield, a cross of palms and a bow of arrows; the hooded eye above them.
    if (detail > 1) {
      const span = (f, i0, t) => {
        const [y, r] = DOME[i0],
          [Y, R] = DOME[i0 + 1];
        return at(a + f * step, r + (R - r) * t + 0.12, y + (Y - y) * t);
      };
      const plate = (i0, t0, t1, w0, w1, i1 = i0) => quad4(out, 'gold', span(w0, i0, t0), span(-w0, i0, t0), span(-w1, i1, t1), span(w1, i1, t1), GOLD_B);
      plate(2, 0.6, 1, 0.13, 0.15);
      plate(3, 0.15, 0.75, 0.06, 0.17);
      plate(4, 0, 0.55, 0.17, 0.08);
      plate(4, 0.62, 1, 0.1, 0.19);
      plate(5, 0, 0.6, 0.19, 0.12);
      plate(7, 0.1, 0.8, 0.12, 0.09);
    }
    if (detail > 1) {
      const F = tangent(O, 7.2, a),
        o = arch(0, 0.42, 66.55, 66.95, detail === 3 ? 6 : 3),
        q = arch(0, 0.68, 66.4, 66.95, detail === 3 ? 6 : 3, 1.25);
      pane(out, 'glass', F, o, 0.62, DARK);
      if (detail === 3) band(out, 'gold', F, o, q, 0.75, GOLD);
      const p = q.slice(1, -1);
      for (let j = 0; j + 1 < p.length; j++) quad4(out, 'gold', F.P(...p[j], -0.7), F.P(...p[j], 0.75), F.P(...p[j + 1], 0.75), F.P(...p[j + 1], -0.7), GOLD);
    }
  }
  // Gilded rim at the foot.
  const ringN = pick(detail, 14, 14, 28, 56);
  lathe(out, 'gold', O, [[57.25, 11.75, 11.75], [58.1, 11.55, 11.55], [58.15, 11, 11]], ringN, GOLD, { capTop: false, rotation: FRONT + Math.PI / ringN });
}

function lantern(out, detail) {
  const n = pick(detail, 6, 7, 14, 28),
    turn = FRONT + Math.PI / n;
  const L = (layers, color, slot = 'gold', sides = n) => lathe(out, slot, O, layers, sides, color, { capTop: false, rotation: turn });
  if (detail === 0) {
    L([[70, 3.2, 3.2], [73.9, 2.3, 2.3], [79.4, 2.1, 2.1], [81, 0.9, 0.9], [87, 0.3, 0.3], [89, 0, 0]], GOLD);
    return;
  }
  L([[69.9, 3.45, 3.45], [70.6, 3.2, 3.2], [71.3, 3.3, 3.3], [71.7, 2.95, 2.95], [72.6, 2.9, 2.9], [72.65, 2.45, 2.45], [74.2, 2.4, 2.4], [74.25, 2.55, 2.55], [74.5, 2.5, 2.5], [74.5, 1.4, 1.4]], GOLD);
  L([[74.5, 1.6, 1.6], [78.7, 1.6, 1.6]], detail > 1 ? DARK : GOLD_B, 'roof');
  if (detail > 1)
    for (let i = 0; i < 14; i++) {
      const a = FRONT + ((i + 0.5) / 14) * 2 * Math.PI;
      column(out, 'gold', 2.1 * Math.cos(a), 2.1 * Math.sin(a), 74.5, 78.7, 0.17, detail === 3 ? 8 : 4, GOLD);
      if (detail < 3) continue;
      lathe(out, 'gold', [2.25 * Math.cos(a), 2.25 * Math.sin(a)], [[79.7, 0.1, 0.1], [80, 0.14, 0.14], [80.35, 0.02, 0.02]], 6, GOLD);
    }
  L([[78.7, 1.5, 1.5], [78.7, 2.3, 2.3], [79.1, 2.3, 2.3], [79.2, 2.5, 2.5], [79.7, 2.45, 2.45], [80, 1.9, 1.9], [80.9, 1.15, 1.15], [81.2, 0.75, 0.75], [81.6, 0.8, 0.8], [81.9, 0.4, 0.4], [86.4, 0.26, 0.26], [86.6, 0.4, 0.4], [86.75, 0.24, 0.24]], GOLD);
  const m = detail === 3 ? 12 : 6;
  lathe(out, 'gold', O, [[86.7, 0.24, 0.24], [86.95, 0.46, 0.46], [87.25, 0.52, 0.52], [87.55, 0.44, 0.44], [87.8, 0.2, 0.2]], m, GOLD);
  // The eagle, wings lifted.
  if (detail < 2) return;
  lathe(out, 'gold', O, [[87.7, 0.12, 0.12], [88.1, 0.24, 0.2], [88.5, 0.16, 0.14], [88.75, 0.05, 0.05]], 6, GOLD);
  for (const s of [-1, 1])
    for (const d of [1, -1]) {
      const p = [[s * 0.15, 87.95, d * 0.03], [s * 0.55, 88.15, d * 0.03], [s * 0.62, 89, d * 0.03], [s * 0.3, 88.75, d * 0.03]];
      facing(out, 'gold', p, [0, 0, d], GOLD);
    }
}

// ------------------------------------------------------------------------------ the whole

function build(out, detail) {
  for (const s of [-1, 1]) wing(out, s, detail);
  block(out, detail);
  for (const d of [1, -1]) portico(out, d, detail);
  rotunda(out, detail);
}

function skyline(out) {
  for (const s of [-1, 1]) {
    const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    for (const [a, b, z] of [[17, 54, 16.9], [54, 78, 18.9], [78, 84.6, 10.4]]) {
      const [p, q] = X(a, b);
      walls(out, 'stone', [p, -z, q, z], FOOT, RAIL, STONE);
      deck(out, 'roof', [p, -z, q, z], EAVE + 1, ROOF);
      for (const d of [1, -1]) {
        const f = front('z', d * z, d, p, q);
        for (const [y, Y] of [[2.1, 4.6], [8.2, 11.8], [14.2, 16.6]]) if (b < 80) flat(out, 'glass', f.F, f.u0 + 1.5, f.u1 - 1.5, y, Y, 0.2, BLUR);
      }
    }
    const [c, d] = X(56, 76);
    walls(out, 'stone', [c, -7, d, 12], EAVE, 23.4, WARM);
    roof(out, 'roof', [c, -7, d, 12], 23.4, 26, 'x', TIN, { hips: [9, 9], over: 0 });
  }
  const B = BLOCK + 0.3;
  walls(out, 'stone', [-B, -B, B, B], FOOT, 29.2, STONE);
  deck(out, 'roof', [-B, -B, B, B], 29.1, ROOF);
  for (const dir of [1, -1]) {
    const { F } = front('z', dir * 29.1, dir, -13.4, 13.4);
    fbox(out, 'stone', F, -13.5, 13.5, FOOT, FLOOR, -12, 0.2, STONE);
    flat(out, 'trim', F, -13, 13, FLOOR, 19.5, -5, SHADE);
    for (let i = 0; i < 8; i++) flat(out, 'trim', F, -13.04 + 3.52 * i, -11.6 + 3.52 * i, FLOOR, 19.5, 0, PALE);
    for (const s of [-1, 1]) facing(out, 'trim', [F.P(s * 13.2, FLOOR, 0), F.P(s * 13.2, FLOOR, -11.4), F.P(s * 13.2, 19.5, -11.4), F.P(s * 13.2, 19.5, 0)], [s * dir, 0, 0], WARM);
    fbox(out, 'trim', F, -13.8, 13.8, 19.5, 22.1, -11.2, 0.5, PALE, { bottom: true });
    tri(out, 'stone', F.P(-13.8, 22.1, 0.5), F.P(13.8, 22.1, 0.5), F.P(0, 27.5, 0.5), STONE);
    for (const s of [-1, 1]) facing(out, 'gold', [F.P(s * 13.9, 22.1, 0.5), F.P(0, 27.5, 0.5), F.P(0, 27.5, -11.2), F.P(s * 13.9, 22.1, -11.2)], [0, 1, 0], TILE);
    quad4(out, 'trim', F.P(-13.3, 0, 16), F.P(13.3, 0, 16), F.P(13.3, FLOOR, 0.2), F.P(-13.3, FLOOR, 0.2), STEP);
    for (const s of [-1, 1]) facing(out, 'stone', [F.P(s * 13.3, 0, 16), F.P(s * 13.3, FLOOR, 0.2), F.P(s * 13.3, FOOT, 0.2)], [s * dir, 0, 0], STONE);
  }
  extrude(out, 'stone', [[-7.8, 15.9], [7.8, 15.9], [15.9, 7.8], [15.9, -7.8], [7.8, -15.9], [-7.8, -15.9], [-15.9, -7.8], [-15.9, 7.8]], 29, 32.3, STONE);
  const L = (slot, layers, color, n = 14) => lathe(out, slot, O, layers, n, color, { capTop: false, rotation: FRONT + Math.PI / n });
  L('stone', [[32.2, 14.6, 14.6], [38.6, 14.6, 14.6], [38.6, 12.6, 12.6]], STONE);
  L('trim', [[38.6, 12.4, 12.4], [46.9, 12.4, 12.4]], SHADE);
  for (let i = 0; i < 14; i++) flat(out, 'trim', tangent(O, 13.2, FRONT + (i / 14) * 2 * Math.PI), -0.9, 0.9, 38.6, 46.9, 0, PALE);
  L('trim', [[46.9, 12, 12], [46.9, 14.6, 14.6], [51, 14.4, 14.4], [51, 12.2, 12.2]], PALE);
  L('stone', [[51, 12.2, 12.2], [57.2, 12.2, 12.2], [57.3, 11.4, 11.4]], STONE);
  const D = [DOME[0], DOME[4], DOME[7], DOME[9]];
  for (let i = 0; i < 14; i++) {
    const a = FRONT + ((i - 0.5) / 14) * 2 * Math.PI,
      w = (2 * Math.PI) / 14;
    for (const [p, q, slot, color] of [[a, a + w * 0.43, 'gold', GOLD], [a + w * 0.43, a + w, 'roof', LEAD]])
      for (let j = 0; j < 3; j++) {
        const [y, r] = D[j],
          [Y, R] = D[j + 1],
          at = (t, s, h) => [s * Math.cos(t), h, s * Math.sin(t)];
        quad4(out, slot, at(q, r, y), at(p, r, y), at(p, R, Y), at(q, R, Y), color);
      }
  }
  lantern(out, 0);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'trim', 'gold', 'glass'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
