/**
 * Salar Jung Museum, Hyderabad, designed by Mohammed Fayazuddin and opened on this site in 1968: a crescent of white
 * rusticated plaster over a grey stone ground storey, its concave front to the Musi river, with a domed portal and
 * porch in the middle and a domed pavilion at each end; a separate four-storey block with two domes stands on each side.
 *
 * Frame (footprint.json): origin on the crescent's axis about 12 m behind the hollow of its front, +Z out of the front
 * (north-north-west, to the river), +X to the west-south-west, Y = 0 the paved forecourt. The plan is the mapped outline
 * with its courts; the curve of the front, the portal, porch, end pavilions, bays and every height come from four
 * photographs whose cameras were fitted together to that outline. The rear ranges are not in any photograph: they
 * follow the map, one storey lower than the front, with plain repeated windows.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, arch, block, column, dash, face, faces, flat, headAt, lid, mix, mould, outOf, pane, pick, placed, range, rod, shift, spanAt, strip, stud, stud2, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  dome: { slot: 'roof', graph: 'stucco', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  gold: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const WHITE = rgb('e6e4db'),
  TRIM = rgb('edebe3'),
  SHADE = rgb('d2d0c7'),
  LINE = rgb('b5b3aa'),
  STONE = rgb('919391'),
  JOINT = rgb('7b7d7c'),
  DOME = rgb('bdbab1'),
  RIB = rgb('8b887f'),
  DECK = rgb('b4b2aa'),
  GLASS = rgb('262b30'),
  BAR = rgb('dddcd6'),
  SLOT = rgb('55544f'),
  GOLD = rgb('b8923f'),
  TIP = rgb('5a4a34'),
  METAL = rgb('3b4148'),
  YELLOW = rgb('d6b661'),
  PURPLE = rgb('7d6f92'),
  DOOR = rgb('2f2723');

// One set of heights serves the crescent and both side blocks.
const FOOT = -1.6,
  BAND = 3.95, // carved frieze over the ground storey, then its cornice and balustrade
  LEDGE = 4.95,
  RAIL = 5.75,
  ENT = 17.35, // carved frieze, brackets and main cornice
  EAVE = 19.1,
  PARAPET = 20.2,
  DECKY = 18.95,
  deckAt = (detail) => (detail === 1 ? PARAPET : DECKY), // the district level fills the parapets
  REAR = 14.4;
const ROWS = [
  { low: 5.95, high: 7.8 },
  { low: 10.05, high: 12.2 },
  { low: 14.4, high: 16.95, round: true },
];
const TALL = { half: 1.28, low: 5.75, spring: 15.0 };

// The front of the crescent: an arc of 118 m radius, hollow to the river.
const R = 118,
  ZC = 12.2 + Math.sqrt(R * R - 81),
  arcZ = (x) => ZC - Math.sqrt(R * R - x * x);
const MAIN = { x: 7.83, z: 17.6 },
  BAYS = 9,
  X0 = 10.9,
  X1 = 38.89,
  END = 40.3;
const bend = (detail) => range(pick(detail, 2, 3, 3, 3) + 1).map((i, _, q) => mix(X0, X1, i / (q.length - 1)));
const J = [END, 16.4],
  P = [49.3, 19.7],
  Q = [53.6, 8.05],
  C = [END, arcZ(END)],
  I = [MAIN.x, arcZ(MAIN.x)],
  M = [MAIN.x, MAIN.z];
const flip = ([x, z]) => [-x, z];

/** The walls of the crescent's front from its east end to its west end: [corner, style of the wall that starts there]. */
function front(detail) {
  // the arc bends every three bays, which strays less than 0.1 m from the true curve
  const west = detail ? bend(detail).map((x) => [[x, arcZ(x)], x < X1 - 0.01 ? 'bay' : 'plain']) : [[[24, arcZ(24)], 'arc']];
  const w = [[M, 'mainSide'], [I, detail ? 'plain' : 'arc'], ...west, ...(detail ? [[C, 'niche'], [J, 'tall']] : [[C, 'tall']]), [P, 'three'], [Q, 'end']];
  const styles = w.map(([, s]) => s),
    e = w.slice().reverse().map(([p], i) => [flip(p), styles[w.length - 2 - i] ?? 'mainFront']);
  return [...e, ...w];
}
const RING_BACK = [[57.2, 1.92], [44.27, 1.92], [20.23, -3.76], [10.91, -3.95], [-11.92, -4.06], [-25.43, -3.98], [-44.62, 1.65], [-57.6, 1.65]];
const COURT_W = [[20.23, -3.76], [21.04, -9.65], [45.77, -13.69], [44.27, 1.92]],
  COURT_M = [[-11.92, -4.06], [-12.32, -12.08], [-9.83, -17.52], [-4.96, -20.62], [0.11, -21.43], [4.75, -19.93], [9.32, -16.9], [11.43, -11.24], [10.91, -3.95]],
  COURT_E = [[-44.62, 1.65], [-46.77, -12.81], [-25.65, -10.35], [-25.43, -3.98]],
  COURT_S = [[-45.17, -21.79], [-26.25, -16.57], [-20.28, -24.81], [-34.04, -39.26], [-40.64, -31]];
const OUTER = [[57.2, 1.92], [59.37, -18.75], [57.06, -26.7], [51.95, -38.13], [46.57, -46.23], [31.99, -62.31], [23.35, -57.81], [9.42, -43.81], [2.12, -33.36], [-4.1, -32.76], [-13.31, -29.77], [-17.76, -33.06], [-32.49, -53.59], [-42.57, -50.06], [-53.37, -34.01], [-60.31, -13.37], [-57.6, 1.65]];

const glassLine = (h, steps) => arch(h, steps);

/** Glazing bars as raised strips (closeup) or painted lines (street). */
function glaze(out, F, h, line, ups, ys, d, detail, w = 0.055) {
  const put = (a, b, y, Y) => (detail === 3 ? stud(out, 'trim', F, a, b, y, Y, d, d + 0.04, BAR, { top: false }) : flat(out, 'trim', F, a, b, y, Y, d + 0.02, BAR));
  for (const u of ups) put(u - w / 2, u + w / 2, h.low, headAt(line, u) - 0.02);
  for (const y of ys) {
    const s = spanAt(line, y);
    if (s) put(s[0], s[1], y - w / 2, y + w / 2);
  }
}

/** A window in a wall: returns the hole to leave (or null where it is painted on). */
function windowHole(u, row, half) {
  return row.round ? { u, half, low: row.low, spring: row.high - half, rise: half, kind: 'round' } : { u, half, low: row.low, spring: row.high, kind: 'flat' };
}
function fillWindow(out, F, h, detail, deep, { ups = 3, ys, steps = pick(detail, 1, 1, 2, 4), rays = false, painted = false, slot = 'dark', color = GLASS } = {}) {
  const line = glassLine(h, steps),
    top = h.kind === 'flat' ? h.spring : h.spring + (h.rise ?? h.half),
    d = deep ? -0.2 : 0.03;
  if (deep) strip(out, 'wall', F, line, line, 0, d, SHADE);
  if (deep) flat(out, 'trim', F, h.u - h.half, h.u + h.half, h.low, h.low + 0.001, 0, SHADE);
  if (deep) quad4(out, 'trim', F.P(h.u - h.half, h.low, 0), F.P(h.u + h.half, h.low, 0), F.P(h.u + h.half, h.low, d), F.P(h.u - h.half, h.low, d), TRIM);
  pane(out, slot, F, line, d, color);
  if (detail < 2) return;
  const rows = detail === 3 && top - h.low > 2 ? 4 : 3,
    cross = ys ?? range(rows - 1).map((i) => mix(h.low, top, (i + 1) / rows));
  glaze(out, F, h, line, detail === 3 ? range(ups).map((i) => h.u - h.half + ((i + 1) * 2 * h.half) / (ups + 1)) : ups ? [h.u] : [], cross, d, painted ? 2 : detail);
  if (rays && detail === 3) {
    const r = h.half * 0.5,
      ring = range(9).map((i) => { const a = Math.PI - (i * Math.PI) / 8; return [h.u + r * Math.cos(a), h.spring + r * Math.sin(a)]; });
    for (let i = 0; i < 8; i++) dash(out, 'trim', F, ring[i], ring[i + 1], 0.03, d + 0.045, BAR);
    for (const a of [45, 135]) { const t = (a * Math.PI) / 180; dash(out, 'trim', F, [h.u, h.spring], [h.u + (h.half - 0.02) * Math.cos(t), h.spring + (h.half - 0.02) * Math.sin(t)], 0.03, d + 0.045, BAR); }
  }
}

/** Joints of the rusticated plaster. */
function courses(out, F, u0, u1, y0, y1, detail, step = 0.56, color = LINE) {
  if (detail < 2 || u1 - u0 < 0.3) return;
  const k = detail === 2 ? step * 2 : step;
  for (let y = y0 + k; y < y1 - 0.1; y += k) flat(out, 'trim', F, u0, u1, y - 0.02, y + 0.02, 0.012, color);
}

/** An upper wall with its openings: `items` are { u, row, half } windows; `solid` paints them on. */
function pierced(out, F, u0, u1, y0, y1, holes, detail, deep, opt = {}) {
  if (!deep || detail < 2) flat(out, 'wall', F, u0, u1, y0, y1, 0, opt.color ?? WHITE);
  else wall(out, opt.slot ?? 'wall', F, u0, u1, y0, y1, holes, opt.color ?? WHITE, { steps: opt.steps ?? pick(detail, 1, 1, 2, 4) });
  for (const h of holes) fillWindow(out, F, h, detail, deep && detail > 1, h.look);
}

/** A half column between bays with its leafy capital and the block over it. */
function pilaster(out, F, u, detail, plain) {
  const r = 0.27;
  if (plain) return flat(out, 'trim', F, u - r, u + r, LEDGE, ENT, 0.03, TRIM);
  if (detail === 1) return stud(out, 'trim', F, u - r, u + r, LEDGE, ENT, 0, 0.18, TRIM, { top: false });
  const n = detail === 3 ? 6 : 3,
    at = (i, k) => { const a = Math.PI * (1 - i / n); return [u + r * k * Math.cos(a), r * k * Math.sin(a) + 0.02]; };
  const rings = detail === 3 ? [[LEDGE, 1.3], [LEDGE + 0.95, 1.3], [LEDGE + 1.0, 1], [15.95, 0.9], [16.0, 1.12], [16.1, 0.95], [16.5, 1.5]] : [[LEDGE, 1.1], [15.95, 0.95], [16.5, 1.45]];
  for (let j = 0; j + 1 < rings.length; j++) for (const i of range(n)) {
    const [y, k] = rings[j], [Y, K] = rings[j + 1], [a, d] = at(i, k), [b, e] = at(i + 1, k), [c, f] = at(i + 1, K), [g, h] = at(i, K);
    quad4(out, 'trim', F.P(a, y, d), F.P(b, y, e), F.P(c, Y, f), F.P(g, Y, h), TRIM);
  }
  stud(out, 'trim', F, u - 0.42, u + 0.42, 16.5, ENT, 0, 0.42, TRIM, { bottom: true, top: false });
}

/** A lintel line over an arched window. */
const hood = (out, F, u, half, detail) => { if (detail > 1) stud(out, 'trim', F, u - half, u + half, 17.12, 17.26, 0, 0.14, TRIM, { bottom: true }); };

/** A stretch of wall `n` bays wide with columns between them, over a ground storey of grey stone or white plaster. */
function bays(out, F, u0, u1, n, detail, { deep = false, half = 0.88, ground = 'stone', ends = [true, true], far = false } = {}) {
  const w = (u1 - u0) / n,
    mid = range(n).map((i) => u0 + (i + 0.5) * w);
  pierced(out, F, u0, u1, BAND, ENT, mid.flatMap((u) => ROWS.map((r) => ({ ...windowHole(u, r, half), look: { ups: 3, rays: r.round && deep && !far, painted: far } }))), detail, deep);
  const stone = ground === 'stone',
    low = mid.map((u) => ({ u, half: 0.45, low: 2.15, spring: 3.55, kind: 'flat', look: { ups: 1, ys: [] } }));
  if (deep && detail > 1) wall(out, stone ? 'stone' : 'wall', F, u0, u1, FOOT, BAND, low, stone ? STONE : WHITE);
  else flat(out, stone ? 'stone' : 'wall', F, u0, u1, FOOT, BAND, 0, stone ? STONE : WHITE);
  for (const h of low) {
    fillWindow(out, F, h, Math.min(detail, 1), deep && detail > 1);
    if (detail === 3) surround(out, 'trim', F, h, 0.12, 0.05, stone ? rgb('a9abaa') : TRIM, 1);
  }
  if (!stone) courses(out, F, u0, u1, 0, BAND, detail);
  if (detail < 1) return;
  for (const i of range(n + 1)) if ((i > 0 && i < n) || ends[i ? 1 : 0]) pilaster(out, F, u0 + i * w, far ? Math.min(detail, 2) : detail, far && detail < 3);
  if (deep) for (const u of mid) hood(out, F, u, half + 0.12, detail);
}

/** The three-storey arched window of the pavilions, in a sunk frame between two slender columns, in a rusticated wall. */
function tall(out, F, u0, u1, detail, { deep = false, at = (u0 + u1) / 2, low = true } = {}) {
  const h = { u: at, half: TALL.half, low: TALL.low, spring: TALL.spring, rise: TALL.half, kind: 'round', look: { ups: 3, ys: [7.95, 10.3, 12.65, TALL.spring], rays: true } };
  pierced(out, F, u0, u1, BAND, ENT, [h], detail, deep);
  const g = { u: at, half: 0.94, low: 0.9, spring: 2.4, rise: 0.94, kind: 'round', look: { ups: 3, ys: [2.4], rays: false } };
  if (deep && detail > 1 && low) wall(out, 'wall', F, u0, u1, FOOT, BAND, [g], WHITE, { steps: pick(detail, 1, 1, 2, 4) });
  else flat(out, 'wall', F, u0, u1, FOOT, BAND, 0, WHITE);
  if (low) fillWindow(out, F, g, detail, deep && detail > 1, g.look);
  if (detail < 2) return;
  const k = 1.95;
  for (const [a, b] of [[u0, Math.max(u0, at - k)], [Math.min(u1, at + k), u1]]) courses(out, F, a, b, LEDGE, ENT, detail);
  courses(out, F, u0, u1, 0, BAND, detail);
  for (const s of SIDES) {
    const [x, , z] = F.P(at + s * 1.58, 0, 0.12);
    turn(out, 'trim', [x, z], detail === 3 ? [[LEDGE, 0.17], [14.6, 0.15], [14.65, 0.24], [14.9, 0.26]] : [[LEDGE, 0.17], [14.9, 0.17]], detail === 3 ? 8 : 4, TRIM);
    stud(out, 'trim', F, at + s * 1.62 - 0.33, at + s * 1.62 + 0.33, 14.9, 15.0, 0, 0.3, TRIM, { bottom: true });
    stud(out, 'trim', F, ...[at + s * k, at + s * (k - 0.1)].sort((a, b) => a - b), 15.0, 16.7, 0, 0.08, TRIM);
  }
  stud(out, 'trim', F, at - k, at + k, 16.62, 16.74, 0, 0.1, TRIM, { bottom: true });
  if (detail === 3) surround(out, 'trim', F, h, 0.16, 0.05, TRIM, 4);
}

/** Balustrade along a run of wall tops: rail, plinth, posts and shaded gaps (turned balusters where `real`). */
function rail(out, F, u0, u1, y, Y, d, detail, { real = false, plain = false, posts = [], back = true, round = false, gap = SLOT } = {}) {
  const S = shift(F, d),
    h = Y - y;
  if (detail < 2 || u1 - u0 < 0.7) return stud2(out, 'trim', S, u0, u1, y, Y, 0.24, TRIM);
  if (!(real && detail === 3)) {
    if (back) stud2(out, 'trim', S, u0, u1, y, Y, 0.22, TRIM);
    else stud(out, 'trim', S, u0, u1, y, Y, 0, 0.11, TRIM);
    if (plain && detail < 3) return;
    const step = detail === 3 ? 0.45 : 1.45,
      edge = [u0, ...posts, u1];
    for (let i = 0; i + 1 < edge.length; i++) {
      const a = edge[i] + 0.35, b = edge[i + 1] - 0.35, n = Math.max(1, Math.round((b - a) / step)), w = (b - a) / n;
      if (b - a > 0.3) for (const j of range(n)) flat(out, 'dark', S, a + (j + 0.22) * w, a + (j + 0.78) * w, y + h * 0.24, y + h * 0.74, 0.125, gap);
    }
    return;
  }
  stud2(out, 'trim', S, u0, u1, y, y + h * 0.16, 0.24, TRIM);
  stud2(out, 'trim', S, u0, u1, y + h * 0.84, Y, 0.28, TRIM, true);
  const edge = [u0, ...posts, u1];
  for (const p of edge) stud2(out, 'trim', S, Math.max(u0, p - 0.3), Math.min(u1, p + 0.3), y, Y + 0.03, 0.32, TRIM);
  for (let i = 0; i + 1 < edge.length; i++) {
    const a = edge[i] + 0.3, b = edge[i + 1] - 0.3, n = Math.max(1, Math.round((b - a) / (round ? 0.3 : 0.4))), w = (b - a) / n;
    for (const j of range(n)) {
      const [x, , z] = S.P(a + (j + 0.5) * w, 0, 0);
      turn(out, 'trim', [x, z], round ? [[y + h * 0.16, 0.08], [y + h * 0.25, 0.06], [y + h * 0.42, 0.13], [y + h * 0.68, 0.055], [y + h * 0.84, 0.08]] : [[y + h * 0.16, 0.06], [y + h * 0.38, 0.12], [y + h * 0.84, 0.055]], round ? 7 : 4, TRIM, { capTop: false, rotation: Math.PI / 4 });
    }
  }
}

/** Frieze, cornice and balustrade over the ground storey, and the main entablature and parapet, swept along a plan. */
function belts(out, ring, detail, closed, posts, skip = () => false) {
  const opt = { closed };
  if (detail === 0) {
    mould(out, 'trim', ring, [[0, ENT + 0.9], [0.7, EAVE], [0.1, PARAPET]], TRIM, opt);
    mould(out, 'trim', ring, [[0, 4.4], [0.35, RAIL], [0, RAIL]], TRIM, opt);
    return;
  }
  if (detail === 1) {
    mould(out, 'trim', ring, [[0, 18.2], [0.75, 18.85], [0.75, EAVE], [0.1, EAVE], [0.1, PARAPET], [0, PARAPET]], TRIM, opt);
    mould(out, 'trim', ring, [[0, BAND], [0.45, 4.8], [0.45, RAIL], [0.12, RAIL], [0.12, LEDGE]], TRIM, opt);
    return;
  }
  mould(out, 'trim', ring, detail === 2 ? [[0, ENT], [0.12, ENT], [0.12, 18.1], [0.42, 18.5], [0.75, 18.88], [0.75, EAVE], [0, EAVE]] : [[0, ENT], [0.12, ENT], [0.12, 18.05], [0.2, 18.08], [0.2, 18.45], [0.42, 18.52], [0.5, 18.78], [0.75, 18.88], [0.75, EAVE], [0, EAVE]], TRIM, opt);
  mould(out, 'trim', ring, detail === 2 ? [[-0.1, BAND], [0.22, BAND], [0.22, 4.68], [0.48, 4.8], [0.48, LEDGE], [0, LEDGE]] : [[-0.1, BAND], [0.22, BAND], [0.22, 4.68], [0.36, 4.75], [0.48, 4.8], [0.48, LEDGE], [0, LEDGE]], TRIM, opt);
  const n = closed ? ring.length : ring.length - 1;
  for (const i of range(n)) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]),
      l = F.length,
      own = posts(i, l);
    const [a, b] = own.run ?? [-0.12, l + 0.12];
    if (!skip(i)) rail(out, F, a, b, LEDGE, RAIL, 0.26, detail, { real: own.real, plain: own.plain, posts: own.at, back: false });
    // the wings' parapet is open along its length, the pavilions' only in the middle
    if (own.shut) stud2(out, 'trim', F, 0, l, EAVE, PARAPET, 0.24, TRIM);
    else if (!skip(i)) rail(out, F, 0, l, EAVE, PARAPET, 0, detail, { plain: own.plain, posts: own.at });
    if (own.shut) for (const j of range(8)) flat(out, 'trim', F, l / 2 + (j - 3.9) * 0.27, l / 2 + (j - 4.1) * 0.27 + 0.2, EAVE + 0.3, EAVE + 0.85, 0.125, LINE);
    // carved bands: rows of dots at the street, rosettes in rings close up
    const step = detail === 3 ? (own.fine ? 0.7 : 1.4) : 2.4;
    for (const [y, Y, d] of [[4.06, 4.6, 0.225], [17.45, 17.95, 0.125]]) {
      if (!own.fine && detail < 3) continue;
      const m = Math.max(1, Math.round(l / step)), w = l / m, r = (Y - y) / 2;
      for (const j of range(m)) {
        const u = (j + 0.5) * w, c = (y + Y) / 2;
        if (detail === 3 && own.fine) for (const k of range(4)) {
          const a = (k * TAU) / 4, p = [u + r * 0.52 * Math.cos(a), c + r * 0.52 * Math.sin(a)];
          face(out, 'trim', [[p[0] - r * 0.34, p[1]], [p[0], p[1] - r * 0.34], [p[0] + r * 0.34, p[1]], [p[0], p[1] + r * 0.34]].map(([a1, b1]) => F.P(a1, b1, d + 0.01)), outOf(F), LINE);
        } else flat(out, 'trim', F, u - w * 0.36, u + w * 0.36, c - 0.1, c + 0.1, d + 0.01, SHADE);
      }
    }
    if (detail === 3) {
      const m = Math.max(1, Math.round(l / (own.fine ? 1.05 : 2.1))), w = l / m;
      for (const j of range(m)) stud(out, 'trim', F, (j + 0.5) * w - 0.11, (j + 0.5) * w + 0.11, 18.1, 18.5, 0.2, 0.44, TRIM, { bottom: true, top: false });
    }
  }
}

/** A dome of grey mosaic with crossing ribs and a turned finial. `y0` springing, `y1` foot of the finial, `tip` its point. */
function dome(out, [x, z], y0, r, y1, tip, detail, { big = false } = {}) {
  const h = y1 - y0,
    shape = [[0, 0.99], [0.13, 1], [0.27, 0.985], [0.4, 0.94], [0.52, 0.86], [0.63, 0.755], [0.73, 0.62], [0.82, 0.46], [0.88, 0.33], [0.92, 0.22], [0.96, 0.14], [1, 0.1]];
  const keep = big ? pick(detail, [0, 4, 7, 11], [0, 3, 5, 7, 11], [0, 2, 3, 4, 5, 6, 7, 9, 11], range(12)) : pick(detail, [0, 5, 11], [0, 4, 7, 11], [0, 3, 4, 5, 6, 7, 11], [0, 2, 3, 4, 5, 6, 7, 8, 9, 11]);
  const sides = big ? pick(detail, 8, 12, 20, 32) : pick(detail, 5, 8, 12, 20);
  const at = keep.map((i) => shape[i]);
  turn(out, 'dome', [x, z], at.map(([t, k]) => [y0 + t * h, r * k]), sides, DOME, { capTop: false });
  if (detail > 1) turn(out, 'trim', [x, z], [[y0 - 0.45, r * 1.03], [y0 + 0.12, r * 1.03], [y0 + 0.14, r * 0.98]], sides, TRIM, { capTop: false });
  if (detail > 1) {
    // Two sets of grooves wind up the dome in opposite ways and cross in lozenges.
    const n = big ? pick(detail, 0, 0, 10, 13) : pick(detail, 0, 0, 8, 10), m = pick(detail, 0, 0, big ? 4 : 3, 8), w = big ? 0.055 : 0.045,
      rad = (t) => { let i = 0; while (i + 2 < at.length && t > at[i + 1][0]) i++; const [a, k] = at[i], [b, q] = at[i + 1]; return k + ((q - k) * (t - a)) / (b - a); },
      pt = (a, t, d) => { const q = (r * rad(t) + d) * (Math.cos(Math.PI / sides) + 0.004 + 1 - Math.cos(Math.PI / sides)); return [x + q * Math.cos(a), y0 + t * h + d * 0.6, z + q * Math.sin(a)]; };
    for (const s of SIDES) for (const i of range(n)) for (const j of range(m)) {
      const t = (0.86 * j) / m, T = (0.86 * (j + 1)) / m, turnBy = (v) => (i / n) * TAU + s * 1.4 * Math.pow(v / 0.86, 1.25);
      const a = turnBy(t), b = turnBy(T), da = w / (r * rad(t)), db = w / (r * rad(T)),
        q = [pt(a - da, t, 0.035), pt(a + da, t, 0.035), pt(b + db, T, 0.035), pt(b - db, T, 0.035)];
      face(out, 'dome', q, [Math.cos(a), 0.5, Math.sin(a)], RIB);
    }
  }
  const k = (tip - y1) / 3.9,
    f = [[-0.35, 0.72], [0.05, 0.5], [0.15, 0.36], [0.55, 0.62], [0.95, 0.5], [1.2, 0.24], [1.5, 0.42], [1.8, 0.38], [2.05, 0.16], [2.3, 0.25], [2.55, 0.1], [2.75, 0.26], [3.9, 0.02]];
  const rows = pick(detail, [0, 12], [0, 5, 12], [0, 3, 5, 6, 12], range(13)).map((i) => [y1 + f[i][0] * k, f[i][1] * k]);
  turn(out, 'gold', [x, z], rows, pick(detail, 3, 4, 6, big ? 12 : 8), big ? GOLD : TIP, { capTop: false });
}

/** The box a dome stands on: a blind arcade under a flat cornice. */
function attic(out, x0, z0, x1, z1, y, Y, detail, { step = 0 } = {}) {
  if (detail < 2) return block(out, 'wall', x0, z0, x1, z1, y, Y, WHITE, { topSlot: 'roof', topColor: DECK });
  block(out, 'wall', x0, z0, x1, z1, y, Y - 0.3, WHITE, { top: false });
  const ring = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  mould(out, 'trim', ring, [[0, Y - 0.3], [0.16, Y - 0.26], [0.26, Y - 0.12], [0.26, Y]], TRIM, { top: true, topSlot: 'roof', topColor: DECK });
  if (detail < 2 || !step) return;
  for (const [a, b] of [[ring[0], ring[1]], [ring[1], ring[2]], [ring[3], ring[0]]]) {
    const F = wallFace(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / step), w = l / n;
    for (const i of range(n)) {
      const h = { u: (i + 0.5) * w, half: w * 0.4, low: y + 1.1, spring: Y - 1.15, rise: w * 0.36, kind: 'round' };
      if (detail === 3) surround(out, 'trim', F, h, 0.07, 0.05, LINE, 3);
      else pane(out, 'trim', F, arch(h, 1), 0.02, SHADE);
      if (detail === 3) stud(out, 'trim', F, i * w - w * 0.1, i * w + w * 0.1, Y - 1.2, Y - 1.1, 0, 0.09, TRIM, { bottom: true });
    }
  }
}

/** The great portal: an arched window under a carved spandrel between pairs of tall columns that carry blocks of the entablature. */
function portal(out, detail) {
  const F = wallFace([-MAIN.x, MAIN.z], [MAIN.x, MAIN.z]),
    c = MAIN.x,
    h = { u: c, half: 3.28, low: LEDGE, spring: 13.25, rise: 3.3, kind: 'round' },
    steps = pick(detail, 1, 2, 4, 8),
    line = arch(h, steps),
    deep = detail > 1 ? -0.75 : 0.03;
  if (detail > 1) wall(out, 'wall', F, 0, 2 * c, BAND, ENT, [h], WHITE, { steps });
  else flat(out, 'wall', F, 0, 2 * c, BAND, ENT, 0, WHITE);
  if (detail > 1) strip(out, 'wall', F, line, line, 0, deep, SHADE);
  pane(out, 'dark', F, line, deep, GLASS);
  if (detail > 1) {
    const ys = [6.95, 9.05, 11.15, 13.25],
      ups = detail === 3 ? range(5).map((i) => c - h.half + ((i + 1) * 2 * h.half) / 6) : [c - 1.1, c + 1.1];
    const bar = (a, b, y, Y) => (detail === 3 ? stud(out, 'trim', F, a, b, y, Y, deep, deep + 0.07, BAR, { top: false }) : flat(out, 'trim', F, a, b, y, Y, deep + 0.03, BAR));
    for (const u of ups) bar(u - 0.04, u + 0.04, LEDGE, 13.25);
    for (const y of ys) bar(c - h.half, c + h.half, y - 0.04, y + 0.04);
    const d = deep + 0.05;
    for (const r of detail === 3 ? [1.08, 2.18] : [2.18]) for (const i of range(2 * steps)) {
      const p = (k) => { const a = Math.PI * (1 - k / (2 * steps)); return [c + r * Math.cos(a), 13.25 + r * Math.sin(a)]; };
      dash(out, 'trim', F, p(i), p(i + 1), 0.04, d, BAR);
    }
    for (const a of [45, 90, 135]) { const t = (a * Math.PI) / 180; dash(out, 'trim', F, [c, 13.25], [c + 3.24 * Math.cos(t), 13.25 + 3.24 * Math.sin(t)], 0.04, d, BAR); }
    // the carved spandrel's frame, its keystone and scrolls, and the two slender columns
    for (const s of SIDES) {
      const [x, , z] = F.P(c + s * 3.62, 0, 0.16);
      turn(out, 'trim', [x, z], detail === 3 ? [[LEDGE, 0.2], [13.0, 0.17], [13.05, 0.27], [13.3, 0.3]] : [[LEDGE, 0.2], [13.3, 0.2]], detail === 3 ? 10 : 4, TRIM);
      stud(out, 'trim', F, ...[c + s * 3.36, c + s * 3.92].sort((a, b) => a - b), 13.3, 13.42, 0, 0.36, TRIM, { bottom: true });
      if (detail === 3) for (const [u, y, r] of [[2.95, 15.6, 0.42], [3.05, 14.7, 0.2], [2.25, 16.35, 0.2], [1.75, 16.65, 0.13], [3.22, 14.1, 0.13]]) for (const i of range(8)) {
        const p = (k, q) => [c + s * u + q * Math.cos((k * TAU) / 8), y + q * Math.sin((k * TAU) / 8)];
        face(out, 'trim', [p(i, r), p(i + 1, r), p(i + 1, r * 0.72), p(i, r * 0.72)].map(([a, b]) => F.P(a, b, 0.03)), outOf(F), LINE);
      }
    }
    if (detail === 3) { const o = arch({ ...h, half: 3.5, rise: 3.52 }, steps), i2 = arch({ ...h, half: 3.42, rise: 3.44 }, steps); strip(out, 'trim', F, o.slice(1, -1), i2.slice(1, -1), 0.03, 0.03, LINE); }
    stud(out, 'trim', F, c - 3.72, c + 3.72, 16.95, 17.05, 0, 0.1, TRIM, { bottom: true });
    stud(out, 'trim', F, c - 0.2, c + 0.2, 16.5, 16.95, 0, 0.16, TRIM, { bottom: true });
  }
  for (const s of SIDES) {
    const [a, b] = [c + s * 3.72, c + s * 5.48].sort((p, q) => p - q),
      box = [[a, 0], [b, 0], [b, 1.15], [a, 1.15]];
    if (detail === 0) { stud(out, 'trim', F, a, b, LEDGE, EAVE + 0.02, 0, 1.0, TRIM); continue; }
    stud(out, 'trim', F, a, b, 16.5, 18.5, 0, 1.15, TRIM, { bottom: true, top: false });
    const at = box.map(([u, d]) => { const [x, , z] = F.P(u, 0, d); return [x, z]; }),
      open = [at[0], at[3], at[2], at[1]];
    mould(out, 'trim', open, detail === 1 ? [[0, 18.5], [0.5, 18.9], [0.5, EAVE + 0.1]] : [[0, 18.4], [0.12, 18.46], [0.3, 18.6], [0.36, 18.8], [0.52, 18.9], [0.52, EAVE + 0.12]], TRIM, { closed: false });
    const [x0, , z0] = F.P(a - 0.52, 0, -0.1), [x1, , z1] = F.P(b + 0.52, 0, 1.67);
    face(out, 'trim', [[x0, EAVE + 0.12, z0], [x1, EAVE + 0.12, z0], [x1, EAVE + 0.12, z1], [x0, EAVE + 0.12, z1]], UP, TRIM);
    if (detail > 1) stud(out, 'trim', F, a - 0.06, b + 0.06, 16.75, 16.86, 0, 1.21, TRIM, { bottom: true });
    for (const u of [3.86 + 0.3, 4.56 + 0.3]) {
      const [x, , z] = F.P(c + s * u, 0, 0.62);
      column(out, 'trim', [x, z], LEDGE - 0.02, 16.5, 0.25, TRIM, detail, { sides: pick(detail, 4, 4, 8, 16), abacus: 0.66 });
    }
  }
  // the ground storey behind the porch, with the doors
  flat(out, 'wall', F, 0, 2 * c, FOOT, BAND, 0, WHITE);
  if (detail > 0) flat(out, 'dark', F, c - 2.2, c + 2.2, 0, 3.1, 0.03, DOOR);
  if (detail > 1) for (const [a, b] of [[0, c - 5.35], [c + 5.35, 2 * c]]) courses(out, F, a, b, 0, BAND, detail);
}

/** The porch before the portal: three arches to the front, one to each side, corner piers, and a terrace with a balustrade on top. */
function porch(out, detail) {
  const w = 5.35, z0 = MAIN.z, z1 = 23.1, pier = 1.75, top = BAND;
  const ringOpen = [[-w, z0], [-w, z1], [w, z1], [w, z0]];
  if (detail === 0) {
    mould(out, 'wall', ringOpen, [[0, BAND], [0.25, BAND], [0.25, RAIL], [0, RAIL]], TRIM, { closed: false });
    face(out, 'roof', [[-w, LEDGE, z0], [w, LEDGE, z0], [w, LEDGE, z1], [-w, LEDGE, z1]], UP, DECK);
    for (const s of SIDES) block(out, 'wall', ...(s < 0 ? [-w, z1 - 1.3, -w + pier, z1] : [w - pier, z1 - 1.3, w, z1]), FOOT, BAND, WHITE, { top: false });
    face(out, 'wall', [[-w, BAND, z0], [w, BAND, z0], [w, BAND, z1], [-w, BAND, z1]], DOWN, SHADE);
    return;
  }
  const steps = pick(detail, 1, 2, 3, 6);
  // corner piers stand 0.2 m proud
  for (const s of SIDES) {
    const [a, b] = [s * (w - pier), s * w].sort((p, q) => p - q);
    block(out, 'wall', a, z1 - 1.25, b, z1, FOOT, top, WHITE, { top: false });
    for (const F of [wallFace([a, z1], [b, z1]), s > 0 ? wallFace([b, z1], [b, z1 - 1.25]) : wallFace([a, z1 - 1.25], [a, z1])]) courses(out, F, 0, F.length, 0, BAND, detail);
  }
  const col = ([x, z]) => {
    if (detail === 1) return block(out, 'gold', x - 0.16, z - 0.16, x + 0.16, z + 0.16, FOOT, 2.6, YELLOW, { top: false });
    block(out, 'stone', x - 0.28, z - 0.28, x + 0.28, z + 0.28, FOOT, 0.7, JOINT);
    turn(out, 'gold', [x, z], [[0.7, 0.19], [2.2, 0.17]], detail === 3 ? 12 : 6, YELLOW, { capTop: false });
    turn(out, 'gold', [x, z], [[2.18, 0.17], [2.5, 0.3], [2.62, 0.3]], detail === 3 ? 12 : 6, PURPLE);
  };
  // front screen
  const zf = z1 - 0.28, thick = 0.5,
    fw = w - pier, F = wallFace([-fw, zf], [fw, zf]), B = wallFace([fw, zf - thick], [-fw, zf - thick]),
    fr = [-1, 0, 1].map((i) => ({ u: fw + i * 2.36, half: 1.0, low: 2.62, spring: 2.62, rise: 0.98, kind: 'round' }));
  for (const S of [F, B]) wall(out, 'wall', S, 0, 2 * fw, 2.62, top, fr, WHITE, { steps });
  for (const h of fr) { const l = arch(h, steps); strip(out, 'wall', F, l, l, 0, -thick, SHADE); }
  for (const [a, b] of [[-fw, -fw + fr[0].u - 1.0], [fr[0].u + 1.0 - fw, fr[1].u - 1.0 - fw], [fr[1].u + 1.0 - fw, fr[2].u - 1.0 - fw], [fr[2].u + 1.0 - fw, fw]]) face(out, 'wall', [[a, 2.62, zf], [b, 2.62, zf], [b, 2.62, zf - thick], [a, 2.62, zf - thick]], DOWN, SHADE);
  for (const x of [-1.18, 1.18, -fw + 0.12, fw - 0.12]) col([x, zf - thick / 2]);
  // side screens
  for (const s of SIDES) {
    const x = s * (w - 0.2), zb = z1 - 1.25,
      G = s > 0 ? wallFace([x, zb], [x, z0]) : wallFace([x, z0], [x, zb]),
      H = s > 0 ? wallFace([x - thick, z0], [x - thick, zb]) : wallFace([x + thick, zb], [x + thick, z0]),
      l = zb - z0, h = (u) => ({ u, half: 1.75, low: 2.62, spring: 2.62, rise: 1.08, kind: 'round' }),
      m = 20.35 - z0,
      hG = h(s > 0 ? l - m : m), hH = h(s > 0 ? m : l - m);
    wall(out, 'wall', G, 0, l, FOOT, top, [{ ...hG, low: FOOT }], WHITE, { steps });
    wall(out, 'wall', H, 0, l, FOOT, top, [{ ...hH, low: FOOT }], WHITE, { steps });
    const line = arch({ ...hG, low: FOOT }, steps);
    strip(out, 'wall', G, line, line, 0, -thick, SHADE);
    for (const k of SIDES) col([s * (w - 0.45), 20.35 + k * 1.62]);
  }
  face(out, 'wall', [[0.35 - w, top - 0.02, z0], [w - 0.35, top - 0.02, z0], [w - 0.35, top - 0.02, z1 - 0.45], [0.35 - w, top - 0.02, z1 - 0.45]], DOWN, SHADE);
  face(out, 'roof', [[-w, LEDGE, z0], [w, LEDGE, z0], [w, LEDGE, z1], [-w, LEDGE, z1]], UP, DECK);
  const ring = [[-w + 0.2, z0], [-w + 0.2, z1 - 1.25], [-w, z1 - 1.25], [-w, z1], [-w + pier, z1], [-w + pier, z1 - 0.28], [w - pier, z1 - 0.28], [w - pier, z1], [w, z1], [w, z1 - 1.25], [w - 0.2, z1 - 1.25], [w - 0.2, z0]];
  mould(out, 'trim', ring, detail === 1 ? [[-0.1, BAND], [0.16, BAND], [0.16, 4.75], [0.36, 4.8], [0.36, LEDGE], [0, LEDGE]] : [[-0.1, BAND], [0.16, BAND], [0.16, 4.68], [0.3, 4.75], [0.36, 4.8], [0.36, LEDGE], [0, LEDGE]], TRIM, { closed: false });
  for (let i = 0; i + 1 < ring.length; i++) {
    const G = wallFace(ring[i], ring[i + 1]), l = Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]);
    const long = l > 3;
    if (long) rail(out, G, 0, l, LEDGE, RAIL, 0.02, detail, { real: true, round: true, posts: i === 5 ? [l / 2 - 1.18, l / 2 + 1.18] : [] });
    else if (l > 0.5) stud2(out, 'trim', shift(G, 0.02), 0, l, LEDGE, RAIL + 0.02, 0.24, TRIM);
    if (detail === 3 && l > 0.5) {
      const m = Math.max(1, Math.round(l / 0.62)), q = l / m;
      for (const j of range(m)) for (const k of range(4)) {
        const a = (k * TAU) / 4, p = [(j + 0.5) * q + 0.14 * Math.cos(a), 4.33 + 0.14 * Math.sin(a)];
        face(out, 'trim', [[p[0] - 0.09, p[1]], [p[0], p[1] - 0.09], [p[0] + 0.09, p[1]], [p[0], p[1] + 0.09]].map(([a1, b1]) => G.P(a1, b1, 0.17)), outOf(G), LINE);
      }
    }
  }
}

const long = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function crescent(out, detail) {
  const line = front(detail),
    path = line.map(([p]) => p);
  const deep = true;
  line.slice(0, -1).forEach(([a, style], i) => {
    const b = path[i + 1], F = wallFace(a, b), l = long(a, b);
    if (style === 'mainFront') return portal(out, detail);
    if (detail === 0) {
      flat(out, 'wall', F, 0, l, FOOT, ENT + 0.9, 0, WHITE);
      if (style === 'arc' || style === 'three') for (const r of ROWS) flat(out, 'dark', F, l * 0.12, l * 0.88, r.low + 0.3, r.high - 0.3, 0.05, rgb('8f908d'));
      if (style === 'mainSide' || style === 'tall') flat(out, 'dark', F, l / 2 - 1.1, l / 2 + 1.1, RAIL, 16, 0.05, GLASS);
      return;
    }
    if (style === 'bay') return bays(out, F, 0, l, BAYS / 3, detail, { deep, ends: [true, Math.abs(b[0] - X1) < 0.01 || Math.abs(b[0] + X0) < 0.01] });
    if (style === 'plain') {
      flat(out, 'wall', F, 0, l, BAND, ENT, 0, WHITE);
      return flat(out, 'stone', F, 0, l, FOOT, BAND, 0, STONE);
    }
    if (style === 'mainSide') return tall(out, F, 0, l, detail, { deep, at: a[0] > 0 ? 2.72 : l - 2.72 });
    if (style === 'tall') return tall(out, F, 0, l, detail, { deep });
    if (style === 'niche') {
      flat(out, 'wall', F, 0, l, BAND, ENT, 0, WHITE);
      flat(out, 'wall', F, 0, l, FOOT, BAND, 0, WHITE);
      if (detail > 1) for (const [j, r] of ROWS.entries()) {
        const west = a[0] > 0 && j === 2;
        flat(out, west ? 'dark' : 'wall', F, l / 2 - 0.75, l / 2 + 0.75, r.low, j === 2 ? 16.5 : r.high, 0.012, west ? GLASS : SHADE);
        if (detail === 3) for (const [p, q, y, Y] of [[-0.75, -0.7, r.low, r.high], [-0.75, 0.75, (j === 2 ? 16.5 : r.high) - 0.06, j === 2 ? 16.5 : r.high]]) flat(out, 'trim', F, l / 2 + p, l / 2 + q, y, Math.min(Y, 16.5), 0.02, LINE);
      }
      return courses(out, F, 0, l, 0, BAND, detail);
    }
    if (style === 'three') {
      const [p, q] = a[0] > 0 ? [1.6, 10.7] : [l - 10.7, l - 1.6];
      for (const [u, U] of [[0, p], [q, l]]) { flat(out, 'wall', F, u, U, BAND, ENT, 0, WHITE); flat(out, 'wall', F, u, U, FOOT, BAND, 0, WHITE); courses(out, F, u, U, 0, BAND, detail); }
      return bays(out, F, p, q, 3, detail, { deep: detail === 3, ground: 'plaster', half: 0.95 });
    }
  });
  belts(out, path, detail, false, (i, l) => {
    const s = line[i][1];
    const west = line[i][0][0] > 0;
    return { real: true, shut: s === 'mainSide' || s === 'tall' || s === 'niche', run: s === 'three' ? (west ? [1.45, 10.85] : [l - 10.85, l - 1.45]) : undefined, fine: s !== 'three', at: s === 'mainFront' ? [2.1, 5.2, 10.46, 13.56] : s === 'three' ? (west ? [4.63, 7.67] : [l - 7.67, l - 4.63]) : s === 'bay' ? [l / 3, (2 * l) / 3] : [] };
  }, (i) => line[i][1] === 'mainFront');
  // the portal has its terrace rail beside the porch only and its parapet only outside the columns
  if (detail > 0) for (const s of SIDES) { const F = wallFace([-MAIN.x, MAIN.z], [MAIN.x, MAIN.z]); const [a, b] = s < 0 ? [0, 2.4] : [13.26, 15.66]; rail(out, F, a, b, LEDGE, RAIL, 0.26, detail, { back: false }); rail(out, F, ...(s < 0 ? [0, 1.8] : [13.86, 15.66]), EAVE, PARAPET, 0, detail, { gap: LINE }); }
  // sides and back of the front range
  const back = [Q, ...RING_BACK, flip(Q)];
  for (let i = 0; i + 1 < back.length; i++) {
    const a = back[i], b = back[i + 1], F = wallFace(a, b), l = long(a, b), end = i === 0 || i === back.length - 2, court = i === 2 || i === 4 || i === 6;
    flat(out, 'wall', F, 0, l, FOOT, EAVE, 0, WHITE);
    if (detail > 0) plainBays(out, F, 0, l, detail, end || court ? [0, 1, 2] : [], end || court ? 0 : 1);
  }
  mould(out, 'trim', back, detail < 2 ? [[0, EAVE], [0.12, EAVE], [0.12, PARAPET], [0, PARAPET], ...(detail ? [] : [[0, DECKY]])] : [[0, 18.6], [0.3, 18.8], [0.3, EAVE], [0.1, EAVE], [0.1, PARAPET], [-0.12, PARAPET], [-0.12, DECKY]], TRIM, { closed: false });
  lid(out, 'roof', [...path, ...RING_BACK], deckAt(detail), DECK);
  // the portal's attic and great dome
  attic(out, -7.55, 4.3, 7.55, 17.25, DECKY, 22.55, detail, { step: 1.7 });
  dome(out, [0, 10.5], 22.95, 6.05, 32.5, 36.3, detail, { big: true });
  for (const s of SIDES) {
    // on the west side the pavilion's front climbs from the junction, on the east it falls to it
    const o = placed(out, s * 46.6, 14.0, s * 0.351);
    attic(o, -4.3, -4.0, 4.3, 4.0, DECKY, 21.65, detail, { step: 1.75 });
    dome(o, [0, 0], 21.95, 3.1, 27.0, 29.1, detail);
  }
}

/** Rows of plain windows about every 3.2 m, painted on: for walls no photograph shows. */
function plainBays(out, F, u0, u1, detail, rows, ground = 1) {
  const l = u1 - u0, n = Math.floor((l - 1) / 3.3);
  if (detail === 0 || n < 1) return;
  const w = l / n;
  for (const i of range(n)) {
    const u = u0 + (i + 0.5) * w;
    for (const k of rows) {
      const r = ROWS[k], h = { ...windowHole(u, k === 2 ? { ...r, round: false, high: 16.6 } : r, 0.85) };
      fillWindow(out, F, h, detail === 1 ? 1 : 2, false, detail === 3 ? {} : { ys: [], ups: 0 });
    }
    if (ground && detail > 1) flat(out, 'dark', F, u - 0.5, u + 0.5, 1.9, 3.4, 0.03, GLASS);
  }
}

function rear(out, detail) {
  const walls = [];
  for (let i = 0; i + 1 < OUTER.length; i++) walls.push([OUTER[i], OUTER[i + 1]]);
  if (detail > 0) {
    for (const c of [COURT_W, COURT_M, COURT_E]) for (let i = 0; i + 1 < c.length; i++) walls.push([c[i], c[i + 1]]);
    const s = COURT_S;
    for (const i of range(s.length)) walls.push([s[i], s[(i + 1) % s.length]]);
  }
  const top = REAR + 0.9,
    deck = detail > 1 ? REAR : top;
  walls.forEach(([a, b], i) => {
    // courts look inward: turn their walls about
    const court = i >= OUTER.length - 1;
    const F = court ? inward(a, b) : wallFace(a, b), l = long(a, b);
    flat(out, 'wall', F, 0, l, BAND, top, 0, WHITE);
    flat(out, 'stone', F, 0, l, FOOT, BAND, 0, STONE);
    plainBays(out, F, 0, l, detail, [0, 1]);
    if (detail < 2) return;
    if (detail === 3) stud(out, 'trim', F, 0, l, 4.5, 4.75, 0, 0.16, TRIM, { bottom: true });
    stud(out, 'trim', F, 0, l, REAR - 0.1, REAR + 0.15, 0, 0.3, TRIM, { bottom: detail === 3 });
    flat(out, 'trim', F, 0, l, top - 0.14, top, 0.01, TRIM);
    quad4(out, 'trim', F.P(0, top, 0), F.P(l, top, 0), F.P(l, top, -0.2), F.P(0, top, -0.2), TRIM);
    flatBack(out, F, l, REAR, top, -0.2);
  });
  const ring = detail === 0 ? [...OUTER] : [...OUTER, ...COURT_E.slice(1, 3), [-25.43, -3.98], ...COURT_M, [20.23, -3.76], ...COURT_W.slice(1, 3), [44.27, 1.92]];
  if (detail > 0) ring.splice(OUTER.length, 0, [-44.62, 1.65]);
  lid(out, 'roof', ring, deck, DECK, detail > 0 ? [COURT_S] : []);
}
const flatBack = (out, F, l, y, Y, d) => quad4(out, 'wall', F.P(l, y, d), F.P(0, y, d), F.P(0, Y, d), F.P(l, Y, d), SHADE);
/** The face of a court's wall, looking into the court. */
function inward(a, b) {
  const F = wallFace(a, b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    centre = m[0] > 15 ? [33, -5] : m[0] > -15 && m[1] > -23 ? [0, -10] : m[1] > -14.5 ? [-35, -5] : [-34, -27];
  const d = (centre[0] - m[0]) * F.normal[0] + (centre[1] - m[1]) * F.normal[1];
  return d > 0 ? F : wallFace(b, a);
}

/** A side block, drawn as if it stood west of the crescent: x = 0 at its middle, its inner end at -x. `step` is how far the inner part stands before (or behind) the bays. */
function sideBlock(out, detail, { x, z, a, west, step, n }) {
  const o = placed(out, x, z, a),
    W = 23.25, B = -24.3, Fz = 24.3,
    s = west ? 1 : -1, // +1: the inner end is at -x
    X = (u) => s * (u - W), // u runs from the inner end to the outer end
    inner = 10.1;
  // plan from the inner corner of the front round to the back
  const f0 = step > 0 ? Fz : Fz + step, f1 = step > 0 ? Fz - step : Fz;
  const pts = detail === 0 ? [[X(0), B], [X(0), Fz], [X(2 * W), Fz], [X(2 * W), B]] : [[X(0), B], [X(0), f0], [X(inner), f0], [X(inner), f1], [X(2 * W), f1], [X(2 * W), B]];
  const ring = west ? pts : pts.slice().reverse();
  const tag = west ? ['innerSide', 'inner', 'step', 'front', 'outerSide', 'back'] : ['outerSide', 'front', 'step', 'inner', 'innerSide', 'back'];
  const len = ring.map((p, i) => long(p, ring[(i + 1) % ring.length]));
  ring.forEach((p, i) => {
    const F = wallFace(p, ring[(i + 1) % ring.length]), l = len[i], t = tag[i];
    const U = (u, v) => (west ? [u, v] : [l - v, l - u]);
    if (detail === 0) {
      flat(o, 'wall', F, 0, l, FOOT, ENT + 0.9, 0, WHITE);
      if (l > 5) for (const r of ROWS) flat(o, 'dark', F, l * 0.08, l * 0.92, r.low + 0.3, r.high - 0.3, 0.05, rgb('9b9b98'));
      return;
    }
    if (t === 'inner') return tall(o, F, 0, l, detail, { deep: detail === 3 });
    if (t === 'step') { flat(o, 'wall', F, 0, l, FOOT, BAND, 0, WHITE); return flat(o, 'wall', F, 0, l, BAND, ENT, 0, WHITE); }
    if (t === 'front') {
      const start = west ? 14.7 - inner : 0.9, end = 39.2 - inner;
      const [a0, a1] = U(start, end), [c0, c1] = U(end, l), [e0, e1] = U(0, start);
      bays(o, F, a0, a1, n, detail, { deep: detail === 3, half: 0.8, far: true });
      tall(o, F, c0, c1, detail, { deep: detail === 3, at: (c0 + c1) / 2 });
      flat(o, 'wall', F, e0, e1, BAND, ENT, 0, WHITE);
      return flat(o, 'stone', F, e0, e1, FOOT, BAND, 0, STONE);
    }
    if (t === 'back') { flat(o, 'wall', F, 0, l, BAND, ENT, 0, WHITE); flat(o, 'stone', F, 0, l, FOOT, BAND, 0, STONE); return plainBays(o, F, 0, l, detail, [0, 1, 2]); }
    // the long sides: three bays by the front corner, then rusticated plaster with small arched windows low down
    const towardFront = t === 'innerSide' ? west : !west;
    const K = (u, v) => (towardFront ? [l - v, l - u] : [u, v]); // measured from the front corner
    const [p0, p1] = K(1.3, 10.0), [q0, q1] = K(0, 1.3), [r0, r1] = K(10.0, l - 11.2), [t0, t1] = K(l - 11.2, l - 1.3), [v0, v1] = K(l - 1.3, l);
    bays(o, F, p0, p1, 3, detail, { deep: detail === 3 && t === 'innerSide', half: 0.92, ground: 'plaster', far: true });
    bays(o, F, t0, t1, 3, detail, { half: 0.92, ground: 'plaster', far: true });
    for (const [g, h] of [[q0, q1], [r0, r1], [v0, v1]]) { flat(o, 'wall', F, g, h, BAND, ENT, 0, WHITE); flat(o, 'wall', F, g, h, FOOT, BAND, 0, WHITE); courses(o, F, g, h, 0, BAND, detail); }
    courses(o, F, r0, r1, LEDGE, ENT, detail);
    if (detail > 1) stud(o, 'trim', F, r0, r1, 11.35, 11.5, 0, 0.1, TRIM, { bottom: true });
    const m = Math.floor((r1 - r0) / 2.0);
    for (const j of range(m)) fillWindow(o, F, { u: r0 + ((j + 0.5) * (r1 - r0)) / m, half: 0.52, low: 7.7, spring: 9.6, rise: 0.52, kind: 'round' }, Math.min(detail, 2), false, { ups: 1 });
  });
  belts(o, ring, detail, true, (i, l) => ({ real: false, plain: tag[i] === 'back' || tag[i] === 'outerSide', fine: detail < 3 && (tag[i] === 'front' || tag[i] === 'inner'), at: l > 6 ? range(Math.floor(l / 2.9) - 1).map((k) => ((k + 1) * l) / Math.floor(l / 2.9)) : [] }));
  lid(o, 'roof', ring, deckAt(detail), DECK);
  for (const [u, zz, w] of [[4.05, f0 - 4.7, 3.7], [2 * W - 4.05, f1 - 4.7, 3.7]]) {
    attic(o, X(u) - w, zz - 4.0, X(u) + w, zz + 4.0, DECKY, 21.7, detail, { step: 1.85 });
    dome(o, [X(u), zz], 22.0, 2.98, 26.5, 28.2, detail);
  }
  if (west) { if (detail > 0) block(o, 'wall', X(16), 4, X(33), 12, DECKY, 20.9, SHADE, { topSlot: 'roof', topColor: DECK }); return; }
  // the east block carries a dark metal canopy over its roof terrace
  const [g, h] = [X(2 * W - 2), X(1.2)].sort((p, q) => p - q), zb = -16, zf = 13.6, y0 = 21.0, y1 = 21.75;
  face(o, 'roof', [[g, y0, zb], [h, y0, zb], [h, y1, zf], [g, y1, zf]], UP, METAL);
  face(o, 'roof', [[g, y0 - 0.25, zb], [h, y0 - 0.25, zb], [h, y1 - 0.25, zf], [g, y1 - 0.25, zf]], DOWN, METAL);
  face(o, 'roof', [[g, y1 - 0.25, zf], [h, y1 - 0.25, zf], [h, y1, zf], [g, y1, zf]], [0, 0, 1], METAL);
  face(o, 'roof', [[g, y0 - 0.25, zb], [h, y0 - 0.25, zb], [h, y0, zb], [g, y0, zb]], [0, 0, -1], METAL);
  for (const [xx, k] of [[g, -1], [h, 1]]) face(o, 'roof', [[xx, y0 - 0.25, zb], [xx, y1 - 0.25, zf], [xx, y1, zf], [xx, y0, zb]], [k, 0, 0], METAL);
  if (detail > 0) for (const xx of [g + 0.2, (g + h) / 2, h - 0.2]) for (const zz of range(detail > 1 ? 6 : 3).map((i, _, q) => mix(zb + 0.2, zf - 0.2, i / (q.length - 1)))) rod(o, 'roof', [xx, DECKY, zz], [xx, mix(y0, y1, (zz - zb) / (zf - zb)) - 0.2, zz], 0.08, 0.08, METAL);
}

function draw(out, detail) {
  crescent(out, detail);
  porch(out, detail);
  rear(out, detail);
  sideBlock(out, detail, { x: 97.2, z: 15.25, a: 0, west: true, step: 1.3, n: 9 });
  sideBlock(out, detail, { x: -99.9, z: 5.1, a: 0.022, west: false, step: -1.5, n: 10 });
}

const wrap = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['roof', 'stone', 'wall', 'dome', 'trim', 'dark', 'gold'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
