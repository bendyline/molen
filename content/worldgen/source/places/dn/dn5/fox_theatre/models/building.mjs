/**
 * The Fox Theatre, 660 Peachtree Street, Atlanta: the Shriners' "Yaarab Temple" and movie palace of
 * 1927-1929 (Mayre, Alger and Vinour). Cream and buff brick in level bands; on Ponce de Leon Avenue the
 * temple's entrance between two square towers with copper domes, under a large onion dome in a lattice of
 * brown and turquoise; a stair wall that steps down along the auditorium to a corner tower with a minaret;
 * low shop fronts round the corner to Peachtree Street, where the theatre's marquee and upright sign hang
 * before a crenellated gate with two small minarets.
 *
 * Frame (footprint.json): +Z looks to Ponce de Leon Avenue (south), +X to Peachtree Street (east); the
 * onion dome stands over the origin. Y = 0 is 311.6 m, the pavement at the dome; the avenue falls to the
 * west, where the walls go on down. The house is square to the frame and only the avenue front runs askew,
 * so its three parts have facades of their own (AVENUE_WEST, TEMPLE, SHOPS). Plan from the map; heights
 * from photographs, scaled by the mapped widths. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const CREAM = rgb('d8cbaa'),
  BUFF = rgb('b49e78'),
  MEAN = rgb('c7b692'),
  STONE = rgb('cbc2b1'),
  SHADE = rgb('8d8272'),
  LACE = rgb('b3a89b'),
  PANEL = rgb('9a8f86'),
  TILE = rgb('a99a94'),
  RING = rgb('e3d3ab');
const WHITE = rgb('d9d7cf'),
  TAR = rgb('5b5b5e'),
  SLATE = rgb('56575c');
const TURQUOISE = rgb('a3d3ca'),
  BROWN = rgb('87695b'),
  COPPER = rgb('8fbca8'),
  RED = rgb('982a37'),
  BULB = rgb('efe4c6'),
  WOOD = rgb('523729'),
  BRONZE = rgb('a27b43'),
  IRON = rgb('2c2b2d');
const GLASS = rgb('465053'),
  DARK = rgb('24211f'),
  SCREEN = rgb('1f2430');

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

// ------------------------------------------------------------------------------ brickwork

const COURSE = 0.6;
/**
 * A wall in level bands of cream and buff, u0..u1 and y0..y1 at depth d, round rectangular `holes`
 * [ua, ub, ya, yb]. `cut(y)` may give a band its own start instead of u0 (the stair wall). Bands are twice
 * as deep farther off, the backs left plain, and one plain colour in the skyline.
 */
function banded(out, detail, F, u0, u1, y0, y1, { holes = [], d = 0, cut } = {}) {
  const back = F.normal[0] < -0.9 || F.normal[1] < -0.9;
  if (!cut && (detail === 0 || (detail === 1 && back))) {
    flat(out, 'brick', F, u0, u1, y0, y1, d, MEAN);
    return;
  }
  const h = detail === 1 ? COURSE * 2 : COURSE;
  const at = new Set([y0, y1]);
  for (let i = Math.ceil(y0 / h - 0.01); i * h < y1 - 0.01; i++) if (i * h > y0 + 0.01) at.add(+(i * h).toFixed(4));
  for (const [, , a, b] of holes) for (const y of [a, b]) if (y > y0 && y < y1) at.add(y);
  const ys = [...at].sort((a, b) => a - b);
  for (let i = 0; i + 1 < ys.length; i++) {
    const [a, b] = [ys[i], ys[i + 1]];
    if (b - a < 1e-3) continue;
    const m = (a + b) / 2,
      color = Math.abs(Math.floor(m / h + 1e-6)) % 2 ? BUFF : CREAM;
    let u = cut ? Math.max(u0, cut(m)) : u0;
    for (const [p, q] of holes.filter((o) => o[2] < m && o[3] > m).sort((o, k) => o[0] - k[0])) {
      if (p > u + 1e-3) flat(out, 'brick', F, u, p, a, b, d, color);
      u = Math.max(u, q);
    }
    if (u1 > u + 1e-3) flat(out, 'brick', F, u, u1, a, b, d, color);
  }
}

/** The four walls of a block in bands, with a parapet; `skip` leaves sides out: 's', 'e', 'n', 'w'. */
function block(out, detail, [x0, z0, x1, z1], y0, y1, { skip = '', roofY = y1 - 0.7, roofColor = WHITE, cope = true } = {}) {
  const sides = { s: front('z', z1, 1, x0, x1), e: front('x', x1, 1, z0, z1), n: front('z', z0, -1, x0, x1), w: front('x', x0, -1, z0, z1) };
  for (const [k, { F, u0, u1 }] of Object.entries(sides)) if (!skip.includes(k)) banded(out, detail, F, u0, u1, y0, y1);
  if (detail === 0 || !cope) {
    deck(out, 'roof', [x0, z0, x1, z1], y1, roofColor);
    return;
  }
  const t = 0.45;
  for (const { F, u0, u1 } of Object.values(sides)) {
    quad4(out, 'trim', F.P(u0, y1, 0), F.P(u1, y1, 0), F.P(u1 - t, y1, -t), F.P(u0 + t, y1, -t), STONE);
    quad4(out, 'brick', F.P(u1 - t, roofY, -t), F.P(u0 + t, roofY, -t), F.P(u0 + t, y1, -t), F.P(u1 - t, y1, -t), MEAN);
  }
  deck(out, 'roof', [x0 + t, z0 + t, x1 - t, z1 - t], roofY, roofColor);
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

/** A face on a facade given as [u, y] points at depth d, turned outward. */
const plate = (out, slot, F, points, d, color) =>
  facing(out, slot, points.map(([u, y]) => F.P(u, y, d)), [F.normal[0], 0, F.normal[1]], color);

/** A panel ua..ub, low..Y with one horseshoe opening: legs of half width `half` up to `cap`, then a round of radius r. */
function horseshoe(out, slot, F, [ua, ub], [low, Y], u, half, cap, r, d, back, steps, color, inside = DARK) {
  const cy = cap + Math.sqrt(r * r - half * half),
    a0 = -Math.acos(half / r);
  const round = Array.from({ length: steps + 1 }, (_, i) => a0 + ((Math.PI / 2 - a0) * i) / steps),
    at = (s, a) => [u + s * r * Math.cos(a), cy + r * Math.sin(a)];
  for (const s of [-1, 1]) {
    const edge = s < 0 ? ua : ub,
      corner = [edge, Y];
    plate(out, slot, F, [[edge, low], [u + s * half, low], [u + s * half, cap]], d, color);
    plate(out, slot, F, [[edge, low], [u + s * half, cap], corner], d, color);
    for (let i = 0; i < steps; i++) plate(out, slot, F, [corner, at(s, round[i]), at(s, round[i + 1])], d, color);
    plate(out, slot, F, [corner, [u, cy + r], [u, Y]], d, color);
  }
  const outline = [[u - half, low], ...round.map((a) => at(-1, a)), ...round.slice(0, -1).reverse().map((a) => at(1, a)), [u + half, low]];
  reveal(out, slot, F, outline, outline, d, back, SHADE);
  flat(out, 'glass', F, u - r, u + r, low, cy + r, back + 0.01, inside);
}

/** A wall opening under a pointed or round head: spandrels, a proud ring, reveal and dark. */
function archway(out, detail, F, o, { d = 0, depth = 0.8, ring = 0.35, color = CREAM, inside = DARK } = {}) {
  const us = o.map((p) => p[0]),
    ys = o.map((p) => p[1]),
    m = (us[0] + us.at(-1)) / 2,
    top = Math.max(...ys);
  if (detail < 3) {
    pane(out, 'glass', F, o, d + 0.1, inside);
    return;
  }
  pierced(out, 'brick', F, [us[0], us.at(-1)], [ys[0], top + 0.05], o, d, color);
  reveal(out, 'brick', F, o, o, d, d - depth, SHADE);
  pane(out, 'glass', F, o, d - depth, inside);
  if (ring) {
    const spring = o[1][1];
    const b = o.map(([u, y]) => [u + Math.sign(u - m) * ring, y > spring + 0.01 ? y + (ring * (y - spring)) / (top - spring) : y]);
    band(out, 'brick', F, o, b, d + 0.07, color, true);
  }
}
const rectOf = (o) => [o[0][0], o.at(-1)[0], o[0][1], Math.max(...o.map((p) => p[1])) + 0.05];

/** A row of rounded crest tiles on a wall top. */
function crest(out, detail, F, u0, u1, y, h, pitch, d0, d1, color = CREAM) {
  if (detail < 3) {
    if (detail) fbox(out, 'brick', F, u0, u1, y, y + h * 0.55, d0, d1, color);
    return;
  }
  const n = Math.max(1, Math.round((u1 - u0) / pitch)),
    w = (u1 - u0) / n;
  const shape = h > 0.7 ? [[0, 0], [0, 0.18], [0.2, 0.42], [0.3, 0.86], [0.5, 1], [0.7, 0.86], [0.8, 0.42], [1, 0.18], [1, 0]] : [[0, 0], [0, 0.25], [0.3, 0.85], [0.7, 0.85], [1, 0.25], [1, 0]];
  for (let i = 0; i < n; i++) {
    const o = shape.map(([a, b]) => [u0 + w * (i + a), y + h * b]);
    fan(out, 'brick', o.slice().reverse().map(([u, v]) => F.P(u, v, d1)), color);
    fan(out, 'brick', o.map(([u, v]) => F.P(u, v, d0)), color);
    for (let j = 1; j + 2 < o.length; j++) quad4(out, 'trim', F.P(...o[j], d1), F.P(...o[j + 1], d1), F.P(...o[j + 1], d0), F.P(...o[j], d0), STONE);
  }
}

/** A corbel table: a projecting course on tapering brackets. */
function table(out, detail, F, u0, u1, y, Y, d, pitch = 1.1) {
  if (detail === 0) return;
  if (detail < 3) {
    flat(out, 'trim', F, u0, u1, y, Y, 0.14, detail === 2 ? SHADE : LACE);
    if (detail === 2) fbox(out, 'trim', F, u0, u1, Y, Y + 0.3, 0, d, STONE, { bottom: true });
    return;
  }
  fbox(out, 'trim', F, u0, u1, Y, Y + 0.3, 0, d, STONE, { bottom: true });
  flat(out, 'brick', F, u0, u1, y, Y, 0.05, SHADE);
  const n = Math.max(1, Math.round((u1 - u0) / pitch)),
    w = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) {
    const u = Math.min(u1 - 0.17, Math.max(u0 + 0.17, u0 + w * i));
    const [a, b] = [u - 0.17, u + 0.17];
    quad4(out, 'trim', F.P(a, y, 0.05), F.P(b, y, 0.05), F.P(b, Y, d - 0.05), F.P(a, Y, d - 0.05), STONE);
    tri(out, 'trim', F.P(a, y, 0.05), F.P(a, Y, d - 0.05), F.P(a, Y, 0.05), STONE);
    tri(out, 'trim', F.P(b, y, 0.05), F.P(b, Y, 0.05), F.P(b, Y, d - 0.05), STONE);
  }
}

/** Narrow slits with a pointed stone head, lying on the wall. */
function slits(out, detail, F, us, y, Y) {
  if (detail < 2) return;
  for (const u of us) {
    if (detail === 3) pane(out, 'trim', F, lancet(u, 0.32, Y - 0.75, Y - 0.3, Y + 0.25, 3), 0.06, STONE);
    pane(out, 'glass', F, lancet(u, 0.16, y, Y - 0.4, Y, detail === 3 ? 3 : 1), 0.12, DARK);
  }
}
/** A flat stroke on a facade. */
function stroke(out, slot, F, a, b, w, d, color = SHADE) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [nu, ny] = [(-(b[1] - a[1]) / L) * w * 0.5, ((b[0] - a[0]) / L) * w * 0.5];
  plate(out, slot, F, [[a[0] - nu, a[1] - ny], [b[0] - nu, b[1] - ny], [b[0] + nu, b[1] + ny], [a[0] + nu, a[1] + ny]], d, color);
}
/** A facade starting at (u, d) of another one, turned a quarter to the right (`turn` 1), about (2) or left (3). */
function turned(F, u, d, turn = 0) {
  const [x, , z] = F.P(u, 0, d);
  let [a, b] = F.along;
  for (let i = 0; i < turn; i++) [a, b] = [b, -a];
  return facade([x, z], [a, b]);
}

// ------------------------------------------------------------------------------ Ponce de Leon Avenue
/** Facades of the avenue front: u is x but for the slight skew. */
const AVENUE_WEST = facade([0, 5.95], [1, -0.036]), // the stair wall, x -49.4 to -10.6
  TEMPLE = facade([0, 5.68], [1, -0.085]),
  SHOPS = facade([11.9, 4.4], [1, -0.071]); // u from the temple's corner to Peachtree Street
const AXIS = 0.8;

/** A tower of the temple front with its shouldered top and copper dome. */
function templeTower(out, detail, u0, u1, door) {
  const F = TEMPLE,
    m = (u0 + u1) / 2,
    long = 11;
  const doorway = lancet(m, 1.2, -2, 3.5, 5.55, detail === 3 ? 6 : 3),
    twin = [m - 1.25, m + 1.25, 8.4, 11.5];
  const [right, back, left] = [turned(F, u1, 0, 1), turned(F, u1, -long, 2), turned(F, u0, -long, 3)];
  banded(out, detail, F, u0, u1, -2, detail ? 15.6 : 17.4, { holes: detail === 3 ? [rectOf(doorway), twin] : [] });
  if (detail) for (const [y, Y, color, d] of [[15.6, 16.2, CREAM, 0.08], [16.2, 16.9, MEAN, 0], [16.9, 17.4, CREAM, 0.08]]) flat(out, 'brick', F, u0, u1, y, Y, d, color);
  banded(out, detail, right, 0, long, -2, 17.4);
  banded(out, detail, left, 0, long, 2, 17.4);
  flat(out, 'brick', back, 0, u1 - u0, 12, 17.4, 0, MEAN);
  // The shoulders and the dome.
  const deep = 6.6;
  const loop = (inset, y) => [F.P(u0 + inset, y, -inset), F.P(u1 - inset, y, -inset), F.P(u1 - inset, y, -deep + inset), F.P(u0 + inset, y, -deep + inset)];
  const loops = detail > 1 ? [loop(0, 17.4), loop(0.45, 18), loop(1.1, 18.35)] : [loop(0, 17.4), loop(1.1, 18.35)];
  for (let i = 0; i + 1 < loops.length; i++) for (let j = 0; j < 4; j++) quad4(out, 'brick', loops[i][j], loops[i][(j + 1) % 4], loops[i + 1][(j + 1) % 4], loops[i + 1][j], j % 2 ? CREAM : rgb('d3c197'));
  quad4(out, 'roof', ...loops.at(-1), WHITE);
  quad4(out, 'roof', F.P(u0, 17.4, -deep), F.P(u1, 17.4, -deep), F.P(u1, 17.4, -long), F.P(u0, 17.4, -long), WHITE);
  const [cx, , cz] = F.P(m, 0, -deep / 2);
  const n = pick(detail, 6, 10, 16, 28),
    dome = detail > 1 ? [[18.3, 2.72], [18.75, 2.62], [19.4, 2.25], [19.95, 1.7], [20.35, 1], [20.55, 0]] : [[18.3, 2.7], [19.6, 2.1], [20.55, 0]];
  lathe(out, 'paint', [cx, cz], dome.map(([y, r]) => [y, r, r]), n, COPPER, { capTop: false });
  if (detail === 3) for (let i = 1; i < 6; i++) {
    const y = 18.3 + i * 0.36,
      r = 2.72 * Math.sqrt(1 - ((y - 18.2) / 2.4) ** 2);
    lathe(out, 'paint', [cx, cz], [[y, r + 0.05, r + 0.05], [y + 0.07, r + 0.02, r + 0.02]], n, rgb('74a18f'), { capTop: false });
  }
  if (detail === 0) return;
  // The door, the pair of horseshoe windows, the slits.
  archway(out, detail, F, doorway, { depth: 1.4, inside: IRON });
  if (detail === 3) {
    band(out, 'brick', F, [[m - 1.95, 2.8], [m - 1.95, 6.05], [m + 1.95, 6.05], [m + 1.95, 2.8]], [[m - 2.2, 2.8], [m - 2.2, 6.3], [m + 2.2, 6.3], [m + 2.2, 2.8]], 0.1, CREAM, true);
    if (door === 'gate') {
      for (let i = -4; i <= 4; i++) flat(out, 'glass', F, m + i * 0.26 - 0.035, m + i * 0.26 + 0.035, 0.1, 4.6 - Math.abs(i) * 0.33, -0.5, rgb('6b6660'));
      for (const y of [1.2, 3.1]) flat(out, 'glass', F, m - 1.15, m + 1.15, y, y + 0.08, -0.48, rgb('6b6660'));
    }
    for (const s of [-1, 1]) horseshoe(out, 'trim', F, s < 0 ? [m - 1.25, m] : [m, m + 1.25], [8.4, 11.5], m + s * 0.6, 0.42, 10.1, 0.5, -0.12, -0.45, 6, STONE, GLASS);
    for (const s of [-1, 0, 1]) {
      const [x, , z] = F.P(m + s * 1.12, 0, -0.04);
      lathe(out, 'trim', [x, z], [[8.45, 0.14, 0.14], [9.85, 0.12, 0.12], [10.1, 0.2, 0.2]], 6, STONE, { capTop: false });
    }
    fbox(out, 'trim', F, m - 1.4, m + 1.4, 8.2, 8.4, -0.2, 0.22, STONE, { bottom: true });
    band(out, 'trim', F, [[m - 1.25, 8.4], [m - 1.25, 11.5], [m + 1.25, 11.5], [m + 1.25, 8.4]], [[m - 1.42, 8.4], [m - 1.42, 11.68], [m + 1.42, 11.68], [m + 1.42, 8.4]], 0.07, CREAM, true);
    for (const s of [-1, 1]) for (const k of [-0.31, 0.31]) for (const t of [-1, 1]) stroke(out, 'brick', F, [m + s * 2.35 + k - t * 0.24, 16.32], [m + s * 2.35 + k + t * 0.24, 16.78], 0.1, 0.07);
  } else {
    flat(out, 'trim', F, m - 1.4, m + 1.4, 8.3, 11.6, 0.1, STONE);
    for (const s of [-1, 1]) pane(out, 'glass', F, lancet(m + s * 0.58, 0.44, 8.5, 10.4, 11.1, 1), 0.2, GLASS);
  }
  slits(out, detail, F, [m - 1.3, m, m + 1.3], 12.9, 14.9);
  // Battered feet at the corners.
  if (detail > 1) for (const [a, b] of [[u0 - 0.05, u0 + 1.35], [u1 - 1.35, u1 + 0.05]]) {
    fbox(out, 'brick', F, a, b, -2, 2.1, 0, 0.3, CREAM);
    facing(out, 'trim', [F.P(a, 2.1, 0.3), F.P(b, 2.1, 0.3), F.P(b, 2.75, 0.02), F.P(a, 2.75, 0.02)], [0, 1, 1], STONE);
  }
}

/** Everything between the towers: steps, the stone screen with its balcony, the great arch, the crested wall. */
function temple(out, detail) {
  const [W, E] = [-4.1, 5.8],
    [L, R] = [AXIS - 3.5, AXIS + 3.5];
  templeTower(out, detail, -10.6, W, 'open');
  templeTower(out, detail, E, 11.9, 'gate');
  const F = turned(TEMPLE, 0, -0.35);
  if (detail === 0) {
    flat(out, 'brick', F, W, E, -2, 16.9, 0, MEAN);
    quad4(out, 'brick', F.P(W, 16.9, 0), F.P(E, 16.9, 0), F.P(E, 16.9, -10.6), F.P(W, 16.9, -10.6), MEAN);
    return;
  }
  const great = lancet(AXIS, 3.5, -1, 8.6, 12.4, detail === 3 ? 10 : 4);
  if (detail === 3) {
    // The wall round the great arch: jambs, a framed panel of tile, the ring.
    banded(out, detail, F, W, L, -2, 8.6);
    banded(out, detail, F, R, E, -2, 8.6);
    pierced(out, 'trim', F, [L, R], [8.6, 13.7], [[L, 8.6], ...great.slice(1, -1), [R, 8.6]], 0, TILE);
    for (const [a, b] of [[W, L], [R, E]]) flat(out, 'trim', F, a, b, 8.6, 13.7, 0, TILE);
    flat(out, 'brick', F, W, E, 13.7, 15, 0, CREAM);
    band(out, 'brick', F, [[W + 0.75, 7.2], [W + 0.75, 13.7], [E - 0.75, 13.7], [E - 0.75, 7.2]], [[W + 0.05, 7.2], [W + 0.05, 14.35], [E - 0.05, 14.35], [E - 0.05, 7.2]], 0.16, CREAM, true);
    const inner = [[L, 6.6], ...great.slice(1, -1), [R, 6.6]],
      wide = inner.map(([u, y]) => [u + Math.sign(u - AXIS) * 0.85, y > 8.61 ? y + (0.85 * (y - 8.6)) / 3.8 : y]);
    band(out, 'brick', F, inner, wide, 0.24, RING, true);
    for (const s of [-1, 1]) fbox(out, 'trim', F, AXIS + s * 3.95 - 0.45, AXIS + s * 3.95 + 0.45, 6, 6.6, 0, 0.32, STONE, { bottom: true });
    const deep = -1.7,
      jamb = [[L, 0], ...great.slice(1, -1), [R, 0]];
    reveal(out, 'brick', F, jamb, jamb, 0, deep, rgb('b8a78a'));
    // The stone screen: three arches on clustered columns, panels, the balcony, three windows.
    const S = turned(F, 0, deep),
      main = [[AXIS - 1.5, 4.6], ...lancet(AXIS, 1.5, 1, 5, 7.1, 7).slice(1, -1), [AXIS + 1.5, 4.6]];
    pierced(out, 'trim', S, [AXIS - 1.95, AXIS + 1.95], [4.6, 7.6], main, 0, LACE);
    band(out, 'trim', S, main, main.map(([u, y]) => [u + Math.sign(u - AXIS) * 0.24, y > 5.01 ? y + 0.2 : y]), 0.09, STONE, true);
    flat(out, 'glass', S, L, R, 1, 7.4, -1.6, DARK);
    for (const s of [-1, 1]) {
      horseshoe(out, 'trim', S, s < 0 ? [L, AXIS - 1.95] : [AXIS + 1.95, R], [4.4, 7.6], AXIS + s * 2.72, 0.55, 4.6, 0.68, 0, -0.5, 6, LACE);
      flat(out, 'trim', S, AXIS + s * 2.72 - 0.62, AXIS + s * 2.72 + 0.62, 6.35, 7.3, 0.05, PANEL);
      for (const [k, z] of [[1.72, 0.1], [2.12, 0.1], [1.72, -0.35], [3.34, 0]]) {
        const [x, , c] = S.P(AXIS + s * k, 0, z - 0.1);
        column(out, 'trim', x, c, 1.2, 4.6, 0.16, 8, STONE);
      }
      fbox(out, 'trim', S, AXIS + s * 1.92 - 0.45, AXIS + s * 1.92 + 0.45, 0.9, 1.25, -0.6, 0.35, STONE);
      fbox(out, 'trim', S, AXIS + s * 1.92 - 0.42, AXIS + s * 1.92 + 0.42, 4.3, 4.62, -0.6, 0.28, STONE, { bottom: true });
    }
    flat(out, 'trim', S, L, R, 7.6, 12.4, 0, LACE);
    const [a, b] = [AXIS - 2.6, AXIS + 2.6];
    table(out, detail, S, a, b, 7.4, 7.9, 1, 0.65);
    fbox(out, 'trim', S, a, b, 8.2, 8.3, 0.75, 1, STONE, { bottom: true });
    fbox(out, 'trim', S, a, b, 9.05, 9.2, 0.75, 1, STONE, { bottom: true });
    for (let i = 0; i <= 14; i++) flat(out, 'trim', S, a + ((b - a - 0.16) * i) / 14, a + ((b - a - 0.16) * i) / 14 + 0.16, 8.3, 9.05, i % 7 ? 0.88 : 1.02, STONE);
    band(out, 'trim', S, lancet(AXIS, 2.2, 8.3, 9.6, 12, 6), lancet(AXIS, 2.45, 8.3, 9.6, 12.25, 6), 0.12, STONE, true);
    for (const [c, h, top, w] of [[AXIS, 0.72, 11.2, 0.2], [AXIS - 1.45, 0.4, 10.5, 0.15], [AXIS + 1.45, 0.4, 10.5, 0.15]]) {
      const o = lancet(c, h, 8.3, 9.9, top, 5);
      pane(out, 'glass', S, o, 0.07, GLASS);
      band(out, 'trim', S, o, lancet(c, h + w, 8.3, 9.9, top + w * 1.2, 5), 0.16, STONE, true);
    }
    for (const s of [-1, 1]) flat(out, 'trim', S, AXIS + s * 2.95 - 0.42, AXIS + s * 2.95 + 0.42, 8.2, 9.9, 0.05, PANEL);
    stairs(out, 'trim', F, L, R, 1, -0.02, -1.7, 0.6, 6, STONE, -2);
    for (const s of [-1, 1]) facing(out, 'trim', [F.P(AXIS + s * 3.5, -2, 0), F.P(AXIS + s * 3.5, -2, 0.6), F.P(AXIS + s * 3.5, 0.15, 0.6), F.P(AXIS + s * 3.5, 0.3, 0)], [s, 0, 0], STONE);
    quad4(out, 'trim', F.P(L, 1, -1.7), F.P(R, 1, -1.7), F.P(R, 1, -3.3), F.P(L, 1, -3.3), STONE);
  } else {
    banded(out, detail, F, W, E, -2, 7.2);
    flat(out, 'brick', F, W, E, 7.2, 15, 0, CREAM);
    flat(out, 'trim', F, W + 0.7, E - 0.7, 7.2, 13.8, 0.12, TILE);
    pane(out, 'brick', F, lancet(AXIS, 4.1, 5.8, 8.6, 13.1, 4), 0.22, RING);
    pane(out, 'trim', F, great.map(([u, y]) => [u, Math.max(y, 0)]), 0.32, LACE);
    pane(out, 'glass', F, lancet(AXIS, 1.5, 0.6, 5, 7.1, 3), 0.42, DARK);
    for (const s of [-1, 1]) pane(out, 'glass', F, lancet(AXIS + s * 2.7, 0.62, 0.6, 4.7, 5.7, 2), 0.42, DARK);
    pane(out, 'glass', F, lancet(AXIS, 0.72, 8.6, 9.9, 11.2, 2), 0.42, GLASS);
    if (detail === 2) {
      fbox(out, 'trim', F, AXIS - 2.6, AXIS + 2.6, 7.7, 9, 0, 0.75, STONE, { bottom: true });
      for (const s of [-1, 1]) {
        for (const k of [1.72, 2.1]) flat(out, 'trim', F, AXIS + s * k - 0.15, AXIS + s * k + 0.15, 0.6, 4.6, 0.52, STONE);
        pane(out, 'glass', F, lancet(AXIS + s * 1.45, 0.4, 8.6, 9.9, 10.5, 2), 0.42, GLASS);
      }
      stairs(out, 'trim', F, L, R, 0.6, -0.02, 0.32, 1, 3, STONE, -2);
    }
  }
  // The crested wall over it.
  table(out, detail, F, W, E, 14.6, 15.2, 0.55, 0.62);
  flat(out, 'brick', F, W, E, 15, 16.1, 0.02, CREAM);
  crest(out, detail, F, W, E, 16.1, 0.95, 1.42, -0.35, 0.02);
  if (detail === 3) for (let i = 0; i < 7; i++) flat(out, 'glass', F, W + 1.414 * (i + 0.5) - 0.05, W + 1.414 * (i + 0.5) + 0.05, 15.6, 16.6, 0.08, DARK);
  quad4(out, 'roof', F.P(W, 16.1, 0), F.P(E, 16.1, 0), F.P(E, 16.1, -10.6), F.P(W, 16.1, -10.6), TAR);
}

/** The onion dome: a lattice of brown ribs with a turquoise star in every mesh. */
const ONION = [[18, 4.55], [18.5, 4.86], [19.3, 5.08], [20.3, 5.16], [21.2, 5.0], [22.2, 4.52], [23.2, 3.72], [24.1, 2.78], [24.9, 1.88], [25.6, 1.1], [26.1, 0.62], [26.7, 0.34]];
function onion(out, detail) {
  const C = [0.4, 0.1],
    P = ONION,
    n = pick(detail, 12, 16, 24, 32);
  lathe(out, 'brick', C, detail > 1 ? [[15.6, 4.75, 4.75], [17.1, 4.75, 4.75], [17.15, 4.6, 4.6], [18, 4.6, 4.6], [18.05, 4.75, 4.75], [18.2, 4.75, 4.75]] : [[15.6, 4.7, 4.7], [18.2, 4.7, 4.7]], n, BROWN, { capTop: false });
  if (detail < 2) {
    const q = detail ? P.filter((_, i) => i % 2 === 1 || i === 0) : [P[0], P[3], P[6], P[9], P[11]];
    lathe(out, 'paint', C, q.map(([y, r]) => [y, r, r]), n, detail ? rgb('9fb9ae') : rgb('9aaba1'), { capTop: false });
  } else {
    // Rows of nodes at equal angles, spaced along the profile in step with its radius.
    const at = (t) => {
      const i = Math.min(P.length - 2, Math.floor(t)),
        k = t - i;
      return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k];
    };
    const meshes = 16,
      rows = [at(0)];
    let gone = 0;
    for (let t = 0; t < P.length - 1.02; t += 0.01) {
      const [a, b] = [at(t), at(t + 0.01)];
      gone += Math.hypot(b[0] - a[0], b[1] - a[1]) / a[1];
      if (gone >= 0.272) {
        rows.push(b);
        gone = 0;
      }
    }
    const node = (j, i) => {
      const [y, r] = rows[j],
        a = ((i + (j % 2) / 2) / meshes) * 2 * Math.PI;
      return [C[0] + r * Math.cos(a), y, C[1] + r * Math.sin(a)];
    };
    const mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
    const mesh = (o) => {
      const c = [0, 1, 2].map((i) => (o[0][i] + o[1][i] + o[2][i] + o[3][i]) / 4),
        away = [c[0] - C[0], 0.25, c[2] - C[1]],
        L = Math.hypot(...away),
        up = (p, h) => p.map((v, i) => v + (away[i] / L) * h);
      facing(out, 'paint', [o[0], o[1], o[2]], away, BROWN);
      facing(out, 'paint', [o[0], o[2], o[3]], away, BROWN);
      const star = [];
      o.forEach((p, i) => {
        star.push(up(mix(c, p, 0.88), 0.1));
        if (detail === 3) star.push(up(mix(c, mix(p, o[(i + 1) % 4], 0.5), 0.58), 0.13));
      });
      for (let i = 0; i < star.length; i++) facing(out, 'paint', [up(c, 0.16), star[i], star[(i + 1) % star.length]], away, TURQUOISE);
    };
    for (let j = 0; j + 2 < rows.length; j++)
      for (let i = 0; i < meshes; i++) {
        const s = j % 2;
        mesh([node(j, i), node(j + 1, i + s), node(j + 2, i), node(j + 1, i - 1 + s)]);
      }
    for (let i = 0; i < meshes; i++) {
      const a = ((i + 0.5) / meshes) * 2 * Math.PI;
      facing(out, 'paint', [node(0, i), node(0, i + 1), node(1, i)], [Math.cos(a), 0, Math.sin(a)], TURQUOISE);
    }
    const [y, r] = rows.at(-2);
    lathe(out, 'paint', C, [[y - 0.03, r * 0.97, r * 0.97], ...P.filter((p) => p[0] > y + 0.05).map((p) => [p[0], p[1], p[1]])], 16, BROWN, { capTop: false });
  }
  if (detail === 0) {
    lathe(out, 'paint', C, [[26.6, 0.3, 0.3], [29.2, 0.05, 0.05]], 3, BROWN);
    return;
  }
  lathe(out, 'paint', C, detail === 3 ? [[26.6, 0.4, 0.4], [26.85, 0.42, 0.42], [27, 0.16, 0.16], [27.25, 0.3, 0.3], [27.5, 0.12, 0.12], [27.75, 0.24, 0.24], [28, 0.1, 0.1], [28.5, 0.07, 0.07]] : [[26.6, 0.36, 0.36], [28.5, 0.08, 0.08]], detail === 3 ? 8 : 4, BROWN);
  if (detail === 1) return;
  const m = detail === 3 ? 14 : 8,
    circle = (r, y) => Array.from({ length: m + 1 }, (_, i) => [r * Math.sin((2 * Math.PI * i) / m), y - r * Math.cos((2 * Math.PI * i) / m)]);
  for (const s of [1, -1]) band(out, 'paint', facade(C, [s, 0]), circle(0.34, 29.05), circle(0.5, 29), 0.04, rgb('c9bfb0'));
}

/** West of the temple the front is one long wall that climbs in steps along the auditorium: [from u, height]. */
const STEPS = [[-49.4, 0.6], [-46.7, 1.8], [-44.7, 3], [-42.7, 4.2], [-32.7, 6.6], [-29.7, 7.8], [-27.3, 9], [-25.7, 10.8], [-24.2, 11.4], [-16.2, 14.4], [-15.2, 15.6], [-13.6, 16.8]],
  FAR_STEPS = [[-49.4, 1.2], [-44.7, 3.6], [-32.7, 7.2], [-26.4, 10.8], [-16.2, 14.4], [-14, 16.8]];
function stairWall(out, detail) {
  const F = AVENUE_WEST,
    end = -10.4;
  if (detail === 0) {
    // One slope stands for the steps.
    plate(out, 'brick', F, [[-49.4, -6], [end, -6], [end, 16.8], [-49.4, 1]], 0, MEAN);
    quad4(out, 'brick', F.P(-49.4, 1, 0), F.P(end, 16.8, 0), F.P(end, 16.8, -4.5), F.P(-49.4, 1, -5), MEAN);
    return;
  }
  const steps = detail > 1 ? STEPS : FAR_STEPS,
    start = (y) => (steps.find(([, t]) => t > y) ?? [end])[0];
  const doors = [lancet(-21.2, 1.2, -1.6, 1.9, 3.5, 5), lancet(-15.4, 0.55, -1.4, 1.6, 2.5, 4), lancet(-28.6, 0.55, -2, 1.2, 2.1, 4), lancet(-43.4, 0.9, -2.6, 0.7, 2, 4)];
  banded(out, detail, F, -49.4, end, -6, 16.8, { cut: start, holes: detail === 3 ? doors.map(rectOf) : [] });
  steps.forEach(([u, y], i) => {
    const next = steps[i + 1]?.[0] ?? end,
      low = steps[i - 1]?.[1] ?? -6;
    quad4(out, 'trim', F.P(u, y, 0), F.P(next, y, 0), F.P(next, y, -5), F.P(u, y, -5), STONE);
    quad4(out, 'brick', F.P(u, low, -5), F.P(u, low, 0), F.P(u, y, 0), F.P(u, y, -5), MEAN);
    if (detail === 3) fbox(out, 'trim', F, u - 0.06, next, y - 0.14, y + 0.06, -0.5, 0.08, STONE, { bottom: true });
  });
  for (const o of doors) archway(out, detail, F, o, { depth: 0.7, ring: 0.28 });
  if (detail > 1) {
    // The tall triple window over the door, and three small ones farther down.
    const [m, y, Y] = [-20.6, 4, 9.5];
    fbox(out, 'trim', F, m - 1.75, m + 1.75, y, Y, 0, 0.08, STONE);
    for (const s of [-1, 0, 1]) {
      pane(out, 'glass', F, lancet(m + s * 1.08, 0.42, y + 1.5, Y - 1, Y - 0.3, detail === 3 ? 4 : 2), 0.15, GLASS);
      if (detail < 3) continue;
      flat(out, 'trim', F, m + s * 1.08 - 0.42, m + s * 1.08 + 0.42, y + 0.15, y + 1.3, 0.15, PANEL);
      pane(out, 'glass', F, lancet(-36 + s * 0.95, 0.32, -0.4, 1, 1.5, 3), 0.1, DARK);
    }
  }
  // Two balconies with patterned parapets where the stair turns.
  for (const [a, b, y0, y1] of [[-24.2, -16.2, 11.4, 13.4], [-38.7, -32.7, 4.2, 6]]) {
    if (detail === 1) {
      fbox(out, 'trim', F, a, b, y0, y1, -0.4, 0.5, STONE);
      continue;
    }
    fbox(out, 'trim', F, a, b, y0, y0 + 0.25, -0.3, 0.75, STONE, { bottom: true });
    fbox(out, 'brick', F, a, b, y0 + 0.25, y1 - 0.2, 0.4, 0.75, CREAM);
    fbox(out, 'trim', F, a - 0.05, b + 0.05, y1 - 0.2, y1, 0.35, 0.8, STONE, { bottom: true });
    for (const u of [a, b - 0.35]) fbox(out, 'brick', F, u, u + 0.35, y0 + 0.25, y1 - 0.2, -0.3, 0.4, CREAM);
    if (detail < 3) continue;
    const n = Math.round((b - a) / 1.45),
      w = (b - a) / n,
      h = (y1 - y0 - 0.45) / 2,
      v = y0 + 0.25 + h;
    for (let i = 0; i < n; i++) {
      const c = a + w * (i + 0.5);
      plate(out, 'brick', F, [[c - 0.5, v], [c - 0.28, v + h * 0.8], [c + 0.28, v + h * 0.8], [c + 0.5, v], [c + 0.28, v - h * 0.8], [c - 0.28, v - h * 0.8]], 0.81, BUFF);
      plate(out, 'brick', F, [[c - 0.25, v], [c, v + h * 0.42], [c + 0.25, v], [c, v - h * 0.42]], 0.87, CREAM);
      fbox(out, 'trim', F, c - 0.18, c + 0.18, y0 - 0.55, y0, 0, 0.5, STONE, { bottom: true });
    }
    for (const u of [a + 0.2, b - 0.2]) {
      const [x, , z] = F.P(u, 0, 0.57);
      lathe(out, 'trim', [x, z], [[y1, 0.12, 0.12], [y1 + 0.3, 0.3, 0.3], [y1 + 0.55, 0.26, 0.26], [y1 + 0.7, 0.1, 0.1]], 8, STONE);
    }
  }
}

// ------------------------------------------------------------------------------ the shop fronts
/** A shop window between brick piers: arched lights over a transom, big panes below. */
function shop(out, detail, F, u0, u1) {
  const [y, Y, bar] = [1, 5.6, 4.2];
  if (detail < 3) {
    flat(out, 'glass', F, u0, u1, y, Y, 0.12, GLASS);
    if (detail === 2) flat(out, 'paint', F, u0, u1, bar, bar + 0.25, 0.2, WOOD);
    return;
  }
  const o = [[u0, y], [u0, Y], [u1, Y], [u1, y]];
  reveal(out, 'brick', F, o, o, 0, -0.5, SHADE);
  flat(out, 'glass', F, u0, u1, y, Y, -0.5, GLASS);
  fbox(out, 'paint', F, u0, u1, bar, bar + 0.22, -0.5, -0.28, WOOD, { bottom: true });
  const n = Math.round((u1 - u0) / 0.78),
    w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const c = u0 + w * (i + 0.5);
    pierced(out, 'paint', F, [c - w / 2, c + w / 2], [bar + 0.22, Y], lancet(c, w / 2 - 0.09, bar + 0.22, Y - 0.6, Y - 0.2, 2), -0.4, WOOD);
  }
  for (const k of [0, 1 / 3, 2 / 3, 1]) flat(out, 'paint', F, u0 + (u1 - u0 - 0.1) * k, u0 + (u1 - u0 - 0.1) * k + 0.1, y, bar, -0.42, WOOD);
  fbox(out, 'trim', F, u0 - 0.1, u1 + 0.1, Y, Y + 0.3, 0, 0.08, CREAM, { bottom: true });
}

/** A shop front: [kind, u0, u1] bays in a banded wall whose parapet steps up over the `raised` spans. */
function shopfront(out, detail, F, length, bays, raised) {
  const top = 7.8;
  const arches = bays.filter((b) => b[0] === 'arch').map(([, a, b]) => lancet((a + b) / 2, (b - a) / 2, 0.8, 3.9, 5.9, detail === 3 ? 7 : 3)),
    shopsHere = bays.filter((b) => b[0] === 'shop');
  const holes = bays.filter((b) => b[0] === 'gap').map(([, a, b]) => [a, b, -3, top + 1]);
  if (detail === 3) holes.push(...arches.map(rectOf), ...shopsHere.map(([, a, b]) => [a, b, 1, 5.6]));
  banded(out, detail, F, 0, length, -2, top, { holes });
  if (detail === 0) return;
  const n = F.normal,
    y = 7.1;
  for (const [a, b] of raised) {
    flat(out, 'brick', F, a, b, top, 8.55, 0, CREAM);
    quad4(out, 'trim', F.P(a, 8.55, 0), F.P(b, 8.55, 0), F.P(b, 8.55, -0.5), F.P(a, 8.55, -0.5), STONE);
    for (const [u, s] of [[a, -1], [b, 1]]) facing(out, 'brick', [F.P(u, top, 0), F.P(u, 8.55, 0), F.P(u, 8.55, -0.5), F.P(u, top, -0.5)], [F.along[0] * s, 0, F.along[1] * s], CREAM);
    facing(out, 'brick', [F.P(a, y, -0.5), F.P(b, y, -0.5), F.P(b, 8.55, -0.5), F.P(a, 8.55, -0.5)], [-n[0], 0, -n[1]], MEAN);
  }
  for (const [, a, b] of shopsHere) {
    shop(out, detail, F, a, b);
    if (detail < 3) continue;
    slits(out, detail, F, [-0.75, 0, 0.75].map((k) => (a + b) / 2 + k), 6.35, 7.15);
    for (const u of [a - 0.4, b + 0.4]) fbox(out, 'trim', F, u - 0.42, u + 0.42, 5, 5.5, 0, 0.14, STONE, { bottom: true });
  }
  for (const o of arches) {
    archway(out, detail, F, o, { depth: 0.5, ring: 0.45, inside: GLASS });
    if (detail < 3) continue;
    const [a, b] = [o[0][0], o.at(-1)[0]],
      m = (a + b) / 2,
      h = (b - a) / 2 + 0.75;
    fbox(out, 'paint', F, a, b, 3.55, 3.85, -0.5, -0.35, WOOD, { bottom: true });
    for (let i = 0; i <= 5; i++) flat(out, 'paint', F, a + ((b - a - 0.09) * i) / 5, a + ((b - a - 0.09) * i) / 5 + 0.09, i % 2 ? 3.85 : 0.8, [4.4, 5, 5.4, 5.4, 5, 4.4][i], -0.42, WOOD);
    // The stepped label over the arch.
    const label = (k) => [[m - h - k, 4.6], [m - h - k, 6.1 + k], [m - h + 0.9 - k, 6.1 + k], [m - h + 0.9 - k, 6.75 + k], [m + h - 0.9 + k, 6.75 + k], [m + h - 0.9 + k, 6.1 + k], [m + h + k, 6.1 + k], [m + h + k, 4.6]];
    band(out, 'brick', F, label(0), label(0.18), 0.08, BUFF, true);
  }
}

const EAST = 45.8;
function shops(out, detail) {
  const L = Math.hypot(EAST - 11.9, 2.41),
    N = 58.8;
  shopfront(out, detail, SHOPS, L, [['arch', 1.4, 6.3], ['shop', 7.9, 13.9], ['shop', 14.9, 20.5], ['shop', 21.5, 27], ['arch', 28.7, 32.9]], [[0, 7], [27.6, L]]);
  // Peachtree Street: u runs from the corner to the north.
  const F = facade([EAST, 1.99], [0, -1]);
  shopfront(out, detail, F, N, [['arch', 1.2, 5.4], ['shop', 7.2, 12.6], ['shop', 13.6, 19], ['shop', 20, 25.6], ['gap', 27.6, 39.6], ['shop', 41, 46], ['shop', 47, 52.2], ['shop', 53.2, 57.6]], [[0, 6.4], [52.6, N]]);
  const n = front('z', -56.8, -1, 24.6, EAST);
  banded(out, detail, n.F, n.u0, n.u1, -2, 7.8);
  const y = detail ? 7.1 : 7.8,
    S = (x) => 4.4 - (x - 11.9) * 0.071;
  // The roof behind the parapets, tar on the south part and white on the north.
  quad4(out, 'roof', [11.9, y, S(11.9)], [EAST, y, S(EAST)], [EAST, y, -25.6], [11.9, y, -25.6], TAR);
  deck(out, 'roof', [24.5, -56.8, EAST, -25.6], y, WHITE);
  if (detail)
    for (const [G, a, b] of [[SHOPS, 0, L], [F, 0, 27.4], [F, 39.6, N], [n.F, n.u0, n.u1]]) {
      quad4(out, 'trim', G.P(a, 7.8, 0), G.P(b, 7.8, 0), G.P(b, 7.8, -0.45), G.P(a, 7.8, -0.45), STONE);
      quad4(out, 'brick', G.P(b, y, -0.45), G.P(a, y, -0.45), G.P(a, 7.8, -0.45), G.P(b, 7.8, -0.45), MEAN);
    }
  // Blocks standing back on the roof: the terrace house with its sloping glass, the bar to the north.
  block(out, detail, [18.6, -16.5, 29.1, -5.3], y, 10.4);
  block(out, detail, [25.6, -55.4, 35, -38.5], y, 11.6, { skip: detail ? '' : 'w' });
  block(out, detail, [29.1, -37.2, 36, -25.9], y, 10.6);
  if (detail < 2) return;
  const [a, b, c, d] = [18.9, 23.6, -13.6, -7.2];
  facing(out, 'glass', [[a, 11.6, c], [b, 10.7, c], [b, 10.7, d], [a, 11.6, d]], [0.2, 1, 0], rgb('3f7382'));
  walls(out, 'trim', [a, c, b, d], 9.7, 10.7, COPPER);
  for (const z of [c, d]) facing(out, 'trim', [[a, 10.7, z], [b, 10.7, z], [a, 11.6, z]], [0, 0, z === c ? -1 : 1], COPPER);
  facing(out, 'trim', [[a, 10.7, c], [a, 10.7, d], [a, 11.6, d], [a, 11.6, c]], [-1, 0, 0], COPPER);
  if (detail === 3) for (let i = 1; i < 6; i++) beam(out, 'trim', [a, 11.65, c + i * 1.07], [b, 10.75, c + i * 1.07], 0.08, 0.08, COPPER);
  for (const [x, z, w, e, h] of [[32, -3, 5, 1.6, 1.3], [38.5, -2.5, 4.5, 1.8, 1.6], [34, -8, 2.4, 2, 1.5], [40, -9, 3, 2.4, 1.4], [38, -48, 3, 2, 1.3], [41, -53, 2.4, 2.4, 1.2]]) box(out, 'roof', [x, y - 0.05, z], [x + w, y + h, z + e], rgb('b6b8ba'));
}

// ------------------------------------------------------------------------------ the gate on Peachtree Street
const GATE = [-26.9, -36.3];
/** A small minaret: square foot, eight-sided shaft, gallery, lantern and pointed stone cap. */
function gateMinaret(out, detail, z) {
  const x = 44.4,
    r = 1.55,
    rot = Math.PI / 8;
  if (detail === 0) {
    for (const f of [front('z', z + r, 1, x - r, x + r), front('x', x + r, 1, z - r, z + r), front('z', z - r, -1, x - r, x + r), front('x', x - r, -1, z - r, z + r)]) flat(out, 'brick', f.F, f.u0, f.u1, -2, 9, 0, MEAN);
    lathe(out, 'brick', [x, z], [[9, 2.1, 2.1], [10.5, 1.5, 1.5], [15.6, 1.4, 1.4], [18.6, 0.2, 0.2]], 4, MEAN, { rotation: Math.PI / 4 });
    return;
  }
  block(out, detail, [x - r, z - r, x + r, z + r], -2, 9, { cope: false });
  const L = (layers, color, slot = 'brick', capTop = false) => lathe(out, slot, [x, z], layers.map(([y, q]) => [y, q, q]), 8, color, { capTop, rotation: rot });
  L([[9, 1.66], [10.6, 1.45]], STONE, 'trim');
  if (detail === 1) L([[10.6, 1.45], [14.2, 1.42]], MEAN);
  else for (let i = 0; i < 6; i++) L([[10.6 + i * 0.6, 1.45], [11.2 + i * 0.6, 1.45]], i % 2 ? BUFF : CREAM);
  L([[14.2, 1.45], [14.8, 1.95], [14.85, 2], [15.7, 2], [15.7, 1.2]], detail > 1 ? STONE : MEAN, 'trim');
  L([[15.7, 1.2], [17.2, 1.15]], detail === 1 ? DARK : MEAN);
  L([[17.2, 1.32], [17.4, 1.32], [17.45, 1.22], [17.95, 1.12], [18.45, 0.7], [18.9, 0.08]], rgb('a59b8d'), 'trim', true);
  if (detail < 2) return;
  const face = Math.cos(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    if (i % 2 === 0) pane(out, 'glass', tangent([x, z], 1.18 * face, a), lancet(0, 0.27, 15.75, 16.6, 17, detail === 3 ? 3 : 1), 0.1, DARK);
    if (detail < 3) continue;
    plate(out, 'trim', tangent([x, z], 2 * face, a), [[-0.3, 15.27], [0, 15.57], [0.3, 15.27], [0, 14.97]], 0.06, BUFF);
    if (i % 2 === 0) flat(out, 'glass', tangent([x, z], 1.45 * face, a), -0.1, 0.1, 12.4, 13.6, 0.07, DARK);
  }
}
function gate(out, detail) {
  for (const z of GATE) gateMinaret(out, detail, z);
  const [n, s] = [GATE[1] + 1.55, GATE[0] - 1.55],
    F = facade([45.2, s], [0, -1]),
    w = s - n;
  banded(out, detail, F, 0, w, 4.4, 11.4);
  quad4(out, 'roof', [36, 10.4, s], [45.2, 10.4, s], [45.2, 10.4, n], [36, 10.4, n], WHITE);
  // The dark lobby under the marquee.
  const E = facade([45.4, s + 0.4], [0, -1]),
    g = w + 0.8;
  if (detail < 3) flat(out, 'glass', E, 0, g, 0.2, 4.5, -0.2, DARK);
  else {
    flat(out, 'glass', E, 0, g, 0.2, 4.4, -4, DARK);
    for (const [u, q] of [[0, -1], [g, 1]]) facing(out, 'paint', [E.P(u, 0, -4), E.P(u, 0, 0), E.P(u, 4.4, 0), E.P(u, 4.4, -4)], [0, 0, q], BRONZE);
    quad4(out, 'trim', E.P(0, 0.95, 0.4), E.P(g, 0.95, 0.4), E.P(g, 0.95, -4), E.P(0, 0.95, -4), rgb('b98f86'));
    flat(out, 'trim', E, 0, g, -2, 0.95, 0.4, STONE);
    quad4(out, 'paint', E.P(0, 4.4, -4), E.P(g, 4.4, -4), E.P(g, 4.4, 0), E.P(0, 4.4, 0), WOOD);
    fbox(out, 'glass', E, 0.3, g - 0.3, 3.5, 4.4, -0.8, -0.3, SCREEN, { bottom: true });
    const [bx, , bz] = E.P(g / 2, 0, -1.9);
    lathe(out, 'paint', [bx, bz], [[0.95, 1.05, 1.05], [2.95, 1.05, 1.05], [3, 1.2, 1.2], [3.3, 1.2, 1.2]], 8, BRONZE, { rotation: Math.PI / 8 });
    for (const q of [-2.6, 2.6]) fbox(out, 'paint', E, g / 2 + q - 0.12, g / 2 + q + 0.12, 0.95, 4.4, -3.9, -3.7, BRONZE);
  }
  if (detail === 0) return;
  // The crenellations, in front and running back on both sides.
  const teeth = (G, a, b, k) => {
    const p = (b - a) / k;
    for (let i = 0; i < k; i++) fbox(out, 'brick', G, a + p * (i + 0.2), a + p * (i + 0.8), 11.4, 11.95, -0.45, 0, CREAM);
  };
  if (detail > 1) teeth(F, 0, w, detail === 3 ? 9 : 5);
  fbox(out, 'brick', F, 0, w, detail > 1 ? 11.3 : 11.3, detail > 1 ? 11.42 : 11.75, -0.45, 0.02, STONE);
  flat(out, 'brick', facade([44.75, n], [0, 1]), 0, w, 10.4, 11.4, 0, MEAN);
  for (const [z, q] of [[GATE[0], 1], [GATE[1], -1]]) {
    const G = front('z', z, q, 36, 43);
    banded(out, detail, G.F, G.u0, G.u1, 7, 11.4);
    facing(out, 'brick', [[36, 10.4, z - q * 0.4], [43, 10.4, z - q * 0.4], [43, 11.4, z - q * 0.4], [36, 11.4, z - q * 0.4]], [0, 0, -q], MEAN);
    quad4(out, 'trim', G.F.P(G.u0, 11.4, 0), G.F.P(G.u1, 11.4, 0), G.F.P(G.u1, 11.4, -0.4), G.F.P(G.u0, 11.4, -0.4), STONE);
    if (detail > 1) teeth(G.F, G.u0, G.u1, 6);
  }
  if (detail < 3) return;
  fbox(out, 'brick', F, 0, w, 10.4, 10.65, 0, 0.14, BUFF, { bottom: true });
  for (let i = 0; i < 5; i++) {
    const m = (w * (i + 0.5)) / 5,
      o = lancet(m, 0.42, 7.2, 8.9, 9.6, 3);
    band(out, 'brick', F, o, lancet(m, 0.6, 7.2, 8.9, 9.85, 3), 0.1, CREAM, true);
    pane(out, 'brick', F, o, 0.05, BUFF);
  }
}

/** The strokes of F and O as [left, low, right, high] about the letter's middle; the X is drawn aslant. */
const LETTERS = {
  F: [[-0.55, -1, -0.15, 1], [-0.15, 0.6, 0.6, 1], [-0.15, -0.2, 0.42, 0.2]],
  O: [[-0.6, -0.75, -0.22, 0.75], [0.22, -0.75, 0.6, 0.75], [-0.42, 0.62, 0.42, 1], [-0.42, -1, 0.42, -0.62]],
};
/** The marquee over the pavement, and the upright sign. */
function signs(out, detail) {
  const [x0, x1, z0, z1] = [45.7, 49, -37.9, -25.3];
  box(out, 'paint', [x0, 4.5, z0], [x1, 6.8, z1], RED, true);
  if (detail > 0) {
    for (const [F, w] of [[facade([x1, z1], [0, -1]), z1 - z0], [facade([x0, z1], [1, 0]), x1 - x0], [facade([x1, z0], [-1, 0]), x1 - x0]]) {
      flat(out, 'paint', F, 0.2, w - 0.2, 4.75, 6.6, 0.1, BULB);
      flat(out, 'glass', F, 0.75, w - 0.75, 5.1, 6.25, 0.2, SCREEN);
      if (detail < 3) continue;
      const loop = (a, y, Y) => [[a, y], [a, Y], [w - a, Y], [w - a, y], [a, y]];
      band(out, 'paint', F, loop(0.75, 5.1, 6.25), loop(0.6, 4.98, 6.37), 0.21, RED);
      for (const [a, b] of [[4.36, 4.5], [6.8, 6.92]]) fbox(out, 'paint', F, -0.1, w + 0.1, a, b, -0.2, 0.12, RED, { bottom: true });
    }
    quad4(out, 'paint', [x0, 4.4, z0 + 0.3], [x1 - 0.3, 4.4, z0 + 0.3], [x1 - 0.3, 4.4, z1 - 0.3], [x0, 4.4, z1 - 0.3], BULB);
  }
  // The sign: a red board edge on to the wall, seen from up and down the street.
  const z = GATE[0],
    c = 48,
    half = 1.05,
    t = 0.3;
  if (detail === 0) {
    box(out, 'paint', [c - 1.3, 7.8, z - t], [c + 1.3, 19, z + t], RED, true);
    return;
  }
  const cap = [[-half, 17.9], [-0.95, 18.3], [-0.6, 18.45], [-0.45, 18.85], [0, 19.1], [0.45, 18.85], [0.6, 18.45], [0.95, 18.3], [half, 17.9]],
    foot = [[half, 8.6], [0.6, 8.1], [0, 7.8], [-0.6, 8.1], [-half, 8.6]];
  const outline = detail > 1 ? [...cap, ...foot] : [[-half, 18.2], [0, 19.1], [half, 18.2], [half, 8.4], [0, 7.8], [-half, 8.4]];
  for (const s of [1, -1]) {
    const F = facade([c, z + s * t], [s, 0]);
    pane(out, 'paint', F, outline, 0, RED);
    if (detail < 2) {
      for (const y of [16.3, 13.3, 10.3]) flat(out, 'paint', F, -0.5, 0.5, y - 0.9, y + 0.9, 0.12, BULB);
      continue;
    }
    const inner = [...cap.map(([u, y]) => [u * 0.82, y - 0.28]), ...foot.map(([u, y]) => [u * 0.82, y + 0.22])],
      edge = [...cap.map(([u, y]) => [u * 0.97, y - 0.06]), ...foot.map(([u, y]) => [u * 0.97, y + 0.05])];
    band(out, 'paint', F, [...inner, inner[0]], [...edge, edge[0]], 0.09, BULB);
    const front2 = 0.16;
    for (const [k, y] of [['F', 16.4], ['O', 13.5]]) for (const [a, b, d, e] of LETTERS[k]) (detail === 3 ? fbox(out, 'paint', F, a, d, y + b, y + e, 0, front2, BULB, { bottom: true }) : flat(out, 'paint', F, a, d, y + b, y + e, front2, BULB));
    for (const q of [-1, 1]) {
      const o = [[-0.7 * q, 9.6], [-0.3 * q, 9.6], [0.7 * q, 11.6], [0.3 * q, 11.6]];
      plate(out, 'paint', F, o, front2 + (q > 0 ? 0.02 : 0), BULB);
      if (detail === 3) for (let i = 0; i < 4; i++) facing(out, 'paint', [F.P(...o[i], 0), F.P(...o[(i + 1) % 4], 0), F.P(...o[(i + 1) % 4], front2), F.P(...o[i], front2)], i % 2 ? [s * (i === 1 ? q : -q), -0.1, 0] : [0, i ? 1 : -1, 0], BULB);
    }
  }
  for (let i = 0; i < outline.length; i++) {
    const [a, b] = [outline[i], outline[(i + 1) % outline.length]];
    quad4(out, 'paint', [c + a[0], a[1], z + t], [c + b[0], b[1], z + t], [c + b[0], b[1], z - t], [c + a[0], a[1], z - t], RED);
  }
  const n = detail === 3 ? 8 : 4;
  for (const x of [c - 1.45, c + 1.45]) {
    lathe(out, 'paint', [x, z], detail === 3 ? [[7.9, 0.03, 0.03], [8.2, 0.24, 0.24], [8.5, 0.18, 0.18], [8.55, 0.26, 0.26], [8.7, 0.2, 0.2], [15.6, 0.2, 0.2], [15.65, 0.26, 0.26], [15.9, 0.2, 0.2], [18.2, 0.2, 0.2], [18.3, 0.28, 0.28], [18.55, 0.14, 0.14], [18.75, 0.2, 0.2], [19.1, 0.03, 0.03]] : [[8, 0.2, 0.2], [18.9, 0.2, 0.2]], n, RED);
    if (detail > 1) for (const y of [9.6, 13.2, 17]) box(out, 'paint', [Math.min(x, c), y, z - 0.08], [Math.max(x, c), y + 0.16, z + 0.08], RED, true);
  }
  lathe(out, 'paint', [c, z], [[19, 0.16, 0.16], [19.3, 0.32, 0.32], [19.55, 0.12, 0.12], [20, 0.03, 0.03]], n, RED);
  if (detail < 2) return;
  lathe(out, 'paint', [c, z], [[7.1, 0.03, 0.03], [7.4, 0.22, 0.22], [7.85, 0.12, 0.12]], n, RED);
  for (const y of [9.4, 12.9, 16.6]) beam(out, 'paint', [45.6, y, z], [46.6, y, z], 0.14, 0.14, RED);
  // Flags on slanting poles over the marquee.
  for (const [u, color] of [[-28.9, rgb('8c2430')], [-30.7, rgb('3c4a78')], [-32.5, rgb('b8b2a8')], [-34.3, rgb('8c2430')]]) {
    beam(out, 'paint', [45.1, 7.6, u], [49.6, 10.3, u], 0.1, 0.1, IRON);
    const [p, q] = [[49.5, 10.24, u], [47.9, 9.28, u]];
    for (const s of [1, -1]) facing(out, 'paint', [p, q, [q[0], q[1] - 1.15, u + 0.12 + s * 0.02], [p[0], p[1] - 1.35, u - 0.1 + s * 0.02]], [0, 0, s], color);
  }
}

// ------------------------------------------------------------------------------ the great house behind
const HOUSE = [-49.4, -47.8, -5.2, 2.85];
function house(out, detail) {
  const [x0, z0, x1, z1] = HOUSE,
    main = -10.6,
    top = 23.4,
    peak = 27.6;
  const S = front('z', z1, 1, x0, main),
    R = front('z', 0.2, 1, main, x1),
    N = front('z', z0, -1, x0, x1),
    E = front('x', x1, 1, z0, 0.2),
    C = front('x', main, 1, 0.2, z1);
  for (const [f, y] of [[S, -4], [R, 14], [C, 14], [N, -5], [E, 5]]) banded(out, detail, f.F, f.u0, f.u1, y, top);
  // The stepped gable to the east, and the roof: slate slopes to a flat top.
  const [a, b, T] = [z0 + 7.5, -6, 27.2];
  const half = detail > 1 ? [[0.2, top], [0.2, 24.4], [-1, 24.4], [-1, 25.4], [-2.2, 25.4], [-2.2, 26.4], [-3.4, 26.4], [-3.4, peak]] : [[0.2, top], [-4, peak]];
  const other = half.map(([z, y]) => [z0 + 0.2 - z, y]);
  // Slabs between the steps, so that every face is convex.
  for (const [x, dir] of [[x1, 1], [x1 - 0.6, -1]])
    for (let i = 0; i + 1 < half.length; i++) {
      const [p, q, r, s] = [half[i], half[i + 1], other[i + 1], other[i]];
      if (q[1] - p[1] < 0.01) continue;
      facing(out, 'brick', [p, q, r, s].map(([z, y]) => [x, y, z]), [dir, 0, 0], dir < 0 ? MEAN : detail > 1 && i % 4 === 2 ? BUFF : CREAM);
    }
  const profile = [...half, ...other.reverse()];
  for (let i = 0; i + 1 < profile.length; i++) {
    const [p, q] = [profile[i], profile[i + 1]],
      side = i < half.length - 1 ? 1 : -1;
    facing(out, 'trim', [[x1, p[1], p[0]], [x1, q[1], q[0]], [x1 - 0.6, q[1], q[0]], [x1 - 0.6, p[1], p[0]]], Math.abs(p[1] - q[1]) < 0.01 ? [0, 1, 0] : [0, 0.5, side], STONE);
  }
  const e = x1 - 0.6,
    y = top - 0.3;
  facing(out, 'roof', [[x0, y, z1 - 0.5], [main, y, z1 - 0.5], [main, T, b], [x0, T, b]], [0, 1, 1], SLATE);
  facing(out, 'roof', [[main, y, -0.2], [e, y, -0.2], [e, T, b], [main, T, b]], [0, 1, 1], SLATE);
  facing(out, 'roof', [[main, y, -0.2], [main, y, z1 - 0.5], [main, T, b]], [1, 0, 0], SLATE);
  facing(out, 'roof', [[x0, y, z0 + 0.5], [e, y, z0 + 0.5], [e, T, a], [x0, T, a]], [0, 1, -1], SLATE);
  facing(out, 'roof', [[x0, y, z0 + 0.5], [x0, T, a], [x0, T, b], [x0, y, z1 - 0.5]], [-1, 0, 0], MEAN);
  deck(out, 'roof', [x0, a, e, b], T, WHITE);
  if (detail === 0) return;
  // Corbel table and crest along the avenue.
  for (const { F, u0, u1 } of [S, R, C]) {
    table(out, detail, F, u0, u1, 21.2, 22.1, 0.6, 1.15);
    crest(out, detail, F, u0, u1, 23.4, 0.45, 1.3, -0.45, 0.02);
  }
  quad4(out, 'trim', N.F.P(N.u0, top, 0), N.F.P(N.u1, top, 0), N.F.P(N.u1, top, -0.6), N.F.P(N.u0, top, -0.6), STONE);
  if (detail === 1) return;
  // The little balcony and its trefoil door at the head of the stair.
  const F = S.F,
    m = -13.8;
  fbox(out, 'trim', F, m - 1.35, m + 1.35, 19.6, 21.1, 0, 0.1, CREAM);
  pane(out, 'glass', F, [[m - 0.8, 18], [m - 0.8, 20], [m - 0.35, 20.4], [m, 20.85], [m + 0.35, 20.4], [m + 0.8, 20], [m + 0.8, 18]], 0.2, rgb('4a3a30'));
  const [x, , z] = F.P(m, 0, 0.1);
  lathe(out, 'trim', [x, z], [[16, 0.15, 0.15], [16.8, 1, 1], [17.1, 1.5, 1.5], [17.3, 1.6, 1.6], [18.3, 1.6, 1.6], [18.35, 1.4, 1.4]], 8, STONE, { rotation: Math.PI / 8 });
  if (detail === 3) for (const k of [1, 2, 3]) plate(out, 'brick', tangent([x, z], 1.6 * Math.cos(Math.PI / 8), (k * Math.PI) / 4), [[-0.35, 17.8], [0, 18.2], [0.35, 17.8], [0, 17.4]], 0.05, BUFF);
  lathe(out, 'paint', [-8, -9], [[27, 0.6, 0.6], [28.6, 0.6, 0.6], [28.7, 0.8, 0.8], [29.3, 0.7, 0.7], [29.6, 0.2, 0.2]], 8, rgb('7b4a3c'));
}

/** The stage house, whose south end is the corner tower with the tall minaret. */
function stage(out, detail) {
  const [x0, z0, x1, z1] = [-63.3, -41.2, -49.4, 8.1],
    top = 25.8;
  block(out, detail, [x0, z0, x1, z1], -6, top, { roofY: top - 0.8 });
  const S = front('z', z1, 1, x0, x1);
  if (detail > 0) {
    for (const { F, u0, u1 } of [S, front('x', x1, 1, 2.85, z1), front('x', x0, -1, z0, z1)]) {
      table(out, detail, F, u0, u1, 23.8, 24.6, 0.55, 1.15);
      crest(out, detail, F, u0, u1, top, 0.45, 1.3, -0.45, 0.02);
    }
    // The avenue side of the tower: two storeys of narrow windows, a boxed balcony, arches at the foot.
    const { F, u0 } = S;
    for (const k of [3.4, 5.9, 8.4].map((v) => u0 + v)) {
      for (const [y, Y] of [[8.6, 11.4], [13.2, 15.8]]) {
        flat(out, 'glass', F, k - 0.4, k + 0.4, y, Y, 0.12, GLASS);
        if (detail === 3) fbox(out, 'trim', F, k - 0.55, k + 0.55, y - 0.2, y, 0, 0.18, STONE, { bottom: true });
      }
      pane(out, 'glass', F, lancet(k, 0.6, 0.2, 2, 2.9, detail === 3 ? 4 : 1), 0.12, DARK);
      if (detail > 1) flat(out, 'trim', F, k - 0.9, k + 0.9, 4.95, 6.7, 0.9, PANEL);
    }
    if (detail > 1) fbox(out, 'trim', F, u0 + 2.1, u0 + 9.7, 4.6, 7, 0, 0.8, STONE, { bottom: true });
  }
  if (detail > 1) {
    box(out, 'roof', [-60.5, top - 1, -22], [-55.5, top + 0.6, -9], rgb('a9acad'));
    if (detail === 3) for (let i = 0; i < 4; i++) deck(out, 'glass', [-60.1, -21.4 + i * 3.1, -55.9, -18.8 + i * 3.1], top + 0.66, rgb('8f9fa8'));
  }
  // The minaret.
  const C = [-60.8, 5.6],
    n = pick(detail, 5, 8, 12, 20);
  const L = (l, color, slot = 'brick', capTop = false) => lathe(out, slot, C, l.map(([y, r]) => [y, r, r]), n, color, { capTop });
  if (detail === 0) {
    L([[25, 1.9], [35, 1.4], [38.6, 0.1]], MEAN);
    return;
  }
  if (detail === 1) L([[24.9, 1.85], [30, 1.85], [30.6, 2.3], [31.4, 2.3], [31.4, 1.4], [35, 1.4]], MEAN);
  else {
    for (let i = 0; i < 9; i++) L([[24.9 + i * 0.6, 1.85], [25.5 + i * 0.6, 1.85]], i % 2 ? BUFF : CREAM);
    L([[30.3, 1.85], [30.8, 2.3], [31.5, 2.35], [31.5, 1.4]], STONE, 'trim');
    for (let i = 0; i < 6; i++) {
      L([[31.5 + i * 0.6, 1.4], [32.1 + i * 0.6, 1.4]], i % 2 ? BUFF : CREAM);
      flat(out, 'glass', tangent(C, 1.4, (i * Math.PI) / 3), -0.14, 0.14, 32.6, 34.2, 0.08, DARK);
    }
  }
  L([[35, 1.6], [35.4, 1.65], [35.4, 1.3], [36, 0.8], [36.9, 0.4], [38.2, 0.12], [38.4, 0.25], [38.7, 0.1], [39.4, 0.03]], COPPER, 'paint', true);
}

/** Offices, ballroom and loading docks between the house and the shops. */
function wings(out, detail) {
  // Offices against the house, with two rows of windows over the lower roofs.
  block(out, detail, [-5.2, -31.9, -2, -13], 12, 21, { skip: 'w' });
  if (detail > 1) {
    const { F, u0 } = front('x', -2, 1, -31.9, -13);
    for (let i = 0; i < 6; i++)
      for (const [y, Y] of i < 2 ? [[18.3, 19.9], [15.2, 16.6]] : [[18.3, 19.9]]) {
        const u = u0 + 1.8 + i * 3.05;
        flat(out, 'glass', F, u - 0.5, u + 0.5, y, Y, 0.12, GLASS);
        if (detail === 3) fbox(out, 'trim', F, u - 0.65, u + 0.65, y - 0.2, y, 0, 0.16, STONE, { bottom: true });
      }
  }
  // The Egyptian ballroom with its low gable, and the step down to the court.
  block(out, detail, [-0.1, -55.5, 24.5, -24], -2, 17);
  if (detail > 0) roof(out, 'roof', [0.6, -54.8, 23.8, -24.7], 16.4, 17.5, 'z', WHITE, { over: 0, hips: [0, 0], gable: ['brick', MEAN] });
  block(out, detail, [-0.1, -24, 24.5, -18.4], 5, 14.6, { skip: 'n' });
  // The temple's body behind its front, and the terrace beside it.
  block(out, detail, [-10.4, -18.4, 11.5, -4.6], 4, 14.2, { skip: 'n' });
  if (detail > 1) {
    const { F } = front('x', 11.5, 1, -18.4, -4.6);
    for (const [k, y, Y] of [[7, 9, 10.6], [12, 9, 10.6], [12, 7.6, 8.4]]) flat(out, 'glass', F, k, k + 0.9, y, Y, 0.12, GLASS);
  }
  deck(out, 'roof', [11.4, -18.4, 18.7, -4], detail ? 7.18 : 7.9, rgb('b59a7c'));
  // Low rooms along the north side.
  block(out, detail, [-19.3, -56.5, -0.1, -47.8], -3, 13.4, { skip: 's' });
  block(out, detail, [-64.2, -52.6, -50.4, -41.1], -6, 13.4);
  if (detail > 1) block(out, detail, [-23.9, -56, -19.3, -51.1], -3, 8, { skip: 'e' });
}

function build(out, detail) {
  temple(out, detail);
  onion(out, detail);
  stairWall(out, detail);
  shops(out, detail);
  gate(out, detail);
  signs(out, detail);
  house(out, detail);
  stage(out, detail);
  wings(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['trim', 'glass', 'paint', 'roof', 'brick'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
