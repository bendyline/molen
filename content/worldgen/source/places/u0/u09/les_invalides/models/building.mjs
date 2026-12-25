/**
 * Les Invalides, Paris: Libéral Bruant's Hôtel (1671-1676) with its two-hundred-metre north front and
 * the great arch of its portal, the arcaded court of honour and four smaller courts, the soldiers'
 * church of Saint-Louis on the axis behind it, and Jules Hardouin-Mansart's Dôme church (1677-1706) at
 * the south end: a square block with a two-storey portico, a drum of twelve windows between coupled
 * columns, an attic with volutes, and the lead dome with its gilded ribs and trophies, lantern and
 * spire. The low ranges of the infirmary courts stand on both sides of the Dôme.
 *
 * Frame (footprint.json): the dome's centre is the origin, +Z runs to the south front, -Z over the court
 * to the esplanade and +X to the east. Y = 0 is the paving of the court. Plan and roof heights are read
 * from IGN's LiDAR HD surface model, storeys from photographs. One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.78 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.38, metallic: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
};

const STONE = rgb('d9cbb0'),
  PALE = rgb('e6dcc7'),
  WARM = rgb('cdbc9c'),
  LOW = rgb('dfcfb2'),
  SHADE = rgb('8f8370'),
  SLATE = rgb('59616b'),
  SLATE_B = rgb('6a727b'),
  LEAD = rgb('7d848a'),
  DARK_LEAD = rgb('4d4f52'),
  GOLD = rgb('e0b040'),
  GOLD_B = rgb('c9962f'),
  GLASS = rgb('3a4450'),
  DARK = rgb('2d2a27'),
  BRICK = rgb('a98a72'),
  COURT = rgb('b9ad98');

const FOOT = -5;
const EAVE = 16;
const RIDGE = 23.9;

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

// ------------------------------------------------------------------------------ fronts

/** A wall plane at x or z = `at` facing `dir`, between a and b on the other axis: the facade and its u span. */
function front(plane, at, dir, a, b) {
  const F = plane === 'x' ? facade([at, 0], [0, -dir]) : facade([0, at], [dir, 0]);
  const k = plane === 'x' ? -dir : dir;
  return { F, u0: Math.min(k * a, k * b), u1: Math.max(k * a, k * b) };
}
/** The same front and its mirror image across the axis x = 0. */
const both = (plane, at, dir, a, b) => [
  front(plane, at, dir, a, b),
  plane === 'x' ? front(plane, -at, -dir, a, b) : front(plane, at, dir, -a, -b),
];
const bays = ({ u0, u1 }, pitch) => {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  return Array.from({ length: n }, (_, i) => [u0 + ((u1 - u0) * (i + 0.5)) / n, (u1 - u0) / n]);
};
const frame = (u, half, y, Y) => [[u - half, y], [u - half, Y], [u + half, Y], [u + half, y]];

/** One window: glass, and nearer by its raised surround. */
function window(out, F, u, half, y, Y, detail, rich = true) {
  flat(out, 'glass', F, u - half, u + half, y, Y, detail > 2 ? 0.06 : 0.1, GLASS);
  if (detail > 2 && rich) band(out, 'trim', F, frame(u, half, y, Y), frame(u, half + 0.24, y - 0.06, Y + 0.26), 0.13, PALE);
}

/** The Hôtel's four storeys: arches, two rows of tall windows and the attic, between string courses. */
function storeys(out, side, detail, rich = true) {
  const { F, u0, u1 } = side;
  for (const [u] of bays(side, detail > 2 ? 4.25 : detail > 1 ? (rich ? 4.25 : 5.3) : 7.2)) {
    if (detail === 1) {
      flat(out, 'glass', F, u - 1, u + 1, 4.6, 10.7, 0.16, GLASS);
      continue;
    }
    if (detail > 2) {
      const o = arch(u, 0.95, 0.3, 2.35, 4, 0.75);
      pane(out, 'glass', F, o, 0.05, GLASS);
      if (rich) band(out, 'trim', F, o.slice(1, -1), arch(u, 1.25, 0.3, 2.35, 4, 0.8).slice(1, -1), 0.12, PALE);
    } else if (rich) flat(out, 'glass', F, u - 0.85, u + 0.85, 0.3, 2.9, 0.1, GLASS);
    window(out, F, u, 0.66, 4.55, 6.95, detail, rich);
    window(out, F, u, 0.66, 8.35, 10.7, detail, rich);
    if (rich || detail > 2) window(out, F, u, 0.58, 13, 14.4, detail, false);
  }
  if (detail === 1) return;
  const line = (y, Y, d) => (detail > 2 ? fbox(out, 'trim', F, u0, u1, y, Y, -0.05, d, PALE, { bottom: true }) : flat(out, 'trim', F, u0, u1, y, Y, 0.12, PALE));
  if (rich || detail > 2) line(3.75, 4.05, 0.16);
  if (rich || detail > 2) line(12.05, 12.4, 0.2);
  line(15.35, EAVE + 0.02, 0.4);
}

/** The court of honour: two storeys of arcades before the walk. The wall behind stands 1.1 m back. */
const WALK = 1.1;
function arcade(out, side, detail, pitch = 4.3) {
  const { F, u0, u1 } = side;
  if (detail === 1) {
    flat(out, 'stone', F, u0, u1, FOOT, EAVE, 0, STONE);
    for (const [u] of bays(side, 7)) for (const [y, Y] of [[0, 5.9], [8.6, 13.3]]) flat(out, 'glass', F, u - 1.35, u + 1.35, y, Y, 0.15, SHADE);
    return;
  }
  flat(out, 'trim', F, u0, u1, FOOT, 13.8, 0.06 - WALK, SHADE);
  const steps = detail === 3 ? 6 : 2;
  for (const [u, w] of bays(side, detail === 3 ? pitch : 5))
    for (const [y0, y1, low, spring] of [[0, 7.6, 0.02, 4.4], [7.6, 15.6, 8.55, 12]]) {
      const o = arch(u, 1.45, low, spring, steps);
      pierced(out, 'stone', F, [u - w / 2, u + w / 2], [y0, y1], o, 0, STONE);
      reveal(out, 'trim', F, o, o, 0, 0.1 - WALK, WARM);
      if (detail === 3) {
        band(out, 'trim', F, o.slice(1, -1), arch(u, 1.8, low, spring, steps).slice(1, -1), 0.1, PALE);
        fbox(out, 'trim', F, u - w / 2 - 0.36, u - w / 2 + 0.36, y0, y1 - 0.4, 0, 0.14, PALE);
        flat(out, 'glass', F, u - 0.7, u + 0.7, low, low + 2.9, 0.14 - WALK, DARK);
      }
    }
  flat(out, 'stone', F, u0, u1, FOOT, 0, 0, STONE);
  for (const [y, d] of [[7.2, 0.28], [15.3, 0.45]])
    detail === 3 ? fbox(out, 'trim', F, u0, u1, y, y + 0.72, -0.05, d, PALE, { bottom: true }) : flat(out, 'trim', F, u0, u1, y, y + 0.72, 0.12, PALE);
  if (detail === 3) fbox(out, 'trim', F, u0, u1, 8.9, 9.05, -0.12, 0.02, PALE, { bottom: true });
}

/** Stone dormers carved as trophies of arms round an oval window, standing on the eaves. */
function trophies(out, side, detail, pitch) {
  if (detail < 2) return;
  const { F } = side;
  for (const [u] of bays(side, pitch)) {
    if (detail === 2) {
      fbox(out, 'trim', F, u - 0.8, u + 0.8, EAVE, 18.7, -1.6, 0.1, PALE);
      continue;
    }
    fbox(out, 'trim', F, u - 0.95, u + 0.95, EAVE, 16.7, -0.9, 0.15, PALE);
    fbox(out, 'trim', F, u - 0.78, u + 0.78, 16.7, 18.4, -2.2, 0.05, PALE);
    facing(out, 'trim', [F.P(u - 0.78, 18.4, 0.05), F.P(u + 0.78, 18.4, 0.05), F.P(u + 0.3, 19.3, 0.05), F.P(u - 0.3, 19.3, 0.05)], F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]), PALE);
    fbox(out, 'trim', F, u - 0.35, u + 0.35, 18.4, 19.3, -0.5, 0.04, PALE);
    fan(out, 'glass', circle(F, u, 17.5, 0.42, 0.1, 8), DARK);
    for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 1.02 - 0.16, u + s * 1.02 + 0.16, 16.7, 17.9, -0.4, 0.12, WARM);
  }
}

/** A pediment and its short roof where a middle bay stands forward. */
function pediment(out, plane, at, dir, a, b, back, y, Y, detail) {
  const rect = plane === 'x' ? [Math.min(at, back), a, Math.max(at, back), b] : [a, Math.min(at, back), b, Math.max(at, back)];
  walls(out, 'stone', rect, FOOT, y, STONE);
  roof(out, 'slate', rect, y, Y, plane, SLATE, { hips: [0, 0], over: 0.4, gable: ['stone', STONE] });
  if (detail < 2) return;
  const { F, u0, u1 } = front(plane, at, dir, a, b),
    m = (u0 + u1) / 2,
    n = F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]);
  for (const [p, q] of [[u0 - 0.4, m], [u1 + 0.4, m]]) {
    const o = [F.P(p, y - 0.05, 0.4), F.P(q, Y + 0.12, 0.4), F.P(q, Y - 0.55, 0.4), F.P(p + (p < q ? 1.6 : -1.6), y - 0.05, 0.4)];
    facing(out, 'trim', o, n, PALE);
    facing(out, 'trim', [o[2], o[3], F.P(p + (p < q ? 1.6 : -1.6), y - 0.05, 0), F.P(q, Y - 0.55, 0)], [0, -1, 0], WARM);
    facing(out, 'trim', [o[0], o[1], F.P(q, Y + 0.12, -0.3), F.P(p, y - 0.05, -0.3)], [0, 1, 0], PALE);
  }
}

// ------------------------------------------------------------------------------ the Hôtel

function hotel(out, detail) {
  // Ranges: walls to the eaves under slate ridges that run into one another.
  walls(out, 'stone', [-101, -227.7, -32, -213.5], FOOT, EAVE, STONE);
  walls(out, 'stone', [32, -227.7, 101, -213.5], FOOT, EAVE, STONE);
  walls(out, 'stone', [-32.5, -227.7, 32.5, -213.5 - WALK], FOOT, EAVE, STONE);
  walls(out, 'stone', [-101, -111.4, -32, -97.4], FOOT, EAVE, STONE);
  walls(out, 'stone', [32, -111.4, 101, -97.4], FOOT, EAVE, STONE);
  walls(out, 'stone', [-32.5, -111.4 + WALK, 32.5, -97.4], FOOT, EAVE, STONE);
  roof(out, 'slate', [-101, -227.7, 101, -213.5], EAVE, RIDGE, 'x', SLATE);
  roof(out, 'slate', [-101, -111.4, 101, -97.4], EAVE, RIDGE, 'x', SLATE);
  for (const s of [-1, 1]) {
    const R = (x0, z0, x1, z1) => (s > 0 ? [x0, z0, x1, z1] : [-x1, z0, -x0, z1]);
    walls(out, 'stone', R(83.2, -230, 97.6, -95), FOOT, EAVE, STONE);
    roof(out, 'slate', R(83.2, -230, 97.6, -95), EAVE, RIDGE, 'z', SLATE);
    walls(out, 'stone', R(31.6 + WALK, -220, 46, -100), FOOT, EAVE, STONE);
    walls(out, 'stone', R(31.6, -100, 46, -45), FOOT, EAVE, STONE);
    roof(out, 'slate', R(31.6, -226, 46, -44), EAVE, RIDGE, 'z', SLATE);
    walls(out, 'stone', R(40, -169.3, 90, -155.6), FOOT, EAVE, STONE);
    roof(out, 'slate', R(38.8, -169.3, 90.4, -155.6), EAVE, RIDGE - 0.1, 'x', SLATE, { hips: [0, 0] });
    // Pavilions at the outer corners and at the ends of the southern arms.
    for (const p of [R(84, -232, 101.4, -213), R(84, -111.6, 101.4, -92.3), R(31.3, -60.3, 50.4, -42)]) {
      walls(out, 'stone', p, FOOT, 17, STONE);
      roof(out, 'slate', p, 17, 24.5, 'z', SLATE, { hips: [8, 8] });
      if (detail > 1) box(out, 'lead', [(p[0] + p[2]) / 2 - 0.3, 24.3, p[1] + 7.6], [(p[0] + p[2]) / 2 + 0.3, 24.75, p[3] - 7.6], LEAD);
    }
    // Shoulders in the corners of the court of honour and behind it.
    for (const [p, w] of [
      [R(26.2, -227, 46, -208), R(26.2 + WALK, -227, 46, -208 - WALK)],
      [R(26.2, -117, 46, -98), R(26.2 + WALK, -117 + WALK, 46, -98)],
      [R(21.3, -111, 46, -89), R(21.3, -109, 46, -89)],
    ]) {
      walls(out, 'stone', w, FOOT, EAVE, STONE);
      roof(out, 'slate', p, EAVE, RIDGE - 0.15, 'z', SLATE);
    }
    // Middle bays of the long sides.
    pediment(out, 'x', s * 98.9, s, -169.8, -155.2, s * 91, EAVE, 18.6, detail);
    pediment(out, 'x', s * 30.5, -s, -169.8, -155.2, s * 39, EAVE, 19.2, detail);
  }
  pediment(out, 'z', -113.8, -1, -8.4, 8.4, -104, EAVE, 19.4, detail);
  pediment(out, 'z', -212, 1, -8.4, 8.4, -221, EAVE, 19.2, detail);

  // Outer fronts.
  const plain = [
    ...both('z', -227.7, -1, 16.4, 84),
    ...both('z', -232, -1, 84, 101.4),
    ...both('x', 101.4, 1, -232, -213),
    ...both('x', 97.6, 1, -213, -169.8),
    ...both('x', 98.9, 1, -169.8, -155.2),
    ...both('x', 97.6, 1, -155.2, -111.6),
    ...both('x', 101.4, 1, -111.6, -92.3),
    ...both('z', -92.3, 1, 84, 101.4),
    ...both('z', -97.4, 1, 46, 83.5),
    ...both('x', 46, 1, -96.5, -60.3),
    ...both('x', 50.4, 1, -60.3, -42),
    ...both('z', -42, 1, 31.3, 50.4),
  ];
  const inner = [
    ...both('x', 31.6, -1, -89, -60.3),
    ...both('x', 31.3, -1, -60.3, -42),
    ...both('z', -89, 1, 21.3, 31.6),
  ];
  for (const [z0, z1] of [[-213.5, -169.3], [-155.6, -111.4]])
    inner.push(...both('x', 83.2, -1, z0, z1), ...both('x', 46, 1, z0, z1), ...both('z', z0, 1, 46, 83.2), ...both('z', z1, -1, 46, 83.2));
  for (const f of plain) storeys(out, f, detail);
  for (const f of inner) storeys(out, f, detail, false);
  for (const f of both('z', -227.7, -1, 18, 83)) trophies(out, f, detail, 6.6);

  // The court of honour.
  const court = [
    ...both('x', 31.6, -1, -208, -169.8),
    ...both('x', 31.6, -1, -155.2, -117),
    ...both('z', -213.5, 1, 8.4, 26.2),
    ...both('z', -111.4, -1, 8.4, 26.2),
    ...both('x', 26.2, -1, -213.5, -208),
    ...both('z', -208, 1, 26.2, 31.6),
    ...both('x', 26.2, -1, -117, -111.4),
    ...both('z', -117, -1, 26.2, 31.6),
  ];
  for (const [i, f] of court.entries()) {
    arcade(out, f, detail);
    if (i < 8) trophies(out, f, detail, 5.4);
  }
  for (const f of [...both('x', 30.5, -1, -169.8, -155.2), front('z', -212, 1, -8.4, 8.4), front('z', -113.8, -1, -8.4, 8.4)]) {
    for (const [u] of bays(f, 4.6))
      for (const [y, spring] of [[0.05, 4.4], [8.55, 12]]) pane(out, 'glass', f.F, arch(u, 1.4, y, spring, pick(detail, 2, 2, 3, 6)), 0.12, SHADE);
    if (detail < 2) continue;
    for (const [y, Y] of [[7.2, 7.9], [15.2, 15.9]]) fbox(out, 'trim', f.F, f.u0, f.u1, y, Y, -0.05, 0.42, PALE, { bottom: true });
  }
  // The church's door bay on the court: coupled columns in two orders and the Emperor's niche.
  if (detail > 1) {
    const { F } = front('z', -113.8, -1, -8.4, 8.4);
    for (const u of [-7.6, -6.6, -2.7, 2.7, 6.6, 7.6]) {
      const [x, , z] = F.P(u, 0, 0.45);
      for (const [y, Y] of [[0, 7.25], [7.9, 15.25]]) column(out, 'trim', x, z, y, Y, 0.38, detail === 3 ? 10 : 5, PALE);
    }
    for (const y of [7.2, 15.2]) fbox(out, 'trim', F, -8.4, 8.4, y, y + 0.72, 0, 0.95, PALE, { bottom: true });
    fbox(out, 'trim', F, -0.45, 0.45, 8.9, 11.6, 0.15, 0.6, DARK);
  }
  // Clock turret of the church on the ridge behind it.
  lathe(out, 'slate', [0, -106], [[21, 1.5, 1.5], [26.6, 1.35, 1.35], [27, 1.75, 1.75], [28.6, 1.35, 1.35], [29.6, 0.4, 0.4], [31.2, 0.05, 0.05]], pick(detail, 4, 4, 6, 12), SLATE_B, { capTop: false });

  // Paving of the court of honour and of the small courts.
  const paving = (x0, z0, x1, z1) => {
    quad4(out, 'trim', [x0, 0.36, z1], [x1, 0.36, z1], [x1, 0.36, z0], [x0, 0.36, z0], COURT);
  };
  paving(-32.6, -214.5, 32.6, -110.4);
  for (const s of [-1, 1]) for (const [a, b] of [[-213.6, -169.2], [-155.7, -111.3]]) paving(Math.min(s * 45.9, s * 83.3), a, Math.max(s * 45.9, s * 83.3), b);

  chimneys(out, detail);
  portal(out, detail);
}

function chimneys(out, detail) {
  if (detail < 2) return;
  const stack = (x, z, along) => {
    const [w, d] = along ? [0.95, 0.5] : [0.5, 0.95];
    box(out, 'trim', [x - w, 19, z - d], [x + w, 25.6, z + d], BRICK);
    if (detail === 3) box(out, 'trim', [x - w - 0.12, 25.2, z - d - 0.12], [x + w + 0.12, 25.5, z + d + 0.12], WARM, true);
  };
  for (const s of [-1, 1]) {
    for (const x of [27, 40, 53, 60.5, 67.5, 75]) stack(s * x, -222.3, true);
    for (const z of [-205, -190, -176, -148, -133, -119]) stack(s * 91.8, z, false);
    for (const z of [-200, -182, -142, -124]) stack(s * 38, z, false);
    for (const x of [55, 74]) {
      stack(s * x, -163.6, true);
      stack(s * x, -103, true);
    }
    stack(s * 40.5, -72, false);
  }
}

/** A relief of convex plates on a facade: each has its outline in [u, y] and the depths of its back and front. */
function plates(out, F, list, color) {
  for (const [points, back, front] of list) {
    const mid = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    const [o, n] = [F.P(...mid, back), F.P(...mid, front)];
    facing(out, 'trim', points.map(([u, y]) => F.P(u, y, front)), n.map((v, i) => v - o[i]), color);
    for (const [i, p] of points.entries()) {
      const q = points[(i + 1) % points.length],
        m = F.P((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, back);
      facing(out, 'trim', [F.P(...p, back), F.P(...q, back), F.P(...q, front), F.P(...p, front)], m.map((v, k) => v - o[k]), color);
    }
  }
}
const disc = (u, y, r, n = 8) =>
  Array.from({ length: n }, (_, i) => [u + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n)]);

/** Louis XIV on horseback over a plinth, with a seated figure on each side, in the great arch. */
function kingsRelief(out, F, d) {
  const [a, b, c] = [d + 0.35, d + 0.75, d + 1];
  plates(out, F, [
    [[[-1.75, 18.8], [-1.6, 18.2], [-1.1, 17.9], [0.9, 17.9], [1.5, 18.3], [1.5, 19], [0.9, 19.2], [-1.2, 19.2]], d, b],
    [[[0.8, 18.9], [1.5, 18.4], [2.15, 19.7], [1.8, 20.2], [1.2, 20]], d, b],
    [[[1.7, 20.25], [1.8, 19.75], [2.65, 19.1], [2.9, 19.4], [2.2, 20.3]], d, b],
    [[[-1.65, 18.6], [-0.95, 18.2], [-1.2, 16.6], [-1.55, 16.6]], d, b],
    [[[-1.1, 18.3], [-0.5, 18], [-0.45, 16.6], [-0.8, 16.6]], d, a],
    [[[0.65, 18.1], [1.2, 18.1], [1.1, 16.6], [0.75, 16.6]], d, a],
    [[[1, 18.5], [1.4, 18.1], [2.25, 17.75], [2.15, 18.15]], d, b],
    [[[1.9, 18.1], [2.25, 17.9], [2, 17], [1.75, 17.05]], d, b],
    [[[-1.6, 19], [-1.6, 18.5], [-2, 17.2], [-2.3, 17.3], [-2.15, 18.6]], d, a],
    [[[-0.45, 19.1], [0.4, 19.1], [0.5, 20.4], [0.2, 20.6], [-0.35, 20.6], [-0.5, 20.4]], d, c],
    [[[-0.2, 19.4], [0.45, 19.4], [0.6, 18.1], [0.3, 18]], d, c],
    [[[-0.4, 20.5], [-0.4, 19.2], [-1.2, 19.3], [-0.9, 19.9]], d, b],
    [[[0.35, 20.5], [0.35, 20.05], [1.25, 20.45], [1.2, 20.7]], d, c],
    [disc(0.08, 20.92, 0.32), d, c],
    ...[-1, 1].flatMap((s) => [
      [[[s * 3, 14.45], [s * 5.3, 14.45], [s * 5, 15.8], [s * 3.2, 15.7]], d, c],
      [[[s * 4, 15.6], [s * 5, 15.6], [s * 4.95, 16.8], [s * 4.7, 17], [s * 4.3, 17], [s * 4.05, 16.8]], d, b],
      [[[s * 4.15, 16.8], [s * 4.25, 16.4], [s * 3.2, 16.1], [s * 3.1, 16.4]], d, b],
      [disc(s * 4.45, 17.35, 0.33), d, b],
    ]),
  ], PALE);
}

/** A standing figure of height h with a crested helmet and one hand on a shield. */
function statue(out, [x, y, z], h, color, side) {
  const r = h * 0.17;
  lathe(out, 'trim', [x, z], [[y, r * 1.15, r * 1.1], [y + h * 0.3, r, r * 0.9], [y + h * 0.52, r * 0.76, r * 0.68], [y + h * 0.7, r * 1.05, r * 0.75], [y + h * 0.81, r * 0.7, r * 0.52], [y + h * 0.86, r * 0.34, r * 0.34], [y + h * 0.9, r * 0.44, r * 0.44], [y + h * 0.95, r * 0.4, r * 0.42], [y + h, r * 0.1, r * 0.2]], 8, color, {});
  beam(out, 'trim', [x + side * r * 0.7, y + h * 0.75, z], [x + side * r * 1.75, y + h * 0.5, z - r * 0.5], r * 0.42, r * 0.42, color);
  beam(out, 'trim', [x - side * r * 0.7, y + h * 0.75, z], [x - side * r * 1.5, y + h * 0.48, z - r * 0.4], r * 0.42, r * 0.42, color);
  beam(out, 'trim', [x - side * r * 1.6, y, z - r * 0.6], [x - side * r * 1.6, y + h * 0.46, z - r * 0.6], r * 0.9, r * 0.3, color);
}

/** The north portal: concave shoulders, the great arch with the king on horseback, door and windows. */
function portal(out, detail) {
  const z = -233.1,
    F = facade([0, z], [-1, 0]),
    steps = pick(detail, 6, 8, 12, 24),
    r = 9.6,
    spring = 14.4;
  // The bay's body, its barrel roof and its flanks.
  walls(out, 'stone', [-9.7, z, 9.7, -221], FOOT, spring, STONE);
  const outer = roundArch(r, steps),
    back = -14;
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, y] = outer[i],
      [b, Y] = outer[i + 1];
    facing(out, 'lead', [F.P(a, spring + y, 0), F.P(b, spring + Y, 0), F.P(b, spring + Y, back), F.P(a, spring + y, back)], [-(a + b) / 2, (y + Y) / 2 + 0.01, 0], LEAD);
  }
  const curve = [[9.7, z], [10.6, -231.5], [11.6, -230], [13.2, -228.7], [16.6, -227.7]];
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < curve.length; i++) {
      const [x, zz] = curve[i],
        [X, Z] = curve[i + 1];
      facing(out, 'stone', [[s * x, FOOT, zz], [s * X, FOOT, Z], [s * X, EAVE, Z], [s * x, EAVE, zz]], [s, 0, -1], STONE);
      facing(out, 'slate', [[s * x, EAVE, zz], [s * X, EAVE, Z], [s * 9, 21.5, -223.5]], [s * 0.3, 1, -0.5], SLATE);
    }
  }
  const inner = roundArch(7.2, steps);
  // Tympanum set back behind the carved archivolt.
  const tym = detail > 1 ? -0.9 : 0;
  if (detail > 1) {
    band(out, 'trim', F, inner.map(([a, y]) => [a, spring + y]), outer.map(([a, y]) => [a, spring + y]), 0.35, PALE, true);
    for (let i = 0; i + 1 < inner.length; i++) {
      const [a, y] = inner[i],
        [b, Y] = inner[i + 1];
      facing(out, 'trim', [F.P(a, spring + y, 0.35), F.P(b, spring + Y, 0.35), F.P(b, spring + Y, tym), F.P(a, spring + y, tym)], [a + b, -(y + Y), 0], WARM);
    }
    if (detail === 3) band(out, 'trim', F, roundArch(7.9, steps).map(([a, y]) => [a, spring + y]), roundArch(8.9, steps).map(([a, y]) => [a, spring + y]), 0.6, WARM, true);
  }
  fan(out, 'stone', inner.slice().reverse().map(([a, y]) => F.P(a, spring + y, tym + (detail > 1 ? 0 : 0.12))), WARM);
  flat(out, 'trim', F, -9.7, 9.7, 13.5, spring, 0.3, PALE);
  facing(out, 'trim', [F.P(-7.2, spring, 0.3), F.P(7.2, spring, 0.3), F.P(7.2, spring, tym), F.P(-7.2, spring, tym)], [0, 1, 0], PALE);
  // Louis XIV on horseback between two seated figures.
  if (detail === 3) kingsRelief(out, F, tym);
  else if (detail > 1) {
    const at = (u, y) => F.P(u, y, tym + 0.55);
    beam(out, 'trim', at(-1.5, 18.4), at(1.4, 18.9), 0.7, 1.1, PALE);
    beam(out, 'trim', at(1.2, 18.9), at(2.3, 20.2), 0.5, 0.7, PALE);
    beam(out, 'trim', at(-0.2, 19), at(-0.1, 21), 0.6, 0.8, PALE);
    for (const u of [-1.3, 1]) beam(out, 'trim', at(u, 18.3), at(u + 0.25, 16.7), 0.35, 0.4, PALE);
    for (const s of [-1, 1]) {
      beam(out, 'trim', at(s * 4.4, 14.5), at(s * 4, 16.6), 0.9, 1.3, PALE);
      beam(out, 'trim', at(s * 4.4, 14.9), at(s * 2.9, 14.8), 0.7, 0.8, PALE);
    }
    fbox(out, 'trim', F, -2.4, 2.4, 14.4, 16.6, tym, tym + 0.7, WARM);
  }
  // Door, three tall windows, oculi, and pilaster pairs with the statues of Mars and Minerva.
  const door = arch(0, 2.3, 0, 4.7, pick(detail, 3, 3, 5, 10));
  pane(out, 'glass', F, door, 0.12, DARK);
  for (const u of [-4.3, 0, 4.3]) {
    const o = arch(u, 1.05, 8.9, 12.1, pick(detail, 2, 2, 3, 6), 0.5);
    pane(out, 'glass', F, o, 0.14, GLASS);
    if (detail > 1) band(out, 'trim', F, o, arch(u, 1.4, 8.7, 12.15, pick(detail, 2, 2, 3, 6), 0.6), 0.22, PALE, detail === 3);
  }
  if (detail < 2) return;
  band(out, 'trim', F, door, arch(0, 2.9, 0, 4.7, detail === 3 ? 10 : 5), 0.4, PALE, true);
  fbox(out, 'trim', F, -9.7, 9.7, 7.8, 8.3, -0.05, 0.4, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    fan(out, 'glass', circle(F, s * 4.4, 6.2, 0.62, 0.1, detail === 3 ? 14 : 8), DARK);
    flat(out, 'glass', F, s * 4.4 - 0.7, s * 4.4 + 0.7, 1.2, 4.2, 0.1, GLASS);
    for (const u of [7, 8.7]) fbox(out, 'trim', F, s * u - 0.55, s * u + 0.55, 0, 13.5, 0, 0.45, PALE);
    fbox(out, 'stone', F, s * 7.9 - 1.6, s * 7.9 + 1.6, FOOT, 3.2, 0.3, 2.6, STONE);
    if (detail === 3) {
      statue(out, F.P(s * 7.9, 3.2, 1.45), 4, PALE, s);
      continue;
    }
    const at = (u, y) => F.P(s * 7.9 + u, y, 1.5);
    beam(out, 'trim', at(-0.2, 3.2), at(0, 5.6), 1.3, 1.3, PALE);
    beam(out, 'trim', at(0, 5.5), at(0.1, 6.5), 0.55, 0.55, PALE);
    beam(out, 'trim', at(0.5, 5.2), at(1.1, 4), 0.4, 0.5, PALE);
  }
}

// ------------------------------------------------------------------------------ the low courts

/** Ranges of one tall storey under mansards, round the courts beside the Dôme. */
function lowCourts(out, detail) {
  const range = ([x0, z0, x1, z1], ridge, axis, hips) => {
    walls(out, 'stone', [x0, z0, x1, z1], FOOT, 5.7, LOW);
    const i = 1.15,
      a = [x0 - 0.2, z0 - 0.2, x1 + 0.2, z1 + 0.2],
      b = [x0 + i, z0 + i, x1 - i, z1 - i];
    for (const [p, q, P, Q, n] of [
      [[a[0], a[3]], [a[2], a[3]], [b[0], b[3]], [b[2], b[3]], [0, 0.4, 1]],
      [[a[0], a[1]], [a[2], a[1]], [b[0], b[1]], [b[2], b[1]], [0, 0.4, -1]],
      [[a[0], a[1]], [a[0], a[3]], [b[0], b[1]], [b[0], b[3]], [-1, 0.4, 0]],
      [[a[2], a[1]], [a[2], a[3]], [b[2], b[1]], [b[2], b[3]], [1, 0.4, 0]],
    ])
      facing(out, 'slate', [[p[0], 5.7, p[1]], [q[0], 5.7, q[1]], [Q[0], 8.8, Q[1]], [P[0], 8.8, P[1]]], n, SLATE);
    roof(out, 'slate', b, 8.8, ridge, axis, SLATE_B, { over: 0.02, hips });
  };
  range([-138.4, -102.2, -126.5, 23.3], 11.9, 'z');
  range([-138.2, 11.6, -40, 23.1], 11.9, 'x');
  range([-50.2, -43.1, -40, 23], 11.2, 'z');
  range([-138, -43.2, -40.2, -31], 11.8, 'x');
  range([-98.4, -93, -86.6, 23], 11, 'z', [0, null]);
  range([-138, -102.2, -100.5, -93], 10.9, 'x');
  range([40.2, -42.9, 53.6, 22.5], 10, 'z', [0, null]);
  range([40.3, 13, 134.9, 22.5], 10.2, 'x');
  range([126, -103.6, 135.2, 22.4], 9.9, 'z');
  range([42, -23.6, 134, -13.4], 10.2, 'x');
  range([50.4, -60.4, 135, -47.6], 9.9, 'x', [0, null]);
  range([85.6, -60, 95.8, 22], 10, 'z');
  range([82.6, -94, 93, -52], 10, 'z', [0, null]);
  range([100.2, -103.4, 135, -93], 10, 'x', [0, null]);
  const fronts = [
    front('x', -138.4, -1, -102.2, 23.3), front('z', 23.3, 1, -138.4, -40), front('x', -40, 1, -42, 23), front('z', -102.2, -1, -138, -101.5),
    front('x', 135.1, 1, -103.6, 22.5), front('z', 22.5, 1, 40.2, 135), front('x', 40.2, -1, -41, 22.5), front('z', -103.6, -1, 101.5, 135),
  ];
  const courts = [
    [-126.5, -93, -98.4, -43.2], [-86.6, -92, -46, -43.2], [-126.5, -31, -98.4, 11.6], [-86.6, -31, -50.2, 11.6],
    [53.6, -13.4, 85.6, 13], [95.8, -13.4, 126, 13], [53.6, -47.6, 85.6, -23.6], [95.8, -47.6, 126, -23.6], [93, -93, 126, -60.4], [46, -97, 82.6, -60.4],
  ];
  const n = fronts.length;
  for (const [x0, z0, x1, z1] of courts) fronts.push(front('x', x0, 1, z0, z1), front('x', x1, -1, z0, z1), front('z', z0, 1, x0, x1), front('z', z1, -1, x0, x1));
  fronts.forEach((f, k) => {
    // Fronts that belong to the Hôtel's own tall ranges keep their storeys.
    if ([5, 6, 36, 38].includes(k - n)) return;
    const outer = k < n;
    if (detail === 1) return flat(out, 'glass', f.F, f.u0 + 1.5, f.u1 - 1.5, 1.5, 3.9, 0.16, SHADE);
    if (detail === 2) flat(out, 'trim', f.F, f.u0, f.u1, 5.3, 5.72, 0.14, PALE);
    else fbox(out, 'trim', f.F, f.u0, f.u1, 5.2, 5.72, -0.05, 0.3, PALE, { bottom: true });
    for (const [u] of bays(f, detail === 3 ? 4 : outer ? 4.8 : 7)) {
      window(out, f.F, u, 0.62, 0.9, 3.8, detail, outer);
      if (detail === 2) {
        if (outer) flat(out, 'glass', f.F, u - 0.55, u + 0.55, 6.3, 7.8, -0.1, PALE);
        continue;
      }
      if (!outer && Math.round(u) % 2) continue;
      fbox(out, 'trim', f.F, u - 0.72, u + 0.72, 5.75, 7.9, -1.3, 0.02, PALE);
      flat(out, 'glass', f.F, u - 0.48, u + 0.48, 6.05, 7.6, 0.08, GLASS);
    }
  });
}

// ------------------------------------------------------------------------------ the soldiers' church

function saintLouis(out, detail) {
  box(out, 'stone', [-13.2, FOOT, -103], [13.2, 14.9, -40], STONE);
  for (const s of [-1, 1]) facing(out, 'lead', [[s * 13.4, 14.9, -103], [s * 13.4, 14.9, -40], [s * 7.9, 16.4, -40], [s * 7.9, 16.4, -103]], [s * 0.2, 1, 0], LEAD);
  walls(out, 'stone', [-8, -105, 8, -38], 14, 25.6, STONE);
  roof(out, 'slate', [-8, -105, 8, -36], 25.6, 34.8, 'z', SLATE, { hips: [8, 6], over: 0.5 });
  for (const s of [-1, 1]) {
    const F = facade([s * 8, 0], [0, -s]),
      A = facade([s * 13.2, 0], [0, -s]);
    for (let i = 0; i < 9; i++) {
      const u = s * (47.5 + i * 6),
        steps = pick(detail, 2, 2, 4, 8),
        o = arch(u, 1.55, 18.2, 21.6, steps);
      pane(out, 'glass', F, o, 0.1, GLASS);
      if (detail < 2) {
        if (i % 2) flat(out, 'glass', A, u - 1.6, u + 1.4, 3, 11.5, 0.14, GLASS);
        continue;
      }
      const w = arch(u, 1.25, 8.4, 11.2, steps);
      pane(out, 'glass', A, w, 0.08, GLASS);
      window(out, A, u, 0.8, 2.6, 5.6, detail);
      if (detail === 3) {
        band(out, 'trim', F, o, arch(u, 1.95, 18, 21.6, steps), 0.16, PALE);
        band(out, 'trim', A, w, arch(u, 1.55, 8.2, 11.2, steps), 0.14, PALE);
      }
      // Buttresses over the aisles.
      const z = -s * (u + s * 3) ;
      const x = [s * 7.9, s * 12.9];
      for (const d of [-1, 1]) facing(out, 'stone', [[x[0], 15, z + d * 0.4], [x[1], 14.9, z + d * 0.4], [x[1], 16.4, z + d * 0.4], [x[0], 22.4, z + d * 0.4]], [0, 0, d], STONE);
      facing(out, 'lead', [[x[1], 16.4, z - 0.4], [x[1], 16.4, z + 0.4], [x[0], 22.4, z + 0.4], [x[0], 22.4, z - 0.4]], [s, 1, 0], LEAD);
      facing(out, 'stone', [[x[1], 14.5, z - 0.4], [x[1], 14.5, z + 0.4], [x[1], 16.4, z + 0.4], [x[1], 16.4, z - 0.4]], [s, 0, 0], STONE);
      if (detail === 3) box(out, 'stone', [s > 0 ? 13 : -13.9, FOOT, z - 0.55], [s > 0 ? 13.9 : -13, 13.9, z + 0.55], STONE);
    }
    if (detail > 1)
      for (const [G, y, Y] of [[F, 24.7, 25.6], [A, 14.2, 14.95]]) fbox(out, 'trim', G, Math.min(s * 40, s * 103), Math.max(s * 40, s * 103), y, Y, -0.05, 0.4, PALE, { bottom: true });
    // The round sacristies beside the choir.
    lathe(out, 'stone', [s * 13.2, -37.6], [[FOOT, 4, 4], [14.2, 4, 4]], pick(detail, 6, 8, 10, 20), STONE, { capTop: false });
    lathe(out, 'lead', [s * 13.2, -37.6], [[14.2, 4.3, 4.3], [15, 2.6, 2.6], [15.6, 0, 0]], pick(detail, 6, 8, 10, 20), LEAD, { capTop: false });
  }
  // The oval sanctuary the two churches share, under its lead cap.
  const n = pick(detail, 8, 12, 18, 32),
    at = [0, -30.5];
  lathe(out, 'stone', at, [[FOOT, 12.2, 9.6], [26.2, 12.2, 9.6]], n, STONE, { capTop: false });
  if (detail > 1) lathe(out, 'trim', at, [[25.2, 12.1, 9.5], [25.6, 12.7, 10.1], [26.3, 12.7, 10.1], [26.3, 12, 9.4]], n, PALE, { capTop: false });
  lathe(out, 'lead', at, [[26.2, 12, 9.4], [28.6, 11, 8.6], [31, 8.4, 6.6], [32.6, 4.8, 3.8], [33.2, 0, 0]], n, LEAD, { capTop: false });
}

// ------------------------------------------------------------------------------ the Dôme church

const SIDE = 25.2;
const TOP = 27.8;

function domeBlock(out, detail) {
  const steps = pick(detail, 3, 3, 5, 10);
  walls(out, 'stone', [-SIDE, -25.4, SIDE, 25.1], FOOT, TOP + 0.1, STONE);
  facing(out, 'lead', [[-SIDE, TOP, -25.4], [SIDE, TOP, -25.4], [SIDE, TOP, 25.1], [-SIDE, TOP, 25.1]], [0, 1, 0], LEAD);
  const order = (F, u0, u1, d = 0) => {
    if (detail < 2) return flat(out, 'trim', F, u0, u1, 12.6, 14.8, d + 0.15, PALE);
    const parts = [[FOOT, 1.6, 0.35], [12.6, 13.9, 0.2], [13.9, 14.8, 0.75], [14.8, 15.8, 0.3], [25.3, 26.7, 0.2], [26.7, TOP, 0.8]];
    for (const [y, Y, p] of detail === 3 ? parts : [[13.4, 14.8, 0.6], [26, TOP, 0.65]])
      fbox(out, 'trim', F, u0 - (p > 0.5 ? p : 0), u1 + (p > 0.5 ? p : 0), y, Y, d - 0.05, d + p, PALE, { bottom: y > 0 });
  };
  const rail = (F, u0, u1, d = 0, base = TOP) => {
    if (detail < 2) return fbox(out, 'trim', F, u0, u1, base, base + 1.7, d - 0.4, d + 0.05, PALE);
    fbox(out, 'trim', F, u0, u1, base, base + 0.45, d - 0.45, d, PALE);
    fbox(out, 'trim', F, u0, u1, base + 1.4, base + 1.7, d - 0.42, d - 0.02, PALE, { bottom: true });
    const n = Math.round((u1 - u0) / (detail === 3 ? 0.62 : 3.4)),
      w = detail === 3 ? 0.13 : 0.3;
    for (let i = 0; i <= n; i++) {
      const u = u0 + w + ((u1 - u0 - 2 * w) * i) / n,
        k = i % 8 === 0 ? 2.4 : 1;
      flat(out, 'trim', F, Math.max(u0, u - w * k), Math.min(u1, u + w * k), base + 0.4, base + 1.42, d - 0.12, PALE);
      flat(out, 'trim', facade([F.P(0, 0, 0)[0], F.P(0, 0, 0)[2]], F.along.map((v) => -v)), -Math.min(u1, u + w * k), -Math.max(u0, u - w * k), base + 0.4, base + 1.42, 0.32 - d, WARM);
    }
  };
  const pilaster = (F, u, d = 0, half = 0.6) => {
    if (detail < 2) return;
    if (detail === 2) return [[FOOT, 13.4], [14.8, 26]].forEach(([y, Y]) => flat(out, 'trim', F, u - half, u + half, y, Y, d + 0.18, PALE));
    fbox(out, 'trim', F, u - half, u + half, 1.6, 12.6, d - 0.05, d + 0.28, PALE);
    fbox(out, 'trim', F, u - half * 0.92, u + half * 0.92, 15.8, 25.3, d - 0.05, d + 0.26, PALE);
  };
  // East and west sides, each with a gabled middle bay and its great window.
  for (const s of [-1, 1]) {
    const E = facade([s * SIDE, 0], [0, -s]),
      M = facade([s * 27.8, 0], [0, -s]);
    walls(out, 'stone', s > 0 ? [SIDE - 0.5, -8.4, 27.8, 8.4] : [-27.8, -8.4, 0.5 - SIDE, 8.4], FOOT, TOP + 0.1, STONE);
    roof(out, 'lead', s > 0 ? [16, -8.4, 27.8, 8.4] : [-27.8, -8.4, -16, 8.4], TOP, 31.4, 'x', LEAD, { hips: [0, 0], over: 0.7, gable: ['stone', STONE] });
    order(E, -25.4, -8.4);
    order(E, 8.4, 25.1);
    order(M, -8.4, 8.4);
    rail(E, -25.4, -8.6);
    rail(E, 8.6, 25.1);
    const big = arch(0, 2.3, 16.4, 21, steps, 0.8);
    pane(out, 'glass', M, big, 0.12, GLASS);
    window(out, M, 0, 1.3, 4.2, 9.8, detail);
    for (const u of [-16.5, 16.5]) {
      window(out, E, u, 1.15, 4.4, 9.4, detail);
      window(out, E, u, 1.1, 17, 21.2, detail);
    }
    if (detail > 1) {
      band(out, 'trim', M, big, arch(0, 2.8, 16.2, 21, steps, 0.85), 0.3, PALE, true);
      for (const [p, q] of [[-9.1, 0], [9.1, 0]]) {
        const k = p < 0 ? 1.9 : -1.9;
        const o = [M.P(p, TOP, 0.8), M.P(q, 31.6, 0.8), M.P(q, 30.6, 0.8), M.P(p + k, TOP, 0.8)];
        facing(out, 'trim', o, [s, 0, 0], PALE);
        facing(out, 'trim', [o[2], o[3], M.P(p + k, TOP, 0), M.P(q, 30.6, 0)], [0, -1, 0], WARM);
        facing(out, 'trim', [o[0], o[1], M.P(q, 31.6, -0.3), M.P(p, TOP, -0.3)], [0, 1, 0], PALE);
      }
      for (const u of [-7.4, 7.4]) pilaster(M, u);
      for (const u of [-24.2, -22.4, -10, 10, 22.2, 24]) pilaster(E, u);
    }
    // Lead cupolas over the four chapels.
    for (const z of [-9.5, 9.5]) lathe(out, 'lead', [s * 22.2, z], [[TOP, 2.1, 2.1], [28.7, 2.1, 2.1], [29.9, 1.4, 1.4], [30.7, 0.3, 0.3]], pick(detail, 5, 5, 8, 14), LEAD, { capTop: false });
    // North side beside the sanctuary.
    const N = facade([0, -25.4], [-1, 0]);
    order(N, s > 0 ? -25.2 : 12.6, s > 0 ? -12.6 : 25.2);
    rail(N, s > 0 ? -25.2 : 12.8, s > 0 ? -12.8 : 25.2);
    window(out, N, -s * 19, 1.1, 17, 21.2, detail);
    window(out, N, -s * 19, 1.15, 4.4, 9.4, detail);
  }
  // South front: wall, two steps forward and the portico of the centre in two orders.
  const S = facade([0, 25.1], [1, 0]),
    B = facade([0, 27.4], [1, 0]);
  walls(out, 'stone', [-21.6, 24.6, 21.6, 27.4], FOOT, TOP + 0.05, STONE);
  walls(out, 'stone', [-13.3, 24.6, 13.3, 28.2], FOOT, 30, STONE);
  for (const s of [-1, 1]) {
    order(S, s > 0 ? 21.6 : -25.2, s > 0 ? 25.2 : -21.6);
    order(B, s > 0 ? 13.3 : -21.6, s > 0 ? 21.6 : -13.3);
    rail(B, s > 0 ? 13.6 : -21.6, s > 0 ? 21.6 : -13.6);
    for (const u of [14.4, 16, 20.6]) pilaster(B, s * u, 0, 0.5);
    pilaster(S, s * 23.6);
    window(out, B, s * 18.3, 1.15, 4.4, 9.4, detail);
    window(out, B, s * 18.3, 1.1, 17, 21.2, detail);
    if (detail > 1) box(out, 'trim', [s * 18.3 - 1.2, 2.2, 27.4], [s * 18.3 + 1.2, 3.4, 28], PALE);
  }
  const W = facade([0, 28.2], [1, 0]);
  flat(out, 'glass', W, -1.7, 1.7, 1.6, 9.8, 0.15, DARK);
  pane(out, 'glass', W, arch(0, 1.7, 16.6, 21.4, steps, 0.7), 0.15, GLASS);
  if (detail > 1) {
    band(out, 'trim', W, frame(0, 1.7, 1.6, 9.8), frame(0, 2.2, 1.6, 10.4), 0.3, PALE, true);
    for (const s of [-1, 1]) for (const y of [4.2, 17]) flat(out, 'trim', W, s * 8.2 - 0.8, s * 8.2 + 0.8, y, y + 4, 0.1, SHADE);
  }
  // Entablatures and roof of the two planes of the portico.
  for (const [half, z, top] of [[13.3, 30.1, 30.3], [7.6, 31.9, 28.2]]) {
    const F = facade([0, z], [1, 0]);
    box(out, 'trim', [-half, 12.6, 27.8], [half, 13.9, z], PALE, true);
    box(out, 'trim', [-half - 0.6, 13.9, 27.8], [half + 0.6, 14.8, z + 0.6], PALE, true);
    box(out, 'trim', [-half, 14.8, 27.8], [half, 15.8, z], PALE);
    box(out, 'trim', [-half, 25.3, 27.8], [half, 26.7, z], PALE, true);
    box(out, 'trim', [-half - 0.7, 26.7, 27.8], [half + 0.7, TOP, z + 0.7], PALE, true);
    box(out, 'stone', [-half, TOP, z - 6], [half, top, z], STONE);
    if (detail > 1 && half > 10) fbox(out, 'trim', F, -half - 0.2, half + 0.2, 29.8, 30.4, -0.5, 0.3, PALE, { bottom: true });
    const us = half > 10 ? [9.2, 12.4] : [4.5, 6.9];
    for (const u of us)
      for (const s of [-1, 1]) {
        const c = z - 0.75;
        if (detail === 1) {
          for (const [y, Y] of [[FOOT, 12.6], [15.8, 25.3]]) lathe(out, 'trim', [s * u, c], [[y, 0.75, 0.75], [Y, 0.7, 0.7]], 4, PALE, { capTop: false, rotation: Math.PI / 4 });
          continue;
        }
        box(out, 'trim', [s * u - 1, FOOT, c - 1], [s * u + 1, 1.8, c + 0.9], PALE);
        column(out, 'trim', s * u, c, 1.8, 12.62, 0.7, detail === 3 ? 14 : 5, PALE);
        column(out, 'trim', s * u, c, 15.8, 25.32, 0.62, detail === 3 ? 14 : 5, PALE);
      }
  }
  // The pediment with its carved field.
  const P = facade([0, 32.6], [1, 0]);
  roof(out, 'lead', [-8.3, 21, 8.3, 32.5], 28.1, 33, 'z', LEAD, { hips: [0, 0], over: 0.1, gable: ['stone', STONE] });
  if (detail > 1) {
    for (const s of [-1, 1]) {
      const o = [P.P(s * 8.5, 28, 0), P.P(0, 33.2, 0), P.P(0, 32.2, 0), P.P(s * 6.7, 28, 0)];
      facing(out, 'trim', o, [0, 0, 1], PALE);
      facing(out, 'trim', [o[2], o[3], P.P(s * 6.7, 28, -0.6), P.P(0, 32.2, -0.6)], [0, -1, 0], WARM);
      facing(out, 'trim', [o[0], o[1], P.P(0, 33.2, -0.7), P.P(s * 8.5, 28, -0.7)], [0, 1, 0], PALE);
    }
    fan(out, 'trim', circle(P, 0, 29.5, 0.95, -0.02, detail === 3 ? 12 : 6), PALE);
    beam(out, 'trim', [-3.8, 28.6, 32.55], [3.8, 28.6, 32.55], 0.5, 0.5, PALE);
    // Four Virtues on the shoulders of the upper order.
    for (const s of [-1, 1]) for (const [x, z] of [[14.6, 27.6], [21, 27.2]]) beam(out, 'trim', [s * x, 14.8, z + 0.6], [s * x, 17.7, z + 0.6], 0.7, 0.8, PALE);
  }
  // The flight of steps before the door.
  const n = pick(detail, 2, 2, 5, 10);
  for (let i = 0; i < n; i++) box(out, 'trim', [-9.4 - i * (4 / n), FOOT, 28], [9.4 + i * (4 / n), 1.6 - (i * 1.6) / n, 32.6 + ((i + 1) * 5) / n], i % 2 ? WARM : PALE);
}

const DOME_AT = [[55.2, 14.35], [57, 13.95], [58.8, 13.35], [60.6, 12.65], [62.2, 11.95], [63.8, 11.1], [65.3, 10.15], [66.6, 9.1], [67.8, 8], [68.9, 6.9], [69.9, 5.8], [71.1, 5.1]];
const domeRadius = (y) => {
  let i = 1;
  while (i < DOME_AT.length - 1 && DOME_AT[i][0] < y) i++;
  const [a, r] = DOME_AT[i - 1],
    [b, R] = DOME_AT[i];
  return r + ((R - r) * (y - a)) / (b - a);
};

function drum(out, detail) {
  const at = [0, 0],
    n = pick(detail, 12, 12, 12, 48),
    rot = Math.PI / 12;
  lathe(out, 'stone', at, [[TOP - 0.3, 17.2, 17.2], [33.4, 17.2, 17.2], [34.2, 16.6, 16.6]], n, STONE, { rotation: rot });
  if (detail > 1) lathe(out, 'trim', at, [[32.7, 17, 17], [33, 17.6, 17.6], [33.5, 17.6, 17.6], [33.5, 16.6, 16.6]], n, PALE, { rotation: rot, capTop: false });
  const R = 15.2,
    half = R * Math.tan(Math.PI / 12);
  const steps = pick(detail, 2, 2, 4, 8);
  for (let i = 0; i < 12; i++) {
    // A window on each face, a pair of columns at each corner.
    const a = ((i + 0.5) / 12) * 2 * Math.PI,
      F = tangent(at, R, a);
    flat(out, 'stone', F, -half, half, 34, 43.4, 0, STONE);
    const o = arch(0, 1.45, 35, 41.4, steps, 0.35);
    pane(out, 'glass', F, o, 0.1, GLASS);
    if (detail > 1) band(out, 'trim', F, o, arch(0, 1.85, 34.8, 41.4, steps, 0.6), 0.25, PALE, detail === 3);
    const c = (i / 12) * 2 * Math.PI,
      pier = i % 3 !== 0,
      r = pier ? 17.5 : 16.2,
      T = tangent(at, r, c);
    if (pier) {
      fbox(out, 'stone', T, -2, 2, TOP - 0.2, 34.2, -3, 1.1, STONE);
      fbox(out, 'stone', T, -1.8, 1.8, 34, 43.5, -3, -0.35, STONE);
      fbox(out, 'trim', T, -2.1, 2.1, 43.4, 44.9, -3, 0.9, PALE, { bottom: true });
      fbox(out, 'trim', T, -2.6, 2.6, 44.9, 46.3, -3, 1.4, PALE, { bottom: true });
      if (detail > 1) fbox(out, 'trim', T, -2.2, 2.2, 46.3, 48, -3, 1, PALE);
    }
    for (const s of [-1, 1]) {
      const p = T.P(s * 1.15, 0, pier ? 0.2 : 0);
      if (detail === 1) {
        flat(out, 'trim', T, s * 1.15 - 0.6, s * 1.15 + 0.6, 34.2, 43.4, pier ? 0.2 : 0.1, PALE);
        continue;
      }
      column(out, 'trim', p[0], p[2], 34.2, 43.42, 0.6, detail === 3 ? 12 : 4, PALE);
    }
    // Attic: arched lights between shafts, and scrolls over the piers.
    const A = tangent(at, 14.4, a),
      w = 14.4 * Math.tan(Math.PI / 12);
    flat(out, 'stone', A, -w, w, 46.2, 53.8, 0, STONE);
    const l = arch(0, 1.25, 48.6, 51.2, steps);
    pane(out, 'glass', A, l, 0.1, GLASS);
    if (detail > 1) band(out, 'trim', A, l, arch(0, 1.6, 48.4, 51.2, steps), 0.2, PALE, detail === 3);
    const C = tangent(at, 14.9, c);
    if (detail > 1) for (const s of [-1, 1]) fbox(out, 'trim', C, s * 1.1 - 0.4, s * 1.1 + 0.4, 46.3, 53.6, -0.6, 0.1, PALE);
    if (pier) {
      const curl = detail > 1 ? [[3.6, 47.6], [3.5, 48.9], [2.4, 50], [1.3, 51.4], [0.8, 53], [0, 53.4]] : [[3.4, 47.6], [0.4, 53]];
      const side = (s) => [[0, 46.4], [curl[0][0], 46.4], ...curl].map(([d, y]) => C.P(s * 0.75, y, d - 0.3));
      const n0 = C.P(1, 0, 0).map((v, k) => v - C.P(0, 0, 0)[k]);
      facing(out, 'stone', side(1), n0, STONE);
      facing(out, 'stone', side(-1), n0.map((v) => -v), STONE);
      const [p, q] = [side(1), side(-1)],
        o = C.P(0, 0, 1).map((v, k) => v - C.P(0, 0, 0)[k]);
      for (let k = 1; k + 1 < p.length; k++) facing(out, 'trim', [p[k], q[k], q[k + 1], p[k + 1]], [o[0], 0.6, o[2]], PALE);
    }
    if (detail > 1) {
      const u = [15 * Math.cos(c), 15 * Math.sin(c)];
      lathe(out, 'trim', u, [[54.9, 0.4, 0.4], [55.8, 0.62, 0.62], [56.5, 0.3, 0.3], [57.4, 0.08, 0.08]], detail === 3 ? 8 : 4, WARM, { capTop: false });
    }
  }
  const ringBand = (y, Y, r, p) =>
    lathe(out, 'trim', at, detail > 1 ? [[y, r - 1.5, r - 1.5], [y, r + p * 0.4, r + p * 0.4], [y + (Y - y) * 0.55, r + p * 0.5, r + p * 0.5], [y + (Y - y) * 0.7, r + p, r + p], [Y, r + p, r + p], [Y, r - 2, r - 2]] : [[y, r + p * 0.6, r + p * 0.6], [Y, r + p * 0.6, r + p * 0.6], [Y, r - 2, r - 2]], n, PALE, { rotation: rot, capTop: false });
  ringBand(43.4, 46.3, 16.2, 0.9);
  ringBand(53.6, 55.2, 14.6, 0.7);
  if (detail > 1) {
    lathe(out, 'trim', at, [[46.3, 16.7, 16.7], [47.7, 16.7, 16.7], [47.7, 16.3, 16.3], [46.3, 16.3, 16.3]], n, PALE, { rotation: rot, capTop: false });
  }
}

/** The lead shell, its twelve gilded ribs, the trophies between them and the gilded lantern. */
function dome(out, detail) {
  const at = [0, 0],
    sides = pick(detail, 12, 12, 24, 72),
    keep = pick(detail, [0, 4, 7, 9, 11], [0, 4, 7, 9, 11], [0, 2, 4, 6, 8, 10, 11], DOME_AT.map((_, i) => i));
  const profile = keep.map((i) => DOME_AT[i]);
  lathe(out, 'gold', at, [[55.1, 14.6, 14.6], [56.4, 14.45, 14.45], [56.5, 14, 14]], sides, GOLD, { capTop: false });
  lathe(out, 'lead', at, profile.map(([y, r]) => [y, r, r]), sides, DARK_LEAD, { capTop: false });
  const point = (a, y, lift, off) => {
    const r = domeRadius(y) + lift,
      t = a + off / r;
    return [r * Math.cos(t), y + lift * 0.4, r * Math.sin(t)];
  };
  const strip = (a, list, lift, color) => {
    for (let i = 0; i + 1 < list.length; i++) {
      const [y, w] = list[i],
        [Y, W] = list[i + 1];
      const n = [Math.cos(a), 0.5, Math.sin(a)];
      if (w < 0.01) facing(out, 'gold', [point(a, y, lift, 0), point(a, Y, lift, W), point(a, Y, lift, -W)], n, color);
      else if (W < 0.01) facing(out, 'gold', [point(a, y, lift, w), point(a, y, lift, -w), point(a, Y, lift, 0)], n, color);
      else facing(out, 'gold', [point(a, y, lift, -w), point(a, y, lift, w), point(a, Y, lift, W), point(a, Y, lift, -W)], n, color);
    }
  };
  const ys = profile.map(([y]) => Math.max(56.2, y));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI,
      lift = pick(detail, 0.3, 0.3, 0.26, 0.24);
    // Each rib is a pair of gold bands beside a raised roll.
    const width = (y) => 1.35 * (domeRadius(y) / 14.3) + 0.12;
    strip(a, ys.map((y) => [y, width(y)]), lift, GOLD);
    if (detail === 3) {
      strip(a, ys.map((y) => [y, width(y) * 0.38]), lift + 0.22, GOLD_B);
      for (const s of [-1, 1])
        for (let k = 0; k + 1 < ys.length; k++)
          facing(out, 'gold', [point(a, ys[k], 0, s * width(ys[k])), point(a, ys[k], lift, s * width(ys[k])), point(a, ys[k + 1], lift, s * width(ys[k + 1])), point(a, ys[k + 1], 0, s * width(ys[k + 1]))], [-s * Math.sin(a), 0, s * Math.cos(a)], GOLD_B);
    }
    // Trophies of arms: helmet, shields and garlands down each panel.
    const b = a + Math.PI / 12;
    if (detail === 1) facing(out, 'gold', [point(b, 57.8, 0.35, 0), point(b, 62.5, 0.5, -1.35), point(b, 68.5, 0.35, 0), point(b, 62.5, 0.5, 1.35)], [Math.cos(b), 0.5, Math.sin(b)], GOLD);
    else if (detail === 0) strip(b, [[57.5, 0], [60.5, 1.5], [65, 1.2], [69, 0]], 0.3, GOLD);
    else {
      strip(b, [[57.4, 0], [59, 0.75], [60, 1.15], [61, 0.5]], 0.22, GOLD);
      strip(b, [[60.9, 0.55], [62, 1.45], [63.4, 1.3], [64.4, 0.5]], 0.26, GOLD);
      strip(b, [[64.5, 0.5], [65.4, 1.05], [66.4, 0.85], [67.4, 0.3], [68.8, 0]], 0.24, GOLD);
      if (detail === 3)
        for (const [y, off, r] of [[63, 0, 0.42], [66, 0, 0.36], [60.2, 0, 0.36], [62.3, 1.35, 0.4], [62.3, -1.35, 0.4]]) {
          const q = point(b, y, 0.5, off);
          const d = Array.from({ length: 6 }, (_, k) => {
              const t = (k / 6) * 2 * Math.PI,
                s = point(b, y + r * Math.sin(t), 0.3, off + r * Math.cos(t));
              return s;
            });
          for (let k = 0; k < 6; k++) facing(out, 'gold', [d[k], d[(k + 1) % 6], q], [Math.cos(b), 0.5, Math.sin(b)], k % 2 ? GOLD_B : GOLD);
        }
    }
  }
  // Lantern: gallery on brackets, four open arches, statues, obelisk, ball and cross.
  const n = pick(detail, 8, 8, 14, 28),
    L = (list, slot = 'gold', color = GOLD, sides2 = n, options = {}) => lathe(out, slot, at, list.map(([y, r]) => [y, r, r]), sides2, color, { capTop: false, ...options });
  L([[70.6, 5.6], [71.5, 5.3], [72, 4.3], [73.8, 4.1], [74.3, 4.9], [75.7, 5]]);
  L([[75.7, 5], [75.75, 3]], 'gold', GOLD_B);
  if (detail === 3) {
    for (let i = 0; i < 24; i++) flat(out, 'gold', tangent(at, 4.85, (i / 24) * 2 * Math.PI), -0.09, 0.09, 75.7, 76.8, 0, GOLD_B);
    L([[76.75, 4.75], [76.75, 4.95], [76.95, 4.95], [76.95, 4.75]]);
    for (let i = 0; i < 16; i++) flat(out, 'glass', tangent(at, 4.32, ((i + 0.5) / 16) * 2 * Math.PI), -0.4, 0.4, 72.3, 73.5, 0, DARK);
  }
  L([[75.6, 2.1], [83, 2.1]], 'glass', DARK, pick(detail, 4, 4, 8, 12));
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) / 4) * 2 * Math.PI,
      F = tangent(at, 3, a),
      G = tangent(at, 2.75, (i / 4) * 2 * Math.PI);
    fbox(out, 'gold', F, -1.1, 1.1, 75.7, 83, -1, 0.1, GOLD);
    if (detail > 1) {
      for (const s of [-1, 1]) {
        const c = F.P(s * 0.75, 0, 0.45);
        column(out, 'gold', c[0], c[2], 75.8, 82.6, 0.3, detail === 3 ? 8 : 4, GOLD);
      }
      const o = arch(0, 1.05, 76, 80.2, pick(detail, 3, 3, 4, 8));
      pierced(out, 'gold', G, [-1.5, 1.5], [75.7, 83], o, 0, GOLD);
      reveal(out, 'gold', G, o, o, 0, -0.6, GOLD_B);
      // A seated Virtue over each pier.
      const p = F.P(0, 0, -0.1);
      lathe(out, 'gold', [p[0], p[2]], [[83.9, 0.5, 0.5], [85.4, 0.42, 0.42], [86.1, 0.18, 0.18], [86.6, 0.24, 0.24], [87, 0.05, 0.05]], detail === 3 ? 8 : 4, GOLD, { capTop: false });
    }
  }
  L([[82.6, 3], [82.8, 3.7], [83.9, 3.9], [83.95, 2.4], [85.2, 1.9], [86.4, 1.45], [86.6, 1.15], [97.2, 0.3]], 'gold', GOLD, pick(detail, 6, 6, 8, 16));
  if (detail > 1) L([[97, 0.15], [97.4, 0.6], [97.9, 0.72], [98.4, 0.6], [98.8, 0.12]], 'gold', GOLD, detail === 3 ? 12 : 6);
  const w = detail > 1 ? 0.12 : 0.3;
  box(out, 'gold', [-w, 97.2, -w], [w, 102.6, w], GOLD);
  if (detail > 1) box(out, 'gold', [-1, 100.7, -0.12], [1, 100.98, 0.12], GOLD, true);
}

// ------------------------------------------------------------------------------ levels

function skyline(out) {
  const R = (s, x0, z0, x1, z1) => (s > 0 ? [x0, z0, x1, z1] : [-x1, z0, -x0, z1]);
  const mass = (r, axis, y = EAVE, Y = RIDGE, color = SLATE, wall = STONE, hips) => {
    walls(out, 'stone', r, FOOT, y, wall);
    roof(out, 'slate', r, y, Y, axis, color, { hips });
  };
  mass([-101.2, -229, 101.2, -213.5], 'x');
  mass([-101.2, -111.5, 101.2, -97.3], 'x');
  for (const s of [-1, 1]) {
    mass(R(s, 83.2, -231, 98.4, -92.5), 'z');
    mass(R(s, 31.4, -220, 46.4, -42), 'z', EAVE, RIDGE, SLATE, STONE, [0, null]);
    mass(R(s, 39, -169.3, 90.6, -155.6), 'x', EAVE, RIDGE - 0.1, SLATE, STONE, [0, 0]);
    for (const f of [front('z', -229, -1, s * 17, s * 99), front('x', s * 98.4, s, -229, -95), front('x', s * 31.4, -s, -212, -113)]) flat(out, 'glass', f.F, f.u0, f.u1, 4.5, 10.8, 0.15, SHADE);
    // Low courts.
    const low = (r, axis, y = 11) => mass(r, axis, 6.6, y, SLATE_B, LOW);
    low(R(s, 126, -102.8, 136.8, 23), 'z');
    low(R(s, 40.2, 12, 136.8, 23), 'x');
    low(R(s, 40.2, -43, 51.8, 23), 'z');
    low(R(s, 86, -92, 97, 23), 'z');
    low(s > 0 ? [50, -60.4, 135, -47.6] : [-137, -43.2, -41, -31], 'x');
    low(R(s, 100, -102.8, 136.8, -93), 'x');
  }
  quad4(out, 'trim', [-31.5, 0.36, -111], [31.5, 0.36, -111], [31.5, 0.36, -214], [-31.5, 0.36, -214], COURT);
  walls(out, 'stone', [-9.7, -233, 9.7, -221], FOOT, 14.6, STONE);
  const F = facade([0, -233], [-1, 0]),
    o = roundArch(9.6, 5);
  for (let i = 0; i + 1 < o.length; i++) facing(out, 'lead', [F.P(o[i][0], 14.5 + o[i][1], 0), F.P(o[i + 1][0], 14.5 + o[i + 1][1], 0), F.P(o[i + 1][0], 14.5 + o[i + 1][1], -13), F.P(o[i][0], 14.5 + o[i][1], -13)], [-(o[i][0] + o[i + 1][0]) / 2, o[i][1] + o[i + 1][1] + 0.01, 0], LEAD);
  fan(out, 'stone', o.slice().reverse().map(([a, y]) => F.P(a, 14.5 + y, 0)), WARM);
  flat(out, 'glass', F, -2.3, 2.3, 0, 6.8, 0.15, DARK);
  // Churches.
  mass([-13.2, -100, 13.2, -40], 'z', 15, 18, LEAD);
  mass([-8, -105, 8, -36], 'z', 25.6, 34.8, SLATE, STONE, [8, 6]);
  lathe(out, 'stone', [0, -30.5], [[FOOT, 12.2, 9.6], [26.2, 12.2, 9.6]], 8, STONE, { capTop: false });
  lathe(out, 'lead', [0, -30.5], [[26.2, 12.2, 9.6], [31, 8.4, 6.6], [33.2, 0, 0]], 8, LEAD, { capTop: false });
  box(out, 'stone', [-25.4, FOOT, -25.4], [25.4, 29.2, 27], STONE);
  box(out, 'stone', [-27.8, FOOT, -8.4], [27.8, 29.6, 8.4], STONE);
  box(out, 'trim', [-13.3, FOOT, 25], [13.3, 30.2, 29.4], PALE);
  walls(out, 'trim', [-7.8, 29, 7.8, 32], FOOT, 28, PALE);
  roof(out, 'lead', [-8.3, 24, 8.3, 32.2], 28, 33, 'z', LEAD, { hips: [0, 0], over: 0, gable: ['stone', STONE] });
  const S = facade([0, 32], [1, 0]);
  for (const [y, Y] of [[0, 12.4], [15.8, 25.2]]) for (const u of [-4.2, 0, 4.2]) flat(out, 'glass', S, u - 1.2, u + 1.2, y, Y, 0.15, SHADE);
  for (const s of [-1, 1]) {
    const E = facade([s * 27.8, 0], [0, -s]);
    for (const [y, Y] of [[4, 10], [16.4, 22.6]]) flat(out, 'glass', E, -2, 2, y, Y, 0.15, GLASS);
  }
  const g = Math.PI / 12;
  lathe(out, 'stone', [0, 0], [[29, 17.4, 17.4], [34, 16.8, 16.8], [43.4, 16.8, 16.8]], 12, STONE, { rotation: g, capTop: false });
  for (let i = 0; i < 12; i++) flat(out, 'glass', tangent([0, 0], 16.8 * Math.cos(g), ((i + 0.5) / 12) * 2 * Math.PI + g * (12 % 2)), -1.7, 1.7, 35, 42, 0.2, GLASS);
  lathe(out, 'trim', [0, 0], [[43.4, 17.6, 17.6], [46.8, 17.6, 17.6], [48, 15.4, 15.4], [55.2, 14.8, 14.8]], 12, PALE, { rotation: g, capTop: false });
  lathe(out, 'gold', [0, 0], [[55.2, 14.5, 14.5], [60.6, 12.9, 12.9], [66.6, 9.2, 9.2], [71, 5.2, 5.2]], 12, GOLD_B, { capTop: false, rotation: g });
  lathe(out, 'gold', [0, 0], [[71, 4.8, 4.8], [75.7, 4.8, 4.8], [76, 3.2, 3.2], [83.9, 3.4, 3.4], [86.4, 1.4, 1.4], [102, 0, 0]], 6, GOLD, { capTop: false });
}

function build(out, detail) {
  hotel(out, detail);
  lowCourts(out, detail);
  saintLouis(out, detail);
  domeBlock(out, detail);
  drum(out, detail);
  dome(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'slate', 'lead', 'trim', 'gold', 'glass'] });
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
