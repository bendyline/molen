/**
 * Emanuel African Methodist Episcopal Church ("Mother Emanuel"), 110 Calhoun Street, Charleston, South
 * Carolina: the brick and stucco Gothic Revival church built in 1891-1892 (John Henry Devereux) for the
 * oldest A.M.E. congregation in the South: a white gabled front with three pointed doors above a double
 * stair, and a buttressed tower at its west corner under a brown shingled spire.
 *
 * Frame (footprint.json): +Z looks to Calhoun Street (south-south-east), +X runs along the street to the
 * east-north-east. Y = 0 is the pavement, 2.5 m above the sea. The nave is x -8.7 to 11.7, z -24.9 to 3.7;
 * the tower's middle stands at (-6.9, 3.6). Plan from the map and public-domain aerial photographs; heights
 * worked out from one front view and the mapped height of the spire. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
};

const WHITE = rgb('e6e7e6'),
  PALE = rgb('efefec'),
  SHADE = rgb('b9bcbd'),
  STEP = rgb('8f979c'),
  DOOR = rgb('2b2a2c'),
  LOUVRE = rgb('3c3f45');
const SLATE = rgb('565b64'),
  SHINGLE = rgb('6d584e'),
  SHINGLE_DARK = rgb('5a4840');

const GLASS = rgb('59605f');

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

/** A pointed opening's outline from its left foot over the head to its right foot, as [u, y]. */
function lancet(u, half, low, spring, top, steps) {
  const h = top - spring,
    R = (half * half + h * h) / (2 * half),
    end = Math.asin(Math.min(1, h / R)),
    side = Array.from({ length: steps + 1 }, (_, i) => {
      const t = (end * i) / steps;
      return [half - R + R * Math.cos(t), spring + R * Math.sin(t)];
    });
  return [[u - half, low], ...side.map(([a, y]) => [u - a, y]), ...side.slice(0, -1).reverse().map(([a, y]) => [u + a, y]), [u + half, low]];
}

/** A window of coloured panes under a blind pointed head: `low`, `head` of the glass and `top` of the arch. */
function gothic(out, detail, F, u, half, low, head, top, color = GLASS) {
  if (detail === 0) return;
  if (detail === 1) { flat(out, 'glass', F, u - half, u + half, low, head, 0.13, color); return; }
  const n = detail === 3 ? 7 : 3;
  const outer = lancet(u, half + 0.42, low, head - 0.1, top + 0.4, n),
    inner = lancet(u, half + 0.18, low, head - 0.1, top + 0.12, n);
  band(out, 'trim', F, inner, outer, 0.1, PALE, true);
  flat(out, 'trim', F, u - half - 0.12, u + half + 0.12, low - 0.1, head + 0.1, 0.06, SHADE);
  flat(out, 'glass', F, u - half, u + half, low, head, 0.12, color);
  if (detail < 3) return;
  fbox(out, 'trim', F, u - half - 0.45, u + half + 0.45, low - 0.32, low - 0.1, 0, 0.24, PALE, { bottom: true });
  flat(out, 'trim', F, u - 0.05, u + 0.05, low, head, 0.18, PALE);
  const rows = Math.max(2, Math.round((head - low) / 0.95));
  for (let i = 1; i < rows; i++) flat(out, 'trim', F, u - half, u + half, low + ((head - low) * i) / rows - 0.04, low + ((head - low) * i) / rows + 0.04, 0.18, PALE);
}

/** A buttress on a facade: stages [y, how far it stands out], each closed by a sloped weathering. */
function buttress(out, detail, F, u, w, stages, top, cap) {
  if (detail === 0) return;
  let y0 = -1.2;
  stages.forEach(([y1, d], i) => {
    const next = stages[i + 1]?.[1] ?? (cap ? d : 0.02);
    const slope = i + 1 < stages.length || !cap ? 0.75 : 0;
    fbox(out, 'wall', F, u - w / 2, u + w / 2, y0, y1 - slope, 0, d, WHITE);
    if (slope) {
      const n = F.P(0, 0, 1).map((v, k) => v - F.P(0, 0, 0)[k]);
      facing(out, 'trim', [F.P(u - w / 2, y1 - slope, d), F.P(u + w / 2, y1 - slope, d), F.P(u + w / 2, y1, next), F.P(u - w / 2, y1, next)], [n[0], 1, n[2]], PALE);
      for (const s of [-1, 1]) {
        const side = F.P(s, 0, 0).map((v, k) => v - F.P(0, 0, 0)[k]);
        facing(out, 'wall', [F.P(u + (s * w) / 2, y1 - slope, 0), F.P(u + (s * w) / 2, y1 - slope, d), F.P(u + (s * w) / 2, y1, next), F.P(u + (s * w) / 2, y1, 0)], side, WHITE);
      }
      if (detail === 3) for (const k of [0.3, 0.7]) fbox(out, 'trim', F, u - w / 2 - 0.05, u + w / 2 + 0.05, y1 - slope * (1 - k) - 0.08, y1 - slope * (1 - k) + 0.05, 0, d + (next - d) * k + 0.07, PALE, { bottom: true });
    }
    y0 = y1 - (slope ? 0.02 : 0);
  });
  if (cap) {
    const d = stages.at(-1)[1];
    fbox(out, 'wall', F, u - w / 2, u + w / 2, stages.at(-1)[0], top, -w * 0.4, d, WHITE);
    if (detail > 1) fbox(out, 'trim', F, u - w / 2 - 0.1, u + w / 2 + 0.1, top - 0.28, top + 0.05, -w * 0.4 - 0.1, d + 0.1, PALE, { bottom: true });
  }
}

/** Little brackets in a row under a cornice, from [u, y] to [u, y]. */
function corbels(out, detail, F, a, b, d = 0.16) {
  if (detail < 3) return;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.round(L / 0.55);
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n,
      [u, y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    fbox(out, 'trim', F, u - 0.13, u + 0.13, y - 0.3, y + 0.02, 0, d, PALE, { bottom: true });
  }
}

// ------------------------------------------------------------------------------ the nave
const [NW, NE, NN, NS] = [-8.7, 11.7, -24.9, 3.7];
const RIDGE = 1.5;
/** The gable's half section: steep over the middle, flatter over the sides. */
const [STEEP, TOP, BREAK, EAVE] = [6.4, 18.9, 12.3, 10.4];

function nave(out, detail) {
  // The gable ends, with the coping of the front standing over the roof.
  const outline = (lift) => [[NW, EAVE + lift], [RIDGE - STEEP, BREAK + lift], [RIDGE, TOP + lift], [RIDGE + STEEP, BREAK + lift], [NE, EAVE + lift]];
  const S = front('z', NS, 1, NW, NE).F,
    N = front('z', NN, -1, NW, NE).F;
  const doors = [[-0.75, 0.72, 6.45], [1.6, 0.85, 7.2], [3.95, 0.72, 6.45]];
  const n = detail === 3 ? 7 : 3;
  if (detail > 1) {
    let at = NW;
    doors.forEach(([u, h, top], i) => {
      const next = i < 2 ? (u + doors[i + 1][0]) / 2 : NE;
      const a = lancet(u, h, 2.45, top - h * 1.55, top, n),
        b = lancet(u, h + 0.32, 2.45, top - h * 1.55, top + 0.42, n);
      pierced(out, 'wall', S, [at, next], [-1.2, EAVE], a, 0, WHITE);
      reveal(out, 'wall', S, a, a, 0, -0.55, SHADE);
      pane(out, 'glass', S, a, -0.55, DOOR);
      band(out, 'trim', S, a, b, 0.09, PALE, true);
      if (detail === 3) {
        for (const s of [-1, 1]) fbox(out, 'trim', S, u + (s * h) / 2 - h * 0.32, u + (s * h) / 2 + h * 0.32, 2.8, top - h * 1.9, -0.55, -0.48, rgb('37353a'));
        pane(out, 'glass', S, lancet(u, h * 0.8, top - h * 1.45, top - h * 1.4, top - 0.2, n), -0.48, GLASS);
      }
      at = next;
    });
    fan(out, 'wall', outline(0).slice().reverse().map(([u, y]) => S.P(u, y, 0)), WHITE);
  } else {
    fan(out, 'wall', [[NE, -1.2], ...outline(0).reverse(), [NW, -1.2]].reverse().map(([u, y]) => S.P(u, y, 0)).reverse(), WHITE);
    if (detail) for (const [u, h, top] of doors) pane(out, 'glass', S, lancet(u, h, 2.4, top - 1.2, top, 2), 0.14, DOOR);
  }
  facing(out, 'wall', [[NW, -1.2], ...outline(0), [NE, -1.2]].map(([u, y]) => [u, y, NN]), [0, 0, -1], WHITE);
  // Roof planes: the front and back walls stand up over them.
  const lift = detail > 0 ? 0.45 : 0;
  const pts = [[NW - 0.35, EAVE - 0.05], [RIDGE - STEEP, BREAK], [RIDGE, TOP], [RIDGE + STEEP, BREAK], [NE + 0.35, EAVE - 0.05]];
  for (let i = 0; i < 4; i++) facing(out, 'roof', [[...pts[i], NN], [...pts[i + 1], NN], [...pts[i + 1], NS], [...pts[i], NS]], [0, 1, 0], SLATE);
  if (detail > 0)
    for (const [z0, z1] of [[NS - 0.5, NS + 0.12], [NN - 0.12, NN + 0.5]]) {
      const o = outline(lift),
        w = outline(-0.12);
      for (let i = 0; i < 4; i++) {
        const [a, b, c, d] = [o[i], o[i + 1], w[i + 1], w[i]];
        facing(out, 'trim', [[...a, z0], [...b, z0], [...b, z1], [...a, z1]], [0, 1, 0], PALE);
        facing(out, 'trim', [[...a, z1], [...b, z1], [...c, z1], [...d, z1]], [0, 0, 1], PALE);
        facing(out, 'trim', [[...a, z0], [...b, z0], [...c, z0], [...d, z0]], [0, 0, -1], PALE);
      }
    }
  if (detail > 1) {
    corbels(out, detail, S, [RIDGE - STEEP + 0.4, BREAK - 0.35], [RIDGE - 0.2, TOP - 0.75]);
    corbels(out, detail, S, [RIDGE + 0.2, TOP - 0.75], [RIDGE + STEEP - 0.7, BREAK - 0.05]);
    corbels(out, detail, S, [RIDGE + STEEP + 0.7, BREAK - 0.75], [NE - 0.6, EAVE - 0.35]);
    // The roundel, the blind arch and their crosses.
    const c = detail === 3 ? 20 : 10;
    const circle = (r) => Array.from({ length: c }, (_, i) => [RIDGE - r * Math.cos((2 * Math.PI * i) / c), 15.3 + r * Math.sin((2 * Math.PI * i) / c)]);
    band(out, 'trim', S, [...circle(0.92), circle(0.92)[0]], [...circle(1.12), circle(1.12)[0]], 0.12, PALE, true);
    band(out, 'trim', S, lancet(RIDGE, 2.35, 8.5, 9.2, 12.6, n), lancet(RIDGE, 2.62, 8.5, 9.2, 12.95, n), 0.12, PALE, true);
    fbox(out, 'trim', S, RIDGE - 2.7, RIDGE + 2.7, 8.25, 8.5, 0, 0.16, PALE, { bottom: true });
    for (const [y, r, h, w] of [[15.3, 0.42, 0.42, 0.13], [10.9, 0.72, 1.12, 0.17]]) {
      flat(out, 'glass', S, RIDGE - w, RIDGE + w, y - h - (h > 1 ? 0.2 : 0), y + h, 0.1, h > 1 ? GLASS : DOOR);
      flat(out, 'glass', S, RIDGE - r, RIDGE + r, y + h * 0.28 - w, y + h * 0.28 + w, 0.1, h > 1 ? GLASS : DOOR);
    }
  }
  // The buttresses between the middle and the east side, and at the corner, with their pinnacles.
  for (const [u, top] of [[RIDGE + STEEP, 13.9], [NE - 0.5, 12.1]]) buttress(out, detail, S, u, 0.95, [[4.6, 1], [top - 3, 0.75], [top - 1.2, 0.5]], top, true);
  gothic(out, detail, S, 9.6, 0.66, 4.3, 7.6, 8.9);
  // The long walls: a tall window in every bay, a small one under it, and a buttress between.
  for (const [x, dir] of [[NW, -1], [NE, 1]]) {
    const f = front('x', x, dir, NN, NS);
    flat(out, 'wall', f.F, f.u0, f.u1, -1.2, EAVE, 0, WHITE);
    if (detail > 0) course(out, f.F, f.u0, f.u1, EAVE - 0.5, EAVE - 0.05, 0.34, detail);
    corbels(out, detail, f.F, [f.u0 + 0.3, EAVE - 0.5], [f.u1 - 0.3, EAVE - 0.5]);
    const bays = 7,
      w = (NS - NN) / bays;
    for (let i = 0; i < bays; i++) {
      const z = NN + w * (i + 0.5);
      if (dir < 0 && z > 0) continue;
      gothic(out, detail, f.F, f.k * z, 0.72, 4.1, 7.5, 8.9);
      if (detail > 1) flat(out, 'glass', f.F, f.k * z - 0.55, f.k * z + 0.55, 0.9, 2.2, 0.08, GLASS);
    }
    for (let i = 0; i < bays + (dir > 0 ? 1 : 0); i++) buttress(out, detail, f.F, f.k * (NN + w * i + (i === 0 ? 0.5 : i === bays ? -0.5 : 0)), 0.75, [[3.4, 0.85], [8.6, 0.55]], 0, false);
  }
  if (detail > 1) for (const u of [-3.6, 1.5, 6.6]) gothic(out, detail, N, -u, 0.72, 4.1, 7.5, 8.9);
}

// ------------------------------------------------------------------------------ the tower and its spire
const [TX, TZ, TH] = [-6.9, 3.6, 2.6];
function tower(out, detail) {
  const faces = [front('z', TZ + TH, 1, TX - TH, TX + TH), front('z', TZ - TH, -1, TX - TH, TX + TH), front('x', TX - TH, -1, TZ - TH, TZ + TH), front('x', TX + TH, 1, TZ - TH, TZ + TH)];
  const steps = detail === 3 ? 7 : 3;
  faces.forEach(({ F, u0, u1 }, i) => {
    const m = (u0 + u1) / 2;
    const low = i === 1 ? 9 : -1.2;
    const seen = i === 0 || i === 2;
    // The body, the belfry over it, and the door on the street.
    if (i === 0 && detail > 1) {
      const a = lancet(m, 1.05, -1.2, 1.8, 3, steps),
        b = lancet(m, 1.45, -1.2, 1.8, 3.5, steps);
      pierced(out, 'wall', F, [u0, u1], [-1.2, 4.6], a, 0, WHITE);
      reveal(out, 'wall', F, a, a, 0, -0.7, SHADE);
      pane(out, 'glass', F, a, -0.7, DOOR);
      band(out, 'trim', F, a, b, 0.1, PALE, true);
      flat(out, 'wall', F, u0, u1, 4.6, 16.6, 0, WHITE);
    } else {
      flat(out, 'wall', F, u0, u1, low, 16.6, 0, WHITE);
      if (i === 0 && detail === 1) pane(out, 'glass', F, lancet(m, 1.05, 0, 1.8, 3, 2), 0.14, DOOR);
    }
    flat(out, 'wall', F, u0 + 0.1, u1 - 0.1, 16.5, 20.4, -0.1, WHITE);
    for (const s of [-1, 1]) {
      const l = lancet(m + s * 0.98, 0.62, 16.95, 18.9, 19.95, detail === 1 ? 2 : steps);
      if (detail > 0) pane(out, 'glass', F, l, 0.02, LOUVRE);
      if (detail > 1) band(out, 'trim', F, l, lancet(m + s * 0.98, 0.78, 16.95, 18.9, 20.15, steps), 0.08, PALE, true);
      if (detail === 3) for (let y = 17.3; y < 19; y += 0.36) flat(out, 'trim', F, m + s * 0.98 - 0.58, m + s * 0.98 + 0.58, y, y + 0.1, 0.09, rgb('585c63'));
    }
    if (seen || i === 3) {
      if (i !== 3) gothic(out, detail, F, m, 0.9, 5, 6.95, 8.3);
      for (const s of i === 3 ? [] : [-0.92, 0.92]) gothic(out, detail, F, m + s, 0.55, 10.2, 13.2, 14.1);
    }
    if (detail > 1) {
      if (seen) for (const y of [4.15, 9.35]) fbox(out, 'trim', F, u0, u1, y, y + 0.3, 0, 0.2, PALE, { bottom: true });
      if (seen) corbels(out, detail, F, [u0 + 1, 9.35], [u1 - 1, 9.35]);
      corbels(out, detail, F, [u0 + 0.8, 15.8], [u1 - 0.8, 15.8]);
      fbox(out, 'trim', F, u0 - 0.1, u1 + 0.1, 16.35, 16.65, -0.12, 0.14, PALE, { bottom: true });
      corbels(out, detail, F, [u0 + 0.3, 20.75], [u1 - 0.3, 20.75], 0.22);
    }
    // Buttresses clasp the corners, two to each.
    if (i !== 3 && i !== 1) for (const u of [u0 + 0.45, u1 - 0.45]) buttress(out, detail, F, u, 0.95, [[4.4, 1.1], [11.2, 0.85], [15.6, 0.6]], 17, true);
    if (i === 3) buttress(out, detail, F, u0 + 0.45, 0.95, [[4.4, 1.1], [11.2, 0.85], [15.6, 0.6]], 16.6, true);
  });
  // The deep cornice, the flared roof, the collar and the eight-sided spire with its four small gables.
  const R = 3.3;
  box(out, 'trim', [TX - 2.55, 20.3, TZ - 2.55], [TX + 2.55, 21, TZ + 2.55], WHITE);
  box(out, 'trim', [TX - R, 20.95, TZ - R], [TX + R, 21.35, TZ + R], PALE, true);
  const square = (r, y) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [TX + a, y, TZ + b]);
  const eight = (r, y) => Array.from({ length: 8 }, (_, i) => { const t = (Math.PI * (2 * i + 1)) / 8; return [TX + r * Math.cos(t), y, TZ + r * Math.sin(t)]; });
  const away = (a, b, up) => [a[0] + b[0] - 2 * TX, up, a[2] + b[2] - 2 * TZ];
  const skirt = [square(R + 0.12, 21.3), square(2.5, 22), square(2.05, 23)];
  for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; facing(out, 'roof', [skirt[k][i], skirt[k][j], skirt[k + 1][j], skirt[k + 1][i]], away(skirt[k][i], skirt[k][j], 3), SHINGLE); }
  const rings = detail > 0 ? [eight(2.05, 22.6), eight(2.5, 23.05), eight(1.75, 25.1), eight(0.16, 38.4)] : [eight(2.4, 22.8), eight(1.75, 25.1), eight(0.1, 38.4)];
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; facing(out, 'roof', [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]], away(rings[k][i], rings[k][j], detail > 0 && k === 0 ? -1.5 : 0.5), k === rings.length - 2 ? SHINGLE : SHINGLE_DARK); }
  if (detail > 0)
    for (const [plane, dir] of [['z', 1], ['z', -1], ['x', 1], ['x', -1]]) {
      const c = plane === 'z' ? TZ : TX,
        o = plane === 'z' ? TX : TZ;
      const { F, k } = front(plane, c + dir * 1.62, dir, -1, 1);
      const u = k * o;
      const [y0, y1, y2] = [24.9, 27, 28.5];
      facing(out, 'trim', [[u - 0.58, y0], [u + 0.58, y0], [u + 0.58, y1], [u, y2], [u - 0.58, y1]].map(([a, y]) => F.P(a, y, 0)), F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]), PALE);
      if (detail > 1) pane(out, 'glass', F, lancet(u, 0.36, 25.2, 26.4, 27.3, 3), 0.06, SHINGLE_DARK);
      for (const s of [-1, 1]) {
        const side = F.P(s, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]);
        facing(out, 'roof', [F.P(u + s * 0.66, y0, 0.1), F.P(u + s * 0.66, y0, -0.9), F.P(u + s * 0.66, y1 - 0.1, -0.9), F.P(u + s * 0.66, y1 - 0.1, 0.1)], side, SHINGLE_DARK);
        facing(out, 'roof', [F.P(u + s * 0.66, y1 - 0.1, 0.1), F.P(u + s * 0.66, y1 - 0.1, -0.9), F.P(u, y2 + 0.15, -0.9), F.P(u, y2 + 0.15, 0.1)], [side[0], 0.6, side[2]], SHINGLE_DARK);
      }
      if (detail === 3) facing(out, 'trim', [F.P(u - 0.35, 31.6, -0.68), F.P(u + 0.35, 31.6, -0.68), F.P(u, 32.5, -0.68)], F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]), PALE);
    }
  if (detail > 1) {
    lathe(out, 'trim', [TX, TZ], [[38.2, 0.24, 0.24], [38.6, 0.24, 0.24], [38.7, 0.06, 0.06], [40.7, 0.05, 0.05]], detail === 3 ? 8 : 4, LOUVRE);
    box(out, 'trim', [TX - 0.6, 40.1, TZ - 0.04], [TX + 0.9, 40.24, TZ + 0.04], LOUVRE, true);
    box(out, 'trim', [TX - 0.45, 39.5, TZ - 0.04], [TX + 0.45, 39.6, TZ + 0.04], LOUVRE, true);
    box(out, 'trim', [TX - 0.04, 39.5, TZ - 0.45], [TX + 0.04, 39.6, TZ + 0.45], LOUVRE, true);
  }
}

// ------------------------------------------------------------------------------ the double stair on the street
function porch(out, detail) {
  const [A, B, C, D] = [-4, 0.5, 6, 10.4]; // the wall's west end, the landing, the wall's east end
  const Z = 9.8,
    LAND = 2.45;
  // The street wall: its top runs level over the landing and falls with the stairs.
  const top = [[A, 0.95], [A + 0.9, 1.05], [B - 0.6, 2.75], [B, 3.35], [C, 3.35], [C + 0.6, 2.75], [D - 0.9, 1.05], [D, 0.95]];
  const F = front('z', Z, 1, A, D).F;
  const at = (u) => { let i = 1; while (i < top.length - 1 && top[i][0] < u) i++; const [a, b] = [top[i - 1], top[i]]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); };
  const poly = (d, dir) => facing(out, 'wall', [[A, -1], ...top, [D, -1]].map(([u, y]) => [u, y, Z + d]), [0, 0, dir], WHITE);
  if (detail < 2) {
    poly(0, 1);
    if (detail === 1) pane(out, 'glass', F, arch(3.2, 0.95, 0, 0.9, 3), 0.14, DOOR);
    deck(out, 'trim', [B, NS, C, Z], LAND, STEP);
    for (const [a, b] of [[A, B], [C, D]]) {
      const [ya, yb] = a === A ? [0, LAND] : [LAND, 0];
      facing(out, 'trim', [[a, ya, 6.4], [b, yb, 6.4], [b, yb, Z], [a, ya, Z]], [0, 1, 0], STEP);
    }
    return;
  }
  const door = arch(3.2, 0.95, -1, 0.75, detail === 3 ? 10 : 5);
  const [L, H] = [1.6, 4.8];
  pierced(out, 'wall', F, [L, H], [-1, 2.75], door, 0, WHITE);
  reveal(out, 'wall', F, door, door, 0, -0.5, SHADE);
  pane(out, 'glass', F, door, -0.4, DOOR);
  for (const p of [[[A, -1], [A, top[0][1]], ...top.slice(1, 3), [B, 3.35], [L, 3.35], [L, -1]], [[H, -1], [H, 3.35], [C, 3.35], ...top.slice(5, 8), [D, -1]], [[L, 2.75], [L, 3.35], [H, 3.35], [H, 2.75]]]) {
    const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
    for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; if (Math.hypot(p[i][0] - q[0], p[i][1] - q[1]) > 1e-3) facing(out, 'wall', [F.P(...p[i], 0), F.P(...q, 0), F.P(c[0], c[1], 0)], [0, 0, 1], WHITE); }
  }
  poly(-0.45, -1);
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]];
    facing(out, 'trim', [[a[0], a[1] + 0.12, Z - 0.6], [b[0], b[1] + 0.12, Z - 0.6], [b[0], b[1] + 0.12, Z + 0.15], [a[0], a[1] + 0.12, Z + 0.15]], [0, 1, 0], PALE);
    for (const [d, s] of [[0.15, 1], [-0.6, -1]]) facing(out, 'trim', [[a[0], a[1] - 0.12, Z + d], [b[0], b[1] - 0.12, Z + d], [b[0], b[1] + 0.12, Z + d], [a[0], a[1] + 0.12, Z + d]], [0, 0, s], PALE);
    facing(out, 'trim', [[a[0], a[1] - 0.12, Z], [b[0], b[1] - 0.12, Z], [b[0], b[1] - 0.12, Z + 0.15], [a[0], a[1] - 0.12, Z + 0.15]], [0, -1, 0], SHADE);
  }
  for (const [x, s] of [[A, -1], [D, 1]]) box(out, 'wall', [x - 0.3, -1, Z - 0.7], [x + 0.3, 1.35, Z + 0.2], WHITE);
  // Notice boards and tablets.
  for (const u of [0.7, 5.75]) { flat(out, 'trim', F, u - 0.55, u + 0.55, 0.3, 1.95, 0.06, SHADE); flat(out, 'glass', F, u - 0.45, u + 0.45, 0.55, 1.75, 0.12, DOOR); }
  flat(out, 'trim', F, 2.6, 3.8, 2.5, 2.95, 0.1, SHADE);
  for (const u of [-1.6, 8.1]) flat(out, 'glass', F, u - 0.3, u + 0.3, 1.1, 1.5, 0.08, DOOR);
  // Landing, the two flights and the wall that guards them at the back.
  deck(out, 'trim', [B, NS, C, Z - 0.45], LAND, STEP);
  const n = detail === 3 ? 14 : 7;
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? B : C,
      run = 4.1 / n;
    for (let i = 0; i < n; i++) {
      const y = LAND - (LAND / n) * (i + 1),
        [a, b] = [x0 + s * run * i, x0 + s * run * (i + 1)];
      facing(out, 'trim', [[a, y, 6.6], [b, y, 6.6], [b, y, Z - 0.45], [a, y, Z - 0.45]], [0, 1, 0], STEP);
      facing(out, 'trim', [[a, y, 6.6], [a, y + LAND / n, 6.6], [a, y + LAND / n, Z - 0.45], [a, y, Z - 0.45]], [s, 0, 0], SHADE);
    }
    const [p, q] = [[x0 + s * 0.2, LAND + 0.9], [x0 + s * 4.1, 0.95]];
    for (const [z, d] of [[6.6, 1], [6.2, -1]]) facing(out, 'wall', [[x0, -1, z], [x0, p[1], z], [p[0], p[1], z], [q[0], q[1], z], [q[0], -1, z]], [0, 0, d], WHITE);
    facing(out, 'trim', [[p[0], p[1], 6.2], [q[0], q[1], 6.2], [q[0], q[1], 6.6], [p[0], p[1], 6.6]], [0, 1, 0], PALE);
    facing(out, 'wall', [[x0, LAND, NS], [x0, LAND + 0.9, NS], [x0, LAND + 0.9, 6.6], [x0, LAND, 6.6]], [-s, 0, 0], WHITE);
    facing(out, 'wall', [[x0 + s * 0.2, -1, NS], [x0 + s * 0.2, LAND + 0.9, NS], [x0 + s * 0.2, LAND + 0.9, 6.6], [x0 + s * 0.2, -1, 6.6]], [s, 0, 0], WHITE);
    facing(out, 'trim', [[x0, LAND + 0.9, NS], [x0 + s * 0.2, LAND + 0.9, NS], [x0 + s * 0.2, LAND + 0.9, 6.6], [x0, LAND + 0.9, 6.6]], [0, 1, 0], PALE);
    facing(out, 'wall', [[q[0], -1, 6.2], [q[0], q[1], 6.2], [q[0], q[1], 6.6], [q[0], -1, 6.6]], [s, 0, 0], WHITE);
  }
  for (const u of [A, 0.6, 5.9, D]) { const y = u === A || u === D ? 1.35 : 3.45; lathe(out, 'trim', [u, Z - 0.2], [[y, 0.2, 0.2], [y + 0.55, 0.06, 0.06], [y + 1.25, 0.05, 0.05], [y + 1.27, 0.2, 0.2], [y + 1.5, 0.18, 0.18]], detail === 3 ? 8 : 4, u === A || u === D ? SHADE : PALE); }
}

function build(out, detail) {
  nave(out, detail);
  tower(out, detail);
  porch(out, detail);
  // The lift and stair block on the east side.
  if (detail > 0) box(out, 'wall', [11.6, -1.2, -0.75], [18.1, 4.6, 2.85], WHITE);
  if (detail > 1) { box(out, 'trim', [13.4, 4.6, -0.95], [18.3, 4.85, 3.05], PALE, true); const f = front('z', 2.85, 1, 13, 18); flat(out, 'glass', f.F, 15, 16.1, 0.1, 2.3, 0.07, DOOR); }
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['trim', 'glass', 'roof', 'wall'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
