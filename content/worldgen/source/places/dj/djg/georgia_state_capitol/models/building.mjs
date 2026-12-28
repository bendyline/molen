/**
 * Georgia State Capitol, Atlanta (Willoughby J. Edbrooke and Franklin P. Burnham, 1884-1889): a cross of
 * Indiana limestone with corner pavilions, a six-column Corinthian portico with a full pediment on the
 * west, a smaller pedimented centre on the east, and over the crossing the drum, the dome of Georgia gold
 * leaf, the lantern and the white statue Miss Freedom.
 *
 * Frame (footprint.json): the dome's axis is the origin, +Z runs to the west front on Washington Street,
 * +X along the long axis to the south-south-west. Y = 0 is the lawn on the west, 320 m. North and south
 * halves are alike and share their code. Plan from the mapped outline; heights are read from photographs
 * scaled by the plan. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.34, metallic: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
};

const STONE = rgb('d2c8b8'),
  PALE = rgb('ddd4c5'),
  WARM = rgb('c6baa8'),
  SHADE = rgb('8f8678'),
  STEP = rgb('b8b1a5');
const ROOF = rgb('a3a7a5'),
  ROOF_B = rgb('7f8d92'),
  LOUVRE = rgb('69706a');
const GOLD = rgb('f3c955'),
  RIB = rgb('f7d878'),
  LANTERN = rgb('8d8272'),
  WHITE = rgb('e9e8e2');
const GLASS = rgb('3a3f42'),
  DOOR = rgb('5a4634');

const FOOT = -2.6,
  RUST = 3.4,
  BELT = 7.6,
  FLOOR = 8.3,
  HEAD = 20.3,
  EAVE = 23.3,
  RAIL = 24.5;
const LOW = [[1, 2.6], [4.2, 7]],
  HIGH = [[9.2, 13.6], [15.5, 18.2]];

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

/** The south half's outline from the portico round to the east centre; the north half mirrors it. */
const HALF = [[12.6, 42.4], [12.6, 31.4], [17.5, 31.4], [17.5, 22], [34.3, 22], [34.3, 28], [49.9, 28], [49.9, 13.9], [51.1, 13.9], [51.1, -13], [49.9, -13], [49.9, -26], [34.2, -26], [34.2, -20.8], [12.6, -20.8], [12.6, -26.9], [9, -26.9], [9, -35.2]];
const RING = [...HALF, ...HALF.slice().reverse().map(([x, z]) => [-x, z])];

/** A flat Corinthian pilaster of the great order. */
function pilaster(out, F, u, half, detail, proud = 0.28) {
  if (detail === 1) return flat(out, 'trim', F, u - half, u + half, FLOOR, HEAD, 0.14, PALE);
  fbox(out, 'trim', F, u - half, u + half, FLOOR, HEAD, -0.02, proud, PALE);
  if (detail < 3) return;
  fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, FLOOR, FLOOR + 0.5, 0, proud + 0.12, PALE);
  fbox(out, 'trim', F, u - half - 0.06, u + half + 0.06, HEAD - 1.35, HEAD - 1.2, 0, proud + 0.08, PALE, { bottom: true });
  for (const [y, w, d] of [[HEAD - 1.1, 0.02, 0.1], [HEAD - 0.62, 0.12, 0.2]]) for (const s of [-1, 0, 1]) fbox(out, 'trim', F, u + s * half * 0.66 - 0.2, u + s * half * 0.66 + 0.2, y, y + 0.46, 0, proud + d, PALE, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.2, u + half + 0.2, HEAD - 0.16, HEAD, 0, proud + 0.26, PALE, { bottom: true });
}
/** The little gable over a window of the main storey, on its brackets. */
function hood(out, F, u, h, detail) {
  if (detail < 2) return;
  fbox(out, 'trim', F, u - h - 0.35, u + h + 0.35, 13.95, 14.2, 0, 0.42, PALE, { bottom: true });
  if (detail < 3) return;
  const n = F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]);
  facing(out, 'trim', [F.P(u - h - 0.35, 14.2, 0.3), F.P(u + h + 0.35, 14.2, 0.3), F.P(u, 14.95, 0.3)], n, PALE);
  for (const s of [-1, 1]) facing(out, 'trim', [F.P(u + s * (h + 0.35), 14.2, 0.3), F.P(u, 14.95, 0.3), F.P(u, 14.95, 0), F.P(u + s * (h + 0.35), 14.2, 0)], [n[2] * s, 2, n[0] * s], PALE);
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (h + 0.16) - 0.12, u + s * (h + 0.16) + 0.12, 9, 13.95, 0, 0.14, PALE);
}
/** One stretch of wall: `at` are the windows' middles on the ground axis, `order` puts pilasters between. */
function stretch(out, detail, { F, u0, u1, k }, at, { half = 0.85, order = 0.55, twin = false } = {}) {
  const cols = at.map((v) => [k * v, half]).sort((a, b) => a[0] - b[0]);
  if (detail < 2) punched(out, 'stone', F, [u0, u1], [FOOT, BELT + 0.1], cols, [LOW[1]], detail, WARM);
  else {
    punched(out, 'stone', F, [u0, u1], [FOOT, RUST], cols, [LOW[0]], detail, WARM, { cross: 0 });
    punched(out, 'stone', F, [u0, u1], [RUST, BELT + 0.1], cols, [LOW[1]], detail, WARM);
  }
  punched(out, 'stone', F, [u0, u1], [BELT + 0.1, EAVE - 0.3], cols, HIGH, detail, STONE);
  for (const [u, h] of cols) hood(out, F, u, h, detail);
  if (detail === 3) for (const y of [4.6, 5.5, 6.4]) { let a = u0; for (const [u, h] of [...cols, [u1 + 9, 9]]) { const b = Math.min(u1, u - h - 0.02); if (b > a + 0.1) flat(out, 'trim', F, a, b, y, y + 0.09, 0.055, SHADE); a = u + h + 0.02; } }
  if (!order || !detail) return;
  const w = order;
  for (let i = 0; i <= cols.length; i++) {
    const u = i === 0 ? u0 + w + 0.12 : i === cols.length ? u1 - w - 0.12 : (cols[i - 1][0] + cols[i][0]) / 2;
    if (i > 0 && i < cols.length && cols[i][0] - cols[i - 1][0] < 2 * (half + w) + 0.2) continue;
    if (u1 - u0 < 2 * half + 4 * w && i) continue;
    pilaster(out, F, u, w, detail);
    if (twin && (i === 0 || i === cols.length)) pilaster(out, F, u + (i ? -1 : 1) * 1.55, w, detail);
  }
}
/** A stretch with tall round-headed windows through both upper storeys. */
function arcade(out, detail, { F, u0, u1, k }, at, { half = 0.95, doors = null } = {}) {
  const cols = at.map((v) => k * v).sort((a, b) => a - b);
  punched(out, 'stone', F, [u0, u1], [FOOT, RUST], doors ? [] : cols.map((u) => [u, half * 0.85]), [LOW[0]], detail, WARM, { cross: 0 });
  punched(out, 'stone', F, [u0, u1], [RUST, BELT + 0.1], doors ? [] : cols.map((u) => [u, half * 0.85]), [LOW[1]], detail, WARM);
  const n = detail === 3 ? 8 : 3;
  const hole = (u, h = half) => arch(u, h, 9.2, 16.9, n);
  if (detail < 3) {
    flat(out, 'stone', F, u0, u1, BELT + 0.1, EAVE - 0.3, 0, STONE);
    if (detail > 0) for (const u of cols) pane(out, 'glass', F, hole(u), 0.13, GLASS);
  } else {
    let a = u0;
    cols.forEach((u, i) => {
      const b = i + 1 < cols.length ? (u + cols[i + 1]) / 2 : u1;
      pierced(out, 'stone', F, [a, b], [BELT + 0.1, EAVE - 0.3], hole(u), 0, STONE);
      reveal(out, 'stone', F, hole(u), hole(u), 0, -0.45, SHADE);
      pane(out, 'glass', F, hole(u), -0.45, GLASS);
      band(out, 'trim', F, hole(u).slice(1, -1), arch(u, half + 0.3, 9.2, 16.9, n).slice(1, -1), 0.13, PALE, true);
      for (const v of [-0.32, 0.32]) flat(out, 'trim', F, u + v * half - 0.05, u + v * half + 0.05, 9.2, 17.6, -0.38, DOOR);
      for (const y of [11.4, 13.2, 13.9, 16.8]) flat(out, 'trim', F, u - half, u + half, y, y + 0.1, -0.38, DOOR);
      fbox(out, 'trim', F, u - 0.25, u + 0.25, 17.75, 18.75, 0, 0.3, PALE, { bottom: true });
      a = b;
    });
  }
  if (!detail) return;
  const w = 0.55;
  for (let i = 0; i <= cols.length; i++) pilaster(out, F, i === 0 ? u0 + w + 0.12 : i === cols.length ? u1 - w - 0.12 : (cols[i - 1] + cols[i]) / 2, i && i < cols.length ? 0.45 : w, detail);
}

/** A pediment over the cornice of a front, with the plain block that stands behind its peak. */
function pediment(out, detail, F, u0, u1, apex, back, d = 0.75) {
  const m = (u0 + u1) / 2,
    y = EAVE,
    n = F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]);
  const thick = 0.75;
  facing(out, 'stone', [F.P(u0 + 0.6, y, 0), F.P(u1 - 0.6, y, 0), F.P(m, apex - 0.45, 0)], n, STONE);
  for (const s of [-1, 1]) {
    const e = s < 0 ? u0 : u1;
    const side = F.P(s, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]);
    const up = [side[0] * 0.4, 1, side[2] * 0.4];
    if (detail > 0) {
      facing(out, 'trim', [F.P(e, y, d), F.P(m, apex, d), F.P(m, apex - thick, d), F.P(e - s * thick * 2.4, y, d)], n, PALE);
      facing(out, 'trim', [F.P(m, apex - thick, d), F.P(e - s * thick * 2.4, y, d), F.P(e - s * thick * 2.4, y, 0), F.P(m, apex - thick, 0)], [0, -1, 0], SHADE);
    }
    const D = detail > 0 ? d : 0;
    facing(out, 'roof', [F.P(e, y, D), F.P(m, apex, D), F.P(m, apex, -back), F.P(e, y, -back)], up, WARM);
    if (detail === 3) {
      const c = 9;
      for (let i = 0; i < c; i++) { const t = (i + 0.5) / c, u = e + (m - e) * t, v = y + (apex - y) * t; fbox(out, 'trim', F, u - 0.14, u + 0.14, v - thick - 0.12, v - thick + 0.16, 0, d - 0.25, PALE, { bottom: true }); }
    }
  }
  facing(out, 'roof', [F.P(u0, y, -back), F.P(u1, y, -back), F.P(m, apex, -back)], n.map((v) => -v), WARM);
  fbox(out, 'stone', F, m - 2.1, m + 2.1, y, apex + 0.75, -back + 0.1, -0.6, STONE);
}

function half(out, detail, s) {
  if (detail === 0) {
    const [a, b] = s > 0 ? [15.8, 35.6] : [-35.6, -15.8];
    walls(out, 'roof', [a, -6, b, 7.6], EAVE - 0.4, 27.2, LOUVRE);
    deck(out, 'roof', [a, -6, b, 7.6], 27.2, ROOF_B);
    return;
  }
  const X = (x) => s * x;
  const wall = (plane, at, dir, a, b) => (plane === 'x' ? front('x', X(at), s * dir, a, b) : front('z', at, dir, X(a), X(b)));
  const xs = (...list) => list.map(X);
  arcade(out, detail, wall('x', 12.6, 1, 31.4, 42.4), [34.7, 39.1]);
  stretch(out, detail, wall('z', 31.4, 1, 12.6, 17.5), xs(15.2));
  stretch(out, detail, wall('x', 17.5, 1, 22, 31.4), [24.6, 28.8]);
  stretch(out, detail, wall('z', 22, 1, 17.5, 34.3), xs(19.8, 23.9, 28, 32.1), { order: 0 });
  stretch(out, detail, wall('x', 34.3, -1, 22, 28), [25], { order: 0 });
  stretch(out, detail, wall('z', 28, 1, 34.3, 49.9), xs(38, 42.1, 46.2), { half: 1.15 });
  stretch(out, detail, wall('x', 49.9, 1, 13.9, 28), [17, 20.95, 24.9], { half: 1 });
  { const f = wall('x', 51.1, 1, -13, 13.9); stretch(out, detail, f, [-10.4, -5, 0.45, 5.9, 11.3], { half: 1.05, twin: true }); }
  for (const [z, d] of [[13.9, 1], [-13, -1]]) { const f = wall('z', z, d, 49.9, 51.1); flat(out, 'stone', f.F, f.u0, f.u1, FOOT, EAVE - 0.3, 0, STONE); }
  stretch(out, detail, wall('x', 49.9, 1, -26, -13), [-22.9, -19.5, -16.1], { half: 0.95 });
  stretch(out, detail, wall('z', -26, -1, 34.2, 49.9), xs(38, 42.05, 46.1), { half: 1.15 });
  stretch(out, detail, wall('x', 34.2, -1, -26, -20.8), [-23.4], { order: 0 });
  stretch(out, detail, wall('z', -20.8, -1, 12.6, 34.2), xs(15, 19.2, 23.4, 27.6, 31.8), { order: 0 });
  stretch(out, detail, wall('x', 12.6, 1, -26.9, -20.8), [-23.8]);
  stretch(out, detail, wall('z', -26.9, -1, 9, 12.6), xs(10.8), { half: 0.6 });
  arcade(out, detail, wall('x', 9, 1, -35.2, -26.9), [-32.9, -29.2], { half: 0.85 });
  // The pavilions' pediments.
  if (detail > 0) for (const [z, d] of [[28, 1], [-26, -1]]) { const f = wall('z', z, d, 34.3, 49.9); pediment(out, detail, f.F, f.u0 + 1.4, f.u1 - 1.4, 26.9, 4); }
  // The chamber's raised roof with its band of louvres.
  const [a, b] = s > 0 ? [15.8, 35.6] : [-35.6, -15.8];
  walls(out, 'roof', [a, -6, b, 7.6], EAVE - 0.4, 27.2, LOUVRE);
  if (detail > 1) { box(out, 'trim', [a - 0.5, 27.1, -6.5], [b + 0.5, 27.5, 8.1], WARM, true); deck(out, 'roof', [a, -6, b, 7.6], 27.58, ROOF_B); }
  else deck(out, 'roof', [a, -6, b, 7.6], 27.2, ROOF_B);
}

/** The west portico: six Corinthian columns on stone piers under the full pediment. */
function portico(out, detail) {
  const back = front('z', 42.4, 1, -12.6, 12.6),
    { F } = front('z', 47.4, 1, -12, 12);
  const xs = Array.from({ length: 6 }, (_, i) => -10.95 + 4.38 * i);
  if (detail > 0) arcade(out, detail, back, [-8.76, -4.38, 0, 4.38, 8.76], { doors: true });
  for (const u of [-4.38, 0, 4.38]) if (detail > 0) pane(out, 'glass', back.F, arch(u, 1.05, 0.5, 4.6, detail === 3 ? 7 : 3), 0.14, DOOR);
  // Floor, piers and the balustraded loggia over them.
  fbox(out, 'stone', F, -12, 12, FOOT, 0.45, -5.1, 0, STEP);
  if (detail > 0) for (let i = 0; i < 3; i++) fbox(out, 'trim', F, -9 - 0.4 * i, 9 + 0.4 * i, FOOT, 0.45 - 0.15 * (i + 1) + 0.02, 0, 0.45 * (i + 1), STEP);
  for (const [i, u] of xs.entries()) {
    if (detail === 0 && i % 5) continue;
    fbox(out, 'stone', F, u - 0.98, u + 0.98, 0.4, 6.4, -1.95, 0, WARM);
    if (detail === 3) for (const y of [1.5, 2.6, 3.7, 4.8]) for (const [p, q] of [[u - 0.98, u + 0.98]]) flat(out, 'trim', F, p, q, y, y + 0.09, 0.055, SHADE);
    if (detail > 1) { fbox(out, 'trim', F, u - 1.1, u + 1.1, 0.4, 1.1, -2.05, 0.12, PALE); fbox(out, 'trim', F, u - 1.08, u + 1.08, 6, 6.4, -2.05, 0.1, PALE, { bottom: true }); }
  }
  fbox(out, 'stone', F, -12, 12, 6.4, BELT, -5.1, 0, WARM, { bottom: true });
  fbox(out, 'trim', F, -12.15, 12.15, BELT, FLOOR, -5.1, 0.25, PALE, { bottom: true });
  const cols = [...xs.map((u) => [u, -0.95]), ...(detail > 0 ? [-10.95, 10.95].map((u) => [u, -4.4]) : [])];
  for (const [i, [u, d]] of cols.entries()) {
    const [x, , z] = F.P(u, 0, d);
    if (detail > 1) fbox(out, 'trim', F, u - 0.85, u + 0.85, FLOOR, FLOOR + 0.9, d - 0.85, d + 0.85, PALE);
    const y = detail > 1 ? FLOOR + 0.9 : FLOOR;
    if (detail === 3 && i < 6) {
      lathe(out, 'trim', [x, z], [[y, 0.8, 0.8], [y + 0.3, 0.8, 0.8], [y + 0.45, 0.62, 0.62], [HEAD - 1.5, 0.53, 0.53], [HEAD - 1.4, 0.62, 0.62], [HEAD - 1.3, 0.56, 0.56], [HEAD - 0.75, 0.68, 0.68], [HEAD - 0.7, 0.6, 0.6], [HEAD - 0.22, 0.88, 0.88]], 14, PALE, { capTop: false });
      box(out, 'trim', [x - 0.82, HEAD - 0.24, z - 0.82], [x + 0.82, HEAD, z + 0.82], PALE, true);
    } else column(out, 'trim', x, z, y, HEAD, 0.6, pick(detail, 4, 4, 8, 12), PALE);
  }
  if (detail > 1) for (let i = 0; i < 5; i++) {
    const [a, b] = [xs[i] + 0.85, xs[i + 1] - 0.85];
    fbox(out, 'trim', F, a, b, FLOOR + 0.75, FLOOR + 0.95, -1.15, -0.75, PALE, { bottom: true });
    const n = detail === 3 ? 6 : 1;
    if (n === 1) flat(out, 'trim', F, a, b, FLOOR, FLOOR + 0.8, -0.95, SHADE);
    else for (let j = 0; j < n; j++) { const u = a + ((b - a) * (j + 0.5)) / n; fbox(out, 'trim', F, u - 0.12, u + 0.12, FLOOR, FLOOR + 0.78, -1.07, -0.83, PALE); }
  }
  // Entablature, soffit, dentils and the pediment.
  fbox(out, 'stone', F, -11.75, 11.75, HEAD, EAVE - 0.7, -5.1, -0.35, STONE, { bottom: true });
  fbox(out, 'trim', F, -12.6, 12.6, EAVE - 0.7, EAVE, -5.1, 0.5, PALE, { bottom: true });
  if (detail > 1) fbox(out, 'trim', F, -11.95, 11.95, HEAD + 0.85, HEAD + 1.05, -5.1, -0.2, PALE, { bottom: true });
  if (detail === 3) for (let i = 0; i < 34; i++) { const u = -11.9 + (23.8 * (i + 0.5)) / 34; fbox(out, 'trim', F, u - 0.17, u + 0.17, EAVE - 1.05, EAVE - 0.7, -0.35, 0.2, PALE, { bottom: true }); }
  pediment(out, detail, { ...F, P: (u, y, d = 0) => F.P(u, y, d - 0.35) }, -12.6, 12.6, 28.7, 5.4, 0.85);
  // The seal and figures in the gable, as a low relief.
  if (detail === 3) { const n = 12; fan(out, 'trim', Array.from({ length: n }, (_, i) => F.P(0.95 * Math.cos((2 * Math.PI * i) / n), 25.3 + 0.95 * Math.sin((2 * Math.PI * i) / n), -0.2)), PALE); for (const s of [-1, 1]) for (const [u, h] of [[1.9, 1.7], [3.1, 1.4], [4.5, 1.1], [6, 0.8]]) fbox(out, 'trim', F, s * u - 0.4, s * u + 0.4, EAVE, EAVE + h, -0.4, -0.12, PALE); }
  if (detail > 1) { lathe(out, 'trim', [0, 42.6], [[28, 0.12, 0.12], [40.5, 0.07, 0.07]], 5, WHITE); }
}

/** The east centre: three tall windows over an arched door, a pediment, and the stair to the street. */
function east(out, detail) {
  const f = front('z', -35.2, -1, -9, 9),
    { F } = f;
  if (detail > 0) arcade(out, detail, f, [-4.6, 0, 4.6]);
  const n = detail === 3 ? 7 : 3;
  if (detail > 0) { pane(out, 'glass', F, arch(0, 1.1, RUST, 6, n), 0.14, DOOR); band(out, 'trim', F, arch(0, 1.1, RUST, 6, n), arch(0, 1.45, RUST, 6, n), 0.2, PALE, true); }
  if (detail > 0) pediment(out, detail, F, -7.6, 7.6, 26.8, 4);
  // Landing and flight between cheek walls.
  fbox(out, 'trim', F, -5.6, 5.6, FOOT - 1, RUST, 0, 2.4, STEP);
  if (detail < 2) facing(out, 'trim', [F.P(-5.6, RUST, 2.4), F.P(5.6, RUST, 2.4), F.P(5.6, -1.6, 10.6), F.P(-5.6, -1.6, 10.6)], [0, 1, -0.6], STEP);
  else stairs(out, 'trim', F, -5.6, 5.6, RUST, -1.7, 2.4, 10.6, detail === 3 ? 24 : 12, STEP, -4);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [5.6, 6.6] : [-6.6, -5.6];
    for (const [u, o] of [[a, -1], [b, 1]]) facing(out, 'stone', [F.P(u, -4, 0), F.P(u, RUST + 0.8, 0), F.P(u, RUST + 0.8, 2.6), F.P(u, -0.7, 10.8), F.P(u, -4, 10.8)], F.P(o, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]), WARM);
    facing(out, 'trim', [F.P(a, RUST + 0.8, 0), F.P(b, RUST + 0.8, 0), F.P(b, RUST + 0.8, 2.6), F.P(a, RUST + 0.8, 2.6)], [0, 1, 0], PALE);
    facing(out, 'trim', [F.P(a, RUST + 0.8, 2.6), F.P(b, RUST + 0.8, 2.6), F.P(b, -0.7, 10.8), F.P(a, -0.7, 10.8)], [0, 1, -0.5], PALE);
    facing(out, 'stone', [F.P(a, -4, 10.8), F.P(b, -4, 10.8), F.P(b, -0.7, 10.8), F.P(a, -0.7, 10.8)], [0, 0, -1], WARM);
  }
}

// ------------------------------------------------------------------------------ drum, dome, lantern and statue
const O = [0.3, 0.3],
  BAYS = 14,
  FRONT = Math.PI / 2;
const gilt = (y) => 10 * Math.sqrt(1 - ((y - 53) / 9.9) ** 2);

function rotunda(out, detail) {
  const n = pick(detail, 14, 14, 28, 56),
    turn = FRONT + Math.PI / n;
  const L = (slot, layers, color, sides = n) => lathe(out, slot, O, layers.map(([y, r]) => [y, r, r]), sides, color, { capTop: false, rotation: turn });
  // The square base in steps, and the sloping ring under the balustrade.
  const base = (r, y, Y, color) => box(out, 'stone', [O[0] - r, y, O[1] - r], [O[0] + r, Y, O[1] + r], color);
  base(12.6, EAVE - 0.4, 29.4, WARM);
  if (detail > 0) base(12.1, 29.4, 30.6, STONE);
  if (detail > 1) base(11.7, 30.6, 31.6, PALE);
  L('stone', detail ? [[29, 13.3], [33, 13.2], [33.1, 12.85], [38.4, 11.9]] : [[29, 13.3], [38.4, 11.9]], STONE);
  if (detail > 1) L('trim', [[32.6, 13.2], [32.65, 13.45], [33.05, 13.45], [33.1, 12.7]], PALE);
  if (detail) {
    L('trim', [[38.4, 11.9], [38.45, 12.15], [38.9, 12.15], [38.9, 9]], PALE);
    L('stone', [[38.9, 9.7], [48.2, 9.7]], WARM);
  }
  const step = (2 * Math.PI) / BAYS;
  if (detail === 0) L('trim', [[38.4, 11.9], [38.4, 11.2], [49.7, 11.2], [49.7, 10.4], [53, 10.4], [53, 9.6]], WARM);
  for (let i = 0; i < BAYS && detail > 0; i++) {
    const F = tangent(O, 9.7 * Math.cos(Math.PI / n), FRONT + i * step);
    // A window under a round light in every bay.
    flat(out, 'glass', F, -0.72, 0.72, 41.4, 44.2, 0.12, GLASS);
    const c = detail === 3 ? 12 : 6;
    const disc = (r, d, color, slot) => fan(out, slot, Array.from({ length: c }, (_, j) => F.P(r * Math.cos((2 * Math.PI * j) / c), 46.3 + r * Math.sin((2 * Math.PI * j) / c), d)), color);
    if (detail > 1) disc(0.86, 0.1, PALE, 'trim');
    disc(0.6, 0.17, GLASS, 'glass');
    if (detail === 3) { fbox(out, 'trim', F, -1.05, 1.05, 44.35, 44.7, 0, 0.4, PALE, { bottom: true }); for (const s of [-1, 1]) fbox(out, 'trim', F, s * 0.88 - 0.12, s * 0.88 + 0.12, 41, 44.35, 0, 0.2, PALE); }
    // A pier with a column before it between the bays, and the entablature that breaks out over them.
    const a = FRONT + (i + 0.5) * step,
      G = tangent(O, 9.5, a);
    fbox(out, 'stone', G, -0.95, 0.95, 38.9, 48.2, 0, 1.15, STONE);
    column(out, 'trim', O[0] + 11.15 * Math.cos(a), O[1] + 11.15 * Math.sin(a), 40.8, 48.2, 0.46, pick(detail, 4, 4, 6, 10), PALE);
    if (detail > 1) fbox(out, 'trim', G, -0.8, 0.8, 38.9, 40.8, 1.1, 2.35, PALE);
    fbox(out, 'trim', G, -1.05, 1.05, 48.2, 49.75, 0.9, 2.45, PALE, { bottom: true });
    if (detail > 1) { fbox(out, 'trim', G, -0.75, 0.75, 49.75, 50.7, 0.7, 1.9, STONE); }
  }
  // Balustrade between the piers.
  if (detail === 3) {
    L('trim', [[40.5, 11.45], [40.5, 11.8], [40.8, 11.8], [40.8, 11.45], [40.5, 11.45]], PALE);
    L('trim', [[38.9, 11.8], [39.2, 11.8], [39.2, 11.45]], PALE);
    for (let i = 0; i < BAYS * 7; i++) { const F = tangent(O, 11.6, FRONT + ((i + 0.5) / 7) * step); flat(out, 'trim', F, -0.13, 0.13, 39.2, 40.5, 0, PALE); }
  } else if (detail > 0) L('trim', [[38.9, 11.6], [40.8, 11.6], [40.8, 11.3], [38.9, 11.3]], SHADE);
  // Entablature, attic and the cornice under the gold.
  if (detail) L('trim', [[48.2, 9.6], [48.2, 10.7], [49.2, 10.7], [49.3, 11.2], [49.75, 11.3], [49.75, 10.3]], PALE);
  if (detail) L('stone', [[49.7, 10.5], [52.1, 10.35], [52.15, 10.7], [52.7, 10.75], [53.05, 10.4], [53.05, 9.6]], STONE);
  if (detail > 1) for (let i = 0; i < BAYS * 2; i++) { const F = tangent(O, 10.42 * Math.cos(Math.PI / n), FRONT + (i / 2) * step); flat(out, 'trim', F, -0.75, 0.75, 50.5, 51.7, 0.1, i % 2 ? PALE : WARM); }
  // The gilded dome with its ribs.
  const ys = pick(detail, [53, 57.5, 60.6, 62.3], [53, 57, 60, 62.3], [53, 55, 57, 59, 60.8, 62.3], [53, 54, 55, 56, 57, 58, 59, 60, 60.8, 61.6, 62.3]);
  lathe(out, 'gold', O, ys.map((y) => [y, gilt(y), gilt(y)]), n, GOLD, { capTop: false, rotation: turn });
  if (detail > 1) for (let i = 0; i < BAYS; i++) {
    const a = FRONT + (i + 0.5) * step;
    for (let j = 0; j + 1 < ys.length; j++) {
      const [r, R] = [gilt(ys[j]) + 0.12, gilt(ys[j + 1]) + 0.12],
        h = 0.2,
        P = (rr, y, s) => [O[0] + rr * Math.cos(a) - s * h * Math.sin(a), y, O[1] + rr * Math.sin(a) + s * h * Math.cos(a)];
      facing(out, 'gold', [P(r, ys[j], -1), P(r, ys[j], 1), P(R, ys[j + 1], 1), P(R, ys[j + 1], -1)], [Math.cos(a), 0.5, Math.sin(a)], RIB);
      for (const s of [-1, 1]) facing(out, 'gold', [P(r, ys[j], s), P(r - 0.3, ys[j], s), P(R - 0.3, ys[j + 1], s), P(R, ys[j + 1], s)], [-s * Math.sin(a), 0, s * Math.cos(a)], RIB);
    }
  }
  // Lantern: a stone gallery, eight columns, a gilded cornice and cap.
  const m = pick(detail, 6, 8, 12, 20);
  const T = (slot, layers, color, cap = false) => lathe(out, slot, O, layers.map(([y, r]) => [y, r, r]), m, color, { capTop: cap, rotation: turn });
  if (detail) T('stone', [[62, 3.5], [62.5, 3.5], [62.6, 3.2], [63.5, 3.1], [63.5, 3.35], [63.8, 3.35], [63.8, 1.5]], LANTERN);
  T('stone', detail ? [[63.8, 1.55], [67.9, 1.55]] : [[62, 3.4], [63.8, 3.2], [63.8, 2], [68, 2], [68, 2.7], [68.7, 2.7]], detail > 0 ? SHADE : LANTERN);
  if (detail > 0) for (let i = 0; i < 8; i++) {
    const a = FRONT + ((i + 0.5) * Math.PI) / 4;
    column(out, 'trim', O[0] + 2.1 * Math.cos(a), O[1] + 2.1 * Math.sin(a), 63.8, 67.9, 0.24, pick(detail, 4, 4, 5, 8), LANTERN);
    if (detail > 1) { const F = tangent(O, 1.5, a + Math.PI / 8); flat(out, 'glass', F, -0.36, 0.36, 64.2, 67.2, 0.16, GLASS); }
  }
  if (detail) T('stone', [[67.9, 1.4], [67.9, 2.5], [68.3, 2.55], [68.35, 2.8], [68.7, 2.8]], LANTERN);
  T('gold', detail ? [[68.7, 2.8], [68.8, 2.45], [69.5, 2.2], [70.1, 1.6], [70.5, 0.95]] : [[68.7, 2.6], [70.5, 0.95]], GOLD, true);
  freedom(out, detail);
}

/** Miss Freedom: a robed figure in white with a torch raised and a sword held low. */
function freedom(out, detail) {
  const m = pick(detail, 4, 5, 8, 12);
  const L = (layers, c = O, sides = m) => lathe(out, 'trim', c, layers.map(([y, r]) => [y, r, r]), sides, WHITE, {});
  if (detail < 2) return L([[70.4, 0.75], [73.8, 0.5], [75.6, 0.2]]);
  L([[70.4, 1], [70.8, 0.95], [70.9, 0.72], [71.2, 0.72]]);
  L([[71.1, 0.78], [71.6, 0.66], [72.9, 0.48], [73.4, 0.52], [74, 0.5], [74.2, 0.24], [74.4, 0.2]]);
  L([[74.3, 0.16], [74.55, 0.27], [74.85, 0.27], [75.1, 0.14]]);
  beam(out, 'trim', [O[0] - 0.4, 73.95, O[1] + 0.1], [O[0] - 0.7, 75.3, O[1] + 0.25], 0.2, 0.2, WHITE);
  L([[75.2, 0.1], [75.6, 0.2], [75.65, 0.12], [76.3, 0.04]], [O[0] - 0.72, O[1] + 0.26], 6);
  beam(out, 'trim', [O[0] + 0.42, 74, O[1] + 0.05], [O[0] + 0.68, 72.9, O[1] + 0.35], 0.18, 0.18, WHITE);
  beam(out, 'trim', [O[0] + 0.68, 73.1, O[1] + 0.35], [O[0] + 0.95, 71.3, O[1] + 0.6], 0.1, 0.06, WHITE);
}

function build(out, detail) {
  if (detail === 0) for (const e of edges(RING)) flat(out, 'stone', e, 0, e.length, FOOT, EAVE - 0.3, 0, STONE);
  half(out, detail, 1);
  half(out, detail, -1);
  portico(out, detail);
  east(out, detail);
  // Mouldings all round: plinth, belt, architrave, cornice, parapet.
  if (detail > 1) { ringCourse(out, RING, FOOT, 0.7, 0.22, detail, WARM); ringCourse(out, RING, RUST - 0.25, RUST + 0.1, 0.18, detail); }
  if (detail > 0) ringCourse(out, RING, BELT, FLOOR, 0.3, detail);
  if (detail > 1) ringCourse(out, RING, HEAD, HEAD + 0.9, 0.36, detail);
  if (detail === 3) for (const e of edges(RING)) { const n = Math.floor(e.length / 0.95); if (n > 1) for (let i = 0; i < n; i++) { const u = (e.length * (i + 0.5)) / n; fbox(out, 'trim', e, u - 0.18, u + 0.18, EAVE - 1, EAVE - 0.62, 0, 0.62, PALE, { bottom: true }); } }
  if (detail > 0) ringCourse(out, RING, EAVE - 0.65, EAVE, 0.85, detail);
  extrude(out, 'roof', RING, EAVE - 0.4, EAVE + 0.04, ROOF);
  if (detail > 0) for (const e of edges(RING)) { const u0 = e.a > 0 ? 0 : -0.6, u1 = e.length + (e.b > 0 ? 0 : 0.6); if (Math.abs(e.normal[1] - 1) < 0.01 && Math.abs(e.P(0, 0, 0)[2] - 42.4) < 0.1) continue; if (detail === 1) { flat(out, 'stone', e, u0, u1, EAVE, RAIL, 0, STONE); quad4(out, 'stone', e.P(u0, RAIL, 0), e.P(u1, RAIL, 0), e.P(u1, RAIL, -0.6), e.P(u0, RAIL, -0.6), PALE); } else fbox(out, 'stone', e, u0, u1, EAVE, RAIL, -0.6, 0, STONE); flat(out, 'stone', { P: (u, y, d) => e.P(e.length - u, y, d) }, e.length - u1, e.length - u0, EAVE, RAIL, -0.6, WARM); if (detail === 3) fbox(out, 'trim', e, u0 - 0.1, u1 + 0.1, RAIL - 0.2, RAIL + 0.05, -0.7, 0.12, PALE, { bottom: true }); }
  // The terrace with its stair at the south end.
  box(out, 'stone', [51, FOOT, -5.2], [55, RUST, 8.4], WARM);
  if (detail > 1) { balustrade(out, [[51.2, 8.4], [55, 8.4], [55, -5.2], [51.2, -5.2]], RUST, RUST + 1, detail); const F = front('x', 51.1, 1, -13, 13.9); flat(out, 'glass', F.F, F.k * 0.45 - 1, F.k * 0.45 + 1, RUST, 6.8, 0.16, DOOR); }
  rotunda(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['trim', 'glass', 'gold', 'roof', 'stone'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
