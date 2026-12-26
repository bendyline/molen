/**
 * Baiturrahman Grand Mosque, Banda Aceh: the white mosque of 1879-1881 with its later wings, seven black shingled
 * domes, a stepped gable over every arcade and the minarets on its flanks and at its back.
 *
 * Frame (footprint.json): origin in the middle of the mapped hall, +Z out of the clock porch towards the pool (east-
 * south-east), +X to the north-north-east. Y = 0 is the forecourt. The plan and the places of the domes follow the map;
 * the heights come from camera positions solved on three photographs against that plan.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, UP, arch, block, face, faces, flat, lid, looking, mix, mould, ngon, outOf, pane, pick, range, rect, rod, shift, stairs, strip, stud, stud2, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.8 },
  shingle: { slot: 'roof', graph: 'slate', roughness: 0.5 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.8 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  steps: { slot: 'foundation', graph: 'stone_marble', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.6 },
};
const WALL = rgb('f2f1ed'),
  PALE = rgb('f8f7f4'),
  SHADE = rgb('dddcd8'),
  LINE = rgb('d3d3d0'),
  DECK = rgb('c4c2bc'),
  DOME = rgb('2b2d30'),
  EAVE = rgb('34373a'),
  RED = rgb('8d3a37'),
  RED2 = rgb('7f3331'),
  TRACERY = rgb('a9b1b2'),
  HOLE = rgb('4d565a'),
  DOOR = rgb('4b281d'),
  ROOM = rgb('b9b6af'),
  BAND = rgb('3c3522'),
  GOLD = rgb('b08d3c'),
  RING = rgb('63371f'),
  STEP = rgb('b4b5b3'),
  STEEL = rgb('b9bcbd'),
  FACE = rgb('f4f3ee');

const FLOOR = 1.2, // the hall's floor over the forecourt
  FOOT = -2,
  SPRING = 4.9, // top of the capitals
  TOP = 7.6, // underside of the cornice that runs round the hall
  RAIL = 9.6, // top of the lattice parapet
  W = 30.45, // side walls
  FRONT = 37, // front of the two wings
  LINK = 32, // front of the walls between wings and porch
  PORCH = 44.4,
  REAR = -41.4,
  MID = -1, // the plan is the same before and behind this line
  WING = 23.8, // middle of a wing
  BAY = 3.66,
  HALF = 1.42;
const at2 = (x, z) => [x, z];

// ------------------------------------------------------------------------------------------------ domes

/** Onion dome of black shingles as [share of height, share of the widest radius], drawn from the solved photographs. */
const ONION = [[0, 0.95], [0.1, 0.985], [0.2, 1], [0.3, 0.985], [0.37, 0.96], [0.44, 0.91], [0.51, 0.845], [0.58, 0.75], [0.65, 0.625], [0.72, 0.46], [0.79, 0.29], [0.86, 0.175], [0.93, 0.1], [1, 0.045]];
const CROWNED = [[0, 0.97], [0.08, 0.995], [0.15, 1], [0.23, 0.985], [0.31, 0.945], [0.385, 0.89], [0.46, 0.8], [0.54, 0.68], [0.615, 0.55], [0.67, 0.45]];
function dome(out, p, y, top, R, d, { crown = false, sides = pick(d, 7, 10, 18, 28) } = {}) {
  const h = top - y,
    skip = pick(d, 5, 3, 3, 1),
    lay = (rows) => rows.filter((_, i) => i % skip === 0 || i === rows.length - 1).map(([t, k]) => [y + h * t, R * k]);
  const o = { capTop: false, rotation: Math.PI / sides };
  if (!crown) return turn(out, 'shingle', p, lay(ONION), sides, DOME, o);
  // The oldest dome carries a small skirt with a pointed cap over it.
  turn(out, 'shingle', p, lay(CROWNED), sides, DOME, o);
  const cap = [[0.68, 0.47], [0.7, 0.46], [0.75, 0.35], [0.81, 0.235], [0.87, 0.15], [0.94, 0.085], [1, 0.045]];
  turn(out, 'shingle', p, cap.filter((_, i) => d > 1 || i % 2 === 0).map(([t, k]) => [y + h * t, R * k]), sides, EAVE, o);
  if (d === 3) for (const i of range(36)) { const a = (i / 36) * Math.PI * 2, r = R * 0.475; tri(out, 'trim', [p[0] + r * Math.cos(a + 0.07), y + h * 0.68, p[1] + r * Math.sin(a + 0.07)], [p[0] + r * Math.cos(a - 0.07), y + h * 0.68, p[1] + r * Math.sin(a - 0.07)], [p[0] + r * Math.cos(a), y + h * 0.655, p[1] + r * Math.sin(a)], PALE); }
}
/** White cone, steel ball and needle. */
function finial(out, p, y, k, d, { small = false } = {}) {
  if (d < 2) return d ? turn(out, 'metal', p, [[y - 0.2, 0.2 * k], [y + 1.7 * k, 0.4 * k], [y + 3.4 * k, 0]], 4, STEEL, { capTop: false }) : null;
  const n = pick(d, 0, 5, 6, 8);
  turn(out, 'trim', p, [[y - 0.15, 0.36 * k], [y + 0.12 * k, 0.3 * k], [y + 1.15 * k, 0.11 * k]], n, PALE, { capTop: false });
  const ball = (c, r) => turn(out, 'metal', p, (d === 3 ? [-1, -0.8, -0.3, 0.3, 0.8, 1] : [-1, 0, 1]).map((t) => [c + r * t, Math.max(0.05, r * Math.sqrt(1 - t * t))]), n, STEEL, { capTop: false });
  ball(y + 1.55 * k, 0.45 * k);
  if (small) ball(y + 2.35 * k, 0.2 * k);
  turn(out, 'metal', p, [[y + 2 * k, 0.05], [y + 3.5 * k, 0.02]], d > 1 ? 4 : 3, STEEL, { capTop: false });
}
/** A lacy cresting round an octagon. */
function cresting(out, ring, y, high, d) {
  if (d < 2) return;
  mould(out, 'trim', ring, [[0, y], [0, y + high * 0.45]], LINE);
  for (const F of faces(ring)) {
    const n = Math.max(3, Math.round(F.length / (d === 3 ? 0.5 : 1.1))),
      w = F.length / n;
    for (const i of range(n)) tri(out, 'trim', F.P(i * w, y + high * 0.45, 0.01), F.P((i + 1) * w, y + high * 0.45, 0.01), F.P((i + 0.5) * w, y + high, 0.01), PALE);
  }
}
/** An octagonal drum with a dark eave on all sides, a white cornice over it and the dome. */
function drum(out, p, s, d) {
  const turnBy = Math.PI / 8,
    k = 1 / Math.cos(turnBy),
    oct = (r) => ngon(p, r * k, 8, turnBy);
  mould(out, 'wall', oct(s.wall), [[0, s.foot], [0, s.eave[1] + (d ? 0.35 : 0)]], WALL);
  const e = s.eave[0] - s.cornice;
  mould(out, 'shingle', oct(s.cornice), d > 1 ? [[e, s.eave[1] - 0.16], [e, s.eave[1]], [0, s.base]] : [[e, s.eave[1] - 0.1], [0, s.base]], EAVE);
  // The white underside of the eave.
  if (d) mould(out, 'trim', oct(s.wall), [[0, s.eave[1] + 0.3], [s.eave[0] - s.wall, s.eave[1] - 0.16]], PALE);
  const c = s.cornice,
    h = s.crest - s.base;
  mould(out, 'trim', oct(c), pick(d, [[-0.1, s.base], [-0.1, s.crest + 0.4]], [[-0.4, s.base], [0, s.base + h * 0.5], [-0.05, s.crest + 0.3]], [[-0.45, s.base], [-0.4, s.base + h * 0.4], [0.05, s.base + h * 0.5], [0.05, s.base + h * 0.72], [-0.1, s.crest]], [[-0.45, s.base], [-0.45, s.base + h * 0.36], [-0.1, s.base + h * 0.46], [0.08, s.base + h * 0.5], [0.08, s.base + h * 0.64], [-0.14, s.base + h * 0.7], [0, s.base + h * 0.86], [0, s.crest]]), PALE, { top: d > 0, topColor: SHADE });
  // The ledge between the head of the eave and the cornice that stands back from it.
  if (d) mould(out, 'shingle', oct(c), [[0, s.base], [-0.5, s.base]], EAVE);
  cresting(out, oct(c - 0.12), s.crest, 0.62, d);
  if (d === 3)
    for (const F of faces(oct(s.eave[0]))) {
      // Scalloped boards along the eave and the iron brackets under it.
      const n = Math.round(F.length / 0.5),
        w = F.length / n;
      for (const i of range(n)) for (const q of SIDES) face(out, 'trim', [F.P(i * w, s.eave[1] - 0.14, -0.05), F.P((i + 1) * w, s.eave[1] - 0.14, -0.05), F.P((i + 0.5) * w, s.eave[1] - 0.42, -0.05)], outOf(F, q), PALE);
      const reach = s.eave[0] - s.wall;
      for (const u of [0.24, 0.76]) rod(out, 'metal', F.P(F.length * u, s.eave[1] - 1.5, -reach + 0.03), F.P(F.length * u, s.eave[1] - 0.05, -reach * 0.42), 0.035, 0.035, EAVE);
    }
  dome(out, p, s.crest - 0.05, s.tip, s.R, d, s);
  finial(out, p, s.tip, s.k ?? 1, d, { small: s.crown });
}

// ------------------------------------------------------------------------------------------------ small ornament

/** A square post with a little ribbed cap and point, as they stand on every step of the gables. */
function post(out, [x, z], y, h, w, d, color = PALE) {
  if (d < 2) return d ? turn(out, 'trim', [x, z], [[y, w * 0.7], [y + h, 0]], 4, color, { capTop: false, rotation: Math.PI / 4 }) : null;
  block(out, 'trim', x - w / 2, z - w / 2, x + w / 2, z + w / 2, y, y + h * 0.46, color, { top: false });
  if (d === 3) block(out, 'trim', x - w * 0.62, z - w * 0.62, x + w * 0.62, z + w * 0.62, y + h * 0.4, y + h * 0.48, color, { bottom: true });
  turn(out, 'trim', [x, z], d === 3 ? [[y + h * 0.46, w * 0.52], [y + h * 0.54, w * 0.62], [y + h * 0.64, w * 0.5], [y + h * 0.71, w * 0.22], [y + h * 0.78, w * 0.12], [y + h, 0]] : [[y + h * 0.46, w * 0.7], [y + h * 0.66, w * 0.45], [y + h, 0]], d === 3 ? 6 : 4, color, { capTop: false, rotation: Math.PI / 4 });
}
/** A row of small square merlons on a wall top. */
function merlons(out, F, a, b, y, d, { high = 0.34, step = 0.8, thick = 0.2, dd = 0 } = {}) {
  if (d < 2 || b - a < 0.4) return;
  if (d === 2) return b - a > 8 ? stud2(out, 'trim', shift(F, dd), a, b, y, y + high * 0.6, thick, PALE) : undefined;
  const n = Math.max(1, Math.round((b - a) / step)),
    w = (b - a) / n;
  for (const i of range(n)) stud2(out, 'trim', shift(F, dd), a + (i + 0.2) * w, a + (i + 0.8) * w, y, y + high, thick, PALE);
}
/** Crossed lines of raised plaster over a band [a, b] x [y, Y] of a wall. */
function lattice(out, F, a, b, y, Y, dd, d, step = 0.86) {
  if (d < 3) return;
  const h = Y - y,
    k = 0.8; // run of a line over its rise
  for (const s of SIDES) for (let u = a - h * k; u < b + h * k; u += step) {
    let [p, q] = s > 0 ? [u, u + h * k] : [u + h * k, u],
      [v, V] = [y, Y];
    const cut = (lim, keep) => {
      const inP = keep(p),
        inQ = keep(q);
      if (!inP && !inQ) return false;
      const t = (lim - p) / (q - p);
      if (!inP) { v = v + (V - v) * t; p = lim; } else if (!inQ) { V = v + (V - v) * t; q = lim; }
      return true;
    };
    if (!cut(a, (m) => m >= a - 1e-9) || !cut(b, (m) => m <= b + 1e-9) || V - v < 0.05) continue;
    const w = 0.055;
    quad4(out, 'trim', F.P(p - w, v, dd), F.P(p + w, v, dd), F.P(q + w, V, dd), F.P(q - w, V, dd), LINE);
  }
}
/** The stepped gable over an arcade: middle c, half widths of its steps, their tops, and a lantern with a cap. */
const STEPS = [[6.6, RAIL], [4.7, 10.7], [2.9, 11.75], [1.05, 12.75]];
function gable(out, F, c, d, { steps = STEPS, clock = false, thick = 0.55, foot = 8.2, tip = 15.2 } = {}) {
  let low = foot;
  steps.forEach(([h, top], i) => {
    stud2(out, 'wall', shift(F, -thick / 2), c - h, c + h, low, top, thick, WALL);
    lattice(out, F, c - h, c + h, low, top, 0.035, d);
    const next = steps[i + 1]?.[0];
    if (next !== undefined && d > 1) {
      for (const s of SIDES) {
        const [a, b] = s < 0 ? [c - h + 0.55, c - next - 0.05] : [c + next + 0.05, c + h - 0.55];
        merlons(out, F, a, b, top, d, { dd: -thick / 2, thick: 0.24 });
      }
    }
    if (next !== undefined && i > 0) for (const s of SIDES) { const p = F.P(c + s * (h - 0.28), 0, -thick / 2); post(out, [p[0], p[2]], top - 0.1, 1.75, 0.55, d); }
    low = top;
  });
  const p = F.P(c, 0, -thick / 2),
    y = steps.at(-1)[1],
    o = [p[0], p[2]];
  if (!d) return turn(out, 'trim', o, [[y, 0.75], [tip, 0]], 4, PALE, { capTop: false, rotation: Math.PI / 4 });
  turn(out, 'trim', o, d === 1 ? [[y, 0.72], [y + 1.1, 0.72], [y + 1.5, 0.6], [tip, 0]] : [[y - 0.2, 0.85], [y + 0.1, 0.85], [y + 0.12, 0.66], [y + 0.95, 0.66], [y + 1, 0.84], [y + 1.12, 0.84], [y + 1.2, 0.72], [y + 1.5, 0.6], [y + 1.72, 0.3], [y + 1.9, 0.12], [tip, 0]], pick(d, 4, 4, 8, 8), PALE, { capTop: false, rotation: Math.PI / 8 });
  if (d === 3) for (const e of faces(ngon(o, 0.66, 8, Math.PI / 8))) flat(out, 'glass', e, e.length * 0.3, e.length * 0.7, y + 0.2, y + 0.85, 0.02, SHADE);
  if (clock) {
    const n = pick(d, 0, 10, 20, 32),
      disc = (r, dd, color, slot) => fan(out, slot, range(n).map((i) => F.P(c + r * Math.cos((i / n) * 2 * Math.PI), 10.7 + r * Math.sin((i / n) * 2 * Math.PI), dd)), color);
    disc(0.86, 0.09, BAND, 'metal');
    disc(0.8, 0.1, GOLD, 'metal');
    disc(0.66, 0.12, FACE, 'door');
    if (d > 1) for (const [a, l, w] of [[2.1, 0.36, 0.05], [0.9, 0.52, 0.035]]) { const [s, q] = [Math.sin(a), Math.cos(a)]; quad4(out, 'door', F.P(c - q * w, 10.7 + s * w, 0.14), F.P(c + q * w, 10.7 - s * w, 0.14), F.P(c + s * l + q * w * 0.4, 10.7 + q * l - s * w * 0.4, 0.14), F.P(c + s * l - q * w * 0.4, 10.7 + q * l + s * w * 0.4, 0.14), BAND); }
  }
}

// ------------------------------------------------------------------------------------------------ openings

/** A tall window: a patterned grille under a head of tracery, small columns at its sides, a hood and a sill. */
function win(out, F, u, y, h, half, d, { head = 1.15, plain = false } = {}) {
  if (!d) return;
  const hole = { u, half, low: y, spring: y + h - head, rise: head, kind: 'ogee' },
    n = d === 3 ? 3 : 1;
  if (d < 2 && plain) return flat(out, 'glass', F, u - half, u + half, y, y + h * 0.9, 0.03, rgb('8d9698'));
  pane(out, 'glass', F, arch(hole, n), 0.03, d < 3 ? rgb('8d9698') : HOLE);
  if (d < 2) return;
  if (d === 2 && plain) return;
  const wide = half * 0.42 + 0.02;
  surround(out, 'trim', F, hole, d === 3 ? 0.16 : 0.13, 0.12, PALE, n, { edge: plain ? 0 : 1 });
  if (d < 3) return;
  const ym = hole.spring - head * 0.32;
  stud(out, 'trim', F, u - half, u + half, ym, ym + 0.16, 0.03, 0.1, PALE, { bottom: true });
  const bar = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = (-(q[1] - p[1]) / l) * 0.035, b = ((q[0] - p[0]) / l) * 0.035; quad4(out, 'trim', F.P(p[0] - a, p[1] - b, 0.05), F.P(q[0] - a, q[1] - b, 0.05), F.P(q[0] + a, q[1] + b, 0.05), F.P(p[0] + a, p[1] + b, 0.05), TRACERY); };
  if (plain) { bar([u - half, y], [u + half, ym]); bar([u - half, ym], [u + half, y]); bar([u, y], [u, hole.spring + head * 0.8]); return; }
  const rows = Math.max(2, Math.round((ym - y) / (half * 1.3))),
    r = (ym - y) / rows;
  for (const i of range(rows)) { const v = y + i * r; bar([u - half, v], [u, v + r]); bar([u, v + r], [u + half, v]); bar([u - half, v + r], [u, v]); bar([u, v], [u + half, v + r]); bar([u - half, v + r / 2], [u + half, v + r / 2]); }
  for (const q of SIDES) bar([u + q * half * 0.5, y], [u + q * half * 0.5, ym]);
  for (const a of [-0.6, 0, 0.6]) bar([u + a * half * 0.3, ym + 0.16], [u + a * half, hole.spring + head * (a ? 0.45 : 0.85)]);
  for (const s of SIDES) {
    const v = u + s * (half + wide);
    stud(out, 'trim', F, v - 0.09, v + 0.09, y, hole.spring + 0.1, 0, 0.16, PALE);
    stud(out, 'trim', F, v - 0.15, v + 0.15, hole.spring + 0.1, hole.spring + 0.34, 0, 0.24, PALE, { bottom: true });
  }
  stud(out, 'trim', F, u - half - wide - 0.25, u + half + wide + 0.25, y - 0.2, y, 0, 0.26, PALE, { bottom: true });
  const hood = arch({ u, half: half + wide - 0.05, low: hole.spring + 0.34, spring: hole.spring + 0.34, rise: head + 0.32, kind: 'ogee' }, 3),
    inner = arch({ u, half: half + wide - 0.2, low: hole.spring + 0.34, spring: hole.spring + 0.34, rise: head + 0.14, kind: 'ogee' }, 3);
  strip(out, 'trim', F, hood, inner, 0.14, 0.14, PALE);
  strip(out, 'trim', F, hood, hood, 0, 0.14, PALE);
}
/** Round column of an arcade with its wide capital and the dark rings over its foot. */
function pillar(out, F, u, dd, d) {
  const [x, , z] = F.P(u, 0, dd),
    r = 0.22;
  if (d < 2) return;
  const n = d === 3 ? 8 : 4;
  if (d === 3) {
    turn(out, 'trim', [x, z], [[FLOOR, 0.36], [FLOOR + 0.14, 0.36], [FLOOR + 0.3, 0.26]], n, PALE, { capTop: false });
    turn(out, 'door', [x, z], [[FLOOR + 0.3, 0.25], [FLOOR + 0.62, 0.25]], n, RING, { capTop: false });
  }
  turn(out, 'trim', [x, z], [[FLOOR + (d === 3 ? 0.6 : 0), r + 0.02], [SPRING - 1.1, r - 0.02], ...(d === 3 ? [[SPRING - 0.95, r + 0.1]] : []), [SPRING - 0.6, r + 0.16]], n, PALE, { capTop: false });
  const F2 = shift(F, dd);
  stud2(out, 'trim', F2, u - 0.42, u + 0.42, SPRING - 0.6, SPRING - 0.28, 0.66, PALE, true);
  stud2(out, 'trim', F2, u - 0.48, u + 0.48, SPRING - 0.28, SPRING, 0.74, WALL, true);
}
const heads = (centers, half = HALF, rise = 2.12) => centers.map((u) => ({ u, half, low: SPRING, spring: SPRING, rise, kind: 'ogee' }));
/**
 * An arcade between u0 and u1: a wall over the capitals pierced by ogee heads, a square pier at each end and round
 * columns between, with `deep` of wall behind the face. In the far levels its openings are dark panes.
 */
function arcade(out, F, u0, u1, centers, d, { half = HALF, rise = 2.12, pier = 0.9, thick = 0.66, ends = true } = {}) {
  if (d < 2) {
    flat(out, 'wall', F, u0, u1, FOOT, TOP, 0, WALL);
    for (const u of centers) if (d) pane(out, 'glass', F, arch({ u, half, low: FLOOR, spring: SPRING, rise, kind: 'pointed' }, 1), 0.04, HOLE);
    else flat(out, 'glass', F, u - half, u + half, FLOOR, SPRING + rise * 0.6, 0.04, HOLE);
    return;
  }
  const list = heads(centers, half, rise),
    n = d === 3 ? 4 : 2,
    back = { ...F, P: (u, y, q = 0) => F.P(-u, y, -thick - q), along: F.along.map((v) => -v), normal: F.normal.map((v) => -v) };
  wall(out, 'wall', F, u0, u1, SPRING, TOP, list, WALL, { steps: n });
  wall(out, 'wall', back, -u1, -u0, SPRING, TOP, list.map((h) => ({ ...h, u: -h.u })), WALL, { steps: n });
  for (const h of list) {
    const l = arch(h, n);
    strip(out, 'wall', F, l, l, 0, -thick, SHADE);
    if (d === 3) surround(out, 'trim', F, { ...h, half: h.half - 0.02 }, 0.2, 0.07, PALE, n);
  }
  const cols = [centers[0] - half - (centers.length > 1 ? BAY / 2 - half : 0.24), ...centers.map((u, i) => (i + 1 < centers.length ? (u + centers[i + 1]) / 2 : u + half + (centers.length > 1 ? BAY / 2 - half : 0.24)))];
  for (const u of cols) pillar(out, F, u, -thick / 2, d);
  // Undersides of the wall between the arches and the end piers.
  const solid = [u0, ...list.flatMap((h) => [h.u - h.half, h.u + h.half]), u1];
  for (let i = 0; i < solid.length; i += 2) if (solid[i + 1] - solid[i] > 0.02) quad4(out, 'wall', F.P(solid[i], SPRING, -thick), F.P(solid[i + 1], SPRING, -thick), F.P(solid[i + 1], SPRING, 0), F.P(solid[i], SPRING, 0), SHADE);
  if (ends) for (const [a, b] of [[u0, u0 + pier], [u1 - pier, u1]]) {
    stud2(out, 'wall', shift(F, -thick / 2 + 0.02), a, b, FOOT, SPRING, thick + 0.04, WALL);
    stud(out, 'wall', F, a, b, SPRING, TOP - 0.3, 0, 0.05, WALL);
    if (d === 3) { stud(out, 'trim', F, a - 0.08, b + 0.08, TOP - 0.62, TOP - 0.3, 0, 0.14, PALE, { bottom: true }); stud(out, 'trim', F, a - 0.08, b + 0.08, FLOOR, FLOOR + 0.35, 0, 0.12, PALE); }
  }
}
/** A dark doorway in the wall behind an arcade. */
function doorway(out, F, u, d, half = 1.1) {
  if (d < 2) return;
  const h = { u, half, low: FLOOR, spring: 3.9, rise: 1.55, kind: 'ogee' };
  pane(out, 'door', F, arch(h, d === 3 ? 3 : 1), 0.03, DOOR);
  if (d === 3) { surround(out, 'trim', F, h, 0.18, 0.1, PALE, 3); stud(out, 'door', F, u - 0.04, u + 0.04, FLOOR, 5.3, 0.03, 0.08, BAND, { top: false }); for (const v of [1.9, 2.8, 3.7]) stud(out, 'door', F, u - half, u + half, v, v + 0.07, 0.03, 0.07, RING, { bottom: true }); }
}

// ------------------------------------------------------------------------------------------------ masses

/** Cornice and lattice parapet along a straight run of wall. */
function parapet(out, F, a, b, d, { crest = true, band = false } = {}) {
  if (d < 2) { stud(out, 'wall', F, a, b, TOP, RAIL, -0.4, 0.08, WALL, { bottom: true }); return; }
  stud(out, 'trim', F, a, b, TOP, 7.95, 0, 0.16, PALE, { bottom: true, top: true });
  stud(out, band ? 'metal' : 'wall', F, a, b, 7.95, 8.2, 0, 0.06, band ? BAND : WALL);
  stud2(out, 'wall', shift(F, -0.2), a, b, 8.2, RAIL - 0.16, 0.4, WALL);
  stud2(out, 'trim', shift(F, -0.2), a, b, RAIL - 0.16, RAIL, 0.52, PALE, true);
  lattice(out, F, a, b, 8.25, RAIL - 0.2, 0.03, d);
  if (crest) merlons(out, F, a + 0.3, b - 0.3, RAIL, d, { dd: -0.2, high: 0.26, step: 1 });
}
/** Steps all round the front and the open sides of an arcade. */
function plinth(out, F, a, b, d, { out: reach = 3.2, sides = [true, true] } = {}) {
  const n = pick(d, 1, 2, 4, 7);
  for (const i of range(n)) {
    const y = (FLOOR * (n - i)) / n - (d < 2 ? 0 : 0.0),
      e = (reach * (i + 0.6)) / n,
      l = a - (sides[0] ? e : 0),
      r = b + (sides[1] ? e : 0);
    stud(out, 'steps', F, l, r, FOOT, y, -0.7, e, i % 2 ? STEP : rgb('bcbdbb'));
  }
}

/** One of the two front wings: open on the front and both flanks. */
function wing(out, s, d) {
  const F = looking.front(FRONT),
    c = s * WING,
    a = c - 6.65,
    b = c + 6.65;
  plinth(out, F, a, b, d, { sides: [true, true] });
  arcade(out, F, a, b, [-BAY, 0, BAY].map((u) => u + c), d);
  gable(out, F, c, d);
  parapet(out, F, a, b, d, { crest: false });
  // The flank arches.
  for (const q of SIDES) {
    const x = c + q * 6.65,
      G = q > 0 ? looking.right(x) : looking.left(x),
      m = q > 0 ? (z) => -z : (z) => z,
      [u, v] = q > 0 ? [-FRONT, -LINK] : [LINK, FRONT];
    arcade(out, G, u, v, [m(34.55)], d, { half: 1.1, rise: 2, pier: 0.75 });
    parapet(out, G, u, v, d, {});
    if (d > 1) flat(out, 'wall', G, u, v, FOOT, FLOOR, -0.06, WALL);
  }
  if (d > 1) {
    const G = looking.front(LINK);
    flat(out, 'wall', G, a, b, FLOOR, TOP, 0.02, ROOM);
    for (const u of [-BAY, 0, BAY]) doorway(out, G, c + u, d);
    face(out, 'steps', [[a, FLOOR, LINK], [b, FLOOR, LINK], [b, FLOOR, FRONT], [a, FLOOR, FRONT]], UP, STEP);
    face(out, 'wall', [[a, 7.25, LINK], [b, 7.25, LINK], [b, 7.25, FRONT - 0.6], [a, 7.25, FRONT - 0.6]], DOWN, ROOM);
    for (const q of SIDES) { const p = F.P(c + q * 6.35, 0, -0.3); post(out, [p[0], p[2]], RAIL - 0.1, 1.75, 0.6, d); const r = F.P(c + q * 6.35, 0, -4.7); post(out, [r[0], r[2]], RAIL - 0.1, 1.75, 0.55, d); }
  }
}
/** The clock porch before the oldest dome. */
function porch(out, d) {
  const F = looking.front(PORCH),
    h = 6.8,
    back = 37;
  plinth(out, F, -h, h, d, { reach: 4 });
  arcade(out, F, -h, h, [-BAY, 0, BAY], d, { pier: 1 });
  gable(out, F, 0, d, { clock: true, tip: 15.6, steps: [[6.8, RAIL], [4.75, 10.9], [2.9, 12], [1.1, 13.05]] });
  parapet(out, F, -h, h, d, { crest: false, band: true });
  for (const q of SIDES) {
    const G = q > 0 ? looking.right(h) : looking.left(-h),
      m = q > 0 ? (z) => -z : (z) => z,
      run = (z0, z1) => (q > 0 ? [-z1, -z0] : [z0, z1]);
    const [a, b] = run(38.9, PORCH);
    arcade(out, G, a, b, [m(41.6)], d, { half: 1.42, pier: 0.95 });
    if (d > 1) {
      // The foot of the wall under the side arch, and the inner face of the wall beside it.
      flat(out, 'wall', G, a, b, FOOT, FLOOR, -0.06, WALL);
      const x = q * (h - 0.66);
      face(out, 'wall', [[x, FLOOR, back], [x, FLOOR, 38.9], [x, TOP, 38.9], [x, TOP, back]], [-q, 0, 0], ROOM);
    }
    const [e, f] = run(LINK, 38.9);
    flat(out, 'wall', G, e, f, FOOT, TOP, 0, WALL);
    parapet(out, G, q > 0 ? -PORCH : LINK, q > 0 ? -LINK : PORCH, d, { band: true });
    win(out, G, m(36.6), 2.7, 4.2, 0.62, d);
    // The sloping walls beside the steps.
    if (d > 1) {
      const x0 = q > 0 ? h : -h - 0.45,
        x1 = x0 + 0.45;
      block(out, 'wall', x0 + q * 2.6, 34.8, x1 + q * 2.6, 35.6, FOOT, 1.1, WALL);
      for (const [x, y] of [[x0, FLOOR + 1]]) for (const k of [0, 1]) face(out, 'wall', [[q > 0 ? x1 - 0.45 : x0 + 0.45, FOOT, 35.4 + k * 0.4], [(q > 0 ? x1 : x0) + q * 2.4, FOOT, 35.4 + k * 0.4], [(q > 0 ? x1 : x0) + q * 2.4, 0.7, 35.4 + k * 0.4], [q > 0 ? x1 - 0.45 : x0 + 0.45, y, 35.4 + k * 0.4]], [0, 0, k ? 1 : -1], WALL);
      face(out, 'trim', [[q > 0 ? x1 - 0.45 : x0 + 0.45, FLOOR + 1, 35.4], [(q > 0 ? x1 : x0) + q * 2.4, 0.7, 35.4], [(q > 0 ? x1 : x0) + q * 2.4, 0.7, 35.8], [q > 0 ? x1 - 0.45 : x0 + 0.45, FLOOR + 1, 35.8]], UP, PALE);
    }
  }
  if (d > 1) {
    const G = looking.front(back);
    flat(out, 'wall', G, -h, h, FLOOR, TOP, 0.02, ROOM);
    for (const u of [-BAY, 0, BAY]) doorway(out, G, u, d);
    face(out, 'steps', [[-h, FLOOR, back], [h, FLOOR, back], [h, FLOOR, PORCH], [-h, FLOOR, PORCH]], UP, STEP);
    face(out, 'wall', [[-h, 7.25, back], [h, 7.25, back], [h, 7.25, PORCH - 0.6], [-h, 7.25, PORCH - 0.6]], DOWN, ROOM);
    for (const q of SIDES) for (const z of [PORCH - 0.3, 38.6]) post(out, [q * 6.5, z], RAIL - 0.1, 1.75, 0.6, d);
  }
}
/** The low walls between wings and porch under a tiled roof in two tiers. */
function link(out, s, d) {
  const F = looking.front(LINK),
    [a, b] = s < 0 ? [-WING + 6.65, -6.8] : [6.8, WING - 6.65],
    y = 8.6;
  flat(out, 'wall', F, a, b, FOOT, y, 0, WALL);
  for (const i of range(3)) win(out, F, a + ((b - a) * (i + 0.5)) / 3, 2.7, 4.1, 0.72, d);
  if (d > 1) { stud(out, 'trim', F, a, b, FOOT, 1.3, 0, 0.16, WALL); if (d === 3) stud(out, 'trim', F, a, b, 2.2, 2.32, 0, 0.1, PALE, { bottom: true }); }
  const tier = (z0, y0, z1, y1, color) => {
    face(out, 'tile', [[a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1]], UP, color);
    if (d < 2) return;
    face(out, 'trim', [[a, y0 - 0.16, z0], [b, y0 - 0.16, z0], [b, y0, z0], [a, y0, z0]], [0, 0, 1], PALE);
    face(out, 'trim', [[a, y0 - 0.16, z0], [b, y0 - 0.16, z0], [b, y0 - 0.1, z0 - 0.8], [a, y0 - 0.1, z0 - 0.8]], DOWN, SHADE);
    if (d === 3) { const n = Math.round((b - a) / 0.36), w = (b - a) / n; for (const i of range(n)) for (const k of SIDES) face(out, 'trim', [[a + i * w, y0 - 0.14, z0 - 0.03], [a + (i + 1) * w, y0 - 0.14, z0 - 0.03], [a + (i + 0.5) * w, y0 - 0.42, z0 - 0.03]], [0, 0, k], PALE); }
  };
  tier(LINK + 0.6, y, 28.6, 10.35, RED);
  tier(29, 10.6, 25, 12.5, RED);
  if (d > 1) face(out, 'trim', [[a, 10.1, 28.75], [b, 10.1, 28.75], [b, 10.6, 28.75], [a, 10.6, 28.75]], [0, 0, 1], EAVE);
  // The battlement along its head.
  const G = looking.front(25);
  stud2(out, 'wall', shift(G, -0.2), a - 1, b + 1, 8, 12.95, 0.4, WALL);
  merlons(out, G, a, b, 12.95, d, { dd: -0.2, high: 0.45, step: 0.85, thick: 0.4 });
}
/** The square tower under the oldest dome, with the balcony that runs round it. */
function tower(out, d) {
  const c = [0, 29.6],
    h = 7,
    q = 7.75;
  block(out, 'wall', -h, c[1] - h, h, c[1] + h, 7, 13.1, WALL, { top: false });
  block(out, 'trim', -q, c[1] - q, q, c[1] + q, 13.1, 13.45, PALE, { bottom: true, topSlot: 'deck', topColor: DECK });
  if (!d) return;
  for (const F of faces(rect(-q, c[1] - q, q, c[1] + q))) {
    const n = 5,
      S = shift(F, -0.18);
    if (d === 1) { stud2(out, 'trim', S, 0, F.length, 13.45, 14.8, 0.12, LINE); continue; }
    stud2(out, 'trim', S, 0, F.length, 14.62, 14.8, 0.3, PALE, true);
    stud2(out, 'trim', S, 0, F.length, 13.45, 13.6, 0.2, PALE);
    for (const i of range(n + 1)) if (d > 2 || i % 5 === 0) stud2(out, 'trim', S, Math.max(0, (F.length * i) / n - 0.2), Math.min(F.length, (F.length * i) / n + 0.2), 13.45, i === 0 || i === n ? 15.1 : 14.95, 0.4, PALE);
    if (d === 2) { stud2(out, 'trim', S, 0, F.length, 13.6, 14.62, 0.05, LINE); continue; }
    for (const i of range(n)) {
      // Panels of crossed bars.
      const a = (F.length * i) / n + 0.2,
        w = F.length / n - 0.4,
        m = 4;
      for (const k of range(m)) for (const s of SIDES) { const [x, y] = [a + (w * k) / m, a + (w * (k + 1)) / m]; rod(out, 'trim', S.P(s > 0 ? x : y, 13.6, 0), S.P(s > 0 ? y : x, 14.62, 0), 0.035, 0.035, TRACERY); }
    }
  }
  if (d < 2) return;
  for (const F of faces(rect(-h, c[1] - h, h, c[1] + h))) {
    const n = d === 3 ? 20 : 10;
    for (const [r, dd, color, slot] of [[0.72, 0.05, PALE, 'trim'], [0.56, 0.07, HOLE, 'glass']]) fan(out, slot, range(n).map((i) => F.P(h + r * Math.cos((i / n) * 2 * Math.PI), 11.35 + r * Math.sin((i / n) * 2 * Math.PI), dd)), color);
    for (const u of [0.9, 4, 10, 13.1]) for (const [y, e] of [[12.75, 0.62], [12.4, 0.42], [12.05, 0.22]]) stud(out, 'trim', F, u - 0.14, u + 0.14, y, y + 0.36, 0, e, SHADE, { bottom: true });
  }
}
/** Windows of the octagon over the balcony. */
function lantern(out, d) {
  if (!d) return;
  const k = 1 / Math.cos(Math.PI / 8);
  for (const F of faces(ngon([0, 29.6], 5.85 * k, 8, Math.PI / 8))) for (const s of SIDES) {
    const u = F.length / 2 + s * 1.05;
    win(out, F, u, 14.2, 1.55, 0.42, d, { head: 0.62, plain: true });
    if (d > 1) pane(out, 'glass', F, arch({ u, half: 0.46, low: 16.2, spring: 16.5, rise: 0.62, kind: 'ogee' }, d === 3 ? 4 : 1), 0.03, HOLE);
  }
}

/** A side of the hall: windows, arcade, gable, minaret, and the same again behind it. */
function flank(out, s, d) {
  const F = s > 0 ? looking.right(W) : looking.left(-W),
    u = s > 0 ? (z) => -z : (z) => z,
    run = (z0, z1) => (s > 0 ? [-z1, -z0] : [z0, z1]);
  for (const k of [1, -1]) {
    const Z = (z) => MID + k * (z - MID),
      piece = (z0, z1) => run(Math.min(Z(z0), Z(z1)), Math.max(Z(z0), Z(z1)));
    const [a, b] = piece(21.8, k > 0 ? LINK : 39.4),
      [e, f] = piece(MID, 11.4);
    flat(out, 'wall', F, a, b, FOOT, TOP, 0, WALL);
    flat(out, 'wall', F, e, f, FOOT, TOP, 0, WALL);
    for (const z of [23.6, 27.2, 30.7]) win(out, F, u(Z(z - 0.1)), 2.7, 4.4, 0.85, d, { head: 1.3 });
    if (k < 0) win(out, F, u(Z(35)), 2.7, 4.4, 0.85, d, { head: 1.3 });
    const [g, h] = piece(11.4, 21.8);
    arcade(out, F, g, h, [13.5, 16.6, 19.7].map((z) => u(Z(z))).sort((p, q) => p - q), d, { half: 1.25, pier: 0.75 });
    if (d > 1) {
      const G = shift(F, -3.4);
      flat(out, 'wall', G, g, h, FLOOR, TOP, 0, ROOM);
      for (const z of [13.5, 16.6, 19.7]) doorway(out, G, u(Z(z)), d, 0.95);
      const p = (v, y, q) => F.P(v, y, q);
      face(out, 'steps', [p(g, FLOOR, -3.4), p(h, FLOOR, -3.4), p(h, FLOOR, 0), p(g, FLOOR, 0)], UP, STEP);
      face(out, 'wall', [p(g, 7.25, -3.4), p(h, 7.25, -3.4), p(h, 7.25, -0.6), p(g, 7.25, -0.6)], DOWN, ROOM);
      for (const [v, dir] of [[g, 1], [h, -1]]) face(out, 'wall', [p(v, FOOT, -3.4), p(v, FOOT, 0), p(v, TOP, 0), p(v, TOP, -3.4)], [F.along[0] * dir, 0, F.along[1] * dir], ROOM);
    }
    if (d) stairs(out, 'steps', F, g + 0.5, h - 0.5, 0, FLOOR, 0, 2.6, pick(d, 0, 2, 5, 7), STEP, FOOT);
    // The gable over the middle of each half, small windows under it.
    gable(out, F, u(Z(7.1)), d, { steps: [[4.4, RAIL], [3.1, 10.7], [1.9, 11.75], [0.85, 12.75]], foot: 8.2 });
    if (d) for (const z of [9.6, 7.1, 4.6]) win(out, F, u(Z(z)), 5.4, 1.75, 0.6, d, { head: 0.85, plain: true });
    if (d > 1) for (const z of [11.6, 21.9, k > 0 ? 32.2 : 33]) { const p = F.P(u(Z(z)), 0, -0.2); post(out, [p[0], p[2]], RAIL - 0.1, 1.55, 0.55, d); stud(out, 'wall', F, u(Z(z)) - 0.4, u(Z(z)) + 0.4, FOOT, TOP, 0, 0.18, WALL); }
  }
  const [a, b] = run(REAR, LINK);
  parapet(out, F, a, b, d);
  if (d > 1) stud(out, 'trim', F, ...run(REAR, 32), FOOT, 1.15, 0, 0.14, WALL);
  // The low rooms before the wall beside the minaret.
  const x0 = s * W,
    x1 = s * (W + 3.1);
  block(out, 'wall', Math.min(x0, x1), 1.6, Math.max(x0, x1), 11.2, FOOT, 4.5, WALL, { top: false });
  block(out, 'trim', Math.min(x0, s * (W + 3.5)), 1.5, Math.max(x0, s * (W + 3.5)), 11.4, 4.5, 4.9, PALE, { bottom: true, topSlot: 'deck', topColor: DECK });
  if (d > 1) {
    const G = s > 0 ? looking.right(x1) : looking.left(x1);
    for (const z of [3.2, 9.4]) win(out, G, u(z), 1.1, 2.6, 0.6, d, { head: 0.9, plain: true });
    flat(out, 'door', G, u(6.3) - 0.8, u(6.3) + 0.8, 0.1, 2.8, 0.04, DOOR);
    const H = shift(G, 0.4);
    merlons(out, H, ...run(1.6, 11.3), 4.9, d, { high: 0.25, dd: -0.1, step: 0.5 });
  }
}

/** A minaret: octagonal shaft with two galleries, a lantern and a white cap. `tip` is the point of the cap. */
function minaret(out, p, d, { foot = 8.2, k = 1, tip = 33.2 } = {}) {
  const t = Math.PI / 8,
    y = (v) => tip - (33.2 - v) * k,
    oct = (r) => ngon(p, (r * k) / Math.cos(t), 8, t);
  if (!d) {
    turn(out, 'wall', p, [[foot, 2.4 * k], [y(28.8), 1.9 * k]], 5, WALL, { capTop: false });
    turn(out, 'trim', p, [[y(28), 2.6 * k], [y(31), 2.05 * k], [tip, 0]], 5, PALE, { capTop: false });
    return;
  }
  mould(out, 'wall', oct(2.35), [[0, foot], [0, y(17.2)]], WALL);
  mould(out, 'wall', oct(1.95), [[0, y(17.2)], [0, y(24)]], WALL);
  mould(out, 'wall', oct(1.65), [[0, y(24)], [0, y(27.6)]], WALL);
  const gallery = (r, v) => {
    mould(out, 'trim', oct(r), d === 1 ? [[0, y(v - 0.8)], [0.7 * k, y(v)], [0.7 * k, y(v + 1.2)]] : [[0, y(v - 0.9)], [0.22 * k, y(v - 0.6)], [0.22 * k, y(v - 0.4)], [0.62 * k, y(v - 0.1)], [0.72 * k, y(v)], [0.72 * k, y(v + 1.2)], [0.5 * k, y(v + 1.2)], [0.5 * k, y(v + 0.1)]], PALE, { top: true, topColor: SHADE });
    if (d === 3) for (const F of faces(oct(r + 0.72))) { const m = 3; for (const i of range(m)) flat(out, 'trim', F, (F.length * (i + 0.2)) / m, (F.length * (i + 0.8)) / m, y(v + 0.2), y(v + 1), 0.02, SHADE); }
  };
  gallery(2.35, 17.2);
  gallery(1.95, 24);
  mould(out, 'trim', oct(1.65), d === 1 ? [[0, y(27.2)], [0.95 * k, y(28.2)], [0.1, y(29)]] : [[0, y(27)], [0.3 * k, y(27.4)], [0.3 * k, y(27.6)], [0.95 * k, y(28)], [1 * k, y(28.3)], [0.3 * k, y(28.55)], [0.2 * k, y(28.9)], [0.35 * k, y(29)], [0.3 * k, y(29.25)]], PALE, { top: true, topColor: SHADE });
  const cap = [[0, 0.92], [0.12, 0.99], [0.28, 1], [0.44, 0.93], [0.6, 0.76], [0.74, 0.5], [0.86, 0.25], [1, 0.05]].filter((_, i) => d > 1 || i % 2 === 0 || i === 7);
  turn(out, 'trim', p, cap.map(([q, r]) => [mix(y(29.2), tip, q), 2.02 * k * r]), pick(d, 6, 8, 14, 24), PALE, { capTop: false, rotation: t });
  finial(out, p, tip - 0.1, 0.8 * k, d, {});
  if (d < 2) return;
  for (const [i, F] of faces(oct(2.35)).entries()) if (i % 2 === 0) win(out, F, F.length / 2, y(13.6), 1.9 * k, 0.36 * k, d, { head: 0.6 * k, plain: true });
  for (const [i, F] of faces(oct(1.95)).entries()) { win(out, F, F.length / 2, y(i % 2 ? 21 : 18.7), 1.7 * k, 0.34 * k, d, { head: 0.55 * k, plain: true }); }
  for (const F of faces(oct(1.65))) win(out, F, F.length / 2, y(25.4), 1.35 * k, 0.36 * k, d, { head: 0.5 * k, plain: true });
}

/** Tiled roofs that run from the side gables to the rear domes, and the flat roof round them. */
function roofs(out, d) {
  lid(out, 'deck', rect(-W + 0.4, REAR + 0.4, W - 0.4, LINK - 0.2), 8.2, DECK);
  for (const s of SIDES) {
    const x = s * WING;
    lid(out, 'deck', rect(x - 6.2, LINK - 0.4, x + 6.2, FRONT - 0.5), 8.25, DECK);
    for (const z of [7.1, -9.1]) {
      const [a, b] = s < 0 ? [-W + 0.5, -14] : [14, W - 0.5];
      for (const k of SIDES) {
        face(out, 'tile', [[a, 8.6, z + k * 5], [b, 8.6, z + k * 5], [b, 12.3, z], [a, 12.3, z]], UP, k > 0 ? RED : RED2);
        if (d > 1) stud2(out, 'tile', looking.front(z), a, b, 12.2, 12.42, 0.3, RED2);
      }
    }
  }
  lid(out, 'deck', rect(-6.4, LINK, 6.4, PORCH - 0.5), 8.25, DECK);
  // The raised middle of the hall behind the battlement.
  block(out, 'wall', -17, 15.5, 17, 25, 8, 12.4, WALL, { topSlot: 'deck', topColor: DECK });
}
/** The back wall with the prayer niche and its windows. */
function rear(out, d) {
  const F = looking.back(REAR);
  flat(out, 'wall', F, -W, W, FOOT, TOP, 0, WALL);
  parapet(out, F, -W, W, d);
  for (const u of [-26, -21.5, -17, -12.5, 12.5, 17, 21.5, 26]) win(out, F, u, 2.7, 4.4, 0.85, d, { head: 1.3 });
  block(out, 'wall', -6.35, -48.9, 6.35, REAR + 0.1, FOOT, 8.6, WALL, { topSlot: 'deck', topColor: DECK });
  const G = looking.back(-48.9);
  for (const u of [-3.6, 3.6]) win(out, G, u, 2.7, 4.4, 0.85, d, { head: 1.3 });
  if (d > 1) { mould(out, 'trim', rect(-6.35, -48.9, 6.35, REAR + 0.1), [[0, 8.1], [0.2, 8.25], [0.2, 8.6], [0, 8.6]], PALE, { top: true, topSlot: 'deck', topColor: DECK }); for (const s of SIDES) post(out, [s * 6, -48.5], 8.5, 1.6, 0.6, d); }
  if (d > 1) for (const s of SIDES) post(out, [s * (W - 0.3), REAR + 0.3], RAIL - 0.1, 1.75, 0.6, d);
}

const FRONT_DOME = { foot: 8, wall: 6.1, eave: [8.1, 14.45], base: 15.15, cornice: 7.1, crest: 17.05, R: 7.1, tip: 24.7 },
  OLD_DOME = { foot: 13.4, wall: 5.75, eave: [8.65, 18.1], base: 19.55, cornice: 6.6, crest: 21.4, R: 6.65, tip: 29.8, crown: true, k: 0.95 },
  REAR_DOME = { foot: 8, wall: 5.3, eave: [7.05, 14.4], base: 15.1, cornice: 6.2, crest: 16.8, R: 6.1, tip: 23.9, k: 0.95 };

function build(out, d) {
  for (const s of SIDES) {
    wing(out, s, d);
    link(out, s, d);
    flank(out, s, d);
    drum(out, at2(s * 23.2, 28.4), FRONT_DOME, d);
    for (const z of [8.1, -10.1]) drum(out, at2(s * 10.9, z), REAR_DOME, d);
    const x = s * (W + 0.1);
    block(out, 'wall', x - 3, MID - 3, x + 3, MID + 3, FOOT, 9.9, WALL, { topSlot: 'deck', topColor: DECK });
    if (d > 1) mould(out, 'trim', rect(x - 3, MID - 3, x + 3, MID + 3), [[0, 9.5], [0.12, 9.6], [0.12, 9.9], [-0.3, 10.1]], PALE, { top: true });
    if (d > 1) for (const F of [s > 0 ? looking.right(x + 3) : looking.left(x - 3)]) for (const [u, y] of [[0.9, 6.6], [-0.9, 6.6], [0.9, 3], [-0.9, 3]]) flat(out, 'glass', F, -s * MID + u - 0.25, -s * MID + u + 0.25, y, y + 0.9, 0.04, HOLE);
    minaret(out, [x, MID], d, { foot: 9.9 });
    minaret(out, [s * 10.6, -37.6], d, { foot: 8.2, k: 0.9, tip: 30.4 });
  }
  porch(out, d);
  tower(out, d);
  drum(out, at2(0, 29.6), OLD_DOME, d);
  lantern(out, d);
  rear(out, d);
  roofs(out, d);
}

/** The far level: plain masses with the domes, eaves, gables and minarets. */
function skyline(out) {
  const d = 0;
  block(out, 'wall', -W, REAR, W, LINK, FOOT, 9.2, WALL, { topSlot: 'deck', topColor: DECK });
  block(out, 'wall', -6.35, -48.9, 6.35, REAR, FOOT, 8.6, WALL, { topSlot: 'deck', topColor: DECK });
  block(out, 'wall', -6.8, LINK, 6.8, PORCH, FOOT, 9.4, WALL, { topSlot: 'deck', topColor: DECK });
  for (const u of [-BAY, 0, BAY]) flat(out, 'glass', looking.front(PORCH), u - HALF, u + HALF, FLOOR, 6.3, 0.05, HOLE);
  gable(out, looking.front(PORCH), 0, d, { steps: [[4.6, 11], [1.3, 13]], foot: 9.3, tip: 15.6 });
  for (const s of SIDES) {
    const x = s * WING;
    block(out, 'wall', x - 6.65, LINK, x + 6.65, FRONT, FOOT, 9.4, WALL, { topSlot: 'deck', topColor: DECK });
    for (const u of [-BAY, 0, BAY]) flat(out, 'glass', looking.front(FRONT), x + u - HALF, x + u + HALF, FLOOR, 6.3, 0.05, HOLE);
    gable(out, looking.front(FRONT), x, d, { steps: [[4.6, 10.8], [1.3, 12.7]], foot: 9.3 });
    const F = s > 0 ? looking.right(W) : looking.left(-W);
    for (const z of [16.6, -18.6]) flat(out, 'glass', F, -s * z - 4.3, -s * z + 4.3, FLOOR, 6, 0.05, rgb('8f9291'));
    for (const z of [7.1, -9.1]) {
      stud(out, 'wall', F, -s * z - 2.2, -s * z + 2.2, 9.1, 12.2, -0.5, 0, WALL);
      const [a, b] = s < 0 ? [-W + 0.6, -14] : [14, W - 0.6];
      for (const k of SIDES) face(out, 'tile', [[a, 9, z + k * 4.6], [b, 9, z + k * 4.6], [b, 12.3, z], [a, 12.3, z]], UP, RED);
    }
    face(out, 'tile', [[s * 6.8, 8.6, LINK + 0.5], [s * 17.2, 8.6, LINK + 0.5], [s * 17.2, 12.5, 25], [s * 6.8, 12.5, 25]], UP, RED);
    drum(out, [s * 23.2, 28.4], FRONT_DOME, d);
    for (const z of [8.1, -10.1]) drum(out, [s * 10.9, z], REAR_DOME, d);
    block(out, 'wall', s * W - 3, MID - 3, s * W + 3, MID + 3, FOOT, 9.9, WALL);
    minaret(out, [s * W, MID], d, { foot: 9.8 });
    minaret(out, [s * 10.6, -37.6], d, { foot: 9, k: 0.9, tip: 30.4 });
  }
  block(out, 'wall', -7.4, 22, 7.4, 37, 9, 14.7, WALL, {});
  drum(out, [0, 29.6], OLD_DOME, d);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steps', 'deck', 'tile', 'shingle', 'wall', 'trim', 'glass', 'door', 'metal'] });
export const buildSkyline = wrap(skyline, 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
